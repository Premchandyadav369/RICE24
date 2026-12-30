import { NextRequest, NextResponse } from 'next/server';
import { getEnvKey } from '@/lib/env';
import { AP_SOVEREIGN_CHAT_MODELS, stripThinkTags } from '@/lib/ap-living-labs';

export const dynamic = 'force-dynamic';

/**
 * AP Sovereign AI Living Labs Inference Gateway
 * Endpoint: https://inference-dashboard.ailivinglabs.ap.gov.in/v1
 * Supports chat completions (`sarvam-30b`, `google/gemma-4-31B-it`, `Qwen4-35B-A3B`,
 * `openai/qwen3.8-27b`, `qwen3.6-35b-a3b`) and optional Text-to-Speech.
 */
export async function POST(req: NextRequest) {
  const infKey = getEnvKey('AP_LIVING_LABS_INFERENCE_KEY');
  const baseUrl = (
    getEnvKey('AP_LIVING_LABS_INFERENCE_URL') || 'https://inference-dashboard.ailivinglabs.ap.gov.in/v1'
  ).replace(/\/+$/, '');

  if (!infKey) {
    return NextResponse.json(
      { ok: false, error: 'AP_LIVING_LABS_INFERENCE_KEY is not configured.' },
      { status: 500 }
    );
  }

  try {
    const body = (await req.json()) as {
      mode?: 'chat' | 'tts';
      model?: string;
      prompt?: string;
      systemPrompt?: string;
      lang?: string;
    };

    const t0 = Date.now();

    if (body.mode === 'tts') {
      const ttsRes = await fetch(`${baseUrl}/audio/speech`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${infKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: body.model || 'sarvam-30b',
          input: String(body.prompt || 'Namaskaram Raitu'),
          voice: 'alloy',
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!ttsRes.ok) {
        return NextResponse.json(
          { ok: false, error: `TTS HTTP ${ttsRes.status}` },
          { status: ttsRes.status }
        );
      }
      const audioBuf = await ttsRes.arrayBuffer();
      return new NextResponse(audioBuf, {
        status: 200,
        headers: { 'Content-Type': ttsRes.headers.get('content-type') || 'audio/mpeg' },
      });
    }

    const prompt = String(body.prompt || '').trim();
    if (!prompt) {
      return NextResponse.json({ ok: false, error: 'Prompt is required.' }, { status: 400 });
    }

    const requestedModel = String(body.model || 'google/gemma-4-31B-it');
    const selectedModel = AP_SOVEREIGN_CHAT_MODELS.some((m) => m.id === requestedModel)
      ? requestedModel
      : 'google/gemma-4-31B-it';

    const modelsToTry = [
      selectedModel,
      ...AP_SOVEREIGN_CHAT_MODELS.map((m) => m.id).filter((id) => id !== selectedModel),
    ];

    let lastErr = '';
    for (const candidate of modelsToTry.slice(0, 3)) {
      try {
        const res = await fetch(`${baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${infKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: candidate,
            temperature: 0.25,
            max_tokens: 900,
            messages: [
              {
                role: 'system',
                content:
                  body.systemPrompt ||
                  'You are RICE Sovereign AP Agri-OS Agronomist. Give clear, concise Markdown bullet guidance grounded in ICAR, FAO-56 ET0, and AP mandal agriculture.',
              },
              { role: 'user', content: prompt },
            ],
          }),
          signal: AbortSignal.timeout(20000),
        });

        if (res.ok) {
          const data = await res.json();
          const raw = String(data?.choices?.[0]?.message?.content || '');
          const cleaned = stripThinkTags(raw);
          const answer = cleaned || raw.trim();
          if (answer) {
            return NextResponse.json({
              ok: true,
              provider: 'AP Sovereign AI Inference Gateway',
              model: data?.model || candidate,
              latencyMs: Date.now() - t0,
              usage: data?.usage || null,
              answer,
            });
          }
        } else {
          lastErr = `${candidate} HTTP ${res.status}`;
        }
      } catch (e) {
        lastErr = e instanceof Error ? e.message : 'Timeout';
      }
    }

    return NextResponse.json(
      { ok: false, error: lastErr || 'All AP Sovereign models unavailable.' },
      { status: 502 }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Inference failure' },
      { status: 500 }
    );
  }
}
