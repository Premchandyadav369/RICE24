import { NextRequest, NextResponse } from 'next/server';
import {
  PLANT_PATHOLOGY_CATALOG,
  matchPathologyEntry,
  type PathologyEntry,
} from '@/lib/plant-pathology-catalog';
import { getEnvKey } from '@/lib/env';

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

async function fetchWeatherSnapshot(lat?: number, lon?: number): Promise<WeatherSnapshot | null> {
  const owmKey = getEnvKey('OPENWEATHER_API_KEY');
  if (!owmKey || typeof lat !== 'number' || typeof lon !== 'number') return null;

  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${encodeURIComponent(owmKey)}`,
      { signal: AbortSignal.timeout(3500) }
    );
    if (!res.ok) return null;
    const cur = await res.json();
    const tempC = Number((cur?.main?.temp ?? 27).toFixed(1));
    const humidityPct = Number(cur?.main?.humidity ?? 65);
    const windKmh = Number(((Number(cur?.wind?.speed ?? 2.5)) * 3.6).toFixed(1));
    const conditionMain = cur?.weather?.[0]?.main || 'Clear';
    const rainActive = /rain|drizzle|thunder/i.test(conditionMain);
    const spraySafe = !rainActive && windKmh <= 14;
    const blightFavoring = humidityPct >= 78 || rainActive;

    const note = rainActive
      ? `Active ${conditionMain} at ${cur?.name || 'plot'} — DO NOT spray now; wait for dry leaves + sticker.`
      : windKmh > 14
        ? `Wind ${windKmh} km/h risks spray drift — postpone foliar application until calm evening.`
        : blightFavoring
          ? `RH ${humidityPct}% favors fungal spores; prioritize biological/copper canopy coat while wind (${windKmh} km/h) is calm.`
          : `Favorable spray window (${tempC}°C, RH ${humidityPct}%, wind ${windKmh} km/h).`;

    return {
      stationName: cur?.name || 'Plot Station',
      tempC,
      humidityPct,
      windKmh,
      conditionMain,
      spraySafe,
      blightFavoring,
      note,
    };
  } catch {
    return null;
  }
}

function buildScaledPlotDose(entry: PathologyEntry, acres: number): string {
  const waterL = Math.round(entry.waterLitersPerAc * acres);
  const tanks16L = Math.max(1, Math.ceil(waterL / 16));
  return `${acres} ac plot: ${waterL.toLocaleString('en-IN')} L spray water (~${tanks16L} × 16L knapsack tanks) · Base rate: ${entry.doseSummaryPerAc}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      imageBase64,
      crop = 'Tomato',
      symptomKey = 'tomato-spots',
      customSymptom = '',
      acres = 2.0,
      lat,
      lon,
      lang = 'en',
    } = body as {
      imageBase64?: string;
      crop?: string;
      symptomKey?: string;
      customSymptom?: string;
      acres?: number;
      lat?: number;
      lon?: number;
      lang?: 'en' | 'te';
    };

    const safeAcres = Number.isFinite(Number(acres)) && Number(acres) > 0 ? Number(acres) : 2.0;
    const weather = await fetchWeatherSnapshot(lat, lon);
    const catalogMatch = matchPathologyEntry(symptomKey, crop);
    const queryDesc = customSymptom.trim() || catalogMatch.symptomLabel;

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
                    text: `Indian agricultural pathologist. Diagnose this ${crop} leaf/pest photo. Reply ONLY as valid JSON: pathogen, category (Fungal|Bacterial|Viral / Vector|Insect Pest), severity (High|Moderate|Low), biological, organic, threshold, chemicalFallback, phiDays (number), lookAlikeConfusion.`,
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
              return NextResponse.json({
                status: 'live-vision-vllm',
                model: vllmModel,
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
                        text: `You are an Indian ICAR/ANGRAU crop pathologist (${lang === 'te' ? 'reply values in natural Telugu except scientific names' : 'reply in crisp English'}). Crop: ${crop}. Extra farmer note: "${queryDesc}". Weather right now: ${weather?.note || 'Normal'}. Reply ONLY as valid JSON with keys: pathogen, category, severity, biological, organic, threshold, chemicalFallback, phiDays (number), lookAlikeConfusion.`,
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
              return NextResponse.json({
                status: 'live-gemini-vision',
                model: 'gemini-2.5-flash (Vision)',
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

    // 3. Live Groq LPU Pathology & Pest Reasoning (supports ANY crop + ANY free-text symptom)
    const groqKey = getEnvKey('GROQ_API_KEY');
    if (groqKey) {
      for (const model of ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b']) {
        try {
          const langNote =
            lang === 'te'
              ? 'Write all field guidance strings in natural Telugu script (తెలుగు), keeping botanical names/CIBRC active ingredients clear.'
              : 'Write all field guidance concisely in crisp actionable English.';

          const reqPayload: Record<string, unknown> = {
            model,
            temperature: 0.2,
            max_tokens: 1600,
            response_format: { type: 'json_object' },
            messages: [
              {
                role: 'user',
                content: `You are RICE Agri-OS Chief Indian Plant Pathologist & Entomologist (ICAR / ANGRAU / CIBRC / NPOP).
Crop: "${crop}"
Observed Symptom or Pest Query: "${queryDesc}"
Farm Size: ${safeAcres} acres
Weather Right Now: ${weather?.note || 'Check calm morning/evening window'}
${langNote}
Reply ONLY as valid JSON with keys:
- pathogen (string: exact disease or insect scientific + common name)
- category ("Fungal" | "Bacterial" | "Viral / Vector" | "Insect Pest")
- severity ("High" | "Moderate" | "Low")
- biological (string: Level 1 zero-chemical bio-control / traps dose per L)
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
              return NextResponse.json({
                status: 'live-groq',
                model: data?.model || model,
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

    // 4. Complete 16+ ICAR/ANGRAU Atlas Baseline Fallback (Zero Failure)
    return NextResponse.json({
      status: 's4ag-atlas',
      model: 's4ag 16-Protocol IPM Atlas',
      catalogCount: PLANT_PATHOLOGY_CATALOG.length,
      weather,
      plotDoseSummary: buildScaledPlotDose(catalogMatch, safeAcres),
      diagnosis: {
        pathogen: catalogMatch.pathogen,
        category: catalogMatch.category,
        severity: catalogMatch.severityDefault,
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
