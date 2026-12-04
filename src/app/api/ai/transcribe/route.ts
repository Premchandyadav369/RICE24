import { NextRequest, NextResponse } from 'next/server';
import { getEnvKey } from '@/lib/env';

export const dynamic = 'force-dynamic';

/**
 * Live Bilingual Voice-to-Text (EN / తెలుగు) powered by Groq whisper-large-v3-turbo.
 */
export async function POST(req: NextRequest) {
  const groqKey = getEnvKey('GROQ_API_KEY');
  if (!groqKey) {
    return NextResponse.json({ error: 'GROQ_API_KEY is not configured.' }, { status: 500 });
  }

  try {
    const incoming = await req.formData();
    const audio = incoming.get('audio');
    const lang = String(incoming.get('lang') || 'en');

    if (!(audio instanceof Blob)) {
      return NextResponse.json({ error: 'Audio recording file is required.' }, { status: 400 });
    }

    const forward = new FormData();
    forward.append('file', audio, 'farmer-voice.webm');
    forward.append('model', 'whisper-large-v3-turbo');
    forward.append('response_format', 'json');
    if (lang === 'te' || lang === 'en') {
      forward.append('language', lang);
    }

    const t0 = Date.now();
    const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${groqKey}`,
      },
      body: forward,
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      const txt = await res.text();
      return NextResponse.json(
        { error: `Groq Whisper HTTP ${res.status}`, details: txt },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json({
      status: 'live-whisper',
      model: 'whisper-large-v3-turbo',
      latencyMs: Date.now() - t0,
      text: String(data?.text || '').trim(),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Audio transcription failed' },
      { status: 500 }
    );
  }
}
