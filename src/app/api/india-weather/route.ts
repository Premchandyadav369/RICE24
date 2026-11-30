import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export interface AgriHubSeed {
  id: string;
  name: string;
  state: string;
  zone: string;
  lat: number;
  lon: number;
  primaryCrops: string[];
  mandiName: string;
  commodity: string;
  modalPricePerQ: number;
  arrivalsTonnes: number;
  soilType: string;
  soilPh: number;
  ndviBaseline: number;
  activeFpos: number;
  coldStorageMt: number;
}

const INDIA_AGRI_HUBS: AgriHubSeed[] = [
  {
    id: 'chittoor-madanapalle',
    name: 'Chittoor / Madanapalle',
    state: 'Andhra Pradesh',
    zone: 'Southern Plateau & Hills',
    lat: 13.5503,
    lon: 78.5029,
    primaryCrops: ['Tomato', 'Mango', 'Groundnut'],
    mandiName: 'Madanapalle APMC',
    commodity: 'Tomato (Hybrid)',
    modalPricePerQ: 3200,
    arrivalsTonnes: 420,
    soilType: 'Red Sandy Loam',
    soilPh: 6.7,
    ndviBaseline: 0.79,
    activeFpos: 14,
    coldStorageMt: 5000,
  },
  {
    id: 'guntur',
    name: 'Guntur',
    state: 'Andhra Pradesh',
    zone: 'East Coast Plains',
    lat: 16.3067,
    lon: 80.4365,
    primaryCrops: ['Chilli', 'Cotton', 'Paddy'],
    mandiName: 'Guntur Mirchi Yard',
    commodity: 'Guntur Sannam Chilli',
    modalPricePerQ: 15200,
    arrivalsTonnes: 240,
    soilType: 'Black Cotton (Vertisol)',
    soilPh: 7.4,
    ndviBaseline: 0.74,
    activeFpos: 22,
    coldStorageMt: 18000,
  },
  {
    id: 'warangal',
    name: 'Warangal',
    state: 'Telangana',
    zone: 'Southern Plateau',
    lat: 17.9689,
    lon: 79.5941,
    primaryCrops: ['Paddy', 'Cotton', 'Turmeric'],
    mandiName: 'Enumamula APMC',
    commodity: 'Sona Masoori Paddy',
    modalPricePerQ: 2680,
    arrivalsTonnes: 510,
    soilType: 'Red & Black Loam',
    soilPh: 7.1,
    ndviBaseline: 0.77,
    activeFpos: 18,
    coldStorageMt: 8500,
  },
  {
    id: 'nashik',
    name: 'Nashik / Lasalgaon',
    state: 'Maharashtra',
    zone: 'Western Plateau',
    lat: 19.9975,
    lon: 73.7898,
    primaryCrops: ['Onion', 'Grapes', 'Tomato'],
    mandiName: 'Lasalgaon APMC',
    commodity: 'Red Onion',
    modalPricePerQ: 2450,
    arrivalsTonnes: 890,
    soilType: 'Basaltic Black Soil',
    soilPh: 7.3,
    ndviBaseline: 0.71,
    activeFpos: 29,
    coldStorageMt: 12000,
  },
  {
    id: 'nagpur',
    name: 'Nagpur / Wardha',
    state: 'Maharashtra',
    zone: 'Central Plateau',
    lat: 21.1458,
    lon: 79.0882,
    primaryCrops: ['Mandarin Orange', 'Cotton', 'Soybean'],
    mandiName: 'Kalamna APMC',
    commodity: 'Nagpur Orange',
    modalPricePerQ: 4100,
    arrivalsTonnes: 340,
    soilType: 'Deep Black Cotton',
    soilPh: 7.5,
    ndviBaseline: 0.72,
    activeFpos: 20,
    coldStorageMt: 9500,
  },
  {
    id: 'ludhiana',
    name: 'Ludhiana / Khanna',
    state: 'Punjab',
    zone: 'Trans-Gangetic Plains',
    lat: 30.901,
    lon: 75.8573,
    primaryCrops: ['Wheat', 'Basmati Paddy', 'Maize'],
    mandiName: 'Khanna Grain Mandi',
    commodity: '1121 Basmati Paddy',
    modalPricePerQ: 3850,
    arrivalsTonnes: 1450,
    soilType: 'Indo-Gangetic Alluvial',
    soilPh: 7.6,
    ndviBaseline: 0.84,
    activeFpos: 31,
    coldStorageMt: 22000,
  },
  {
    id: 'karnal',
    name: 'Karnal',
    state: 'Haryana',
    zone: 'Trans-Gangetic Plains',
    lat: 29.6857,
    lon: 76.9905,
    primaryCrops: ['Basmati', 'Wheat', 'Mustard'],
    mandiName: 'Karnal Anaj Mandi',
    commodity: 'Sharbati Wheat',
    modalPricePerQ: 2480,
    arrivalsTonnes: 980,
    soilType: 'Calcareous Alluvial',
    soilPh: 7.7,
    ndviBaseline: 0.81,
    activeFpos: 25,
    coldStorageMt: 14000,
  },
  {
    id: 'indore',
    name: 'Indore / Dewas',
    state: 'Madhya Pradesh',
    zone: 'Central Plateau & Hills',
    lat: 22.7196,
    lon: 75.8577,
    primaryCrops: ['Soybean', 'Wheat', 'Chickpea'],
    mandiName: 'Dewas Naka Krishi Upaj',
    commodity: 'Yellow Soybean',
    modalPricePerQ: 4680,
    arrivalsTonnes: 620,
    soilType: 'Deep Black Soil',
    soilPh: 7.2,
    ndviBaseline: 0.76,
    activeFpos: 19,
    coldStorageMt: 11000,
  },
  {
    id: 'thanjavur',
    name: 'Thanjavur',
    state: 'Tamil Nadu',
    zone: 'East Coast Plains',
    lat: 10.787,
    lon: 79.1378,
    primaryCrops: ['Paddy', 'Sugarcane', 'Banana'],
    mandiName: 'Kumbakonam Regulated Market',
    commodity: 'ADT-43 Paddy',
    modalPricePerQ: 2590,
    arrivalsTonnes: 480,
    soilType: 'Cauvery Delta Alluvial',
    soilPh: 6.9,
    ndviBaseline: 0.81,
    activeFpos: 16,
    coldStorageMt: 6500,
  },
  {
    id: 'belagavi',
    name: 'Belagavi',
    state: 'Karnataka',
    zone: 'Western Ghats & Plateau',
    lat: 15.8497,
    lon: 74.4977,
    primaryCrops: ['Sugarcane', 'Maize', 'Groundnut'],
    mandiName: 'Belagavi APMC',
    commodity: 'Yellow Maize',
    modalPricePerQ: 2350,
    arrivalsTonnes: 390,
    soilType: 'Medium Black & Red',
    soilPh: 6.8,
    ndviBaseline: 0.75,
    activeFpos: 15,
    coldStorageMt: 7200,
  },
  {
    id: 'anand',
    name: 'Anand',
    state: 'Gujarat',
    zone: 'Gujarat Plains & Hills',
    lat: 22.5645,
    lon: 72.9289,
    primaryCrops: ['Banana', 'Tobacco', 'Dairy Fodder'],
    mandiName: 'Anand APMC',
    commodity: 'G9 Banana',
    modalPricePerQ: 1950,
    arrivalsTonnes: 410,
    soilType: 'Sandy Loam (Goradu)',
    soilPh: 7.3,
    ndviBaseline: 0.73,
    activeFpos: 24,
    coldStorageMt: 9000,
  },
  {
    id: 'bardhaman',
    name: 'Purba Bardhaman',
    state: 'West Bengal',
    zone: 'Lower Gangetic Plains',
    lat: 23.2324,
    lon: 87.8615,
    primaryCrops: ['Paddy', 'Potato', 'Mustard'],
    mandiName: 'Bardhaman Krishi Mandi',
    commodity: 'Jyoti Potato',
    modalPricePerQ: 1850,
    arrivalsTonnes: 720,
    soilType: 'Gangetic Alluvial',
    soilPh: 6.4,
    ndviBaseline: 0.82,
    activeFpos: 17,
    coldStorageMt: 26000,
  },
  {
    id: 'jaipur',
    name: 'Jaipur / Bassi',
    state: 'Rajasthan',
    zone: 'Western Dry Region',
    lat: 26.9124,
    lon: 75.7873,
    primaryCrops: ['Pearl Millet', 'Mustard', 'Cluster Bean'],
    mandiName: 'Muhana Terminal Mandi',
    commodity: 'Mustard Seed',
    modalPricePerQ: 5450,
    arrivalsTonnes: 530,
    soilType: 'Arid Sandy Loam',
    soilPh: 7.9,
    ndviBaseline: 0.58,
    activeFpos: 12,
    coldStorageMt: 6000,
  },
  {
    id: 'varanasi',
    name: 'Varanasi',
    state: 'Uttar Pradesh',
    zone: 'Middle Gangetic Plains',
    lat: 25.3176,
    lon: 82.9739,
    primaryCrops: ['Vegetables', 'Paddy', 'Wheat'],
    mandiName: 'Paharia Mandi Varanasi',
    commodity: 'Fresh Vegetables',
    modalPricePerQ: 2750,
    arrivalsTonnes: 460,
    soilType: 'Fertile Alluvial',
    soilPh: 7.1,
    ndviBaseline: 0.78,
    activeFpos: 21,
    coldStorageMt: 13500,
  },
  {
    id: 'patna',
    name: 'Patna / Nalanda',
    state: 'Bihar',
    zone: 'Middle Gangetic Plains',
    lat: 25.5941,
    lon: 85.1376,
    primaryCrops: ['Paddy', 'Potato', 'Maize'],
    mandiName: 'Bazar Samiti Patna',
    commodity: 'Rabi Maize',
    modalPricePerQ: 2290,
    arrivalsTonnes: 380,
    soilType: 'Calcareous Alluvial',
    soilPh: 7.0,
    ndviBaseline: 0.78,
    activeFpos: 13,
    coldStorageMt: 10500,
  },
  {
    id: 'guwahati',
    name: 'Kamrup / Guwahati',
    state: 'Assam',
    zone: 'Eastern Himalayan',
    lat: 26.1445,
    lon: 91.7362,
    primaryCrops: ['Sali Paddy', 'Ginger', 'Tea'],
    mandiName: 'Pamohi Agri Hub',
    commodity: 'Nadia Ginger',
    modalPricePerQ: 6800,
    arrivalsTonnes: 190,
    soilType: 'Acidic Alluvial',
    soilPh: 5.6,
    ndviBaseline: 0.85,
    activeFpos: 11,
    coldStorageMt: 4200,
  },
];

export async function GET() {
  try {
    const lats = INDIA_AGRI_HUBS.map((h) => h.lat).join(',');
    const lons = INDIA_AGRI_HUBS.map((h) => h.lon).join(',');

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&hourly=soil_moisture_0_to_1cm&daily=et0_fao_evapotranspiration,precipitation_sum&timezone=Asia%2FKolkata&forecast_days=5`;

    const res = await fetch(url, { next: { revalidate: 300 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) {
      throw new Error(`Open-Meteo HTTP ${res.status}`);
    }

    const payload = await res.json();
    const list = Array.isArray(payload) ? payload : [payload];

    const enriched = INDIA_AGRI_HUBS.map((hub, i) => {
      const w = list[i] || {};
      const current = w.current || {};
      const daily = w.daily || {};
      const hourly = w.hourly || {};
      const et0Today = Array.isArray(daily.et0_fao_evapotranspiration)
        ? daily.et0_fao_evapotranspiration[0]
        : 4.1;
      const rain5d = Array.isArray(daily.precipitation_sum)
        ? daily.precipitation_sum.reduce((a: number, b: number) => a + (Number(b) || 0), 0)
        : 0;
      const soilMoist = Array.isArray(hourly.soil_moisture_0_to_1cm)
        ? Math.round((Number(hourly.soil_moisture_0_to_1cm[0]) || 0.24) * 100)
        : 24;

      return {
        ...hub,
        live: true,
        source: 'Open-Meteo Live (No Key)',
        fetchedAt: new Date().toISOString(),
        weather: {
          temperatureC: typeof current.temperature_2m === 'number' ? current.temperature_2m : 28.4,
          humidityPct: typeof current.relative_humidity_2m === 'number' ? current.relative_humidity_2m : 62,
          windKmh: typeof current.wind_speed_10m === 'number' ? current.wind_speed_10m : 11.2,
          precipMmNow: typeof current.precipitation === 'number' ? current.precipitation : 0,
          et0MmDay: Number((et0Today ?? 4.1).toFixed(1)),
          rain5dMm: Number(rain5d.toFixed(1)),
          soilMoisturePct: soilMoist,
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
    const fallback = INDIA_AGRI_HUBS.map((hub) => ({
      ...hub,
      live: false,
      source: 'Baseline Cache',
      fetchedAt: new Date().toISOString(),
      weather: {
        temperatureC: 27.2,
        humidityPct: 61,
        windKmh: 10.4,
        precipMmNow: 0,
        et0MmDay: 4.1,
        rain5dMm: 12.6,
        soilMoisturePct: 26,
      },
    }));

    return NextResponse.json({
      status: 'fallback',
      provider: 'Baseline Cache',
      error: err instanceof Error ? err.message : 'Offline',
      count: fallback.length,
      hubs: fallback,
    });
  }
}
