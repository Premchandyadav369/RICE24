import { NextRequest, NextResponse } from 'next/server';
import { getEnvKey } from '@/lib/env';

export const dynamic = 'force-dynamic';

/**
 * Live Bilingual Voice-to-Text (EN / తెలుగు) powered by Groq whisper-large-v3-turbo.
 */
export async function POST(req: NextRequest) {
  const groqKey = getEnvKey('GROQ_API_KEY');
  const apInfKey = getEnvKey('AP_LIVING_LABS_INFERENCE_KEY');
  const apInfUrl = (
    getEnvKey('AP_LIVING_LABS_INFERENCE_URL') || 'https://inference-dashboard.ailivinglabs.ap.gov.in/v1'
  ).replace(/\/+$/, '');

  if (!groqKey && !apInfKey) {
    return NextResponse.json({ error: 'No ASR inference key configured.' }, { status: 500 });
  }

  try {
    const incoming = await req.formData();
    const audio = incoming.get('audio');
    const lang = String(incoming.get('lang') || 'en');

    if (!(audio instanceof Blob)) {
      return NextResponse.json({ error: 'Audio recording file is required.' }, { status: 400 });
    }

    const t0 = Date.now();

    if (groqKey) {
      try {
        const forward = new FormData();
        forward.append('file', audio, 'farmer-voice.webm');
        forward.append('model', 'whisper-large-v3-turbo');
        forward.append('response_format', 'json');
        if (lang === 'te' || lang === 'en' || lang === 'hi' || lang === 'ta' || lang === 'kn') {
          forward.append('language', lang);
        }

        const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
          method: 'POST',
          headers: { Authorization: `Bearer ${groqKey}` },
          body: forward,
          signal: AbortSignal.timeout(15000),
        });

        if (res.ok) {
          const data = await res.json();
          const txt = String(data?.text || '').trim();
          if (txt) {
            return NextResponse.json({
              status: 'live-whisper',
              model: 'whisper-large-v3-turbo',
              latencyMs: Date.now() - t0,
              text: txt,
            });
          }
        }
      } catch {
        // Fall through to AP Sovereign Qwen/Qwen3-ASR-1.7B
      }
    }

    if (apInfKey) {
      const forwardAp = new FormData();
      forwardAp.append('file', audio, 'farmer-voice.webm');
      forwardAp.append('model', 'Qwen/Qwen3-ASR-1.7B');
      forwardAp.append('response_format', 'json');
      const apRes = await fetch(`${apInfUrl}/audio/transcriptions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apInfKey}` },
        body: forwardAp,
        signal: AbortSignal.timeout(15000),
      });
      if (apRes.ok) {
        const apData = await apRes.json();
        return NextResponse.json({
          status: 'live-ap-sovereign-asr',
          model: 'Qwen/Qwen3-ASR-1.7B',
          latencyMs: Date.now() - t0,
          text: String(apData?.text || '').trim(),
        });
      }
    }

    return NextResponse.json({ error: 'All configured ASR engines failed.' }, { status: 502 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Audio transcription failed' },
      { status: 500 }
    );
  }
}
