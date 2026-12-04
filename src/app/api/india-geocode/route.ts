import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function classifyIcarZone(lat: number, lon: number) {
  if (lat > 30.5 && lon > 76) {
    return {
      zone: 'Western Himalayan Region',
      soilOrder: 'Mountain & Sub-Montane Loam',
      micronutrientAlert: 'Low Boron & Zinc on terraced slopes; apply 10 kg/ha Borax + FYM.',
      kharif: ['Maize', 'Basmati Paddy', 'Apple/Stone Fruit'],
      rabi: ['Wheat', 'Mustard', 'Peas'],
    };
  }
  if (lat >= 24 && lat <= 31 && lon >= 73 && lon <= 84) {
    return {
      zone: 'Indo-Gangetic Plains (Trans / Upper / Middle)',
      soilOrder: 'Fertile Alluvial (Inceptisol)',
      micronutrientAlert: 'Widespread Zinc & Sulphur deficiency in rice-wheat belt; apply ZnSO₄ 25 kg/ha.',
      kharif: ['Paddy', 'Maize', 'Sugarcane'],
      rabi: ['Wheat', 'Mustard', 'Potato'],
    };
  }
  if (lat >= 23 && lon >= 88) {
    return {
      zone: 'Eastern Himalayan & Lower Gangetic',
      soilOrder: 'Acidic Alluvial / Red-Yellow',
      micronutrientAlert: 'Acidic pH (<5.8) locks Phosphorus & Molybdenum; apply Agricultural Lime + PSB.',
      kharif: ['Sali Paddy', 'Ginger', 'Jute'],
      rabi: ['Mustard', 'Potato', 'Vegetables'],
    };
  }
  if (lat >= 23 && lon < 74) {
    return {
      zone: 'Western Dry & Gujarat Plains',
      soilOrder: 'Arid Sandy / Goradu Loam',
      micronutrientAlert: 'High pH (>7.8) & Iron/Zinc chlorosis; apply Gypsum + chelated Fe/Zn.',
      kharif: ['Pearl Millet (Bajra)', 'Groundnut', 'Cluster Bean'],
      rabi: ['Cumin', 'Mustard', 'Wheat'],
    };
  }
  if (lat >= 11 && lat <= 16 && lon >= 77 && lon <= 80.5) {
    return {
      zone: 'Southern Plateau & Hills (Chittoor / Palamaner Belt)',
      soilOrder: 'Red Sandy Loam (Alfisol)',
      micronutrientAlert: 'Low Organic Carbon (<0.45%), Zinc & Boron gaps; apply 2t/ac Vermicompost + ZnSO₄ + Borax.',
      kharif: ['Tomato (Hybrid)', 'Groundnut (Kadiri-6)', 'Finger Millet (Ragi)'],
      rabi: ['Bengal Gram', 'Maize', 'Chilli / Vegetables'],
    };
  }
  return {
    zone: 'Central / Deccan Plateau & Coastal Plains',
    soilOrder: 'Black Vertisol / Coastal Alluvial',
    micronutrientAlert: 'Monitor Sulphur & Zinc in oilseed-pulse rotations; add Gypsum 200 kg/ha.',
    kharif: ['Cotton', 'Soybean', 'Paddy', 'Tur (Red Gram)'],
    rabi: ['Chickpea', 'Rabi Sorghum', 'Sesame'],
  };
}

function parseAddressString(formatted: string) {
  const parts = formatted
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  let postcode = '';
  for (const part of parts) {
    const m = part.match(/\b\d{6}\b/);
    if (m) postcode = m[0];
  }
  const clean = parts.filter((p) => p.toLowerCase() !== 'india' && !/^\d{6}$/.test(p));
  const locality = clean[0] || '';
  const stateRaw = clean.length >= 2 ? clean[clean.length - 1].replace(/\b\d{6}\b/g, '').trim() : 'India';
  const district = clean.length >= 3 ? clean[clean.length - 2] : clean[1] || '';
  return { locality, district, state: stateRaw || 'India', postcode };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').trim();
  const latParam = searchParams.get('lat');
  const lonParam = searchParams.get('lon');
  const gMapsKey = process.env.GOOGLE_MAPS_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

  const hasCoords = latParam !== null && lonParam !== null && Number.isFinite(Number(latParam)) && Number.isFinite(Number(lonParam));

  let lat = hasCoords ? Number(latParam) : 13.2008;
  let lon = hasCoords ? Number(lonParam) : 78.7458;
  let displayName = hasCoords ? `${lat.toFixed(4)}° N, ${lon.toFixed(4)}° E` : 'Palamaner, Chittoor, Andhra Pradesh, 517408, India';
  let locality = hasCoords ? `Point ${lat.toFixed(3)}°N` : 'Palamaner';
  let district = hasCoords ? '' : 'Chittoor';
  let state = hasCoords ? 'India' : 'Andhra Pradesh';
  let postcode = hasCoords ? '' : '517408';
  let geocodeProvider = 'coordinate-baseline';

  // MODE 1: REVERSE GEOCODE BY LAT/LON (never falsely label remote coords as Palamaner)
  if (hasCoords) {
    let resolved = false;

    // 1A: BigDataCloud zero-key reliable reverse geocode (never throttles cloud server IPs)
    try {
      const bdcUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
      const bdcRes = await fetch(bdcUrl, { signal: AbortSignal.timeout(5500) });
      if (bdcRes.ok) {
        const bdc = await bdcRes.json();
        if (bdc.locality || bdc.city || bdc.principalSubdivision) {
          locality = bdc.locality || bdc.city || locality;
          state = bdc.principalSubdivision || state;
          const adminArr = Array.isArray(bdc?.localityInfo?.administrative) ? bdc.localityInfo.administrative : [];
          const distEntry = adminArr.find((a: any) => a?.adminLevel === 5 || a?.adminLevel === 6);
          district = distEntry?.name || bdc.city || '';
          postcode = bdc.postcode || '';
          displayName = [locality, district !== locality ? district : '', state, bdc.countryName || 'India']
            .filter(Boolean)
            .join(', ');
          geocodeProvider = 'BigDataCloud Reverse';
          resolved = true;
        }
      }
    } catch {
      // continue to Nominatim
    }

    // 1B: Nominatim zoom=18 for finer village/hamlet/postcode detail
    try {
      const revUrl = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=jsonv2&addressdetails=1&zoom=18`;
      const revRes = await fetch(revUrl, {
        headers: { 'User-Agent': 'RICE-AgriTech-Platform/1.0 (contact@ricebharat.in)' },
        signal: AbortSignal.timeout(5500),
      });
      if (revRes.ok) {
        const revData = await revRes.json();
        const addr = revData?.address || {};
        if (addr.village || addr.hamlet || addr.town || addr.city || addr.suburb || addr.state) {
          locality =
            addr.village ||
            addr.hamlet ||
            addr.suburb ||
            addr.town ||
            addr.city ||
            addr.county ||
            locality;
          district = addr.state_district || addr.county || addr.city || district;
          state = addr.state || state;
          postcode = addr.postcode || postcode;
          displayName =
            revData.display_name ||
            [locality, district, state, postcode].filter(Boolean).join(', ');
          geocodeProvider = 'OSM Nominatim Reverse';
          resolved = true;
        }
      }
    } catch {
      // keep BigDataCloud result if any
    }

    // 1C: Google Geocoding API fallback if still generic
    if (!resolved && gMapsKey) {
      try {
        const ggUrl = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lon}&key=${encodeURIComponent(gMapsKey)}`;
        const ggRes = await fetch(ggUrl, { signal: AbortSignal.timeout(5500) });
        if (ggRes.ok) {
          const gg = await ggRes.json();
          const first = gg?.results?.[0];
          if (first?.formatted_address) {
            const parsed = parseAddressString(first.formatted_address);
            locality = parsed.locality || locality;
            district = parsed.district || district;
            state = parsed.state || state;
            postcode = parsed.postcode || postcode;
            displayName = first.formatted_address;
            geocodeProvider = 'Google Geocoding API';
          }
        }
      } catch {
        // ignore
      }
    }
  } else if (q) {
    // MODE 2: FORWARD GEOCODE BY VILLAGE / TOWN / PIN CODE
    let found = false;

    // 2A: Google Places Text Search (New) — works reliably on cloud/Vercel
    if (gMapsKey) {
      try {
        const gRes = await fetch('https://places.googleapis.com/v1/places:searchText', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': gMapsKey,
            'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.location',
          },
          body: JSON.stringify({
            textQuery: q.toLowerCase().includes('india') ? q : `${q}, India`,
            regionCode: 'IN',
            maxResultCount: 1,
          }),
          signal: AbortSignal.timeout(6000),
        });
        if (gRes.ok) {
          const gJson = await gRes.json();
          const hit = gJson?.places?.[0];
          if (hit?.location) {
            lat = Number(hit.location.latitude);
            lon = Number(hit.location.longitude);
            displayName = hit.formattedAddress || hit.displayName?.text || q;
            const parsed = parseAddressString(displayName);
            locality = hit.displayName?.text || parsed.locality || q;
            district = parsed.district || '';
            state = parsed.state || 'India';
            postcode = parsed.postcode || (/^\d{6}$/.test(q) ? q : '');
            geocodeProvider = 'Google Places API';
            found = true;
          }
        }
      } catch {
        // fallback below
      }
    }

    // 2B: Open-Meteo Geocoding API (fast, no API key, handles village/town names cleanly)
    if (!found && !/^\d{6}$/.test(q)) {
      try {
        const omGeoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q.split(',')[0].trim())}&count=5&language=en&format=json`;
        const omRes = await fetch(omGeoUrl, { signal: AbortSignal.timeout(5500) });
        if (omRes.ok) {
          const omJson = await omRes.json();
          const results = Array.isArray(omJson?.results) ? omJson.results : [];
          const inHit = results.find((r: any) => r.country_code === 'IN') || results[0];
          if (inHit) {
            lat = Number(inHit.latitude);
            lon = Number(inHit.longitude);
            locality = inHit.name || q;
            district = inHit.admin2 || '';
            state = inHit.admin1 || 'India';
            displayName = [locality, district, state, 'India'].filter(Boolean).join(', ');
            geocodeProvider = 'Open-Meteo Geocoding';
            found = true;
          }
        }
      } catch {
        // fallback below
      }
    }

    // 2C: OSM Nominatim forward fallback
    if (!found) {
      try {
        const geoUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&countrycodes=in&format=jsonv2&addressdetails=1&limit=1`;
        const geoRes = await fetch(geoUrl, {
          headers: { 'User-Agent': 'RICE-AgriTech-Platform/1.0 (contact@ricebharat.in)' },
          signal: AbortSignal.timeout(6000),
        });
        if (geoRes.ok) {
          const geoData = await geoRes.json();
          if (Array.isArray(geoData) && geoData.length > 0) {
            const hit = geoData[0];
            const addr = hit?.address || {};
            lat = Number(hit.lat);
            lon = Number(hit.lon);
            locality = addr.village || addr.town || addr.city || addr.suburb || q;
            district = addr.state_district || addr.county || '';
            state = addr.state || 'India';
            postcode = addr.postcode || '';
            displayName = hit.display_name || displayName;
            geocodeProvider = 'OSM Nominatim';
            found = true;
          }
        }
      } catch {
        // final fallback
      }
    }
  }

  const labelParts: string[] = [];
  for (const part of [locality, district, state]) {
    if (part && !labelParts.some((p) => p.toLowerCase() === part.toLowerCase())) {
      labelParts.push(part);
    }
  }
  const locationLabel = labelParts.join(', ');

  const icar = classifyIcarZone(lat, lon);

  try {
    const meteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&hourly=soil_moisture_0_to_1cm&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,et0_fao_evapotranspiration&timezone=Asia%2FKolkata&forecast_days=7`;
    const mRes = await fetch(meteoUrl, { signal: AbortSignal.timeout(8000) });
    if (!mRes.ok) throw new Error(`Open-Meteo ${mRes.status}`);
    const mData = await mRes.json();

    const daily = mData.daily || {};
    const tmax: number[] = daily.temperature_2m_max || [];
    const tmin: number[] = daily.temperature_2m_min || [];
    const rain: number[] = daily.precipitation_sum || [];
    const et0: number[] = daily.et0_fao_evapotranspiration || [];
    const dates: string[] = daily.time || [];

    const tBase = 10;
    const forecast7d = dates.map((d, i) => {
      const hi = Number(tmax[i] ?? 30);
      const lo = Number(tmin[i] ?? 20);
      const gdd = Math.max(0, Number((((hi + lo) / 2) - tBase).toFixed(1)));
      return {
        date: d,
        tempMaxC: Math.round(hi),
        tempMinC: Math.round(lo),
        rainMm: Number((rain[i] ?? 0).toFixed(1)),
        et0Mm: Number((et0[i] ?? 4.0).toFixed(1)),
        gdd,
      };
    });

    const totalRain7d = Number(forecast7d.reduce((a, b) => a + b.rainMm, 0).toFixed(1));
    const totalGdd7d = Number(forecast7d.reduce((a, b) => a + b.gdd, 0).toFixed(1));
    const avgEt0 = Number((forecast7d.reduce((a, b) => a + b.et0Mm, 0) / Math.max(1, forecast7d.length)).toFixed(1));
    const soilMoisturePct = Math.round((Number(mData.hourly?.soil_moisture_0_to_1cm?.[0]) || 0.25) * 100);
    const maxTemp7d = Math.max(...forecast7d.map((d) => d.tempMaxC));

    const waterStressRisk = totalRain7d < 8 && soilMoisturePct < 22 ? 'High' : totalRain7d < 15 ? 'Moderate' : 'Low';
    const floodRisk = totalRain7d > 65 ? 'High' : totalRain7d > 35 ? 'Moderate' : 'Low';
    const heatRisk = maxTemp7d >= 37 ? 'High' : maxTemp7d >= 33 ? 'Moderate' : 'Low';

    return NextResponse.json({
      status: 'live',
      source: `${geocodeProvider} + Open-Meteo 7d`,
      query: q,
      displayName,
      locationLabel,
      locality,
      district,
      state,
      postcode,
      lat,
      lon,
      icar,
      current: {
        tempC: mData.current?.temperature_2m ?? 27,
        humidityPct: mData.current?.relative_humidity_2m ?? 64,
        windKmh: mData.current?.wind_speed_10m ?? 10,
        soilMoisturePct,
        avgEt0,
        totalRain7d,
        totalGdd7d,
      },
      risks: { waterStressRisk, floodRisk, heatRisk },
      forecast7d,
    });
  } catch {
    return NextResponse.json({
      status: 'fallback',
      source: `${geocodeProvider}`,
      query: q,
      displayName,
      locationLabel,
      locality,
      district,
      state,
      postcode,
      lat,
      lon,
      icar,
      current: {
        tempC: 26.8,
        humidityPct: 65,
        windKmh: 9.6,
        soilMoisturePct: 28,
        avgEt0: 4.1,
        totalRain7d: 21.4,
        totalGdd7d: 112.0,
      },
      risks: { waterStressRisk: 'Low', floodRisk: 'Low', heatRisk: 'Low' },
      forecast7d: [],
    });
  }
}
