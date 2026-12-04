import { NextResponse } from 'next/server';
import { getEnvKey } from '@/lib/env';

export const dynamic = 'force-dynamic';

/**
 * Live diagnostic endpoint to verify Vercel / local environment variables & key health
 * without exposing secret values.
 */
export async function GET() {
  const groqKey = getEnvKey('GROQ_API_KEY');
  const owmKey = getEnvKey('OPENWEATHER_API_KEY');
  const gMapsKey = getEnvKey('GOOGLE_MAPS_API_KEY') || getEnvKey('NEXT_PUBLIC_GOOGLE_MAPS_API_KEY');
  const ogdKey = getEnvKey('DATA_GOV_IN_API_KEY') || getEnvKey('DATA_GOV_API_KEY');

  const [groqOk, owmOk] = await Promise.all([
    groqKey
      ? fetch('https://api.groq.com/openai/v1/models', {
          headers: { Authorization: `Bearer ${groqKey}` },
          signal: AbortSignal.timeout(4000),
        })
          .then((r) => (r.ok ? 'live' : `http-${r.status}`))
          .catch(() => 'network-error')
      : Promise.resolve('missing'),
    owmKey
      ? fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=13.2008&lon=78.7458&units=metric&appid=${encodeURIComponent(owmKey)}`,
          { signal: AbortSignal.timeout(4000) }
        )
          .then((r) => (r.ok ? 'live' : `http-${r.status}`))
          .catch(() => 'network-error')
      : Promise.resolve('missing'),
  ]);

  return NextResponse.json({
    groq: { configured: Boolean(groqKey), status: groqOk },
    openweather: { configured: Boolean(owmKey), status: owmOk },
    googleMaps: { configured: Boolean(gMapsKey) },
    dataGovIn: { configured: Boolean(ogdKey) },
    timestamp: new Date().toISOString(),
  });
}
