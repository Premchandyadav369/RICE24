import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Fallback geolocation using Vercel Edge geo headers or public IP lookup
 * when browser hardware GPS fails/times out on desktop computers.
 */
export async function GET(req: NextRequest) {
  const vLat = req.headers.get('x-vercel-ip-latitude');
  const vLon = req.headers.get('x-vercel-ip-longitude');
  const vCity = req.headers.get('x-vercel-ip-city');
  const vRegion = req.headers.get('x-vercel-ip-country-region');

  if (vLat && vLon) {
    const lat = Number(vLat);
    const lon = Number(vLon);
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      return NextResponse.json({
        source: 'vercel-ip',
        lat,
        lon,
        accuracyM: 3500,
        city: vCity ? decodeURIComponent(vCity) : '',
        region: vRegion || '',
      });
    }
  }

  const forwardedFor = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const isLocal =
    !forwardedFor ||
    forwardedFor === '127.0.0.1' ||
    forwardedFor === '::1' ||
    forwardedFor.startsWith('192.168.') ||
    forwardedFor.startsWith('10.');

  const providers = [
    isLocal ? 'https://ipwho.is/' : `https://ipwho.is/${encodeURIComponent(forwardedFor)}`,
    isLocal ? 'https://ipinfo.io/json' : `https://ipinfo.io/${encodeURIComponent(forwardedFor)}/json`,
    isLocal ? 'https://ipapi.co/json/' : `https://ipapi.co/${encodeURIComponent(forwardedFor)}/json/`,
  ];

  for (const url of providers) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
      if (!res.ok) continue;
      const data = await res.json();
      let lat = Number(data.latitude ?? data.lat);
      let lon = Number(data.longitude ?? data.lon);
      if ((!Number.isFinite(lat) || !Number.isFinite(lon)) && typeof data.loc === 'string') {
        const [la, lo] = data.loc.split(',').map(Number);
        lat = la;
        lon = lo;
      }
      if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) > 0.1) {
        return NextResponse.json({
          source: 'ip-geolocation',
          lat,
          lon,
          accuracyM: 4500,
          city: data.city || '',
          region: data.region || '',
        });
      }
    } catch {
      // try next provider
    }
  }

  return NextResponse.json(
    {
      source: 'default-proving-ground',
      lat: 13.2008,
      lon: 78.7458,
      accuracyM: 5000,
      city: 'Palamaner',
      region: 'Andhra Pradesh',
    },
    { status: 200 }
  );
}
