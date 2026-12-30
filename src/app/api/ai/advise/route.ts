import { NextRequest, NextResponse } from 'next/server';
import { getAiLanguageInstruction, isAppLang, type AppLang } from '@/lib/i18n';
import { getEnvKey } from '@/lib/env';

export const dynamic = 'force-dynamic';

const ALLOWED_GROQ_MODELS = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'] as const;

async function fetchQuickWeatherNote(lat?: number, lon?: number): Promise<string> {
  if (typeof lat !== 'number' || typeof lon !== 'number') return '';
  const owmKey = getEnvKey('OPENWEATHER_API_KEY');
  if (owmKey) {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${encodeURIComponent(owmKey)}`,
        { signal: AbortSignal.timeout(3000) }
      );
      if (res.ok) {
        const d = await res.json();
        const t = d?.main?.temp;
        const rh = d?.main?.humidity;
        const wKmh = typeof d?.wind?.speed === 'number' ? +(d.wind.speed * 3.6).toFixed(1) : null;
        const desc = d?.weather?.[0]?.description;
        return `Live OpenWeather Station (${d?.name || 'Plot'}): ${t}°C, RH ${rh}%, Wind ${wKmh} km/h, Sky=${desc}.`;
      }
    } catch {
      // fall through to Open-Meteo
    }
  }
  try {
    const omRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=Asia%2FKolkata`,
      { signal: AbortSignal.timeout(3000) }
    );
    if (omRes.ok) {
      const om = await omRes.json();
      const c = om?.current || {};
      return `Live Open-Meteo Microclimate (${lat.toFixed(2)}, ${lon.toFixed(2)}): ${c.temperature_2m ?? 28}°C, RH ${c.relative_humidity_2m ?? 65}%, Wind ${c.wind_speed_10m ?? 9} km/h.`;
    }
  } catch {
    // ignore
  }
  return '';
}

/**
 * Live Bilingual (EN / TE) AI Agronomist Advisory endpoint backed by Groq LPU + Live OpenWeather context.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      question,
      model = 'openai/gpt-oss-120b',
      lang = 'en',
      plot,
    } = body as {
      question?: string;
      model?: string;
      lang?: AppLang;
      plot?: {
        hubName?: string;
        state?: string;
        lat?: number;
        lon?: number;
        crop?: string;
        acres?: number;
        soilType?: string;
        soilPh?: number;
        modalPricePerQ?: number;
        et0MmDay?: number;
        rain5dMm?: number;
      };
    };

    if (!question || typeof question !== 'string' || question.trim().length < 3) {
      return NextResponse.json({ error: 'Please enter an agronomy question.' }, { status: 400 });
    }

    const groqKey = getEnvKey('GROQ_API_KEY');
    const geminiKey = getEnvKey('GEMINI_API_KEY');
    const selectedModel = ALLOWED_GROQ_MODELS.includes(model as (typeof ALLOWED_GROQ_MODELS)[number])
      ? model
      : 'openai/gpt-oss-120b';

    const modelsToTry = [selectedModel, ...ALLOWED_GROQ_MODELS.filter((m) => m !== selectedModel)];
    const latNum = Number(plot?.lat);
    const lonNum = Number(plot?.lon);
    const liveWeatherNote = await fetchQuickWeatherNote(
      Number.isFinite(latNum) ? latNum : 13.2008,
      Number.isFinite(lonNum) ? lonNum : 78.7458
    );

    const plotSummary = plot
      ? `Plot Context: Hub=${plot.hubName}, State=${plot.state}, Crop=${plot.crop}, Acres=${plot.acres}, Soil=${plot.soilType} (pH ${plot.soilPh}), Mandi Modal Price=₹${plot.modalPricePerQ}/q, ET0=${plot.et0MmDay} mm/day, 5d Rain=${plot.rain5dMm} mm. ${liveWeatherNote}`
      : `General Indian smallholder farm. ${liveWeatherNote}`;

    const safeLang: AppLang = isAppLang(lang) ? lang : 'en';
    const langInstruction = `${getAiLanguageInstruction(safeLang)} Use exact numbers, ICAR/s4ag protocols, PHI safety days, and actionable next steps.`;

    const t0 = Date.now();
    let lastErr = '';

    if (groqKey) {
      for (const candidateModel of modelsToTry) {
        try {
          const isReasoningModel = candidateModel.startsWith('openai/gpt-oss');
          const payload: Record<string, unknown> = {
            model: candidateModel,
            temperature: 0.25,
            max_tokens: 1600,
            messages: [
              {
                role: 'system',
                content: `You are RICE Agri-OS Chief Agronomist for Indian smallholder farmers. ${langInstruction} Format answers cleanly in structured Markdown: open with a 1-sentence **Direct Verdict**, then 3-4 concise bullet points (\`- **Action**: details with exact ₹/units/days\`). Avoid AI fluff ("Certainly!", "unlock", "seamless", "empower", "holistic") or prose em-dashes; write plainly and specifically.`,
              },
              {
                role: 'user',
                content: `${plotSummary}\n\nFarmer Question: ${question.trim()}`,
              },
            ],
          };
          if (isReasoningModel) {
            payload.reasoning_effort = 'low';
            payload.reasoning_format = 'hidden';
          }

          const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${groqKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(15000),
          });

          if (res.ok) {
            const data = await res.json();
            const rawAnswer = data?.choices?.[0]?.message?.content?.trim();
            const answer = rawAnswer ? rawAnswer.replace(/<think>[\s\S]*?<\/think>/gi, '').trim() : '';
            if (answer) {
              return NextResponse.json({
                status: 'live-groq',
                provider: 'Groq Cloud LPU',
                modelUsed: data?.model || candidateModel,
                latencyMs: Date.now() - t0,
                weatherGrounded: Boolean(liveWeatherNote),
                answer,
              });
            }
            lastErr = `${candidateModel} returned empty content`;
          } else {
            lastErr = `${candidateModel} HTTP ${res.status}`;
          }
        } catch (e) {
          lastErr = e instanceof Error ? e.message : 'Request timed out';
        }
      }
    }

    if (geminiKey) {
      try {
        const gRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `You are RICE Agri-OS Chief Agronomist for Indian smallholder farmers. ${langInstruction}\n\n${plotSummary}\n\nFarmer Question: ${question.trim()}`,
                    },
                  ],
                },
              ],
              generationConfig: { temperature: 0.25, maxOutputTokens: 900 },
            }),
            signal: AbortSignal.timeout(10000),
          }
        );
        if (gRes.ok) {
          const gJson = await gRes.json();
          const answer = gJson?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (answer) {
            return NextResponse.json({
              status: 'live-gemini',
              provider: 'Google Gemini Flash',
              modelUsed: 'gemini-2.5-flash',
              latencyMs: Date.now() - t0,
              weatherGrounded: Boolean(liveWeatherNote),
              answer,
            });
          }
        }
      } catch (e) {
        lastErr = e instanceof Error ? e.message : lastErr;
      }
    }

    const apInfKey = getEnvKey('AP_LIVING_LABS_INFERENCE_KEY');
    const apInfUrl = (
      getEnvKey('AP_LIVING_LABS_INFERENCE_URL') || 'https://inference-dashboard.ailivinglabs.ap.gov.in/v1'
    ).replace(/\/+$/, '');

    if (apInfKey) {
      for (const apModel of ['google/gemma-4-31B-it', 'sarvam-30b', 'Qwen4-35B-A3B']) {
        try {
          const apRes = await fetch(`${apInfUrl}/chat/completions`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${apInfKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: apModel,
              temperature: 0.25,
              max_tokens: 900,
              messages: [
                {
                  role: 'system',
                  content: `You are RICE Agri-OS Chief Agronomist for Indian smallholder farmers. ${langInstruction} Format answers cleanly in Markdown.`,
                },
                {
                  role: 'user',
                  content: `${plotSummary}\n\nFarmer Question: ${question.trim()}`,
                },
              ],
            }),
            signal: AbortSignal.timeout(18000),
          });
          if (apRes.ok) {
            const apJson = await apRes.json();
            const raw = String(apJson?.choices?.[0]?.message?.content || '');
            const answer = raw.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
            if (answer) {
              return NextResponse.json({
                status: 'live-ap-sovereign',
                provider: 'AP Sovereign AI Gateway',
                modelUsed: apJson?.model || apModel,
                latencyMs: Date.now() - t0,
                weatherGrounded: Boolean(liveWeatherNote),
                answer,
              });
            }
          }
        } catch (e) {
          lastErr = e instanceof Error ? e.message : lastErr;
        }
      }
    }

    const hubLabel = plot?.hubName || 'India';
    const cropLabel = plot?.crop || 'Crop';
    const weatherBrief = liveWeatherNote || 'Monitor root-zone moisture before irrigating.';
    const fallbackByLang: Record<AppLang, string> = {
      en: `RICE Agronomist Guidance (${hubLabel} · ${cropLabel}): ${weatherBrief} Prioritize ICAR soil-test NPK balancing, evening low-drift foliar biological sprays (Pseudomonas / Neem 1500 ppm), and compare net mandi profit after transport & commission before dispatch.`,
      te: `RICE సలహా (${hubLabel} — ${cropLabel}): ${liveWeatherNote || 'వాతావరణం సాధారణంగా ఉంది.'} పంటకు అవసరం మేరకు డ్రిప్ నీటిపారుదల, నీమ్ ఆయిల్ / ట్రైకోడెర్మా బయో నియంత్రణ, మరియు సమీప రైతు సేవా కేంద్రంలో భూసార పరీక్ష ద్వారా ఎరువులు వాడండి.`,
      hi: `RICE कृषि सलाह (${hubLabel} · ${cropLabel}): ${liveWeatherNote || 'सिंचाई से पहले मिट्टी की नमी जांचें।'} ICAR मिट्टी जांच के अनुसार संतुलित NPK, शाम को नीम/ट्राइकोडर्मा जैविक छिड़काव और मंडी शुद्ध लाभ तुलना करें।`,
      ta: `RICE வேளாண் ஆலோசனை (${hubLabel} · ${cropLabel}): ${liveWeatherNote || 'நீர்ப்பாசனத்திற்கு முன் ஈரப்பதத்தைச் சரிபார்க்கவும்.'} மண் பரிசோதனைப்படி NPK உரம், மாலையில் வேப்ப எண்ணெய்/டிரைக்கோடெர்மா உயிர் கட்டுப்பாடு மற்றும் மண்டி நிகர லாபத்தை ஒப்பிடவும்.`,
      kn: `RICE ಕೃಷಿ ಸಲಹೆ (${hubLabel} · ${cropLabel}): ${liveWeatherNote || 'ನೀರಾವರಿ ಮುನ್ನ ಮಣ್ಣಿನ ತೇವಾಂಶ ಪರಿಶೀಲಿಸಿ.'} ಮಣ್ಣು ಪರೀಕ್ಷೆಯಂತೆ NPK ಸಮತೋಲನ, ಸಂಜೆ ಬೇವಿನ ಎಣ್ಣೆ/ಟ್ರೈಕೋಡರ್ಮಾ ಜೈವಿಕ ಸಿಂಪಡಣೆ ಮತ್ತು ಮಂಡಿ ನಿವ್ವಳ ಲಾಭ ಹೋಲಿಸಿ.`,
    };
    const fallbackAnswer = fallbackByLang[safeLang];

    return NextResponse.json({
      status: 's4ag-deterministic',
      provider: 's4ag Deterministic Agronomist',
      modelUsed: 'icar-fao56-fallback',
      latencyMs: Date.now() - t0,
      weatherGrounded: Boolean(liveWeatherNote),
      warning: lastErr || 'Using offline ICAR agronomic guidance',
      answer: fallbackAnswer,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unexpected AI error' },
      { status: 500 }
    );
  }
}
