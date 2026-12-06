'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Play,
  Pause,
  RotateCcw,
  Sun,
  CloudRain,
  Thermometer,
  Droplets,
  Wind,
  Bug,
  MapPin,
  ShieldCheck,
  Sparkles,
  Eye,
  Plane,
  TrendingUp,
  Layers,
  CheckCircle2,
  AlertTriangle,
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
  badgeColor: string;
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
    badgeColor: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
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
    badgeColor: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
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
    badgeColor: 'bg-rose-500/20 text-rose-200 border-rose-400/40',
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
    badgeColor: 'bg-sky-500/20 text-sky-200 border-sky-400/40',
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
    badgeColor: 'bg-teal-500/20 text-teal-200 border-teal-400/40',
  },
];

function computeSavedPolygonAreaAndShape(
  savedPts: [number, number][] | null,
  fallbackLat: number,
  fallbackLon: number,
  fallbackAcres: number
): {
  svgPoints: Array<{ x: number; y: number; label: string }>;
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
    // Generate realistic slightly beveled parcel silhouette scaled cleanly to fallbackAcres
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

  // Project lat/lon into isometric parcel box (x: 130..530, y: 185..345)
  const svgPoints = pts.map(([lat, lon], idx) => {
    const nx = (lon - minLon) / spanLon; // 0..1 W->E
    const ny = 1 - (lat - minLat) / spanLat; // 0..1 N->S
    const skewX = (ny - 0.5) * -45;
    const x = Math.round(145 + nx * 360 + skewX);
    const y = Math.round(188 + ny * 145);
    return { x, y, label: `P${idx + 1}` };
  });

  // Haversine perimeter & projected Shoelace acres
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

  // Interactive seasonal simulation clock (Day 0..115) & speed
  const [simDay, setSimDay] = useState<number>(64);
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

  // Read exact plotted parcel polygon from localStorage (created in Satellite Plotter / India GIS)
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

  // Sync live telemetry changes when user hits Sync Live Soil & Weather
  useEffect(() => {
    if (telemetry.lastSyncAt) {
      setTempC(Math.round(telemetry.temperatureC));
      setHumidityPct(Math.round(telemetry.humidityPct));
      setSoilMoisturePct(Math.round(telemetry.soilMoisturePct));
      setRainMm(Math.round(activePlot.rain5dMm));
    }
  }, [telemetry.lastSyncAt, telemetry.temperatureC, telemetry.humidityPct, telemetry.soilMoisturePct, activePlot.rain5dMm]);

  // Animated season progression timer
  useEffect(() => {
    if (!playingSeason) return;
    const interval = setInterval(() => {
      setSimDay((prev) => (prev >= 115 ? 4 : prev + 1));
    }, simSpeed === 2 ? 140 : 280);
    return () => clearInterval(interval);
  }, [playingSeason, simSpeed]);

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

  // Use selected area slider OR plotted polygon acreage consistently
  const activeAcres = activePlot.acres;

  // Derived area-scaled agronomic + financial digital twin metrics
  const twinMetrics = useMemo(() => {
    const cropLower = (activePlot.crop || '').toLowerCase();
    let baseQPerAc = 30;
    let fruitHex = '#EF4444'; // Tomato/Chilli default
    if (/paddy|rice|wheat|maize|jowar|bajra|ragi/.test(cropLower)) {
      baseQPerAc = 32;
      fruitHex = '#FACC15'; // golden grain panicles
    } else if (/pepper|coffee|cardamom|tea/.test(cropLower)) {
      baseQPerAc = 8;
      fruitHex = '#10B981';
    } else if (/cotton|kapas/.test(cropLower)) {
      baseQPerAc = 14;
      fruitHex = '#F8FAFC';
    } else if (/tomato|potato|onion|banana|mango/.test(cropLower)) {
      baseQPerAc = 75;
      fruitHex = cropLower.includes('banana') || cropLower.includes('mango') ? '#FBBF24' : '#EF4444';
    } else if (/chilli|chili|turmeric|ginger/.test(cropLower)) {
      baseQPerAc = 18;
      fruitHex = cropLower.includes('turmeric') ? '#F59E0B' : '#DC2626';
    }

    const moistureStress = soilMoisturePct < 22 ? (22 - soilMoisturePct) * 0.024 : soilMoisturePct > 60 ? 0.14 : 0;
    const heatStress = tempC > 35 ? (tempC - 35) * 0.032 : 0;
    const pestStress = pestIdx > 32 ? (pestIdx - 32) * 0.0065 : 0;
    const dripMitigation = irrigationMode === 'solar-drip' ? 0.55 : irrigationMode === 'borewell' ? 0.72 : 1.0;

    const totalStressLoss = Math.min(0.62, (moistureStress + heatStress) * dripMitigation + pestStress);
    const phFactor = Math.abs(activePlot.soilPh - 6.5) > 1.1 ? 0.93 : 1.0;
    const growthProgress = Math.min(1, simDay / 98);

    const estYieldQ = Math.max(1, Math.round(activeAcres * baseQPerAc * (1 - totalStressLoss) * phFactor));
    const currentBiomassQ = Math.max(0.5, +(estYieldQ * growthProgress).toFixed(1));

    const ndvi = Number(
      Math.min(
        0.92,
        Math.max(0.21, 0.25 + growthProgress * 0.62 - totalStressLoss * 0.45)
      ).toFixed(2)
    );

    const effectiveEt0 = +(Math.max(2.2, 3.1 + (tempC - 24) * 0.19 - humidityPct * 0.015)).toFixed(1);
    const dripNeededLiters =
      soilMoisturePct > 55 || rainMm > 25
        ? 0
        : Math.round(((Math.max(0.6, effectiveEt0 - rainMm / 12) * 4046.86) / 0.9) * activeAcres);

    const adjustedMandiPerQ = Math.max(400, Math.round(activePlot.modalPricePerQ * (1 + priceShockPct / 100)));
    const coldDivertQ = priceShockPct < 0 || simDay >= 95 ? Math.round(estYieldQ * 0.75) : Math.round(estYieldQ * 0.4);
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
        ? 'Harvest & Cold-WHR'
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
      adjustedMandiPerQ,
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
    simDay,
    humidityPct,
    rainMm,
    priceShockPct,
    windKmh,
  ]);

  // Number of rendered crop rows + plants per row scales visibly with selected acreage!
  const rowCount = Math.min(9, Math.max(3, Math.round(2.6 + Math.sqrt(activeAcres) * 1.65)));
  const pondFillRatio = Math.min(0.95, Math.max(0.18, 0.28 + rainMm / 70));
  const polygonStr = parcelGeom.svgPoints.map((p) => `${p.x},${p.y}`).join(' ');
  const polyBaseStr = parcelGeom.svgPoints.map((p) => `${p.x},${p.y + 12}`).join(' ');

  // Sky gradient dynamically matches weather conditions
  const skyStops = twinMetrics.isStorm
    ? ['#09121E', '#1E293B', '#334155']
    : rainMm >= 14
    ? ['#0F2942', '#1E4968', '#33658A']
    : twinMetrics.isHeatwave
    ? ['#451A03', '#9A3412', '#D97706']
    : ['#062C22', '#0E4B39', '#1D7458'];

  // Canopy leaf color reacts dynamically to lens + plant health
  const getPlantLeafHex = () => {
    if (lens === 'ndvi') {
      return twinMetrics.ndvi >= 0.72 ? '#10B981' : twinMetrics.ndvi >= 0.5 ? '#FACC15' : '#EF4444';
    }
    if (lens === 'moisture') {
      return soilMoisturePct >= 42 ? '#0EA5E9' : soilMoisturePct >= 24 ? '#38BDF8' : '#F97316';
    }
    if (lens === 'pest') {
      return pestIdx >= 55 ? '#F43F5E' : pestIdx >= 28 ? '#F59E0B' : '#22C55E';
    }
    if (twinMetrics.canopyDryRisk) return '#CA8A04';
    if (pestIdx >= 60) return '#65A30D';
    return '#16A34A';
  };

  const leafHex = getPlantLeafHex();

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-slate-800 bg-[#05100B] text-white shadow-xl">
      {/* Header + Live Area Proof + Scenarios */}
      <div className="border-b border-white/10 bg-[#081A12] px-4 py-4 sm:px-6">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                <Sparkles className="h-3 w-3" />
                {isTe ? 'లైవ్ స్పేషియల్ ఫార్మ్ డిజిటల్ ట్విన్' : 'Animated Spatial Farm Digital Twin'}
              </span>
              <span className="rounded-md border border-sky-400/30 bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] text-sky-200">
                {parcelGeom.usingSavedBoundary
                  ? `Custom Plotted Polygon (${parcelGeom.svgPoints.length} pins · ${parcelGeom.perimeterM}m bund)`
                  : `Scaled Farm Footprint (${activeAcres} ac · ${parcelGeom.perimeterM}m bund)`}
              </span>
            </div>
            <h2 className="mt-2 text-lg font-semibold tracking-tight text-white sm:text-xl">
              {activePlot.hubName} — {activeAcres} Acres ({(activeAcres * 0.4047).toFixed(2)} ha) ·{' '}
              <span className="text-amber-300">{activePlot.crop}</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/?tab=inputs-plotter#platform"
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-500/15 px-3 py-1.5 font-mono text-[11px] font-semibold text-sky-200 hover:bg-sky-500/25"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>{isTe ? 'మ్యాప్‌లో సరిహద్దు మార్చండి' : 'Reshape Area on Map'}</span>
            </Link>

            <button
              type="button"
              onClick={() => void syncLivePlotTelemetry()}
              disabled={telemetry.syncing}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 font-mono text-[11px] font-semibold text-white hover:bg-white/20 disabled:opacity-60"
            >
              <span>{telemetry.syncing ? 'Syncing APIs...' : 'Sync Live Weather & Soil'}</span>
            </button>
          </div>
        </div>

        {/* One-Click Environmental Condition Presets */}
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Simulate Condition:
          </span>
          {CONDITION_PRESETS.map((preset) => {
            const active = conditionId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  active
                    ? preset.badgeColor + ' ring-1 ring-white/40'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {isTe ? preset.labelTe : preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Animated Spatial Twin Canvas (Left 8) + Live Physics Sliders & Verdict (Right 4) */}
      <div className="grid lg:grid-cols-12">
        {/* Left: Live Animated 2.5D Farmland Digital Twin Viewport */}
        <div className="relative border-b border-white/10 lg:col-span-8 lg:border-b-0 lg:border-r">
          {/* HUD Top Overlay */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-black/40 px-4 py-2.5 text-[11px]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono font-semibold text-emerald-300">
                DAY {simDay}/115 · {twinMetrics.phenophase.toUpperCase()}
              </span>
              <span className="font-mono text-slate-300 tabular-nums">
                NDVI {twinMetrics.ndvi} · Biomass {twinMetrics.currentBiomassQ}q / {twinMetrics.estYieldQ}q
              </span>
            </div>

            {/* Lens Switcher + Drone Trigger */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'natural', label: 'Natural Twin' },
                  { id: 'ndvi', label: 'NDVI Health' },
                  { id: 'moisture', label: 'Moisture Map' },
                  { id: 'pest', label: 'Pest Radar' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLens(item.id)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 font-mono text-[10px] font-medium ${
                    lens === item.id ? 'bg-amber-400 text-slate-950 font-bold' : 'bg-white/10 text-slate-300 hover:bg-white/20'
                  }`}
                >
                  <Eye className="h-3 w-3" />
                  <span>{item.label}</span>
                </button>
              ))}

              <button
                type="button"
                onClick={() => setDroneActive((p) => !p)}
                className={`inline-flex cursor-pointer items-center gap-1 rounded px-2.5 py-1 font-mono text-[10px] font-semibold ${
                  droneActive
                    ? twinMetrics.spraySafe
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-rose-500 text-white'
                    : 'border border-white/20 bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <Plane className="h-3 w-3" />
                <span>{droneActive ? (twinMetrics.spraySafe ? 'Bio-Drone Active' : 'NO-SPRAY Drift Alert') : 'Deploy Bio-Drone'}</span>
              </button>
            </div>
          </div>

          {/* Interactive SVG Spatial Twin World */}
          <div className="relative overflow-hidden bg-[#040E0A]">
            <svg viewBox="0 0 680 390" className="h-[340px] w-full sm:h-[400px]" role="img" aria-label="Animated Farmland Digital Twin">
              <defs>
                <linearGradient id="twinSkyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={skyStops[0]} />
                  <stop offset="55%" stopColor={skyStops[1]} />
                  <stop offset="100%" stopColor={skyStops[2]} />
                </linearGradient>
                <linearGradient id="soilFieldGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop
                    offset="0%"
                    stopColor={
                      lens === 'moisture'
                        ? soilMoisturePct < 24
                          ? '#7C2D12'
                          : '#075985'
                        : soilMoisturePct < 24
                        ? '#5C3A21'
                        : '#29402B'
                    }
                  />
                  <stop
                    offset="100%"
                    stopColor={
                      lens === 'moisture'
                        ? soilMoisturePct < 24
                          ? '#9A3412'
                          : '#0369A1'
                        : soilMoisturePct < 24
                        ? '#442A17'
                        : '#1A2D1D'
                    }
                  />
                </linearGradient>
                <linearGradient id="pondWaterGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="100%" stopColor="#0284C7" />
                </linearGradient>
              </defs>

              {/* 1. Sky Dome */}
              <rect x="0" y="0" width="680" height="390" fill="url(#twinSkyGrad)" />

              {/* Rolling Distant Deccan / Indian Horizon */}
              <path
                d="M0 168 Q120 132 250 154 T510 144 T680 162 L680 390 L0 390 Z"
                fill="#0A2319"
                opacity="0.7"
              />
              <path d="M0 175 L680 175 L680 390 L0 390 Z" fill="#071911" />

              {/* 2. Animated Sun or Heatwave Shimmer */}
              {!twinMetrics.isStorm && (
                <g transform="translate(570, 56)" className="weather-sun-spin">
                  <circle r="22" fill={twinMetrics.isHeatwave ? '#F97316' : '#FACC15'} opacity="0.92" />
                  <circle
                    r="32"
                    fill="none"
                    stroke={twinMetrics.isHeatwave ? '#FB923C' : '#FDE047'}
                    strokeWidth="2"
                    strokeDasharray="6 6"
                  />
                </g>
              )}
              {twinMetrics.isHeatwave && (
                <g className="twin-heat-wave" opacity="0.4">
                  <path d="M90 152 Q180 142 270 152 T460 150" stroke="#FDBA74" strokeWidth="2" fill="none" />
                  <path d="M160 165 Q260 155 360 165 T580 162" stroke="#FB923C" strokeWidth="1.5" fill="none" />
                </g>
              )}

              {/* 3. Drifting Weather Clouds */}
              {(rainMm > 6 || humidityPct > 65) && (
                <g className="weather-cloud-drift" opacity={twinMetrics.isStorm ? 0.92 : 0.65}>
                  <g transform="translate(110, 42)" fill={twinMetrics.isStorm ? '#475569' : '#CBD5E1'}>
                    <ellipse cx="38" cy="22" rx="34" ry="14" />
                    <ellipse cx="64" cy="18" rx="28" ry="15" />
                    <ellipse cx="22" cy="24" rx="22" ry="11" />
                  </g>
                  <g transform="translate(340, 32)" fill={twinMetrics.isStorm ? '#334155' : '#E2E8F0'}>
                    <ellipse cx="44" cy="22" rx="40" ry="15" />
                    <ellipse cx="75" cy="18" rx="30" ry="14" />
                  </g>
                </g>
              )}

              {/* 4. Exact Plotted Farm Parcel 2.5D Extruded Terrace */}
              <polygon points={polyBaseStr} fill="#1E140B" stroke="#451A03" strokeWidth="2" />
              <polygon
                points={polygonStr}
                fill="url(#soilFieldGrad)"
                stroke="#F59E0B"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />

              {/* Irrigation Glow Grid Overlay under Borewell vs Solar Drip */}
              {irrigationMode === 'borewell' && (
                <polygon points={polygonStr} fill="#0EA5E9" opacity="0.2" />
              )}

              {/* 5. Area-Scaled Crop Rows + Drip Tubes + Animated Phenology Plants */}
              {Array.from({ length: rowCount }).map((_, rIdx) => {
                const frac = (rIdx + 1) / (rowCount + 1);
                const y = 200 + frac * 124;
                const xStart = 170 - frac * 22;
                const xEnd = 490 - frac * 22;
                const plantsPerRow = Math.min(11, Math.max(5, Math.round(4.5 + Math.sqrt(activeAcres) * 1.9)));
                const swayDur = `${Math.max(1.2, 4.2 - windKmh * 0.1).toFixed(2)}s`;

                return (
                  <g key={rIdx}>
                    {/* Raised Soil Bed Line */}
                    <line x1={xStart} y1={y + 4} x2={xEnd} y2={y + 4} stroke="#111C13" strokeWidth="5" strokeLinecap="round" opacity="0.7" />

                    {/* Animated Solar Drip Pipe + Water Pulse Droplets */}
                    {irrigationMode === 'solar-drip' && twinMetrics.dripNeededLiters > 0 && (
                      <>
                        <line x1={xStart} y1={y + 2} x2={xEnd} y2={y + 2} stroke="#0F172A" strokeWidth="2.2" />
                        <line
                          x1={xStart}
                          y1={y + 2}
                          x2={xEnd}
                          y2={y + 2}
                          stroke="#38BDF8"
                          strokeWidth="2.2"
                          className="twin-drip-flow"
                        />
                      </>
                    )}

                    {/* Dynamic Phenophase Crop Plants */}
                    {Array.from({ length: plantsPerRow }).map((__, cIdx) => {
                      const px = xStart + 14 + ((xEnd - xStart - 28) * cIdx) / Math.max(1, plantsPerRow - 1);
                      const canopyScale = 0.4 + twinMetrics.growthProgress * 0.9;
                      const stemH = 7 + canopyScale * 11;
                      const canopyRx = 5 + canopyScale * 6;
                      const canopyRy = 4 + canopyScale * 5;

                      return (
                        <g
                          key={cIdx}
                          transform={`translate(${px}, ${y})`}
                          className="twin-canopy-sway"
                          style={{ animationDuration: swayDur }}
                        >
                          <line x1="0" y1="2" x2="0" y2={-stemH} stroke="#15803D" strokeWidth="1.8" />
                          <ellipse cx="-3" cy={-stemH + 2} rx={canopyRx * 0.68} ry={canopyRy * 0.65} fill={leafHex} opacity="0.92" />
                          <ellipse cx="3" cy={-stemH} rx={canopyRx * 0.72} ry={canopyRy * 0.7} fill={leafHex} />
                          {/* Flowering blossoms on Day 45-78 */}
                          {simDay >= 45 && simDay < 78 && (
                            <circle cx="0" cy={-stemH - 2} r="2" fill="#FEF08A" />
                          )}
                          {/* Ripening Crop Fruit/Grain Clusters on Day 72+ */}
                          {simDay >= 72 && (
                            <>
                              <circle cx="-3" cy={-stemH + 3} r="2.3" fill={twinMetrics.fruitHex} />
                              <circle cx="3.5" cy={-stemH + 2} r="2.3" fill={twinMetrics.fruitHex} />
                            </>
                          )}
                          {/* Fungal / Pest Spot Alert Dots when pest pressure high */}
                          {pestIdx >= 42 && rIdx % 2 === cIdx % 2 && (
                            <circle cx="1" cy={-stemH} r="1.8" fill="#FB7185" />
                          )}
                        </g>
                      );
                    })}
                  </g>
                );
              })}

              {/* 6. GeoPolygon Corner Pins (P1..Pn from Farmer's Selected Boundary) */}
              {parcelGeom.svgPoints.map((pt) => (
                <g key={pt.label} transform={`translate(${pt.x}, ${pt.y})`}>
                  <circle r="7" fill="#DF9F26" stroke="#FFFFFF" strokeWidth="1.8" />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    fill="#091912"
                    fontSize="7"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}

              {/* 7. Sub-Zone Solar Pump + Rainwater Harvest Pond (Left Flank) */}
              <g transform="translate(22, 232)">
                {/* Solar PV Array */}
                {irrigationMode === 'solar-drip' && (
                  <g transform="translate(6, -24)">
                    <polygon points="0,14 26,0 48,10 22,24" fill="#1E3A8A" stroke="#60A5FA" strokeWidth="1.5" />
                    <line x1="24" y1="22" x2="24" y2="34" stroke="#94A3B8" strokeWidth="2.5" />
                    <text x="0" y="-5" fill="#7DD3FC" fontSize="8" fontFamily="monospace">
                      PM-KUSUM SOLAR
                    </text>
                  </g>
                )}

                {/* Rain-Fed Farm Pond */}
                <rect x="0" y="22" width="76" height="44" rx="8" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.4" />
                <rect
                  x="4"
                  y={22 + (1 - pondFillRatio) * 38}
                  width="68"
                  height={pondFillRatio * 38}
                  rx="5"
                  fill="url(#pondWaterGrad)"
                  opacity="0.88"
                />
                <text x="38" y="79" textAnchor="middle" fill="#BAE6FD" fontSize="8" fontFamily="monospace">
                  FARM POND {Math.round(pondFillRatio * 100)}%
                </text>
              </g>

              {/* 8. Right Flank: 10km Micro-Cold Store & WHR / APEDA Hub */}
              <g transform="translate(556, 224)">
                <rect
                  x="0"
                  y="14"
                  width="102"
                  height="64"
                  rx="8"
                  fill="#0B241A"
                  stroke={simDay >= 92 || priceShockPct < 0 ? '#10B981' : '#334155'}
                  strokeWidth="1.8"
                />
                <polygon points="-4,14 51,-6 106,14" fill="#134E4A" stroke="#2DD4BF" strokeWidth="1.2" />
                <text x="51" y="34" textAnchor="middle" fill="#34D399" fontSize="8" fontFamily="monospace" fontWeight="bold">
                  10KM COLD + WHR
                </text>
                <text x="51" y="50" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="monospace" fontWeight="bold">
                  {twinMetrics.coldDivertQ} q BUFFER
                </text>
                <text x="51" y="65" textAnchor="middle" fill="#FDE68A" fontSize="8.5" fontFamily="monospace">
                  ₹{twinMetrics.whrCashInr.toLocaleString('en-IN')} WHR
                </text>
              </g>

              {/* Animated Crate Dispatch Flow Arrow from Plot -> Cold Hub */}
              {(simDay >= 90 || priceShockPct < -10) && (
                <path
                  d="M 495 270 Q 525 258 552 266"
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="2.5"
                  className="twin-drip-flow"
                />
              )}

              {/* 9. Animated Bio-Drone Sprayer Sweep */}
              {droneActive && (
                <g className="twin-drone-pass">
                  <g transform="translate(0, 152)">
                    <ellipse cx="0" cy="0" rx="18" ry="5" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
                    <line x1="-22" y1="-4" x2="-8" y2="-4" stroke="#E2E8F0" strokeWidth="2" />
                    <line x1="8" y1="-4" x2="22" y2="-4" stroke="#E2E8F0" strokeWidth="2" />
                    {/* Spray Mist Cone */}
                    <polygon
                      points="-12,6 12,6 28,48 -28,48"
                      fill={twinMetrics.spraySafe ? '#10B981' : '#F43F5E'}
                      opacity="0.28"
                    />
                  </g>
                </g>
              )}

              {/* 10. Animated Raindrops Overlay */}
              {rainMm >= 8 &&
                Array.from({ length: rainMm > 30 ? 22 : 11 }).map((_, idx) => (
                  <line
                    key={idx}
                    x1={35 + idx * 29}
                    y1={12 + (idx % 4) * 20}
                    x2={27 + idx * 29}
                    y2={32 + (idx % 4) * 20}
                    stroke="#7DD3FC"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    className="weather-raindrop"
                    style={{ animationDelay: `${(idx % 5) * 0.18}s` }}
                  />
                ))}

              {/* Storm Lightning Flash Overlay */}
              {twinMetrics.isStorm && (
                <rect x="0" y="0" width="680" height="390" fill="#E0F2FE" className="weather-storm-flash pointer-events-none" />
              )}

              {/* Area Scale Indicator on Canvas Bottom */}
              <g transform="translate(145, 368)">
                <line x1="0" y1="0" x2="110" y2="0" stroke="#94A3B8" strokeWidth="1.5" />
                <line x1="0" y1="-4" x2="0" y2="4" stroke="#94A3B8" strokeWidth="1.5" />
                <line x1="110" y1="-4" x2="110" y2="4" stroke="#94A3B8" strokeWidth="1.5" />
                <text x="120" y="3" fill="#CBD5E1" fontSize="9" fontFamily="monospace">
                  Scaled Boundary: {activeAcres} ac ({(activeAcres * 40).toFixed(0)} guntas) · Perim ~{parcelGeom.perimeterM}m
                </text>
              </g>
            </svg>
          </div>

          {/* Season Timeline Scrubber + Play Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#081912] px-4 py-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPlayingSeason((p) => !p)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
              >
                {playingSeason ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{playingSeason ? 'Pause Growth' : 'Animate Growth'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSimSpeed((s) => (s === 1 ? 2 : 1))}
                className="cursor-pointer rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-slate-200 hover:bg-white/20"
              >
                {simSpeed}x Speed
              </button>
              <button
                type="button"
                onClick={() => {
                  setSimDay(0);
                  setPlayingSeason(true);
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 font-mono text-[11px] text-slate-300 hover:bg-white/20"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Day 0</span>
              </button>
            </div>

            <div className="flex flex-1 items-center gap-3 min-w-[200px]">
              <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">Season Day</span>
              <input
                type="range"
                min={0}
                max={115}
                value={simDay}
                onChange={(e) => {
                  setPlayingSeason(false);
                  setSimDay(Number(e.target.value));
                }}
                className="flex-1 accent-emerald-400"
              />
              <span className="font-mono text-xs font-bold text-white tabular-nums">{simDay}d</span>
            </div>
          </div>
        </div>

        {/* Right: Area & Environmental Sliders + End-to-End Telemetry Outputs */}
        <div className="flex flex-col justify-between space-y-4 bg-[#08150F] p-4 sm:p-5 lg:col-span-4">
          {/* Interactive Area + Condition Sliders */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                Condition &amp; Area Controls
              </span>
              <span className="font-mono text-[10px] text-emerald-300">{irrigationMode.toUpperCase()}</span>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <Layers className="h-3 w-3 text-emerald-400" />
                  Selected Plot Area
                </span>
                <span className="font-mono font-semibold text-white tabular-nums">{activeAcres} ac</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={15}
                step={0.5}
                value={activeAcres}
                onChange={(e) => updatePlotFields({ acres: Number(e.target.value) })}
                className="mt-1 w-full accent-emerald-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <Thermometer className="h-3 w-3 text-amber-400" />
                    Temp
                  </span>
                  <span className="font-mono text-white tabular-nums">{tempC}°C</span>
                </div>
                <input
                  type="range"
                  min={18}
                  max={43}
                  value={tempC}
                  onChange={(e) => setTempC(Number(e.target.value))}
                  className="mt-1 w-full accent-amber-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <CloudRain className="h-3 w-3 text-sky-400" />
                    Rain
                  </span>
                  <span className="font-mono text-white tabular-nums">{rainMm}mm</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={60}
                  value={rainMm}
                  onChange={(e) => setRainMm(Number(e.target.value))}
                  className="mt-1 w-full accent-sky-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <Droplets className="h-3 w-3 text-cyan-400" />
                    Soil H₂O
                  </span>
                  <span className="font-mono text-white tabular-nums">{soilMoisturePct}%</span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={75}
                  value={soilMoisturePct}
                  onChange={(e) => setSoilMoisturePct(Number(e.target.value))}
                  className="mt-1 w-full accent-cyan-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <Wind className="h-3 w-3 text-slate-300" />
                    Wind
                  </span>
                  <span className="font-mono text-white tabular-nums">{windKmh}km/h</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={32}
                  value={windKmh}
                  onChange={(e) => setWindKmh(Number(e.target.value))}
                  className="mt-1 w-full accent-slate-300"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <Bug className="h-3 w-3 text-rose-400" />
                    Pest Idx
                  </span>
                  <span className="font-mono text-white tabular-nums">{pestIdx}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={95}
                  value={pestIdx}
                  onChange={(e) => setPestIdx(Number(e.target.value))}
                  className="mt-1 w-full accent-rose-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <TrendingUp className="h-3 w-3 text-emerald-400" />
                    Mandi Δ
                  </span>
                  <span className="font-mono text-white tabular-nums">
                    {priceShockPct >= 0 ? `+${priceShockPct}%` : `${priceShockPct}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min={-40}
                  max={35}
                  value={priceShockPct}
                  onChange={(e) => setPriceShockPct(Number(e.target.value))}
                  className="mt-1 w-full accent-emerald-400"
                />
              </div>
            </div>
          </div>

          {/* Live Area-Calibrated Output Telemetry */}
          <div className="space-y-2.5 rounded-xl border border-white/10 bg-black/40 p-3.5">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-emerald-300">
              <span>Live Twin Outputs ({activeAcres} ac)</span>
              <span>ET₀ {twinMetrics.effectiveEt0}mm/d</span>
            </div>

            <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums">
              <div className="rounded-lg border border-white/10 bg-white/5 p-2">
                <div className="text-[10px] text-slate-400">Drip Required</div>
                <div className="font-semibold text-sky-300">
                  {twinMetrics.dripNeededLiters.toLocaleString('en-IN')} L/d
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 p-2">
                <div className="text-[10px] text-slate-400">Proj. Harvest</div>
                <div className="font-semibold text-white">
                  {twinMetrics.estYieldQ} q ({twinMetrics.lossPct}% stress)
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 p-2">
                <div className="text-[10px] text-slate-400">Projected Net</div>
                <div
                  className={`font-semibold ${
                    twinMetrics.projectedNetInr >= 0 ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  ₹{twinMetrics.projectedNetInr.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 p-2">
                <div className="text-[10px] text-slate-400">Carbon + WHR</div>
                <div className="font-semibold text-amber-300">
                  ₹{twinMetrics.whrCashInr.toLocaleString('en-IN')} WHR
                </div>
              </div>
            </div>

            {/* Instant Agronomic & Insurance Status */}
            <div className="space-y-1.5 border-t border-white/10 pt-2 text-[11px]">
              <div className="flex items-center gap-1.5 text-slate-200">
                {twinMetrics.spraySafe ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                )}
                <span>
                  {twinMetrics.spraySafe
                    ? 'Spray Window CLEAR for Bio-Drone / Foliar IPM'
                    : `HOLD SPRAY: ${windKmh > 15 ? 'High drift wind' : 'Rain washout risk'}`}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-slate-200">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                <span>
                  {twinMetrics.pmfbyTriggered
                    ? 'PMFBY Weather Stress Loss Trigger ACTIVE (+Auto Claim)'
                    : 'Crop Resilience Healthy · Carbon MRV Eligible'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
