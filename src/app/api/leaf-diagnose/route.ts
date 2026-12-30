import { NextRequest, NextResponse } from 'next/server';
import { getAiLanguageInstruction, isAppLang, type AppLang } from '@/lib/i18n';
import {
  CIBRC_BANNED_MOLECULES,
  PLANT_PATHOLOGY_CATALOG,
  rankPathologyMatches,
  type PathologyEntry,
  type VisionPixelHints,
} from '@/lib/plant-pathology-catalog';
import { getEnvKey } from '@/lib/env';
import { logPathologyAuditAsync } from '@/lib/rice-persistent-store';

export const dynamic = 'force-dynamic';

interface WeatherSnapshot {
  stationName: string;
  tempC: number;
  humidityPct: number;
  windKmh: number;
  conditionMain: string;
  spraySafe: boolean;
  blightFavoring: boolean;
  note: string;
}

function buildWeatherNote(
  stationName: string,
  tempC: number,
  humidityPct: number,
  windKmh: number,
  conditionMain: string,
  precipNowMm = 0
): WeatherSnapshot {
  const rainActive = /rain|drizzle|thunder/i.test(conditionMain) || precipNowMm > 0.2;
  const spraySafe = !rainActive && windKmh <= 14;
  const blightFavoring = humidityPct >= 78 || rainActive;

  const note = rainActive
    ? `Active ${conditionMain} at ${stationName} — DO NOT spray now; wait for dry leaves + sticker.`
    : windKmh > 14
      ? `Wind ${windKmh} km/h risks spray drift — postpone foliar application until calm evening.`
      : blightFavoring
        ? `RH ${humidityPct}% favors fungal spores; prioritize biological/copper canopy coat while wind (${windKmh} km/h) is calm.`
        : `Favorable spray window (${tempC}°C, RH ${humidityPct}%, wind ${windKmh} km/h).`;

  return {
    stationName,
    tempC,
    humidityPct,
    windKmh,
    conditionMain,
    spraySafe,
    blightFavoring,
    note,
  };
}

async function fetchWeatherSnapshot(lat?: number, lon?: number): Promise<WeatherSnapshot | null> {
  if (typeof lat !== 'number' || typeof lon !== 'number' || !Number.isFinite(lat) || !Number.isFinite(lon)) {
    return null;
  }

  const owmKey = getEnvKey('OPENWEATHER_API_KEY');
  if (owmKey) {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${encodeURIComponent(owmKey)}`,
        { signal: AbortSignal.timeout(3500) }
      );
      if (res.ok) {
        const cur = await res.json();
        return buildWeatherNote(
          cur?.name || 'Plot Station',
          Number((cur?.main?.temp ?? 27).toFixed(1)),
          Number(cur?.main?.humidity ?? 65),
          Number(((Number(cur?.wind?.speed ?? 2.5)) * 3.6).toFixed(1)),
          cur?.weather?.[0]?.main || 'Clear'
        );
      }
    } catch {
      // Fallback to Open-Meteo below
    }
  }

  // Zero-key Open-Meteo Fallback (Always Live)
  try {
    const omRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&timezone=auto`,
      { signal: AbortSignal.timeout(3500) }
    );
    if (!omRes.ok) return null;
    const om = await omRes.json();
    const cur = om?.current;
    if (!cur) return null;
    const wCode = Number(cur.weather_code ?? 0);
    const cond = wCode >= 60 ? 'Rain' : wCode >= 45 ? 'Overcast' : 'Clear';
    return buildWeatherNote(
      `Open-Meteo (${lat.toFixed(2)}, ${lon.toFixed(2)})`,
      Number(Number(cur.temperature_2m ?? 27).toFixed(1)),
      Number(cur.relative_humidity_2m ?? 65),
      Number(Number(cur.wind_speed_10m ?? 8).toFixed(1)),
      cond,
      Number(cur.precipitation ?? 0)
    );
  } catch {
    return null;
  }
}

function buildScaledPlotDose(entry: PathologyEntry, acres: number): string {
  const waterL = Math.round(entry.waterLitersPerAc * acres);
  const tanks16L = Math.max(1, Math.ceil(waterL / 16));
  return `${acres} ac plot: ${waterL.toLocaleString('en-IN')} L spray water (~${tanks16L} × 16L knapsack tanks) · Base rate: ${entry.doseSummaryPerAc}`;
}

function scrubCibrcBanned(text: string): string {
  const hit = CIBRC_BANNED_MOLECULES.find((m) => text.toLowerCase().includes(m));
  if (hit) {
    return `[CIBRC Safety Guard scrubbed banned molecule '${hit}'] Escalate via licensed State Extension agronomist with approved selective chemistry.`;
  }
  return text;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      imageBase64,
      crop = 'Tomato',
      symptomKey = '',
      customSymptom = '',
      acres = 2.0,
      lat,
      lon,
      lang = 'en',
      visionHints,
    } = body as {
      imageBase64?: string;
      crop?: string;
      symptomKey?: string;
      customSymptom?: string;
      acres?: number;
      lat?: number;
      lon?: number;
      lang?: AppLang;
      visionHints?: VisionPixelHints;
    };

    const safeAcres = Number.isFinite(Number(acres)) && Number(acres) > 0 ? Number(acres) : 2.0;
    const weather = await fetchWeatherSnapshot(lat, lon);
    const ranked = rankPathologyMatches({
      symptomKey,
      crop,
      query: customSymptom,
      visionHints,
    });
    const catalogMatch = ranked[0].entry;
    const differentials = ranked.slice(0, 3).map((r) => `${r.entry.pathogen} (${r.entry.datasetTag})`);
    const queryDesc = customSymptom.trim() || catalogMatch.symptomLabel;

    const lesionPct = typeof visionHints?.lesionAreaPct === 'number' ? visionHints.lesionAreaPct : undefined;
    const computedSeverity: 'High' | 'Moderate' | 'Low' =
      typeof lesionPct === 'number'
        ? lesionPct >= 22
          ? 'High'
          : lesionPct >= 8
            ? 'Moderate'
            : 'Low'
        : catalogMatch.severityDefault;

    // 1. Optional local vLLM Vision (when VLLM_BASE_URL is explicitly configured and online)
    const vllmUrl = process.env.VLLM_BASE_URL;
    const vllmModel = process.env.VLLM_MODEL || 'google/gemma-4-31B-it';
    if (imageBase64 && vllmUrl && !vllmUrl.includes('localhost')) {
      try {
        const res = await fetch(`${vllmUrl}/chat/completions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: vllmModel,
            temperature: 0.2,
            max_tokens: 450,
            messages: [
              {
                role: 'user',
                content: [
                  {
                    type: 'text',
                    text: `Indian agricultural pathologist. Diagnose this ${crop} leaf/pest photo. Never recommend banned CIBRC pesticides (${CIBRC_BANNED_MOLECULES.join(', ')}). Reply ONLY as valid JSON: pathogen, category (Fungal|Bacterial|Viral / Vector|Insect Pest), severity (High|Moderate|Low), biological, organic, threshold, chemicalFallback, phiDays (number), lookAlikeConfusion.`,
                  },
                  { type: 'image_url', image_url: { url: imageBase64 } },
                ],
              },
            ],
          }),
          signal: AbortSignal.timeout(8000),
        });
        if (res.ok) {
          const data = await res.json();
          const raw = data?.choices?.[0]?.message?.content || '';
          const match = raw.match(/\{[\s\S]*\}/);
          if (match) {
            const parsed = JSON.parse(match[0]);
            if (parsed?.pathogen) {
              parsed.chemicalFallback = scrubCibrcBanned(String(parsed.chemicalFallback || ''));
              return NextResponse.json({
                status: 'live-vision-vllm',
                model: vllmModel,
                datasetTag: catalogMatch.datasetTag,
                differentials,
                visionHints: visionHints ?? null,
                weather,
                plotDoseSummary: buildScaledPlotDose(catalogMatch, safeAcres),
                diagnosis: parsed,
              });
            }
          }
        }
      } catch {
        // Fall through to Gemini Vision / Groq LPU
      }
    }

    // 2. Optional Google Gemini Vision when an image is uploaded and a valid GEMINI_API_KEY is present
    const gemKey = getEnvKey('GEMINI_API_KEY');
    if (imageBase64 && gemKey) {
      const m = String(imageBase64).match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (m) {
        try {
          const gRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(gemKey)}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [
                  {
                    parts: [
                      {
                        text: `You are an Indian ICAR crop pathologist & entomologist (${getAiLanguageInstruction(isAppLang(lang) ? lang : 'en')}, keeping botanical scientific names clear). Crop: ${crop}. Extra farmer note: "${queryDesc}". Weather right now: ${weather?.note || 'Normal'}. Never recommend banned CIBRC pesticides (${CIBRC_BANNED_MOLECULES.join(', ')}). Reply ONLY as valid JSON with keys: pathogen, category, severity, biological, organic, threshold, chemicalFallback, phiDays (number), lookAlikeConfusion.`,
                      },
                      { inlineData: { mimeType: m[1], data: m[2] } },
                    ],
                  },
                ],
                generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
              }),
              signal: AbortSignal.timeout(9000),
            }
          );
          if (gRes.ok) {
            const gJson = await gRes.json();
            const txt = gJson?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            const parsed = JSON.parse(txt);
            if (parsed?.pathogen) {
              parsed.chemicalFallback = scrubCibrcBanned(String(parsed.chemicalFallback || ''));
              return NextResponse.json({
                status: 'live-gemini-vision',
                model: 'gemini-2.5-flash (Vision)',
                datasetTag: catalogMatch.datasetTag,
                differentials,
                visionHints: visionHints ?? null,
                weather,
                plotDoseSummary: buildScaledPlotDose(catalogMatch, safeAcres),
                diagnosis: parsed,
              });
            }
          }
        } catch {
          // Fall through seamlessly to Groq LPU
        }
      }
    }

    // 2.5 Optional HuggingFace Inference API (PlantVillage MobileNetV2 / custom HF_PLANT_MODEL_URL)
    const hfKey = getEnvKey('HUGGINGFACE_API_KEY');
    const hfModelUrl =
      process.env.HF_PLANT_MODEL_URL ||
      'https://api-inference.huggingface.co/models/linkanjarad/mobilenet_v2_1.0_224-plant-disease-identification';
    if (imageBase64 && hfKey) {
      const m = String(imageBase64).match(/^data:image\/[a-zA-Z0-9.+-]+;base64,(.+)$/);
      if (m) {
        try {
          const binary = Buffer.from(m[1], 'base64');
          const hfRes = await fetch(hfModelUrl, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${hfKey}`,
              'Content-Type': 'application/octet-stream',
            },
            body: binary,
            signal: AbortSignal.timeout(7000),
          });
          if (hfRes.ok) {
            const preds = (await hfRes.json()) as Array<{ label?: string; score?: number }>;
            if (Array.isArray(preds) && preds[0]?.label) {
              const topLabel = preds[0].label;
              const hfRanked = rankPathologyMatches({ crop, query: `${topLabel} ${customSymptom}`, visionHints });
              const hfEntry = hfRanked[0].entry;
              return NextResponse.json({
                status: 'live-huggingface-cv',
                model: `HuggingFace MobileNetV2 (${topLabel} · ${(Number(preds[0].score ?? 0) * 100).toFixed(0)}%)`,
                datasetTag: hfEntry.datasetTag,
                differentials: hfRanked.slice(0, 3).map((r) => `${r.entry.pathogen} (${r.entry.datasetTag})`),
                visionHints: visionHints ?? null,
                weather,
                plotDoseSummary: buildScaledPlotDose(hfEntry, safeAcres),
                diagnosis: {
                  pathogen: hfEntry.pathogen,
                  category: hfEntry.category,
                  severity: computedSeverity,
                  biological: hfEntry.biological,
                  organic: hfEntry.organic,
                  threshold: hfEntry.threshold,
                  chemicalFallback: hfEntry.chemicalFallback,
                  phiDays: hfEntry.phiDays,
                  lookAlikeConfusion: hfEntry.lookAlikeConfusion,
                },
              });
            }
          }
        } catch {
          // Fall through cleanly to Groq LPU / Atlas
        }
      }
    }

    // 3. Live Groq LPU Pathology & Pest Reasoning (supports ANY crop + ANY free-text symptom)
    const groqKey = getEnvKey('GROQ_API_KEY');
    if (groqKey) {
      for (const model of ['openai/gpt-oss-120b', 'llama-3.3-70b-versatile']) {
        try {
          const langNote = getAiLanguageInstruction(isAppLang(lang) ? lang : 'en');

          const reqPayload: Record<string, unknown> = {
            model,
            temperature: 0.2,
            max_tokens: 1600,
            response_format: { type: 'json_object' },
            messages: [
              {
                role: 'user',
                content: `You are RICE Agri-OS Chief Indian Plant Pathologist & Entomologist (ICAR / CIBRC / PlantVillage / IP102).
Crop: "${crop}"
Observed Symptom or Pest Query: "${queryDesc}"
Canvas Pixel Signature: ${visionHints ? JSON.stringify(visionHints) : 'Not uploaded'}
Farm Size: ${safeAcres} acres
Weather Right Now: ${weather?.note || 'Check calm morning/evening window'}
NEVER recommend banned CIBRC pesticides (${CIBRC_BANNED_MOLECULES.join(', ')}).
${langNote}
Reply ONLY as valid JSON with keys:
- pathogen (string: exact disease or insect scientific + common name)
- category ("Fungal" | "Bacterial" | "Viral / Vector" | "Insect Pest")
- severity ("High" | "Moderate" | "Low")
- biological (string: Level 1 zero-chemical bio-control / pheromone traps per L or acre)
- organic (string: Level 2 NPOP botanical / copper / neem dose per L)
- threshold (string: exact ETL spray threshold + when to escalate)
- chemicalFallback (string: Level 3 CIBRC safe targeted molecule + dose per L)
- phiDays (number: Pre-Harvest Interval safety days)
- lookAlikeConfusion (string: nutrient deficiency or look-alike pest distinction)`,
              },
            ],
          };
          if (model.startsWith('openai/gpt-oss')) {
            reqPayload.reasoning_effort = 'low';
          }

          const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${groqKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(reqPayload),
            signal: AbortSignal.timeout(10000),
          });
          if (res.ok) {
            const data = await res.json();
            const raw = data?.choices?.[0]?.message?.content || '';
            const parsed = JSON.parse(raw);
            if (parsed?.pathogen && parsed?.biological) {
              parsed.chemicalFallback = scrubCibrcBanned(String(parsed.chemicalFallback || ''));
              return NextResponse.json({
                status: 'live-groq',
                model: data?.model || model,
                datasetTag: catalogMatch.datasetTag,
                differentials,
                visionHints: visionHints ?? null,
                weather,
                plotDoseSummary: buildScaledPlotDose(catalogMatch, safeAcres),
                diagnosis: parsed,
              });
            }
          }
        } catch {
          // Try fallback model
        }
      }
    }

    // 3.5 AP Sovereign AI Living Labs Gateway (google/gemma-4-31B-it / sarvam-30b fallback)
    const apInfKey = getEnvKey('AP_LIVING_LABS_INFERENCE_KEY');
    const apInfBase = (
      getEnvKey('AP_LIVING_LABS_INFERENCE_URL') || 'https://inference-dashboard.ailivinglabs.ap.gov.in/v1'
    ).replace(/\/+$/, '');
    if (apInfKey) {
      const langNote = getAiLanguageInstruction(isAppLang(lang) ? lang : 'en');
      const sovereignPrompt = `You are RICE Agri-OS Indian Plant Pathologist (ICAR / CIBRC / PlantVillage).
Crop: "${crop}"
Symptom: "${queryDesc}"
Weather: ${weather?.note || 'Normal morning spray check'}
NEVER recommend banned CIBRC pesticides (${CIBRC_BANNED_MOLECULES.join(', ')}).
${langNote}
Reply ONLY as valid JSON with keys: pathogen, category ("Fungal" | "Bacterial" | "Viral / Vector" | "Insect Pest"), severity ("High" | "Moderate" | "Low"), biological, organic, threshold, chemicalFallback, phiDays (number), lookAlikeConfusion.`;

      for (const sovModel of imageBase64 ? ['google/gemma-4-31B-it', 'sarvam-30b'] : ['sarvam-30b', 'google/gemma-4-31B-it']) {
        try {
          const userContent =
            imageBase64 && sovModel === 'google/gemma-4-31B-it'
              ? [
                  { type: 'text', text: sovereignPrompt },
                  { type: 'image_url', image_url: { url: imageBase64 } },
                ]
              : sovereignPrompt;

          const sovRes = await fetch(`${apInfBase}/chat/completions`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${apInfKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: sovModel,
              temperature: 0.2,
              max_tokens: 900,
              messages: [{ role: 'user', content: userContent }],
            }),
            signal: AbortSignal.timeout(12000),
          });
          if (sovRes.ok) {
            const sovData = await sovRes.json();
            const raw = String(sovData?.choices?.[0]?.message?.content || '');
            const jsonMatch = raw.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const parsed = JSON.parse(jsonMatch[0]);
              if (parsed?.pathogen && parsed?.biological) {
                parsed.chemicalFallback = scrubCibrcBanned(String(parsed.chemicalFallback || ''));
                return NextResponse.json({
                  status: 'live-ap-sovereign',
                  model: `AP Sovereign (${sovData?.model || sovModel})`,
                  datasetTag: catalogMatch.datasetTag,
                  differentials,
                  visionHints: visionHints ?? null,
                  weather,
                  plotDoseSummary: buildScaledPlotDose(catalogMatch, safeAcres),
                  diagnosis: parsed,
                });
              }
            }
          }
        } catch {
          // Fall through seamlessly to deterministic PlantVillage + IP102 Atlas
        }
      }
    }

    // 4. Complete PlantVillage + IP102 + ICAR 28-Protocol Deterministic Atlas Fallback (Zero Failure)
    void logPathologyAuditAsync({
      id: `PATH-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      crop: catalogMatch.crop,
      pathogenOrPest: catalogMatch.pathogen,
      lesionPct: visionHints?.lesionAreaPct ?? 0,
      severity: computedSeverity,
      cibrcCleared: true,
      phiDaysRemaining: catalogMatch.phiDays,
    });
    return NextResponse.json({
      status: 'plantvillage-ip102-atlas',
      model: `PlantVillage + IP102 Deterministic CV & IPM (${PLANT_PATHOLOGY_CATALOG.length} Protocols)`,
      catalogCount: PLANT_PATHOLOGY_CATALOG.length,
      datasetTag: catalogMatch.datasetTag,
      differentials,
      visionHints: visionHints ?? null,
      weather,
      plotDoseSummary: buildScaledPlotDose(catalogMatch, safeAcres),
      diagnosis: {
        pathogen: catalogMatch.pathogen,
        category: catalogMatch.category,
        severity: computedSeverity,
        biological: catalogMatch.biological,
        organic: catalogMatch.organic,
        threshold: catalogMatch.threshold,
        chemicalFallback: catalogMatch.chemicalFallback,
        phiDays: catalogMatch.phiDays,
        lookAlikeConfusion: catalogMatch.lookAlikeConfusion,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Invalid pathology request payload' }, { status: 400 });
  }
}
