import { NextRequest, NextResponse } from 'next/server';
import { getEnvKey } from '@/lib/env';

export const dynamic = 'force-dynamic';

/**
 * Server-side proxy for Places API (New) Text Search (avoids CF1 CORS restrictions).
 * Docs: https://developers.google.com/maps/documentation/places/web-service/text-search?utm_campaign=gmp_git_agentskills_v1
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { textQuery, lat, lon, languageCode = 'en' } = body as {
      textQuery?: string;
      lat?: number;
      lon?: number;
      languageCode?: string;
    };

    const apiKey =
      getEnvKey('GOOGLE_MAPS_API_KEY') ||
      getEnvKey('NEXT_PUBLIC_GOOGLE_MAPS_API_KEY') ||
      (req.headers.get('x-demo-maps-key') || '').trim();

    if (!apiKey) {
      return NextResponse.json(
        {
          error: 'Google Maps API key is not configured on the server.',
          requiresKey: true,
        },
        { status: 400 }
      );
    }

    if (!textQuery || typeof textQuery !== 'string') {
      return NextResponse.json({ error: 'textQuery is required' }, { status: 400 });
    }

    const payload: Record<string, unknown> = {
      textQuery,
      regionCode: 'IN',
      languageCode,
      maxResultCount: 8,
    };

    if (typeof lat === 'number' && typeof lon === 'number') {
      payload.locationBias = {
        circle: {
          center: { latitude: lat, longitude: lon },
          radius: 40000.0,
        },
      };
    }

    const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask':
          'places.id,places.displayName,places.formattedAddress,places.location,places.googleMapsUri',
        'X-Goog-Maps-Solution-ID': 'gmp_git_agentskills_v1',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.error?.message || 'Places API (New) request failed', details: data },
        { status: res.status }
      );
    }

    return NextResponse.json({ places: data.places ?? [] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unexpected Places proxy error' },
      { status: 500 }
    );
  }
}
