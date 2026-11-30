import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const fromLat = Number(searchParams.get('fromLat') || '13.5503');
  const fromLon = Number(searchParams.get('fromLon') || '78.5029');
  const toLat = Number(searchParams.get('toLat') || '13.6288');
  const toLon = Number(searchParams.get('toLon') || '79.4192');

  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${fromLon},${fromLat};${toLon},${toLat}?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
    if (!res.ok) throw new Error(`OSRM HTTP ${res.status}`);

    const data = await res.json();
    const route = data.routes?.[0];
    if (!route) throw new Error('No OSRM route found');

    const distanceKm = Number((route.distance / 1000).toFixed(1));
    const durationMin = Math.round(route.duration / 60);
    const coordinates: [number, number][] = (route.geometry?.coordinates || []).map(
      ([lon, lat]: [number, number]) => [lat, lon]
    );
    const haulageCostPerQ = Math.max(35, Math.round(25 + distanceKm * 1.9));

    return NextResponse.json({
      status: 'live',
      source: 'OSRM Driving Router (No Key)',
      distanceKm,
      durationMin,
      haulageCostPerQ,
      coordinates,
    });
  } catch {
    const straightKm = haversineKm(fromLat, fromLon, toLat, toLon);
    const roadKm = Number((straightKm * 1.24).toFixed(1));
    const durationMin = Math.round(roadKm * 1.5);
    const haulageCostPerQ = Math.max(35, Math.round(25 + roadKm * 1.9));

    return NextResponse.json({
      status: 'fallback',
      source: 'Geodesic Road Estimate',
      distanceKm: roadKm,
      durationMin,
      haulageCostPerQ,
      coordinates: [
        [fromLat, fromLon],
        [toLat, toLon],
      ],
    });
  }
}
