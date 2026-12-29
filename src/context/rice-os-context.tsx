'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import { DEFAULT_PLOT_CONTEXT, type SharedPlotContext } from '@/types/rice-context';
import { type AppLang, isAppLang } from '@/lib/i18n';

export type { AppLang };

export const ALL_PLOT_HUBS: SharedPlotContext[] = [
  DEFAULT_PLOT_CONTEXT,
  {
    hubId: 'madanapalle',
    hubName: 'Madanapalle, AP',
    state: 'Andhra Pradesh',
    lat: 13.5503,
    lon: 78.5029,
    acres: 3.5,
    soilType: 'Red Sandy Loam',
    soilPh: 6.4,
    crop: 'Tomato',
    mandiName: 'Madanapalle APMC',
    modalPricePerQ: 2450,
    rain5dMm: 14,
    et0MmDay: 4.8,
  },
  {
    hubId: 'chittoor',
    hubName: 'Chittoor, AP',
    state: 'Andhra Pradesh',
    lat: 13.2172,
    lon: 79.1003,
    acres: 5.2,
    soilType: 'Red Loam',
    soilPh: 6.6,
    crop: 'Mango',
    mandiName: 'Chittoor Mango Mandi',
    modalPricePerQ: 4200,
    rain5dMm: 12,
    et0MmDay: 5.1,
  },
  {
    hubId: 'guntur',
    hubName: 'Guntur, AP',
    state: 'Andhra Pradesh',
    lat: 16.3067,
    lon: 80.4365,
    acres: 3.0,
    soilType: 'Black Cotton Vertisol',
    soilPh: 7.4,
    crop: 'Red Chilli',
    mandiName: 'Guntur Mirchi Yard',
    modalPricePerQ: 16800,
    rain5dMm: 10,
    et0MmDay: 5.4,
  },
  {
    hubId: 'nizamabad',
    hubName: 'Nizamabad, TG',
    state: 'Telangana',
    lat: 18.6725,
    lon: 78.0941,
    acres: 2.8,
    soilType: 'Red Loam',
    soilPh: 6.8,
    crop: 'Turmeric',
    mandiName: 'Nizamabad Turmeric Mandi',
    modalPricePerQ: 13400,
    rain5dMm: 16,
    et0MmDay: 5.0,
  },
  {
    hubId: 'warangal',
    hubName: 'Warangal, TG',
    state: 'Telangana',
    lat: 17.9689,
    lon: 79.5941,
    acres: 4.5,
    soilType: 'Deep Black Soil',
    soilPh: 7.6,
    crop: 'Cotton',
    mandiName: 'Enumamula Cotton Market',
    modalPricePerQ: 7521,
    rain5dMm: 18,
    et0MmDay: 5.2,
  },
  {
    hubId: 'thanjavur',
    hubName: 'Thanjavur, TN',
    state: 'Tamil Nadu',
    lat: 10.787,
    lon: 79.1378,
    acres: 4.0,
    soilType: 'Cauvery Alluvial Clay',
    soilPh: 7.1,
    crop: 'Paddy',
    mandiName: 'Thanjavur Regulated Market',
    modalPricePerQ: 2369,
    rain5dMm: 28,
    et0MmDay: 4.5,
  },
  {
    hubId: 'erode',
    hubName: 'Erode, TN',
    state: 'Tamil Nadu',
    lat: 11.341,
    lon: 77.7172,
    acres: 2.2,
    soilType: 'Red Calcareous Loam',
    soilPh: 7.2,
    crop: 'Banana',
    mandiName: 'Erode Banana Complex',
    modalPricePerQ: 1850,
    rain5dMm: 22,
    et0MmDay: 4.9,
  },
  {
    hubId: 'pollachi',
    hubName: 'Pollachi, TN',
    state: 'Tamil Nadu',
    lat: 10.6589,
    lon: 77.0087,
    acres: 6.0,
    soilType: 'Sandy Red Loam',
    soilPh: 6.7,
    crop: 'Coconut',
    mandiName: 'Pollachi Copra Market',
    modalPricePerQ: 3100,
    rain5dMm: 30,
    et0MmDay: 4.4,
  },
  {
    hubId: 'kolar',
    hubName: 'Kolar, KA',
    state: 'Karnataka',
    lat: 13.1362,
    lon: 78.1291,
    acres: 2.6,
    soilType: 'Lateritic Red Loam',
    soilPh: 6.1,
    crop: 'Potato',
    mandiName: 'Kolar APMC',
    modalPricePerQ: 1950,
    rain5dMm: 15,
    et0MmDay: 4.6,
  },
  {
    hubId: 'chikmagalur',
    hubName: 'Chikmagalur, KA',
    state: 'Karnataka',
    lat: 13.3161,
    lon: 75.772,
    acres: 4.0,
    soilType: 'Forest Humus Loam',
    soilPh: 5.7,
    crop: 'Arabica Coffee',
    mandiName: 'Chikmagalur Coffee Exchange',
    modalPricePerQ: 28400,
    rain5dMm: 52,
    et0MmDay: 3.8,
  },
  {
    hubId: 'wayanad',
    hubName: 'Wayanad, KL',
    state: 'Kerala',
    lat: 11.6854,
    lon: 76.132,
    acres: 1.5,
    soilType: 'Forest Laterite Loam',
    soilPh: 5.6,
    crop: 'Black Pepper',
    mandiName: 'Kalpetta Spice Market',
    modalPricePerQ: 58500,
    rain5dMm: 64,
    et0MmDay: 3.6,
  },
  {
    hubId: 'nashik',
    hubName: 'Nashik, MH',
    state: 'Maharashtra',
    lat: 19.9975,
    lon: 73.7898,
    acres: 3.2,
    soilType: 'Basaltic Medium Black',
    soilPh: 7.3,
    crop: 'Onion',
    mandiName: 'Lasalgaon Onion APMC',
    modalPricePerQ: 2650,
    rain5dMm: 8,
    et0MmDay: 5.3,
  },
  {
    hubId: 'ludhiana',
    hubName: 'Ludhiana, PB',
    state: 'Punjab',
    lat: 30.901,
    lon: 75.8573,
    acres: 6.5,
    soilType: 'Indo-Gangetic Alluvial',
    soilPh: 7.5,
    crop: 'Wheat',
    mandiName: 'Khanna Grain Mandi',
    modalPricePerQ: 2425,
    rain5dMm: 12,
    et0MmDay: 4.2,
  },
  {
    hubId: 'anantapur',
    hubName: 'Anantapur, AP',
    state: 'Andhra Pradesh',
    lat: 14.6819,
    lon: 77.6006,
    acres: 4.2,
    soilType: 'Shallow Red Alfisol',
    soilPh: 6.9,
    crop: 'Groundnut',
    mandiName: 'Anantapur Groundnut Yard',
    modalPricePerQ: 6450,
    rain5dMm: 6,
    et0MmDay: 5.8,
  },
  {
    hubId: 'karimnagar',
    hubName: 'Karimnagar, TG',
    state: 'Telangana',
    lat: 18.4386,
    lon: 79.1288,
    acres: 3.8,
    soilType: 'Godavari Red Clay Loam',
    soilPh: 7.0,
    crop: 'Paddy',
    mandiName: 'Karimnagar Grain Market',
    modalPricePerQ: 2380,
    rain5dMm: 21,
    et0MmDay: 4.7,
  },
  {
    hubId: 'madurai',
    hubName: 'Madurai, TN',
    state: 'Tamil Nadu',
    lat: 9.9252,
    lon: 78.1198,
    acres: 1.8,
    soilType: 'Red Loamy Soil',
    soilPh: 6.8,
    crop: 'Jasmine & Millets',
    mandiName: 'Mattuthavani Flower & Millet Market',
    modalPricePerQ: 4400,
    rain5dMm: 15,
    et0MmDay: 5.2,
  },
  {
    hubId: 'belagavi',
    hubName: 'Belagavi, KA',
    state: 'Karnataka',
    lat: 15.8497,
    lon: 74.4977,
    acres: 5.0,
    soilType: 'Deep Black Clay',
    soilPh: 7.4,
    crop: 'Sugarcane',
    mandiName: 'Belagavi Cane & Jaggery Yard',
    modalPricePerQ: 3400,
    rain5dMm: 24,
    et0MmDay: 4.6,
  },
  {
    hubId: 'idukki',
    hubName: 'Idukki, KL',
    state: 'Kerala',
    lat: 9.8494,
    lon: 76.971,
    acres: 2.0,
    soilType: 'High-Range Forest Loam',
    soilPh: 5.4,
    crop: 'Cardamom',
    mandiName: 'Vandanmedu Spice Auction',
    modalPricePerQ: 195000,
    rain5dMm: 78,
    et0MmDay: 3.3,
  },
  {
    hubId: 'anand',
    hubName: 'Anand, GJ',
    state: 'Gujarat',
    lat: 22.5645,
    lon: 72.9289,
    acres: 4.4,
    soilType: 'Charotar Sandy Loam',
    soilPh: 7.7,
    crop: 'Cotton & Tobacco',
    mandiName: 'Anand APMC',
    modalPricePerQ: 7680,
    rain5dMm: 9,
    et0MmDay: 5.5,
  },
  {
    hubId: 'karnal',
    hubName: 'Karnal, HR',
    state: 'Haryana',
    lat: 29.6857,
    lon: 76.9905,
    acres: 7.0,
    soilType: 'Yamuna Alluvial Loam',
    soilPh: 7.6,
    crop: 'Basmati Paddy',
    mandiName: 'Karnal Taraori Mandi',
    modalPricePerQ: 4150,
    rain5dMm: 14,
    et0MmDay: 4.4,
  },
  {
    hubId: 'indore',
    hubName: 'Indore, MP',
    state: 'Madhya Pradesh',
    lat: 22.7196,
    lon: 75.8577,
    acres: 5.5,
    soilType: 'Malwa Black Vertisol',
    soilPh: 7.5,
    crop: 'Soybean',
    mandiName: 'Indore Laxmibai Mandi',
    modalPricePerQ: 4892,
    rain5dMm: 17,
    et0MmDay: 4.9,
  },
  {
    hubId: 'siliguri',
    hubName: 'Siliguri, WB',
    state: 'West Bengal',
    lat: 26.7271,
    lon: 88.3953,
    acres: 3.0,
    soilType: 'Terai Acidic Loam',
    soilPh: 5.3,
    crop: 'Tea & Potato',
    mandiName: 'Siliguri Regulated Yard',
    modalPricePerQ: 2280,
    rain5dMm: 58,
    et0MmDay: 3.5,
  },
  {
    hubId: 'jorhat',
    hubName: 'Jorhat, AS',
    state: 'Assam',
    lat: 26.7509,
    lon: 94.2037,
    acres: 2.5,
    soilType: 'Brahmaputra Alluvial Acidic',
    soilPh: 5.2,
    crop: 'Ginger & Mustard',
    mandiName: 'Jorhat Spice Yard',
    modalPricePerQ: 6800,
    rain5dMm: 62,
    et0MmDay: 3.4,
  },
];

export interface LiveTelemetrySnapshot {
  syncing: boolean;
  lastSyncAt: string | null;
  elevationM: number;
  soilSource: string;
  weatherSource: string;
  temperatureC: number;
  humidityPct: number;
  soilMoisturePct: number;
  socGkg: number;
}

interface RiceOsContextValue {
  lang: AppLang;
  setLang: (lang: AppLang) => void;
  activePlot: SharedPlotContext;
  setActivePlot: (next: SharedPlotContext) => void;
  selectHubById: (hubId: string) => void;
  updatePlotFields: (partial: Partial<SharedPlotContext>) => void;
  telemetry: LiveTelemetrySnapshot;
  syncLivePlotTelemetry: (overridePlot?: SharedPlotContext) => Promise<void>;
  derived: {
    dailyDripLiters: number;
    coldBufferQuintals: number;
    whrUnlockedInr: number;
    carbonAnnualInr: number;
  };
}

const STORAGE_KEY = 'rice_os_active_plot_v1';
const LANG_STORAGE_KEY = 'rice_os_lang_v1';

function nonEmptyString(val: unknown, fallback: string): string {
  return typeof val === 'string' && val.trim().length > 0 ? val : fallback;
}

function finiteNumber(val: unknown, fallback: number): number {
  const num = typeof val === 'number' ? val : Number(val);
  return Number.isFinite(num) ? num : fallback;
}

/**
 * Normalizes any persisted or partial plot payload against DEFAULT_PLOT_CONTEXT so
 * stale schemas or corrupt localStorage objects never leave required fields undefined.
 */
export function sanitizePlotContext(raw: unknown): SharedPlotContext {
  const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const acres = finiteNumber(src.acres, DEFAULT_PLOT_CONTEXT.acres);
  const soilPh = finiteNumber(src.soilPh, DEFAULT_PLOT_CONTEXT.soilPh);
  const modalPricePerQ = finiteNumber(src.modalPricePerQ, DEFAULT_PLOT_CONTEXT.modalPricePerQ);
  const rain5dMm = finiteNumber(src.rain5dMm, DEFAULT_PLOT_CONTEXT.rain5dMm);
  const et0MmDay = finiteNumber(src.et0MmDay, DEFAULT_PLOT_CONTEXT.et0MmDay);

  return {
    hubId: nonEmptyString(src.hubId, DEFAULT_PLOT_CONTEXT.hubId),
    hubName: nonEmptyString(src.hubName, DEFAULT_PLOT_CONTEXT.hubName),
    state: nonEmptyString(src.state, DEFAULT_PLOT_CONTEXT.state),
    lat: finiteNumber(src.lat, DEFAULT_PLOT_CONTEXT.lat),
    lon: finiteNumber(src.lon, DEFAULT_PLOT_CONTEXT.lon),
    acres: acres > 0 ? acres : DEFAULT_PLOT_CONTEXT.acres,
    soilType: nonEmptyString(src.soilType, DEFAULT_PLOT_CONTEXT.soilType),
    soilPh: soilPh > 0 && soilPh <= 14 ? soilPh : DEFAULT_PLOT_CONTEXT.soilPh,
    crop: nonEmptyString(src.crop, DEFAULT_PLOT_CONTEXT.crop),
    mandiName: nonEmptyString(src.mandiName, DEFAULT_PLOT_CONTEXT.mandiName),
    modalPricePerQ: modalPricePerQ >= 0 ? modalPricePerQ : DEFAULT_PLOT_CONTEXT.modalPricePerQ,
    rain5dMm: rain5dMm >= 0 ? rain5dMm : DEFAULT_PLOT_CONTEXT.rain5dMm,
    et0MmDay: et0MmDay >= 0 ? et0MmDay : DEFAULT_PLOT_CONTEXT.et0MmDay,
  };
}

const RiceOsContext = createContext<RiceOsContextValue | null>(null);

export function RiceOsProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLang>('en');
  const [activePlot, setActivePlotState] = useState<SharedPlotContext>(DEFAULT_PLOT_CONTEXT);
  const [telemetry, setTelemetry] = useState<LiveTelemetrySnapshot>({
    syncing: false,
    lastSyncAt: null,
    elevationM: 683,
    soilSource: 'Regional Baseline',
    weatherSource: 'Open-Meteo Ready',
    temperatureC: 27.2,
    humidityPct: 62,
    soilMoisturePct: 26,
    socGkg: 8.4,
  });

  // Restore saved plot and language across / and /digital-twin
  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
      if (isAppLang(savedLang)) {
        setLangState(savedLang);
        document.documentElement.lang = savedLang;
      }
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            const safe = sanitizePlotContext(parsed);
            setActivePlotState(safe);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
          } else {
            localStorage.removeItem(STORAGE_KEY);
          }
        } catch {
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setLang = useCallback((nextLang: AppLang) => {
    setLangState(nextLang);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = nextLang;
    }
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persistPlot = useCallback((next: SharedPlotContext) => {
    const safe = sanitizePlotContext(next);
    setActivePlotState(safe);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const selectHubById = useCallback(
    (hubId: string) => {
      const found = ALL_PLOT_HUBS.find((h) => h.hubId === hubId);
      if (found) persistPlot(found);
    },
    [persistPlot]
  );

  const updatePlotFields = useCallback(
    (partial: Partial<SharedPlotContext>) => {
      setActivePlotState((prev) => {
        const next = sanitizePlotContext({ ...prev, ...partial });
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    },
    []
  );

  // Listen to global switch-plot events from DesignPhilosophySection or CommandPalette
  useEffect(() => {
    const onSwitchPlot = (e: Event) => {
      const hubId = (e as CustomEvent<string>).detail;
      if (hubId) selectHubById(hubId);
    };
    window.addEventListener('rice:switch-plot', onSwitchPlot);
    return () => window.removeEventListener('rice:switch-plot', onSwitchPlot);
  }, [selectHubById]);

  const syncLivePlotTelemetry = useCallback(
    async (overridePlot?: SharedPlotContext) => {
      const target = overridePlot ?? activePlot;
      setTelemetry((prev) => ({ ...prev, syncing: true }));
      try {
        const [soilRes, weatherRes, gWeatherRes] = await Promise.all([
          fetch(`/api/elevation-soil?lat=${target.lat}&lon=${target.lon}`),
          fetch('/api/india-weather'),
          fetch(`/api/google-maps/weather?lat=${target.lat}&lon=${target.lon}`),
        ]);

        let nextPh = target.soilPh;
        let nextSoilType = target.soilType;
        let nextElev = telemetry.elevationM;
        let nextSoc = telemetry.socGkg;
        let nextSoilSrc = telemetry.soilSource;

        if (soilRes.ok) {
          const soilData = await soilRes.json();
          if (soilData?.horizon?.ph) nextPh = soilData.horizon.ph;
          if (soilData?.horizon?.textureClass) nextSoilType = soilData.horizon.textureClass;
          if (typeof soilData?.elevationM === 'number') nextElev = soilData.elevationM;
          if (typeof soilData?.horizon?.socGkg === 'number') nextSoc = soilData.horizon.socGkg;
          if (soilData?.soilSource) nextSoilSrc = soilData.soilSource;
        }

        let nextEt0 = target.et0MmDay;
        let nextRain = target.rain5dMm;
        let nextTemp = telemetry.temperatureC;
        let nextHum = telemetry.humidityPct;
        let nextMoist = telemetry.soilMoisturePct;
        let nextWeatherSrc = telemetry.weatherSource;

        if (weatherRes.ok) {
          const wData = await weatherRes.json();
          nextWeatherSrc = wData?.provider ?? 'Open-Meteo Live';
          const matched = Array.isArray(wData?.hubs)
            ? wData.hubs.find(
                (h: { id?: string; name?: string }) =>
                  h.id === target.hubId ||
                  (h.name && h.name.toLowerCase().includes(target.hubName.split(',')[0].toLowerCase()))
              ) ?? wData.hubs[0]
            : null;
          if (matched?.weather) {
            nextEt0 = matched.weather.et0MmDay ?? nextEt0;
            nextRain = matched.weather.rain5dMm ?? nextRain;
            nextTemp = matched.weather.temperatureC ?? nextTemp;
            nextHum = matched.weather.humidityPct ?? nextHum;
            nextMoist = matched.weather.soilMoisturePct ?? nextMoist;
          }
        }

        if (gWeatherRes.ok) {
          const gw = await gWeatherRes.json();
          if (gw?.current) {
            nextTemp = gw.current.tempC ?? nextTemp;
            nextHum = gw.current.relativeHumidity ?? nextHum;
            if (typeof gw.totalRain5dMm === 'number' && gw.totalRain5dMm > 0) {
              nextRain = gw.totalRain5dMm;
            }
            nextWeatherSrc = `Google Weather API + ${nextWeatherSrc}`;
          }
        }

        persistPlot({
          ...target,
          soilPh: nextPh,
          soilType: nextSoilType,
          et0MmDay: nextEt0,
          rain5dMm: nextRain,
        });

        setTelemetry({
          syncing: false,
          lastSyncAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          elevationM: nextElev,
          soilSource: nextSoilSrc,
          weatherSource: nextWeatherSrc,
          temperatureC: nextTemp,
          humidityPct: nextHum,
          soilMoisturePct: nextMoist,
          socGkg: nextSoc,
        });
      } catch {
        setTelemetry((prev) => ({ ...prev, syncing: false }));
      }
    },
    [activePlot, persistPlot, telemetry.elevationM, telemetry.humidityPct, telemetry.socGkg, telemetry.soilMoisturePct, telemetry.soilSource, telemetry.temperatureC, telemetry.weatherSource]
  );

  // Interconnected derived cross-module numbers (adaptive for any crop family)
  const derived = useMemo(() => {
    const safePlot = sanitizePlotContext(activePlot);
    const netEtc = Math.max(0.5, safePlot.et0MmDay * 0.95 - (safePlot.rain5dMm / 5) * 0.75);
    const dailyDripLiters = Math.round(((netEtc * 4046.86) / 0.9) * safePlot.acres);
    const cropLower = (safePlot.crop || '').toLowerCase();
    let yieldPerAcre = 28;
    if (/pepper|coffee|cardamom|tea/.test(cropLower)) {
      yieldPerAcre = 8;
    } else if (/chilli|chili|turmeric|ginger|garlic|coriander|cumin/.test(cropLower)) {
      yieldPerAcre = 18;
    } else if (/cotton|kapas|groundnut|soy|mustard|gram|tur|arhar|moong|urad|sesam|sunflower/.test(cropLower)) {
      yieldPerAcre = 13;
    } else if (/tomato|potato|onion|banana|cabbage|cauliflower|brinjal|carrot|mango|papaya|watermelon/.test(cropLower)) {
      yieldPerAcre = 75;
    } else if (/paddy|rice|wheat|maize|jowar|bajra|ragi/.test(cropLower)) {
      yieldPerAcre = 32;
    }
    const estYieldQ = Math.round(activePlot.acres * yieldPerAcre);
    const coldBufferQuintals = Math.round(estYieldQ * 0.75);
    const whrUnlockedInr = Math.round(coldBufferQuintals * activePlot.modalPricePerQ * 1.18 * 0.7);
    const carbonAnnualInr = Math.round(activePlot.acres * 3.05 * 18 * 84.5);

    return {
      dailyDripLiters,
      coldBufferQuintals,
      whrUnlockedInr,
      carbonAnnualInr,
    };
  }, [activePlot]);

  return (
    <RiceOsContext.Provider
      value={{
        lang,
        setLang,
        activePlot,
        setActivePlot: persistPlot,
        selectHubById,
        updatePlotFields,
        telemetry,
        syncLivePlotTelemetry,
        derived,
      }}
    >
      {children}
    </RiceOsContext.Provider>
  );
}

export function useRiceOs() {
  const ctx = useContext(RiceOsContext);
  if (!ctx) {
    throw new Error('useRiceOs must be used inside RiceOsProvider');
  }
  return ctx;
}
