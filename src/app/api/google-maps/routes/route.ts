import { NextRequest, NextResponse } from 'next/server';
import { getEnvKey } from '@/lib/env';

export const dynamic = 'force-dynamic';

/**
 * Server-side proxy for Routes API v2 computeRoutes (replaces legacy DirectionsService).
 * Docs: https://developers.google.com/maps/documentation/routes/compute_route_directions?utm_campaign=gmp_git_agentskills_v1
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { originLat, originLng, destLat, destLng, languageCode = 'en' } = body as {
      originLat?: number;
      originLng?: number;
      destLat?: number;
      destLng?: number;
      languageCode?: string;
    };

    const apiKey =
      getEnvKey('GOOGLE_MAPS_API_KEY') ||
      getEnvKey('NEXT_PUBLIC_GOOGLE_MAPS_API_KEY') ||
      (req.headers.get('x-demo-maps-key') || '').trim();

    if (!apiKey) {
      return NextResponse.json(
        { error: 'Google Maps API key is not configured.', requiresKey: true },
        { status: 400 }
      );
    }

    if (
      typeof originLat !== 'number' ||
      typeof originLng !== 'number' ||
      typeof destLat !== 'number' ||
      typeof destLng !== 'number'
    ) {
      return NextResponse.json(
        { error: 'Valid originLat, originLng, destLat, destLng coordinates are required.' },
        { status: 400 }
      );
    }

    const res = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters,routes.polyline.geoJsonLinestring',
        'X-Goog-Maps-Solution-ID': 'gmp_git_agentskills_v1',
      },
      body: JSON.stringify({
        origin: { location: { latLng: { latitude: originLat, longitude: originLng } } },
        destination: { location: { latLng: { latitude: destLat, longitude: destLng } } },
        travelMode: 'DRIVE',
        routingPreference: 'TRAFFIC_AWARE',
        polylineEncoding: 'GEO_JSON_LINESTRING',
        languageCode,
        units: 'METRIC',
      }),
      signal: AbortSignal.timeout(10000),
    });

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.error?.message || 'Routes API request failed', details: data },
        { status: res.status }
      );
    }

    const route = data?.routes?.[0];
    if (!route) {
      return NextResponse.json({ error: 'No drivable route returned' }, { status: 404 });
    }

    return NextResponse.json({
      distanceMeters: route.distanceMeters,
      duration: route.duration,
      coordinates: route.polyline?.geoJsonLinestring?.coordinates ?? [],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unexpected Routes proxy error' },
      { status: 500 }
    );
  }
}
