'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Play,
  Pause,
  RotateCcw,
  CloudRain,
  Thermometer,
  Droplets,
  Wind,
  Bug,
  MapPin,
  ShieldCheck,
  Eye,
  Plane,
  TrendingUp,
  Layers,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';
import type { WeatherRegime } from '@/lib/openenv-farm';

type ConditionId = 'optimal' | 'drought' | 'blight' | 'glut' | 'export';
type LensId = 'natural' | 'ndvi' | 'moisture' | 'pest';

interface ConditionPreset {
  id: ConditionId;
  label: string;
  labelTe: string;
  realityId: string;
  rlRegime: WeatherRegime;
  tempC: number;
  rainMm: number;
  humidityPct: number;
  windKmh: number;
  soilMoisturePct: number;
  pestIdx: number;
  priceShockPct: number;
}

const CONDITION_PRESETS: ConditionPreset[] = [
  {
    id: 'optimal',
    label: 'Ideal Monsoon + Solar Drip',
    labelTe: 'ఆదర్శ వర్షాకాలం + సోలార్ డ్రిప్',
    realityId: 'R2',
    rlRegime: 'stochastic',
    tempC: 27,
    rainMm: 18,
    humidityPct: 62,
    windKmh: 9,
    soilMoisturePct: 38,
    pestIdx: 16,
    priceShockPct: 12,
  },
  {
    id: 'drought',
    label: 'El Niño Heat & Drought',
    labelTe: 'ఎల్ నినో తీవ్ర ఎండ & కరువు',
    realityId: 'R3',
    rlRegime: 'drought',
    tempC: 40,
    rainMm: 1,
    humidityPct: 36,
    windKmh: 16,
    soilMoisturePct: 15,
    pestIdx: 28,
    priceShockPct: 24,
  },
  {
    id: 'blight',
    label: 'Cyclone Storm & Blight Wave',
    labelTe: 'తుఫాను వర్షం & ఆకు తెగులు',
    realityId: 'R4',
    rlRegime: 'blight_wave',
    tempC: 23,
    rainMm: 52,
    humidityPct: 92,
    windKmh: 26,
    soilMoisturePct: 68,
    pestIdx: 74,
    priceShockPct: -6,
  },
  {
    id: 'glut',
    label: 'Mandi Price Crash + Cold WHR',
    labelTe: 'మండి ధర పతనం + కోల్డ్ WHR',
    realityId: 'R5',
    rlRegime: 'mandi_crash',
    tempC: 29,
    rainMm: 8,
    humidityPct: 58,
    windKmh: 10,
    soilMoisturePct: 34,
    pestIdx: 18,
    priceShockPct: -34,
  },
  {
    id: 'export',
    label: 'APEDA Zero-Residue + Carbon MRV',
    labelTe: 'APEDA ఎగుమతి QR + కార్బన్ క్రెడిట్',
    realityId: 'R6',
    rlRegime: 'stochastic',
    tempC: 26,
    rainMm: 14,
    humidityPct: 60,
    windKmh: 7,
    soilMoisturePct: 40,
    pestIdx: 10,
    priceShockPct: 28,
  },
];

function computeSavedPolygonAreaAndShape(
  savedPts: [number, number][] | null,
  fallbackLat: number,
  fallbackLon: number,
  fallbackAcres: number
): {
  svgPoints: Array<{ x: number; y: number; label: string }>;
  subsoilStrataStr: string;
  moistureBandStr: string;
  acresFromPoly: number | null;
  perimeterM: number;
  usingSavedBoundary: boolean;
} {
  let pts: [number, number][] = [];
  let usingSavedBoundary = false;

  if (savedPts && savedPts.length >= 3) {
    pts = savedPts;
    usingSavedBoundary = true;
  } else {
    const side = Math.sqrt(Math.max(0.5, fallbackAcres) * 4046.86);
    const dLat = side / 2 / 111132.92;
    const dLon = side / 2 / (111319.49 * Math.cos((fallbackLat * Math.PI) / 180));
    pts = [
      [fallbackLat + dLat * 0.95, fallbackLon - dLon * 0.9],
      [fallbackLat + dLat * 1.05, fallbackLon + dLon * 0.85],
      [fallbackLat - dLat * 0.85, fallbackLon + dLon * 1.02],
      [fallbackLat - dLat * 1.02, fallbackLon - dLon * 0.88],
    ];
  }

  const lats = pts.map((p) => p[0]);
  const lons = pts.map((p) => p[1]);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);
  const spanLat = Math.max(0.0001, maxLat - minLat);
  const spanLon = Math.max(0.0001, maxLon - minLon);

  const svgPoints = pts.map(([lat, lon], idx) => {
    const nx = (lon - minLon) / spanLon;
    const ny = 1 - (lat - minLat) / spanLat;
    const skewX = (ny - 0.5) * -44;
    const x = Math.round(160 + nx * 360 + skewX);
    const y = Math.round(186 + ny * 138);
    return { x, y, label: `P${idx + 1}` };
  });

  // Sort bottom-facing boundary edge points for clean 2.5D soil cross-section
  const sortedBottom = [...svgPoints].sort((a, b) => a.x - b.x);
  const subsoilStrataStr = [
    ...sortedBottom.map((p) => `${p.x},${p.y}`),
    ...sortedBottom.slice().reverse().map((p) => `${p.x},${p.y + 22}`),
  ].join(' ');
  const moistureBandStr = [
    ...sortedBottom.map((p) => `${p.x},${p.y + 5}`),
    ...sortedBottom.slice().reverse().map((p) => `${p.x},${p.y + 16}`),
  ].join(' ');

  const avgLatRad = (pts.reduce((s, p) => s + p[0], 0) / pts.length) * (Math.PI / 180);
  const mLat = 111132.92;
  const mLon = 111319.49 * Math.cos(avgLatRad);
  let area2 = 0;
  let perim = 0;
  for (let i = 0; i < pts.length; i++) {
    const j = (i + 1) % pts.length;
    const x1 = pts[i][1] * mLon;
    const y1 = pts[i][0] * mLat;
    const x2 = pts[j][1] * mLon;
    const y2 = pts[j][0] * mLat;
    area2 += x1 * y2 - x2 * y1;
    perim += Math.hypot(x2 - x1, y2 - y1);
  }
  const computedAcres = +(Math.abs(area2) / 2 / 4046.8564).toFixed(2);

  return {
    svgPoints,
    subsoilStrataStr,
    moistureBandStr,
    acresFromPoly: usingSavedBoundary && computedAcres > 0 ? computedAcres : null,
    perimeterM: Math.round(perim),
    usingSavedBoundary,
  };
}

export default function InteractiveFarmTwin({
  irrigationMode,
  onSyncScenario,
}: {
  irrigationMode: 'rainfed' | 'borewell' | 'solar-drip';
  onSyncScenario?: (payload: { realityId: string; rlRegime: WeatherRegime }) => void;
}) {
  const { lang, activePlot, updatePlotFields, telemetry, syncLivePlotTelemetry } = useRiceOs();
  const isTe = lang === 'te';

  const [savedPoly, setSavedPoly] = useState<[number, number][] | null>(null);
  const [conditionId, setConditionId] = useState<ConditionId>('optimal');
  const [lens, setLens] = useState<LensId>('natural');

  // Smooth continuous seasonal progress rendered at 60fps via rAF
  const [simDayFloat, setSimDayFloat] = useState<number>(64);
  const [playingSeason, setPlayingSeason] = useState<boolean>(true);
  const [simSpeed, setSimSpeed] = useState<1 | 2>(1);
  const [droneActive, setDroneActive] = useState<boolean>(false);

  // Controllable microclimate & stress parameters
  const [tempC, setTempC] = useState<number>(27);
  const [rainMm, setRainMm] = useState<number>(18);
  const [humidityPct, setHumidityPct] = useState<number>(62);
  const [windKmh, setWindKmh] = useState<number>(9);
  const [soilMoisturePct, setSoilMoisturePct] = useState<number>(38);
  const [pestIdx, setPestIdx] = useState<number>(16);
  const [priceShockPct, setPriceShockPct] = useState<number>(12);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('rice_saved_plot_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (pt): pt is [number, number] =>
              Array.isArray(pt) &&
              pt.length === 2 &&
              typeof pt[0] === 'number' &&
              typeof pt[1] === 'number' &&
              Number.isFinite(pt[0]) &&
              Number.isFinite(pt[1]) &&
              pt[0] >= -90 &&
              pt[0] <= 90 &&
              pt[1] >= -180 &&
              pt[1] <= 180
          );
          if (valid.length >= 3) setSavedPoly(valid);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (telemetry.lastSyncAt) {
      setTempC(Math.round(telemetry.temperatureC));
      setHumidityPct(Math.round(telemetry.humidityPct));
      setSoilMoisturePct(Math.round(telemetry.soilMoisturePct));
      setRainMm(Math.round(activePlot.rain5dMm));
    }
  }, [telemetry.lastSyncAt, telemetry.temperatureC, telemetry.humidityPct, telemetry.soilMoisturePct, activePlot.rain5dMm]);

  // Smooth requestAnimationFrame clock for buttery crop growth & harvest transitions
  useEffect(() => {
    if (!playingSeason) return;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let rafId = 0;
    let lastTs = performance.now();
    const rateDaysPerSec = simSpeed === 2 ? 7.5 : 3.6;

    const tick = (now: number) => {
      const dtSec = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      setSimDayFloat((prev) => {
        const next = prev + dtSec * rateDaysPerSec;
        return next >= 115 ? 4 : next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playingSeason, simSpeed]);

  const simDay = Math.round(simDayFloat);

  const applyPreset = (preset: ConditionPreset) => {
    setConditionId(preset.id);
    setTempC(preset.tempC);
    setRainMm(preset.rainMm);
    setHumidityPct(preset.humidityPct);
    setWindKmh(preset.windKmh);
    setSoilMoisturePct(preset.soilMoisturePct);
    setPestIdx(preset.pestIdx);
    setPriceShockPct(preset.priceShockPct);
    onSyncScenario?.({ realityId: preset.realityId, rlRegime: preset.rlRegime });
  };

  const parcelGeom = useMemo(
    () => computeSavedPolygonAreaAndShape(savedPoly, activePlot.lat, activePlot.lon, activePlot.acres),
    [savedPoly, activePlot.lat, activePlot.lon, activePlot.acres]
  );

  const activeAcres = activePlot.acres;

  const twinMetrics = useMemo(() => {
    const cropLower = (activePlot.crop || '').toLowerCase();
    let baseQPerAc = 30;
    let fruitHex = '#DC2626';
    if (/paddy|rice|wheat|maize|jowar|bajra|ragi/.test(cropLower)) {
      baseQPerAc = 32;
      fruitHex = '#EAB308';
    } else if (/pepper|coffee|cardamom|tea/.test(cropLower)) {
      baseQPerAc = 8;
      fruitHex = '#10B981';
    } else if (/cotton|kapas/.test(cropLower)) {
      baseQPerAc = 14;
      fruitHex = '#F8FAFC';
    } else if (/tomato|potato|onion|banana|mango/.test(cropLower)) {
      baseQPerAc = 75;
      fruitHex = cropLower.includes('banana') || cropLower.includes('mango') ? '#EAB308' : '#DC2626';
    } else if (/chilli|chili|turmeric|ginger/.test(cropLower)) {
      baseQPerAc = 18;
      fruitHex = cropLower.includes('turmeric') ? '#D97706' : '#DC2626';
    }

    const moistureStress = soilMoisturePct < 22 ? (22 - soilMoisturePct) * 0.024 : soilMoisturePct > 60 ? 0.14 : 0;
    const heatStress = tempC > 35 ? (tempC - 35) * 0.032 : 0;
    const pestStress = pestIdx > 32 ? (pestIdx - 32) * 0.0065 : 0;
    const dripMitigation = irrigationMode === 'solar-drip' ? 0.55 : irrigationMode === 'borewell' ? 0.72 : 1.0;

    const totalStressLoss = Math.min(0.62, (moistureStress + heatStress) * dripMitigation + pestStress);
    const phFactor = Math.abs(activePlot.soilPh - 6.5) > 1.1 ? 0.93 : 1.0;
    const growthProgress = Math.min(1, simDayFloat / 98);

    const estYieldQ = Math.max(1, Math.round(activeAcres * baseQPerAc * (1 - totalStressLoss) * phFactor));
    const currentBiomassQ = Math.max(0.5, +(estYieldQ * growthProgress).toFixed(1));

    const ndvi = Number(
      Math.min(0.92, Math.max(0.21, 0.25 + growthProgress * 0.62 - totalStressLoss * 0.45)).toFixed(2)
    );

    const effectiveEt0 = +(Math.max(2.2, 3.1 + (tempC - 24) * 0.19 - humidityPct * 0.015)).toFixed(1);
    const dripNeededLiters =
      soilMoisturePct > 55 || rainMm > 25
        ? 0
        : Math.round(((Math.max(0.6, effectiveEt0 - rainMm / 12) * 4046.86) / 0.9) * activeAcres);

    const adjustedMandiPerQ = Math.max(400, Math.round(activePlot.modalPricePerQ * (1 + priceShockPct / 100)));
    const coldDivertQ = priceShockPct < 0 || simDayFloat >= 95 ? Math.round(estYieldQ * 0.75) : Math.round(estYieldQ * 0.4);
    const whrCashInr = Math.round(coldDivertQ * activePlot.modalPricePerQ * 1.18 * 0.7);
    const carbonInr = Math.round(activeAcres * (irrigationMode === 'solar-drip' ? 3.1 : 1.6) * 18 * 84.5);

    const baseCostPerAc = irrigationMode === 'solar-drip' ? 16500 : irrigationMode === 'borewell' ? 19200 : 14800;
    const harvestPriceEff = priceShockPct < -12 ? Math.round(activePlot.modalPricePerQ * 1.14) : adjustedMandiPerQ;
    const projectedNetInr = Math.round(estYieldQ * harvestPriceEff + carbonInr * 0.5 - activeAcres * baseCostPerAc);

    const isStorm = rainMm >= 35 || windKmh >= 24;
    const isHeatwave = tempC >= 36 && rainMm < 5;
    const spraySafe = rainMm < 12 && windKmh <= 15;
    const canopyDryRisk = moistureStress > 0.14 || heatStress > 0.12;
    const pmfbyTriggered = totalStressLoss >= 0.25 || isStorm;

    const phenophase =
      simDay >= 98
        ? 'Harvest & Cold WHR'
        : simDay >= 72
        ? 'Fruit / Grain Ripening'
        : simDay >= 46
        ? 'Flowering Stage'
        : simDay >= 18
        ? 'Vegetative Canopy'
        : 'Seedling Emerge';

    return {
      fruitHex,
      ndvi,
      estYieldQ,
      currentBiomassQ,
      effectiveEt0,
      dripNeededLiters,
      coldDivertQ,
      whrCashInr,
      carbonInr,
      projectedNetInr,
      lossPct: Math.round(totalStressLoss * 100),
      isStorm,
      isHeatwave,
      spraySafe,
      canopyDryRisk,
      pmfbyTriggered,
      phenophase,
      growthProgress,
    };
  }, [
    activePlot.crop,
    activePlot.soilPh,
    activePlot.modalPricePerQ,
    activeAcres,
    soilMoisturePct,
    tempC,
    pestIdx,
    irrigationMode,
    simDayFloat,
    simDay,
    humidityPct,
    rainMm,
    priceShockPct,
    windKmh,
  ]);

  const rowCount = Math.min(9, Math.max(3, Math.round(2.6 + Math.sqrt(activeAcres) * 1.65)));
  const pondFillRatio = Math.min(0.94, Math.max(0.18, 0.28 + rainMm / 70));
  const polygonStr = parcelGeom.svgPoints.map((p) => `${p.x},${p.y}`).join(' ');

  // Cohesive painted atmospheric sky tuned to condition (quiet natural palette, no purple/neon slop)
  const skyStops = twinMetrics.isStorm
    ? ['#16202A', '#263646', '#405466']
    : rainMm >= 14
    ? ['#1B3347', '#2E536E', '#547D99']
    : twinMetrics.isHeatwave
    ? ['#432110', '#8B3E16', '#C97B3A']
    : ['#0D261C', '#164532', '#2E6F52'];

  const getPlantLeafHex = () => {
    if (lens === 'ndvi') {
      return twinMetrics.ndvi >= 0.72 ? '#16A34A' : twinMetrics.ndvi >= 0.5 ? '#CA8A04' : '#DC2626';
    }
    if (lens === 'moisture') {
      return soilMoisturePct >= 42 ? '#0284C7' : soilMoisturePct >= 24 ? '#38BDF8' : '#EA580C';
    }
    if (lens === 'pest') {
      return pestIdx >= 55 ? '#E11D48' : pestIdx >= 28 ? '#D97706' : '#16A34A';
    }
    if (twinMetrics.canopyDryRisk) return '#B45309';
    if (pestIdx >= 60) return '#65A30D';
    return '#15803D';
  };

  const leafHex = getPlantLeafHex();

  return (
    <section
      aria-label="Animated Farmland Digital Twin"
      className="mt-6 overflow-hidden rounded-2xl border border-slate-900/10 bg-[#FAF8F2] text-slate-900 shadow-xs"
    >
      {/* Calm Unslopped Instrument Header (Warm Parchment + Single Forest Accent) */}
      <div className="border-b border-slate-900/8 bg-white px-5 py-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className="font-mono font-medium text-[#0F5132]">
                {isTe ? 'స్పటిక డిజిటల్ ట్విన్' : 'Spatial Field Twin'}
              </span>
              <span className="text-slate-300">/</span>
              <span className="font-mono tabular-nums">
                {parcelGeom.usingSavedBoundary
                  ? `Custom Plotted Polygon (${parcelGeom.svgPoints.length} pins · ${parcelGeom.perimeterM}m bund)`
                  : `Scaled Field Boundary (${activeAcres} ac · ${parcelGeom.perimeterM}m bund)`}
              </span>
            </div>
            <h2 className="mt-1 text-xl font-medium tracking-tight text-slate-950 sm:text-2xl">
              {activePlot.hubName} · {activeAcres} acres ({(activeAcres * 0.4047).toFixed(2)} ha) ·{' '}
              <span className="text-[#0F5132]">{activePlot.crop}</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/?tab=inputs-plotter#platform"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-900/10 bg-[#FAF8F2] px-3 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100"
            >
              <MapPin className="h-4 w-4 stroke-[1.5] text-[#0F5132]" />
              <span>{isTe ? 'మ్యాప్‌లో సరిహద్దు మార్చండి' : 'Reshape boundary on map'}</span>
            </Link>

            <button
              type="button"
              onClick={() => void syncLivePlotTelemetry()}
              disabled={telemetry.syncing}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-900/10 bg-white px-3 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 stroke-[1.5] text-slate-600 ${telemetry.syncing ? 'animate-spin' : ''}`} />
              <span>{telemetry.syncing ? 'Syncing telemetry...' : 'Sync live weather & soil'}</span>
            </button>
          </div>
        </div>

        {/* Clean Environmental Condition Presets */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium text-slate-500">
            {isTe ? 'పరిస్థితి:' : 'Simulate condition'}
          </span>
          {CONDITION_PRESETS.map((preset) => {
            const active = conditionId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#0F5132] bg-[#0F5132] text-white'
                    : 'border-slate-900/10 bg-[#FAF8F2] text-slate-700 hover:border-slate-900/20 hover:bg-white'
                }`}
              >
                {isTe ? preset.labelTe : preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Dark Agrarian Viewport Canvas (Rich Visual Moment) + Quiet Parchment Side Deck */}
      <div className="grid lg:grid-cols-12">
        {/* Left: Focal Animated Field Scene */}
        <div className="border-b border-slate-900/8 bg-[#0C1410] text-white lg:col-span-8 lg:border-b-0 lg:border-r">
          {/* Sub-bar: Phase + Lenses + Bio-Drone */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#101B15] px-4 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono font-medium text-emerald-300 tabular-nums">
                Day {simDay} / 115 · {twinMetrics.phenophase}
              </span>
              <span className="text-white/25">|</span>
              <span className="font-mono text-slate-300 tabular-nums">
                NDVI {twinMetrics.ndvi} · Biomass {twinMetrics.currentBiomassQ}q / {twinMetrics.estYieldQ}q
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'natural', label: 'Natural twin' },
                  { id: 'ndvi', label: 'NDVI health' },
                  { id: 'moisture', label: 'Moisture map' },
                  { id: 'pest', label: 'Pest radar' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLens(item.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    lens === item.id
                      ? 'bg-white text-slate-950'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5 stroke-[1.5]" />
                  <span>{item.label}</span>
                </button>
              ))}

              <button
                type="button"
                onClick={() => setDroneActive((p) => !p)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  droneActive
                    ? twinMetrics.spraySafe
                      ? 'bg-[#0F5132] text-white ring-1 ring-emerald-400/50'
                      : 'bg-rose-700 text-white'
                    : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                }`}
              >
                <Plane className="h-3.5 w-3.5 stroke-[1.5]" />
                <span>
                  {droneActive
                    ? twinMetrics.spraySafe
                      ? 'Bio-drone active'
                      : 'Hold spray · wind/rain'
                    : 'Deploy bio-drone'}
                </span>
              </button>
            </div>
          </div>

          {/* Interactive SVG Spatial Scene with Soil Strata & Compositor Motion */}
          <div className="relative overflow-hidden">
            <svg
              viewBox="0 0 700 410"
              className="h-[340px] w-full sm:h-[410px]"
              role="img"
              aria-label="Animated Spatial Farmland Digital Twin"
            >
              <defs>
                <linearGradient id="twinSkyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={skyStops[0]} />
                  <stop offset="58%" stopColor={skyStops[1]} />
                  <stop offset="100%" stopColor={skyStops[2]} />
                </linearGradient>
                <linearGradient id="soilFieldGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop
                    offset="0%"
                    stopColor={
                      lens === 'moisture'
                        ? soilMoisturePct < 24
                          ? '#8A3B17'
                          : '#0B5374'
                        : soilMoisturePct < 24
                        ? '#5D3D24'
                        : '#253D27'
                    }
                  />
                  <stop
                    offset="100%"
                    stopColor={
                      lens === 'moisture'
                        ? soilMoisturePct < 24
                          ? '#66280C'
                          : '#083A52'
                        : soilMoisturePct < 24
                        ? '#462C18'
                        : '#1A2D1D'
                    }
                  />
                </linearGradient>
                <linearGradient id="pondWaterGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="100%" stopColor="#0284C7" />
                </linearGradient>
              </defs>

              {/* 1. Painted Atmospheric Sky & Distant Hills */}
              <rect x="0" y="0" width="700" height="410" fill="url(#twinSkyGrad)" />
              <path
                d="M0 166 Q135 128 280 152 T545 140 T700 158 L700 410 L0 410 Z"
                fill="#0E2118"
                opacity="0.72"
              />
              <path d="M0 174 L700 174 L700 410 L0 410 Z" fill="#09150F" />

              {/* Horizon Atmospheric Mist */}
              <rect x="0" y="162" width="700" height="22" fill="#FFFFFF" opacity="0.03" />

              {/* 2. Celestial Sun & Heat Shimmer (No sudden flashes) */}
              {!twinMetrics.isStorm && (
                <g transform="translate(595, 56)" className="weather-sun-spin">
                  <circle r="21" fill={twinMetrics.isHeatwave ? '#D97706' : '#EAB308'} opacity="0.9" />
                  <circle
                    r="30"
                    fill="none"
                    stroke={twinMetrics.isHeatwave ? '#F59E0B' : '#FDE047'}
                    strokeWidth="1.5"
                    strokeDasharray="5 5"
                  />
                </g>
              )}
              {twinMetrics.isHeatwave && (
                <g className="twin-heat-wave">
                  <path d="M110 154 Q210 144 310 154 T520 152" stroke="#FDBA74" strokeWidth="1.5" fill="none" />
                  <path d="M170 165 Q270 156 370 165 T590 163" stroke="#FB923C" strokeWidth="1.2" fill="none" />
                </g>
              )}

              {/* 3. Drifting Clouds */}
              {(rainMm > 6 || humidityPct > 62) && (
                <g className="weather-cloud-drift" opacity={twinMetrics.isStorm ? 0.88 : 0.55}>
                  <g transform="translate(110, 44)" fill={twinMetrics.isStorm ? '#475569' : '#CBD5E1'}>
                    <ellipse cx="40" cy="22" rx="35" ry="13" />
                    <ellipse cx="68" cy="18" rx="28" ry="14" />
                    <ellipse cx="22" cy="24" rx="22" ry="10" />
                  </g>
                  <g transform="translate(360, 32)" fill={twinMetrics.isStorm ? '#334155' : '#E2E8F0'}>
                    <ellipse cx="44" cy="22" rx="40" ry="14" />
                    <ellipse cx="76" cy="18" rx="30" ry="13" />
                  </g>
                </g>
              )}

              {/* 4. Topographic Subsoil Root Strata + Extruded Parcel Contour */}
              {parcelGeom.subsoilStrataStr && (
                <polygon points={parcelGeom.subsoilStrataStr} fill="#2A1D12" stroke="#1E140B" strokeWidth="1.5" />
              )}
              {parcelGeom.moistureBandStr && (
                <polygon
                  points={parcelGeom.moistureBandStr}
                  fill={soilMoisturePct > 28 ? '#0E7490' : '#78350F'}
                  opacity={Math.min(0.65, Math.max(0.18, soilMoisturePct / 95))}
                />
              )}

              {/* Main Farm Parcel Polygon */}
              <polygon
                points={polygonStr}
                fill="url(#soilFieldGrad)"
                stroke="#DF9F26"
                strokeWidth="2"
                strokeLinejoin="round"
              />

              {irrigationMode === 'borewell' && (
                <polygon points={polygonStr} fill="#0284C7" opacity="0.16" />
              )}

              {/* 5. Area-Scaled Crop Rows + Solar Drip Emitters + Canopy Sway */}
              {Array.from({ length: rowCount }).map((_, rIdx) => {
                const frac = (rIdx + 1) / (rowCount + 1);
                const y = 198 + frac * 118;
                const xStart = 180 - frac * 22;
                const xEnd = 502 - frac * 22;
                const plantsPerRow = Math.min(11, Math.max(5, Math.round(4.5 + Math.sqrt(activeAcres) * 1.9)));
                const swayDur = `${Math.max(1.4, 4.4 - windKmh * 0.1).toFixed(2)}s`;

                return (
                  <g key={rIdx}>
                    <line
                      x1={xStart}
                      y1={y + 4}
                      x2={xEnd}
                      y2={y + 4}
                      stroke="#0D1910"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      opacity="0.65"
                    />

                    {irrigationMode === 'solar-drip' && twinMetrics.dripNeededLiters > 0 && (
                      <>
                        <line x1={xStart} y1={y + 2} x2={xEnd} y2={y + 2} stroke="#0F172A" strokeWidth="2" />
                        <line
                          x1={xStart}
                          y1={y + 2}
                          x2={xEnd}
                          y2={y + 2}
                          stroke="#38BDF8"
                          strokeWidth="2"
                          className="twin-drip-flow"
                        />
                      </>
                    )}

                    {Array.from({ length: plantsPerRow }).map((__, cIdx) => {
                      const px = xStart + 14 + ((xEnd - xStart - 28) * cIdx) / Math.max(1, plantsPerRow - 1);
                      const canopyScale = 0.4 + twinMetrics.growthProgress * 0.88;
                      const stemH = 7 + canopyScale * 11;
                      const canopyRx = 5 + canopyScale * 5.8;
                      const canopyRy = 4 + canopyScale * 4.8;

                      return (
                        <g
                          key={cIdx}
                          transform={`translate(${px}, ${y})`}
                          className="twin-canopy-sway"
                          style={{ animationDuration: swayDur }}
                        >
                          <line x1="0" y1="2" x2="0" y2={-stemH} stroke="#166534" strokeWidth="1.7" />
                          <ellipse cx="-2.8" cy={-stemH + 2} rx={canopyRx * 0.68} ry={canopyRy * 0.65} fill={leafHex} opacity="0.9" />
                          <ellipse cx="2.8" cy={-stemH} rx={canopyRx * 0.72} ry={canopyRy * 0.7} fill={leafHex} />
                          {simDay >= 45 && simDay < 78 && (
                            <circle cx="0" cy={-stemH - 2} r="1.8" fill="#FEF08A" />
                          )}
                          {simDay >= 72 && (
                            <>
                              <circle cx="-2.8" cy={-stemH + 2.8} r="2.2" fill={twinMetrics.fruitHex} />
                              <circle cx="3.2" cy={-stemH + 2} r="2.2" fill={twinMetrics.fruitHex} />
                            </>
                          )}
                          {pestIdx >= 42 && rIdx % 2 === cIdx % 2 && (
                            <circle cx="0.8" cy={-stemH} r="1.7" fill="#F43F5E" />
                          )}
                        </g>
                      );
                    })}
                  </g>
                );
              })}

              {/* 6. Signature Brass Survey Corner Pins (P1..Pn) */}
              {parcelGeom.svgPoints.map((pt) => (
                <g key={pt.label} transform={`translate(${pt.x}, ${pt.y})`}>
                  <circle r="7" fill="#DF9F26" stroke="#FFFFFF" strokeWidth="1.6" />
                  <text
                    x="0"
                    y="2.5"
                    textAnchor="middle"
                    fill="#091912"
                    fontSize="7"
                    fontFamily="monospace"
                    fontWeight="600"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}

              {/* 7. Solar Array & Rainwater Catchment Pond */}
              <g transform="translate(24, 232)">
                {irrigationMode === 'solar-drip' && (
                  <g transform="translate(6, -24)">
                    <polygon points="0,14 26,0 48,10 22,24" fill="#1E3A5F" stroke="#7DD3FC" strokeWidth="1.4" />
                    <line x1="24" y1="22" x2="24" y2="34" stroke="#94A3B8" strokeWidth="2.2" />
                    <text x="0" y="-5" fill="#94A3B8" fontSize="8" fontFamily="monospace">
                      Solar drip
                    </text>
                  </g>
                )}

                <rect x="0" y="22" width="80" height="44" rx="6" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.2" />
                <rect
                  x="4"
                  y={22 + (1 - pondFillRatio) * 38}
                  width="72"
                  height={pondFillRatio * 38}
                  rx="4"
                  fill="url(#pondWaterGrad)"
                  opacity="0.86"
                />
                <line
                  x1="10"
                  y1={25 + (1 - pondFillRatio) * 38}
                  x2="68"
                  y2={25 + (1 - pondFillRatio) * 38}
                  stroke="#BAE6FD"
                  strokeWidth="1.2"
                  className="twin-pond-ripple"
                />
                <text x="40" y="79" textAnchor="middle" fill="#BAE6FD" fontSize="8.5" fontFamily="monospace">
                  Pond {Math.round(pondFillRatio * 100)}%
                </text>
              </g>

              {/* 8. 10km Micro-Cold Store & WHR Collateral Hub */}
              <g transform="translate(566, 224)">
                <rect
                  x="0"
                  y="14"
                  width="108"
                  height="64"
                  rx="6"
                  fill="#0F2018"
                  stroke={simDay >= 92 || priceShockPct < 0 ? '#10B981' : '#334155'}
                  strokeWidth="1.6"
                />
                <polygon points="-4,14 54,-4 112,14" fill="#143D33" stroke="#34D399" strokeWidth="1.1" />
                <text x="54" y="33" textAnchor="middle" fill="#6EE7B7" fontSize="8" fontFamily="monospace">
                  10 km cold hub
                </text>
                <text x="54" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="monospace" fontWeight="600">
                  {twinMetrics.coldDivertQ} q buffer
                </text>
                <text x="54" y="64" textAnchor="middle" fill="#FDE68A" fontSize="8.5" fontFamily="monospace">
                  ₹{twinMetrics.whrCashInr.toLocaleString('en-IN')} WHR
                </text>
              </g>

              {(simDay >= 90 || priceShockPct < -10) && (
                <path
                  d="M 505 268 Q 534 256 562 264"
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="2.2"
                  className="twin-drip-flow"
                />
              )}

              {/* 9. Animated Bio-Drone Sprayer Sweep */}
              {droneActive && (
                <g className="twin-drone-pass">
                  <g transform="translate(0, 150)">
                    <ellipse cx="0" cy="0" rx="18" ry="5" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
                    <line x1="-22" y1="-4" x2="-8" y2="-4" stroke="#E2E8F0" strokeWidth="1.8" />
                    <line x1="8" y1="-4" x2="22" y2="-4" stroke="#E2E8F0" strokeWidth="1.8" />
                    <polygon
                      points="-12,6 12,6 28,48 -28,48"
                      fill={twinMetrics.spraySafe ? '#10B981' : '#E11D48'}
                      opacity="0.25"
                    />
                  </g>
                </g>
              )}

              {/* 10. Animated Rain Streaks */}
              {rainMm >= 8 &&
                Array.from({ length: rainMm > 30 ? 22 : 11 }).map((_, idx) => (
                  <line
                    key={idx}
                    x1={35 + idx * 30}
                    y1={12 + (idx % 4) * 20}
                    x2={27 + idx * 30}
                    y2={32 + (idx % 4) * 20}
                    stroke="#7DD3FC"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    className="weather-raindrop"
                    style={{ animationDelay: `${(idx % 5) * 0.18}s` }}
                  />
                ))}

              {twinMetrics.isStorm && (
                <rect x="0" y="0" width="700" height="410" fill="#E0F2FE" className="weather-storm-flash pointer-events-none" />
              )}

              {/* Surveyor Scale Legend */}
              <g transform="translate(160, 386)">
                <line x1="0" y1="0" x2="100" y2="0" stroke="#94A3B8" strokeWidth="1.4" />
                <line x1="0" y1="-4" x2="0" y2="4" stroke="#94A3B8" strokeWidth="1.4" />
                <line x1="100" y1="-4" x2="100" y2="4" stroke="#94A3B8" strokeWidth="1.4" />
                <text x="110" y="3" fill="#CBD5E1" fontSize="9" fontFamily="monospace">
                  {activeAcres} ac ({(activeAcres * 40).toFixed(0)} guntas) · Perim ~{parcelGeom.perimeterM}m
                </text>
              </g>
            </svg>
          </div>

          {/* Season Timeline Scrubber + WCAG 2.2.2 Play/Pause Control */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#101B15] px-4 py-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPlayingSeason((p) => !p)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#FAF8F2] px-3 py-1.5 text-xs font-medium text-slate-950 transition-colors hover:bg-white"
              >
                {playingSeason ? (
                  <Pause className="h-3.5 w-3.5 stroke-[1.5]" />
                ) : (
                  <Play className="h-3.5 w-3.5 stroke-[1.5]" />
                )}
                <span>{playingSeason ? 'Pause growth' : 'Animate growth'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSimSpeed((s) => (s === 1 ? 2 : 1))}
                className="cursor-pointer rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 font-mono text-xs font-medium text-slate-200 transition-colors hover:bg-white/10"
              >
                {simSpeed}x speed
              </button>
              <button
                type="button"
                onClick={() => {
                  setSimDayFloat(0);
                  setPlayingSeason(true);
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 font-mono text-xs text-slate-300 transition-colors hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5 stroke-[1.5]" />
                <span>Day 0</span>
              </button>
            </div>

            <div className="flex min-w-[200px] flex-1 items-center gap-3">
              <span className="text-xs font-medium text-slate-300">Season day</span>
              <input
                type="range"
                min={0}
                max={115}
                value={simDay}
                aria-label="Season progression day"
                onChange={(e) => {
                  setPlayingSeason(false);
                  setSimDayFloat(Number(e.target.value));
                }}
                className="flex-1 accent-emerald-500"
              />
              <span className="font-mono text-xs font-medium text-white tabular-nums">{simDay} d</span>
            </div>
          </div>
        </div>

        {/* Right: Quiet Parchment Control Panel & Area-Calibrated Telemetry */}
        <div className="flex flex-col justify-between space-y-4 bg-[#FAF8F2] p-5 lg:col-span-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-900/10 pb-2">
              <span className="text-xs font-medium text-slate-700">Field area &amp; climate parameters</span>
              <span className="font-mono text-xs text-slate-500">{irrigationMode}</span>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-700">
                <span className="inline-flex items-center gap-2">
                  <Layers className="h-4 w-4 stroke-[1.5] text-slate-500" />
                  Selected plot area
                </span>
                <span className="font-mono font-medium text-slate-950 tabular-nums">{activeAcres} ac</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={15}
                step={0.5}
                value={activeAcres}
                aria-label="Selected plot area in acres"
                onChange={(e) => updatePlotFields({ acres: Number(e.target.value) })}
                className="mt-1.5 w-full accent-[#0F5132]"
              />
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              <div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Thermometer className="h-3.5 w-3.5 stroke-[1.5]" />
                    Temp
                  </span>
                  <span className="font-mono text-slate-950 tabular-nums">{tempC}°C</span>
                </div>
                <input
                  type="range"
                  min={18}
                  max={43}
                  value={tempC}
                  aria-label="Ambient temperature"
                  onChange={(e) => setTempC(Number(e.target.value))}
                  className="mt-1 w-full accent-[#0F5132]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <CloudRain className="h-3.5 w-3.5 stroke-[1.5]" />
                    Rain
                  </span>
                  <span className="font-mono text-slate-950 tabular-nums">{rainMm} mm</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={60}
                  value={rainMm}
                  aria-label="Rainfall depth"
                  onChange={(e) => setRainMm(Number(e.target.value))}
                  className="mt-1 w-full accent-[#0F5132]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Droplets className="h-3.5 w-3.5 stroke-[1.5]" />
                    Soil H₂O
                  </span>
                  <span className="font-mono text-slate-950 tabular-nums">{soilMoisturePct}%</span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={75}
                  value={soilMoisturePct}
                  aria-label="Soil moisture percentage"
                  onChange={(e) => setSoilMoisturePct(Number(e.target.value))}
                  className="mt-1 w-full accent-[#0F5132]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Wind className="h-3.5 w-3.5 stroke-[1.5]" />
                    Wind
                  </span>
                  <span className="font-mono text-slate-950 tabular-nums">{windKmh} km/h</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={32}
                  value={windKmh}
                  aria-label="Wind speed"
                  onChange={(e) => setWindKmh(Number(e.target.value))}
                  className="mt-1 w-full accent-[#0F5132]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Bug className="h-3.5 w-3.5 stroke-[1.5]" />
                    Pest risk
                  </span>
                  <span className="font-mono text-slate-950 tabular-nums">{pestIdx}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={95}
                  value={pestIdx}
                  aria-label="Pest pressure index"
                  onChange={(e) => setPestIdx(Number(e.target.value))}
                  className="mt-1 w-full accent-[#0F5132]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <TrendingUp className="h-3.5 w-3.5 stroke-[1.5]" />
                    Mandi Δ
                  </span>
                  <span className="font-mono text-slate-950 tabular-nums">
                    {priceShockPct >= 0 ? `+${priceShockPct}%` : `${priceShockPct}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min={-40}
                  max={35}
                  value={priceShockPct}
                  aria-label="Mandi price change"
                  onChange={(e) => setPriceShockPct(Number(e.target.value))}
                  className="mt-1 w-full accent-[#0F5132]"
                />
              </div>
            </div>
          </div>

          {/* Clean Stat Readouts (Surface Step + Hairline + Tabular Nums) */}
          <div className="space-y-3 rounded-xl border border-slate-900/8 bg-white p-4">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span className="font-medium text-slate-800">Simulated outputs ({activeAcres} ac)</span>
              <span className="font-mono tabular-nums">ET₀ {twinMetrics.effectiveEt0} mm/d</span>
            </div>

            <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums">
              <div className="rounded-lg border border-slate-900/6 bg-[#FAF8F2] p-2.5">
                <div className="font-sans text-[11px] text-slate-500">Drip target</div>
                <div className="mt-0.5 text-sm font-medium text-slate-950">
                  {twinMetrics.dripNeededLiters.toLocaleString('en-IN')} L/d
                </div>
              </div>
              <div className="rounded-lg border border-slate-900/6 bg-[#FAF8F2] p-2.5">
                <div className="font-sans text-[11px] text-slate-500">Projected harvest</div>
                <div className="mt-0.5 text-sm font-medium text-slate-950">
                  {twinMetrics.estYieldQ} q ({twinMetrics.lossPct}% loss)
                </div>
              </div>
              <div className="rounded-lg border border-slate-900/6 bg-[#FAF8F2] p-2.5">
                <div className="font-sans text-[11px] text-slate-500">Projected net</div>
                <div
                  className={`mt-0.5 text-sm font-medium ${
                    twinMetrics.projectedNetInr >= 0 ? 'text-[#0F5132]' : 'text-rose-700'
                  }`}
                >
                  ₹{twinMetrics.projectedNetInr.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="rounded-lg border border-slate-900/6 bg-[#FAF8F2] p-2.5">
                <div className="font-sans text-[11px] text-slate-500">Cold WHR credit</div>
                <div className="mt-0.5 text-sm font-medium text-slate-950">
                  ₹{twinMetrics.whrCashInr.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-900/8 pt-2.5 text-xs text-slate-700">
              <div className="flex items-center gap-2">
                {twinMetrics.spraySafe ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 stroke-[1.5] text-[#0F5132]" />
                ) : (
                  <AlertTriangle className="h-4 w-4 shrink-0 stroke-[1.5] text-rose-600" />
                )}
                <span>
                  {twinMetrics.spraySafe
                    ? 'Spray window clear for bio-drone or foliar IPM'
                    : `Hold spray: ${windKmh > 15 ? 'high drift wind' : 'rain washout risk'}`}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 stroke-[1.5] text-slate-600" />
                <span>
                  {twinMetrics.pmfbyTriggered
                    ? 'PMFBY weather loss trigger active (+auto claim dossier)'
                    : 'Crop resilience healthy · Carbon MRV eligible'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
