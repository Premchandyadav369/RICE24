import { NextResponse } from 'next/server';
import { getEnvKey } from '@/lib/env';
import { callRiceRpc, getSupabaseConfig } from '@/lib/supabase-rice';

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
  const apInfKey = getEnvKey('AP_LIVING_LABS_INFERENCE_KEY');
  const apInfUrl = (getEnvKey('AP_LIVING_LABS_INFERENCE_URL') || 'https://inference-dashboard.ailivinglabs.ap.gov.in/v1').replace(/\/+$/, '');
  const apDlKey = getEnvKey('AP_LIVING_LABS_API_KEY');
  const supaCfg = getSupabaseConfig();

  const [groqOk, owmOk, apInfOk, supaState] = await Promise.all([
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
    apInfKey
      ? fetch(`${apInfUrl}/models`, {
          headers: { Authorization: `Bearer ${apInfKey}` },
          signal: AbortSignal.timeout(4000),
        })
          .then((r) => (r.ok ? 'live' : `http-${r.status}`))
          .catch(() => 'network-error')
      : Promise.resolve('missing'),
    supaCfg.configured
      ? callRiceRpc<{ chambers?: unknown[] }>('rice_get_state', {}, 3500)
      : Promise.resolve(null),
  ]);

  return NextResponse.json({
    groq: { configured: Boolean(groqKey), status: groqOk },
    apSovereignInference: { configured: Boolean(apInfKey), status: apInfOk },
    apDataLake: { configured: Boolean(apDlKey) },
    openweather: { configured: Boolean(owmKey), status: owmOk },
    googleMaps: { configured: Boolean(gMapsKey) },
    dataGovIn: { configured: Boolean(ogdKey) },
    supabase: {
      configured: supaCfg.configured,
      writeReady: supaCfg.writeConfigured,
      status: supaState ? 'live' : supaCfg.configured ? 'unreachable' : 'missing',
      region: 'ap-south-1',
      chambersCount: Array.isArray(supaState?.chambers) ? supaState.chambers.length : 0,
    },
    timestamp: new Date().toISOString(),
  });
}
