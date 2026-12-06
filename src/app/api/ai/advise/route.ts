import { NextRequest, NextResponse } from 'next/server';
import { getEnvKey } from '@/lib/env';

export const dynamic = 'force-dynamic';

const ALLOWED_GROQ_MODELS = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'] as const;

async function fetchQuickWeatherNote(lat?: number, lon?: number): Promise<string> {
  const owmKey = getEnvKey('OPENWEATHER_API_KEY');
  if (!owmKey || typeof lat !== 'number' || typeof lon !== 'number') return '';
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${encodeURIComponent(owmKey)}`,
      { signal: AbortSignal.timeout(3000) }
    );
    if (!res.ok) return '';
    const d = await res.json();
    const t = d?.main?.temp;
    const rh = d?.main?.humidity;
    const wKmh = typeof d?.wind?.speed === 'number' ? +(d.wind.speed * 3.6).toFixed(1) : null;
    const desc = d?.weather?.[0]?.description;
    return `Live OpenWeather Station (${d?.name || 'Plot'}): ${t}°C, RH ${rh}%, Wind ${wKmh} km/h, Sky=${desc}.`;
  } catch {
    return '';
  }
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
      lang?: 'en' | 'te';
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
    if (!groqKey) {
      return NextResponse.json(
        { error: 'GROQ_API_KEY is missing from environment variables.' },
        { status: 500 }
      );
    }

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

    const langInstruction =
      lang === 'te'
        ? 'Respond concisely in natural Telugu script (తెలుగు) using exact numbers, ICAR/ANGRAU safe biological/IPM steps, and actionable guidance.'
        : 'Respond concisely in crisp English using exact numbers, ICAR/s4ag protocols, PHI safety days, and actionable next steps.';

    const t0 = Date.now();
    let lastErr = '';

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
              content: `You are RICE Agri-OS Chief Agronomist for Indian smallholder farmers. ${langInstruction}`,
            },
            {
              role: 'user',
              content: `${plotSummary}\n\nFarmer Question: ${question.trim()}`,
            },
          ],
        };
        if (isReasoningModel) {
          payload.reasoning_effort = 'low';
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
          const answer = data?.choices?.[0]?.message?.content?.trim();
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

    return NextResponse.json({ error: `Groq unavailable (${lastErr}). Check GROQ_API_KEY.` }, { status: 502 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unexpected AI error' },
      { status: 500 }
    );
  }
}
