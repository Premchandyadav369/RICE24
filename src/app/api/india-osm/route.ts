import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get('lat') || '13.5503');
  const lon = Number(searchParams.get('lon') || '78.5029');
  const radius = Math.min(Number(searchParams.get('radius') || '25000'), 45000);

  const query = `
    [out:json][timeout:12];
    (
      node["amenity"="marketplace"](around:${radius},${lat},${lon});
      way["amenity"="marketplace"](around:${radius},${lat},${lon});
      node["building"="warehouse"](around:${radius},${lat},${lon});
      way["building"="warehouse"](around:${radius},${lat},${lon});
      node["shop"="agrarian"](around:${radius},${lat},${lon});
      node["waterway"="dam"](around:${radius},${lat},${lon});
      way["natural"="water"](around:${radius},${lat},${lon});
    );
    out center 40;
  `;

  try {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `data=${encodeURIComponent(query)}`,
      signal: AbortSignal.timeout(12000),
    });

    if (!res.ok) {
      throw new Error(`Overpass HTTP ${res.status}`);
    }

    const data = await res.json();
    const elements = Array.isArray(data.elements) ? data.elements : [];

    const pois = elements
      .map((el: any) => {
        const pLat = el.lat ?? el.center?.lat;
        const pLon = el.lon ?? el.center?.lon;
        if (typeof pLat !== 'number' || typeof pLon !== 'number') return null;
        const tags = el.tags || {};
        let category: 'marketplace' | 'warehouse' | 'agrarian' | 'water' = 'marketplace';
        if (tags.building === 'warehouse') category = 'warehouse';
        else if (tags.shop === 'agrarian') category = 'agrarian';
        else if (tags.natural === 'water' || tags.waterway === 'dam') category = 'water';

        return {
          id: `${el.type}-${el.id}`,
          name: tags.name || tags['name:en'] || `${category.charAt(0).toUpperCase() + category.slice(1)} Node`,
          category,
          lat: pLat,
          lon: pLon,
          tags,
        };
      })
      .filter(Boolean)
      .slice(0, 40);

    return NextResponse.json({
      status: 'live',
      source: 'OpenStreetMap Overpass API',
      center: { lat, lon },
      count: pois.length,
      pois,
    });
  } catch (err) {
    return NextResponse.json({
      status: 'rate_limited',
      source: 'OpenStreetMap Overpass API',
      error: err instanceof Error ? err.message : 'Overpass timeout',
      center: { lat, lon },
      count: 0,
      pois: [],
    });
  }
}
