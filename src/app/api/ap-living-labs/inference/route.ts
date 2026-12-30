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
      mode?: 'chat' | 'tts' | 'ocr';
      model?: string;
      prompt?: string;
      systemPrompt?: string;
      lang?: string;
      imageDataUrl?: string;
      docType?: 'shc' | 'patta';
    };

    const t0 = Date.now();

    if (body.mode === 'ocr') {
      const imageUrl = String(body.imageDataUrl || '').trim();
      if (!imageUrl.startsWith('data:image/')) {
        return NextResponse.json(
          { ok: false, error: 'Valid base64 imageDataUrl (data:image/...) is required for Indic OCR.' },
          { status: 400 }
        );
      }

      const docHint =
        body.docType === 'patta'
          ? 'Extract Patta / 1B / ROR survey number, village/mandal, district, khata number, and extent in acres clearly.'
          : 'Extract ICAR Soil Health Card text and return exact values on clean lines in this exact format where visible:\npH: <num> | EC (dS/m): <num> | Organic Carbon (OC): <num>%\nAvailable Nitrogen (N): <num> kg/ha | Phosphorus (P): <num> kg/ha | Potassium (K): <num> kg/ha\nZinc (Zn): <num> ppm | Boron (B): <num> ppm\nInclude only readable values plus any farmer/sample ID line.';

      let ocrErr = '';
      for (const ocrModel of ['indic-ocr', 'google/gemma-4-31B-it', 'Qwen4-35B-A3B']) {
        try {
          const ocrRes = await fetch(`${baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${infKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: ocrModel,
              temperature: 0.1,
              max_tokens: 650,
              messages: [
                {
                  role: 'user',
                  content: [
                    { type: 'text', text: docHint },
                    { type: 'image_url', image_url: { url: imageUrl } },
                  ],
                },
              ],
            }),
            signal: AbortSignal.timeout(22000),
          });

          if (ocrRes.ok) {
            const data = await ocrRes.json();
            const raw = String(data?.choices?.[0]?.message?.content || '');
            const answer = stripThinkTags(raw) || raw.trim();
            if (answer) {
              return NextResponse.json({
                ok: true,
                mode: 'ocr',
                provider: 'AP Sovereign Indic-OCR Gateway',
                model: data?.model || ocrModel,
                latencyMs: Date.now() - t0,
                answer,
              });
            }
          } else {
            ocrErr = `${ocrModel} HTTP ${ocrRes.status}`;
          }
        } catch (err) {
          ocrErr = err instanceof Error ? err.message : 'OCR timeout';
        }
      }

      return NextResponse.json(
        { ok: false, error: ocrErr || 'Sovereign OCR models unavailable for this image.' },
        { status: 502 }
      );
    }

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
