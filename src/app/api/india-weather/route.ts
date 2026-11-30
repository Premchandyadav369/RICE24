import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export interface AgriHubSeed {
  id: string;
  name: string;
  state: string;
  lat: number;
  lon: number;
  primaryCrops: string[];
  mandiName: string;
  modalPricePerQ: number;
  soilType: string;
  ndviBaseline: number;
  activeFpos: number;
}

const INDIA_AGRI_HUBS: AgriHubSeed[] = [
  {
    id: 'chittoor-madanapalle',
    name: 'Chittoor / Madanapalle',
    state: 'Andhra Pradesh',
    lat: 13.5503,
    lon: 78.5029,
    primaryCrops: ['Tomato', 'Mango', 'Groundnut'],
    mandiName: 'Madanapalle APMC',
    modalPricePerQ: 3200,
    soilType: 'Red Sandy Loam',
    ndviBaseline: 0.79,
    activeFpos: 14,
  },
  {
    id: 'guntur',
    name: 'Guntur',
    state: 'Andhra Pradesh',
    lat: 16.3067,
    lon: 80.4365,
    primaryCrops: ['Chilli', 'Cotton', 'Paddy'],
    mandiName: 'Guntur Mirchi Yard',
    modalPricePerQ: 15200,
    soilType: 'Black Cotton (Vertisol)',
    ndviBaseline: 0.74,
    activeFpos: 22,
  },
  {
    id: 'warangal',
    name: 'Warangal',
    state: 'Telangana',
    lat: 17.9689,
    lon: 79.5941,
    primaryCrops: ['Paddy', 'Cotton', 'Turmeric'],
    mandiName: 'Enumamula APMC',
    modalPricePerQ: 2680,
    soilType: 'Red & Black Loam',
    ndviBaseline: 0.77,
    activeFpos: 18,
  },
  {
    id: 'nashik',
    name: 'Nashik',
    state: 'Maharashtra',
    lat: 19.9975,
    lon: 73.7898,
    primaryCrops: ['Onion', 'Grapes', 'Tomato'],
    mandiName: 'Lasalgaon APMC',
    modalPricePerQ: 2450,
    soilType: 'Basaltic Black Soil',
    ndviBaseline: 0.71,
    activeFpos: 29,
  },
  {
    id: 'ludhiana',
    name: 'Ludhiana',
    state: 'Punjab',
    lat: 30.901,
    lon: 75.8573,
    primaryCrops: ['Wheat', 'Basmati Paddy', 'Maize'],
    mandiName: 'Khanna Grain Mandi',
    modalPricePerQ: 2425,
    soilType: 'Indo-Gangetic Alluvial',
    ndviBaseline: 0.84,
    activeFpos: 31,
  },
  {
    id: 'indore',
    name: 'Indore',
    state: 'Madhya Pradesh',
    lat: 22.7196,
    lon: 75.8577,
    primaryCrops: ['Soybean', 'Wheat', 'Chickpea'],
    mandiName: 'Dewas Naka Krishi Upaj',
    modalPricePerQ: 4680,
    soilType: 'Deep Black Soil',
    ndviBaseline: 0.76,
    activeFpos: 19,
  },
  {
    id: 'thanjavur',
    name: 'Thanjavur',
    state: 'Tamil Nadu',
    lat: 10.787,
    lon: 79.1378,
    primaryCrops: ['Paddy', 'Sugarcane', 'Banana'],
    mandiName: 'Kumbakonam Regulated Market',
    modalPricePerQ: 2590,
    soilType: 'Cauvery Delta Alluvial',
    ndviBaseline: 0.81,
    activeFpos: 16,
  },
  {
    id: 'belagavi',
    name: 'Belagavi',
    state: 'Karnataka',
    lat: 15.8497,
    lon: 74.4977,
    primaryCrops: ['Sugarcane', 'Maize', 'Groundnut'],
    mandiName: 'Belagavi APMC',
    modalPricePerQ: 3150,
    soilType: 'Medium Black & Red',
    ndviBaseline: 0.75,
    activeFpos: 15,
  },
  {
    id: 'anand',
    name: 'Anand',
    state: 'Gujarat',
    lat: 22.5645,
    lon: 72.9289,
    primaryCrops: ['Tobacco', 'Banana', 'Dairy Fodder'],
    mandiName: 'Anand APMC',
    modalPricePerQ: 2950,
    soilType: 'Sandy Loam (Goradu)',
    ndviBaseline: 0.73,
    activeFpos: 24,
  },
  {
    id: 'bardhaman',
    name: 'Purba Bardhaman',
    state: 'West Bengal',
    lat: 23.2324,
    lon: 87.8615,
    primaryCrops: ['Paddy', 'Potato', 'Mustard'],
    mandiName: 'Bardhaman Krishi Mandi',
    modalPricePerQ: 2380,
    soilType: 'Gangetic Alluvial',
    ndviBaseline: 0.82,
    activeFpos: 17,
  },
  {
    id: 'jaipur',
    name: 'Jaipur / Bassi',
    state: 'Rajasthan',
    lat: 26.9124,
    lon: 75.7873,
    primaryCrops: ['Pearl Millet', 'Mustard', 'Cluster Bean'],
    mandiName: 'Muhana Terminal Mandi',
    modalPricePerQ: 5450,
    soilType: 'Arid Sandy Loam',
    ndviBaseline: 0.58,
    activeFpos: 12,
  },
  {
    id: 'patna',
    name: 'Patna / Nalanda',
    state: 'Bihar',
    lat: 25.5941,
    lon: 85.1376,
    primaryCrops: ['Paddy', 'Wheat', 'Vegetables'],
    mandiName: 'Bazar Samiti Patna',
    modalPricePerQ: 2410,
    soilType: 'Calcareous Alluvial',
    ndviBaseline: 0.78,
    activeFpos: 13,
  },
];

export async function GET() {
  try {
    const lats = INDIA_AGRI_HUBS.map((h) => h.lat).join(',');
    const lons = INDIA_AGRI_HUBS.map((h) => h.lon).join(',');

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&daily=et0_fao_evapotranspiration,precipitation_sum&timezone=Asia%2FKolkata&forecast_days=3`;

    const res = await fetch(url, { next: { revalidate: 300 } });
    if (!res.ok) {
      throw new Error(`Open-Meteo HTTP ${res.status}`);
    }

    const payload = await res.json();
    const list = Array.isArray(payload) ? payload : [payload];

    const enriched = INDIA_AGRI_HUBS.map((hub, i) => {
      const w = list[i] || {};
      const current = w.current || {};
      const daily = w.daily || {};
      const et0Today = Array.isArray(daily.et0_fao_evapotranspiration)
        ? daily.et0_fao_evapotranspiration[0]
        : 4.1;
      const rain3d = Array.isArray(daily.precipitation_sum)
        ? daily.precipitation_sum.reduce((a: number, b: number) => a + (Number(b) || 0), 0)
        : 0;

      return {
        ...hub,
        live: true,
        source: 'Open-Meteo ECMWF/GFS Live',
        fetchedAt: new Date().toISOString(),
        weather: {
          temperatureC: typeof current.temperature_2m === 'number' ? current.temperature_2m : 28.4,
          humidityPct: typeof current.relative_humidity_2m === 'number' ? current.relative_humidity_2m : 62,
          windKmh: typeof current.wind_speed_10m === 'number' ? current.wind_speed_10m : 11.2,
          precipMmNow: typeof current.precipitation === 'number' ? current.precipitation : 0,
          et0MmDay: Number((et0Today ?? 4.1).toFixed(1)),
          rain3dMm: Number(rain3d.toFixed(1)),
        },
      };
    });

    return NextResponse.json({
      status: 'live',
      provider: 'Open-Meteo Agricultural API',
      count: enriched.length,
      hubs: enriched,
    });
  } catch (err) {
    // Graceful fallback if outbound network is restricted
    const fallback = INDIA_AGRI_HUBS.map((hub) => ({
      ...hub,
      live: false,
      source: 'Cached Baseline (Open-Meteo offline)',
      fetchedAt: new Date().toISOString(),
      weather: {
        temperatureC: 27.5,
        humidityPct: 60,
        windKmh: 10.5,
        precipMmNow: 0,
        et0MmDay: 4.2,
        rain3dMm: 8.4,
      },
    }));

    return NextResponse.json({
      status: 'fallback',
      provider: 'Baseline Cache',
      error: err instanceof Error ? err.message : 'Unknown error',
      count: fallback.length,
      hubs: fallback,
    });
  }
}
