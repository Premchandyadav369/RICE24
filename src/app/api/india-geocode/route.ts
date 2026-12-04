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

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || 'Palamaner, Chittoor').trim();
  const latParam = searchParams.get('lat');
  const lonParam = searchParams.get('lon');

  let lat = latParam ? Number(latParam) : 13.2008;
  let lon = lonParam ? Number(lonParam) : 78.7458;
  let displayName = 'Palamaner, Chittoor District, Andhra Pradesh, 517408, India';
  let locality = 'Palamaner';
  let district = 'Chittoor';
  let state = 'Andhra Pradesh';
  let postcode = '517408';

  try {
    if (latParam && lonParam) {
      const revUrl = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=jsonv2&addressdetails=1&zoom=18`;
      const revRes = await fetch(revUrl, {
        headers: { 'User-Agent': 'RICE-AgriTech-Platform/1.0 (contact@ricebharat.in)' },
        signal: AbortSignal.timeout(7000),
      }).catch(() => null);

      if (revRes && revRes.ok) {
        const revData = await revRes.json();
        const addr = revData?.address || {};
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
        postcode = addr.postcode || '';
        displayName =
          revData.display_name ||
          [locality, district, state, postcode].filter(Boolean).join(', ');
      } else {
        // Redundant zero-key fallback if Nominatim throttles
        const bdcUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
        const bdcRes = await fetch(bdcUrl, { signal: AbortSignal.timeout(6000) }).catch(() => null);
        if (bdcRes && bdcRes.ok) {
          const bdc = await bdcRes.json();
          locality = bdc.locality || bdc.city || locality;
          state = bdc.principalSubdivision || state;
          district = bdc.localityInfo?.administrative?.[2]?.name || locality;
          displayName = [locality, district, state, 'India'].filter(Boolean).join(', ');
        }
      }
    } else {
      const geoUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&countrycodes=in&format=jsonv2&addressdetails=1&limit=1`;
      const geoRes = await fetch(geoUrl, {
        headers: { 'User-Agent': 'RICE-AgriTech-Platform/1.0 (contact@ricebharat.in)' },
        signal: AbortSignal.timeout(7000),
      });
      if (geoRes.ok) {
        const geoData = await geoRes.json();
        if (Array.isArray(geoData) && geoData.length > 0) {
          const hit = geoData[0];
          const addr = hit?.address || {};
          lat = Number(hit.lat);
          lon = Number(hit.lon);
          locality = addr.village || addr.town || addr.city || addr.suburb || q;
          district = addr.state_district || addr.county || locality;
          state = addr.state || 'India';
          postcode = addr.postcode || '';
          displayName = hit.display_name || displayName;
        }
      }
    }
  } catch {
    // Fallback to coordinates or Palamaner
  }

  const locationLabel = [locality, district !== locality ? district : '', state]
    .filter(Boolean)
    .join(', ');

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
      source: 'OSM Nominatim + Open-Meteo 7d',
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
      source: 'Palamaner / Chittoor Baseline',
      query: q,
      displayName,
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
