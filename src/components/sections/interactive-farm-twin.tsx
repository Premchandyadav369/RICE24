'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Play,
  Pause,
  RotateCcw,
  StepForward,
  MapPin,
  CloudRain,
  Droplets,
  Sprout,
  Warehouse,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Download,
  Plane,
  ArrowRight,
  GitBranch,
  ShieldCheck,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';
import type { WeatherRegime } from '@/lib/openenv-farm';
import Farm3DSimulationCanvas from './farm-3d-simulation-canvas';

type ConditionId = 'optimal' | 'drought' | 'blight' | 'glut' | 'export';
type NodeId = 1 | 2 | 3 | 4 | 5 | 6;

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
  coldSharePct: number;
}

const CONDITION_PRESETS: ConditionPreset[] = [
  {
    id: 'optimal',
    label: 'Ideal monsoon + solar drip',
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
    coldSharePct: 50,
  },
  {
    id: 'drought',
    label: 'El Niño heat & drought',
    labelTe: 'ఎల్ నినో ఎండ & కరువు',
    realityId: 'R3',
    rlRegime: 'drought',
    tempC: 40,
    rainMm: 1,
    humidityPct: 36,
    windKmh: 16,
    soilMoisturePct: 15,
    pestIdx: 28,
    priceShockPct: 24,
    coldSharePct: 40,
  },
  {
    id: 'blight',
    label: 'Cyclone storm & blight wave',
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
    coldSharePct: 60,
  },
  {
    id: 'glut',
    label: 'Mandi price crash + cold WHR',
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
    coldSharePct: 85,
  },
  {
    id: 'export',
    label: 'APEDA export QR + carbon MRV',
    labelTe: 'APEDA ఎగుమతి QR + కార్బన్',
    realityId: 'R6',
    rlRegime: 'stochastic',
    tempC: 26,
    rainMm: 14,
    humidityPct: 60,
    windKmh: 7,
    soilMoisturePct: 40,
    pestIdx: 10,
    priceShockPct: 28,
    coldSharePct: 75,
  },
];

function projectMiniPolygon(
  savedPts: [number, number][] | null,
  fallbackLat: number,
  fallbackLon: number,
  fallbackAcres: number
): {
  svgPts: Array<{ x: number; y: number; label: string }>;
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
      [fallbackLat + dLat * 0.94, fallbackLon - dLon * 0.9],
      [fallbackLat + dLat * 1.04, fallbackLon + dLon * 0.86],
      [fallbackLat - dLat * 0.86, fallbackLon + dLon * 1.02],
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

  const svgPts = pts.map(([lat, lon], idx) => ({
    x: Math.round(18 + ((lon - minLon) / spanLon) * 144),
    y: Math.round(14 + (1 - (lat - minLat) / spanLat) * 62),
    label: `P${idx + 1}`,
  }));

  const avgLatRad = (pts.reduce((s, p) => s + p[0], 0) / pts.length) * (Math.PI / 180);
  const mLat = 111132.92;
  const mLon = 111319.49 * Math.cos(avgLatRad);
  let perim = 0;
  for (let i = 0; i < pts.length; i++) {
    const j = (i + 1) % pts.length;
    perim += Math.hypot((pts[j][1] - pts[i][1]) * mLon, (pts[j][0] - pts[i][0]) * mLat);
  }

  return { svgPts, perimeterM: Math.round(perim), usingSavedBoundary };
}

export default function InteractiveFarmTwin({
  irrigationMode,
  onIrrigationModeChange,
  onSyncScenario,
}: {
  irrigationMode: 'rainfed' | 'borewell' | 'solar-drip' | 'agrivoltaics';
  onIrrigationModeChange?: (mode: 'rainfed' | 'borewell' | 'solar-drip' | 'agrivoltaics') => void;
  onSyncScenario?: (payload: { realityId: string; rlRegime: WeatherRegime }) => void;
}) {
  const { lang, activePlot, updatePlotFields, telemetry, syncLivePlotTelemetry } = useRiceOs();
  const isTe = lang === 'te';

  const [savedPoly, setSavedPoly] = useState<[number, number][] | null>(null);
  const [conditionId, setConditionId] = useState<ConditionId>('optimal');
  const [selectedNode, setSelectedNode] = useState<NodeId>(1);
  const [executedUpTo, setExecutedUpTo] = useState<number>(6);
  const [runningWorkflow, setRunningWorkflow] = useState<boolean>(false);

  // Controllable stage variables across nodes 1..6
  const [tempC, setTempC] = useState<number>(27);
  const [rainMm, setRainMm] = useState<number>(18);
  const [humidityPct, setHumidityPct] = useState<number>(62);
  const [windKmh, setWindKmh] = useState<number>(9);
  const [soilMoisturePct, setSoilMoisturePct] = useState<number>(38);
  const [simDay, setSimDay] = useState<number>(68);
  const [pestIdx, setPestIdx] = useState<number>(16);
  const [bioDroneDispatched, setBioDroneDispatched] = useState<boolean>(true);
  const [priceShockPct, setPriceShockPct] = useState<number>(12);
  const [coldSharePct, setColdSharePct] = useState<number>(50);

  // Load saved GPS polygon from localStorage if plotted in Satellite Plotter / India GIS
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

  // Sequential step-by-step pipeline execution animator
  useEffect(() => {
    if (!runningWorkflow) return;
    const timer = setTimeout(() => {
      setExecutedUpTo((prev) => {
        if (prev >= 6) {
          setRunningWorkflow(false);
          return 6;
        }
        const nextNode = (prev + 1) as NodeId;
        setSelectedNode(nextNode);
        return nextNode;
      });
    }, 420);
    return () => clearTimeout(timer);
  }, [runningWorkflow, executedUpTo]);

  const runFullWorkflow = () => {
    setExecutedUpTo(1);
    setSelectedNode(1);
    setRunningWorkflow(true);
  };

  const applyConditionAndRun = (preset: ConditionPreset) => {
    setConditionId(preset.id);
    setTempC(preset.tempC);
    setRainMm(preset.rainMm);
    setHumidityPct(preset.humidityPct);
    setWindKmh(preset.windKmh);
    setSoilMoisturePct(preset.soilMoisturePct);
    setPestIdx(preset.pestIdx);
    setPriceShockPct(preset.priceShockPct);
    setColdSharePct(preset.coldSharePct);
    onSyncScenario?.({ realityId: preset.realityId, rlRegime: preset.rlRegime });
    setExecutedUpTo(1);
    setSelectedNode(1);
    setRunningWorkflow(true);
  };

  const geom = useMemo(
    () => projectMiniPolygon(savedPoly, activePlot.lat, activePlot.lon, activePlot.acres),
    [savedPoly, activePlot.lat, activePlot.lon, activePlot.acres]
  );

  // End-to-End Pipeline Computation across all 6 workflow nodes scaled to activePlot.acres
  const model = useMemo(() => {
    const acres = activePlot.acres;
    const cropLower = (activePlot.crop || '').toLowerCase();
    let baseQPerAc = 30;
    if (/pepper|coffee|cardamom|tea/.test(cropLower)) baseQPerAc = 8;
    else if (/chilli|chili|turmeric|ginger|garlic|coriander|cumin/.test(cropLower)) baseQPerAc = 18;
    else if (/cotton|kapas|groundnut|soy|mustard|gram|tur|arhar|moong|urad/.test(cropLower)) baseQPerAc = 14;
    else if (/tomato|potato|onion|banana|mango|cabbage|brinjal/.test(cropLower)) baseQPerAc = 75;
    else if (/paddy|rice|wheat|maize|jowar|bajra|ragi/.test(cropLower)) baseQPerAc = 32;

    // Stage 2: Climate Gate Evaluation
    const isHeatDrought = tempC >= 35 && rainMm <= 6;
    const isStormBlight = rainMm >= 35 || windKmh >= 24 || (humidityPct >= 86 && rainMm >= 18);
    const baseEt0 = Math.max(2.2, 3.1 + (tempC - 24) * 0.19 - humidityPct * 0.015);
    const effectiveEt0 = +(baseEt0 * (irrigationMode === 'agrivoltaics' ? 0.64 : 1.0)).toFixed(1);
    const climateGateStatus = isStormBlight
      ? 'Storm / blight trigger'
      : isHeatDrought
      ? 'Drought heat trigger'
      : 'Normal window';

    // Stage 3: Water & Solar Drip Routing
    const dripTargetLiters =
      soilMoisturePct > 55 || rainMm > 25
        ? 0
        : Math.round(((Math.max(0.6, effectiveEt0 - rainMm / 12) * 4046.86) / 0.9) * acres);
    const pumpHours = +(dripTargetLiters / 12000).toFixed(1);
    const pondFillPct = Math.min(96, Math.max(18, Math.round(28 + (rainMm / 60) * 65)));
    const seasonWaterKl = Math.round(
      (irrigationMode === 'agrivoltaics'
        ? 760
        : irrigationMode === 'solar-drip'
        ? 1150
        : irrigationMode === 'borewell'
        ? 1780
        : 320) * acres
    );

    // Stage 4: Phenology, NDVI & Spray Safety Gate
    const moistureStress = soilMoisturePct < 22 ? (22 - soilMoisturePct) * 0.024 : soilMoisturePct > 60 ? 0.14 : 0;
    const heatStress = tempC > 35 ? (tempC - 35) * 0.032 : 0;
    const droneIpmRelief = bioDroneDispatched ? 0.55 : 1.0;
    const pestStress = pestIdx > 32 ? (pestIdx - 32) * 0.0065 * droneIpmRelief : 0;
    const dripMitigation =
      irrigationMode === 'agrivoltaics'
        ? 0.42
        : irrigationMode === 'solar-drip'
        ? 0.52
        : irrigationMode === 'borewell'
        ? 0.72
        : 1.0;

    const totalLossRatio = Math.min(0.62, (moistureStress + heatStress) * dripMitigation + pestStress);
    const phFactor = Math.abs(activePlot.soilPh - 6.5) > 1.1 ? 0.93 : 1.0;
    const growthFrac = Math.min(1, simDay / 98);
    const estYieldQ = Math.max(1, Math.round(acres * baseQPerAc * (1 - totalLossRatio) * phFactor));
    const ndvi = Number(Math.min(0.92, Math.max(0.21, 0.25 + growthFrac * 0.62 - totalLossRatio * 0.45)).toFixed(2));
    const spraySafe = rainMm < 12 && windKmh <= 15;
    const neemMlForPlot = Math.round(acres * 400);

    // Stage 5: Harvest Arbitrage (Spot vs 10km Cold-Store WHR + PMFBY Shield)
    const spotPricePerQ = Math.max(400, Math.round(activePlot.modalPricePerQ * (1 + priceShockPct / 100)));
    const coldDivertQ = Math.round((estYieldQ * coldSharePct) / 100);
    const spotSellQ = Math.max(0, estYieldQ - coldDivertQ);
    const coldReboundPerQ = Math.round(activePlot.modalPricePerQ * (conditionId === 'export' ? 1.26 : 1.18));
    const whrCashInr = Math.round(coldDivertQ * coldReboundPerQ * 0.7);
    const pmfbyTriggered = totalLossRatio >= 0.25 || isStormBlight;
    const pmfbyPayoutInr = pmfbyTriggered ? Math.round(acres * 10500) : 0;

    // Stage 6: Final Economics, Carbon & OpenEnv RL Action Policy
    const carbonTco2 = +(
      acres * (irrigationMode === 'agrivoltaics' ? 3.8 : irrigationMode === 'solar-drip' ? 2.6 : 1.3)
    ).toFixed(2);
    const carbonInr = Math.round(carbonTco2 * 18 * 84.5);
    const cleanEnergyBonusInr = irrigationMode === 'agrivoltaics' ? Math.round(acres * 54000) : 0;
    const baseCost = Math.round(
      acres *
        (irrigationMode === 'agrivoltaics'
          ? 15800
          : irrigationMode === 'solar-drip'
          ? 16500
          : irrigationMode === 'borewell'
          ? 19200
          : 14800) +
        coldDivertQ * 55
    );
    const grossRevenue = Math.round(
      spotSellQ * spotPricePerQ + coldDivertQ * coldReboundPerQ + carbonInr + pmfbyPayoutInr + cleanEnergyBonusInr
    );
    const netProfitInr = grossRevenue - baseCost;

    const rlRecommendation = {
      irrigation: soilMoisturePct < 34 && rainMm < 12 ? 'drip_precision' : 'none',
      nutrient: activePlot.soilPh < 6.0 || activePlot.soilPh > 7.7 ? 'bio_npk + pH_buffer' : 'bio_npk',
      pestControl: pestIdx > 55 && spraySafe ? 'targeted_spray' : pestIdx > 22 ? 'bio_ipm' : 'none',
      market:
        conditionId === 'export'
          ? 'export_qr_direct'
          : priceShockPct <= -10 || coldSharePct >= 60
          ? 'harvest_cold_store_whr'
          : 'harvest_sell_spot',
    };

    return {
      isHeatDrought,
      isStormBlight,
      climateGateStatus,
      effectiveEt0,
      dripTargetLiters,
      pumpHours,
      pondFillPct,
      seasonWaterKl,
      estYieldQ,
      lossPct: Math.round(totalLossRatio * 100),
      ndvi,
      spraySafe,
      neemMlForPlot,
      spotPricePerQ,
      coldDivertQ,
      spotSellQ,
      coldReboundPerQ,
      whrCashInr,
      pmfbyTriggered,
      pmfbyPayoutInr,
      carbonTco2,
      carbonInr,
      baseCost,
      grossRevenue,
      netProfitInr,
      rlRecommendation,
    };
  }, [
    activePlot.acres,
    activePlot.crop,
    activePlot.soilPh,
    activePlot.modalPricePerQ,
    tempC,
    rainMm,
    humidityPct,
    windKmh,
    soilMoisturePct,
    pestIdx,
    bioDroneDispatched,
    irrigationMode,
    simDay,
    priceShockPct,
    coldSharePct,
    conditionId,
  ]);

  const exportWorkflowJson = () => {
    const payload = {
      workflowId: `rice-twin-wf-${activePlot.hubId}`,
      executedAt: new Date().toISOString(),
      inputBoundary: {
        hubName: activePlot.hubName,
        acres: activePlot.acres,
        crop: activePlot.crop,
        soilPh: activePlot.soilPh,
        perimeterMeters: geom.perimeterM,
        customPolygonSaved: geom.usingSavedBoundary,
      },
      simulatedCondition: { conditionId, tempC, rainMm, humidityPct, windKmh, soilMoisturePct, pestIdx, priceShockPct },
      stageOutputs: model,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RICE-WORKFLOW-${activePlot.hubId.toUpperCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const nodes: Array<{
    id: NodeId;
    code: string;
    title: string;
    icon: typeof MapPin;
    metricPrimary: string;
    metricSecondary: string;
    alert?: boolean;
  }> = [
    {
      id: 1,
      code: '01',
      title: 'Plotted area & soil',
      icon: MapPin,
      metricPrimary: `${activePlot.acres} ac (${geom.perimeterM}m)`,
      metricSecondary: `${activePlot.crop} · pH ${activePlot.soilPh}`,
    },
    {
      id: 2,
      code: '02',
      title: 'Climate & shock gate',
      icon: CloudRain,
      metricPrimary: `${tempC}°C · ${rainMm}mm · ${windKmh}km/h`,
      metricSecondary: model.climateGateStatus,
      alert: model.isHeatDrought || model.isStormBlight,
    },
    {
      id: 3,
      code: 3 === 3 ? '03' : '03',
      title: 'Water & solar drip',
      icon: Droplets,
      metricPrimary: `${model.dripTargetLiters.toLocaleString('en-IN')} L/d`,
      metricSecondary: `Pond ${model.pondFillPct}% · ${model.pumpHours}h pump`,
    },
    {
      id: 4,
      code: '04',
      title: 'Canopy & IPM drone',
      icon: Sprout,
      metricPrimary: `NDVI ${model.ndvi} · ${model.estYieldQ} q`,
      metricSecondary: model.spraySafe ? `Spray clear · ${model.neemMlForPlot}ml` : 'Hold spray (drift/rain)',
      alert: !model.spraySafe || pestIdx >= 55,
    },
    {
      id: 5,
      code: '05',
      title: 'Cold hub, WHR & PMFBY',
      icon: Warehouse,
      metricPrimary: `${model.coldDivertQ} q -> Cold (${coldSharePct}%)`,
      metricSecondary: model.pmfbyTriggered
        ? `WHR ₹${model.whrCashInr.toLocaleString('en-IN')} + PMFBY`
        : `WHR ₹${model.whrCashInr.toLocaleString('en-IN')}`,
      alert: priceShockPct < -15 || model.pmfbyTriggered,
    },
    {
      id: 6,
      code: '06',
      title: 'Net settlement & RL',
      icon: Cpu,
      metricPrimary: `Net ₹${model.netProfitInr.toLocaleString('en-IN')}`,
      metricSecondary: `RL: ${model.rlRecommendation.market}`,
    },
  ];

  return (
    <section
      aria-label="Interactive Farm Digital Twin Workflow"
      className="mt-6 overflow-hidden rounded-2xl border border-slate-900/10 bg-[#FAF8F2] text-slate-900 shadow-xs"
    >
      {/* Top Workflow Bar */}
      <div className="border-b border-slate-900/8 bg-white px-5 py-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <GitBranch className="h-4 w-4 stroke-[1.5] text-[#0F5132]" />
              <span className="font-medium text-[#0F5132]">
                {isTe ? 'డిజిటల్ ట్విన్ వర్క్‌ఫ్లో' : 'End-to-end simulation workflow'}
              </span>
              <span className="text-slate-300">/</span>
              <span className="font-mono tabular-nums">
                {geom.usingSavedBoundary
                  ? `Custom map polygon (${geom.svgPts.length} pins · ${geom.perimeterM}m)`
                  : `Scaled plot (${activePlot.acres} ac · ${geom.perimeterM}m)`}
              </span>
            </div>
            <h2 className="mt-1 text-xl font-medium tracking-tight text-slate-950 sm:text-2xl">
              {activePlot.hubName} · {activePlot.acres} acres ·{' '}
              <span className="text-[#0F5132]">{activePlot.crop}</span>
            </h2>
          </div>

          {/* Workflow Execution Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => (runningWorkflow ? setRunningWorkflow(false) : runFullWorkflow())}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0F5132] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#0B3D26]"
            >
              {runningWorkflow ? (
                <Pause className="h-4 w-4 stroke-[1.5]" />
              ) : (
                <Play className="h-4 w-4 stroke-[1.5]" />
              )}
              <span>{runningWorkflow ? 'Pause workflow' : 'Run workflow'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setRunningWorkflow(false);
                const next = Math.min(6, executedUpTo >= 6 ? 1 : executedUpTo + 1) as NodeId;
                setExecutedUpTo(next);
                setSelectedNode(next);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-900/10 bg-[#FAF8F2] px-3 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100"
            >
              <StepForward className="h-4 w-4 stroke-[1.5]" />
              <span>Step next</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setRunningWorkflow(false);
                setExecutedUpTo(1);
                setSelectedNode(1);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-900/10 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5 stroke-[1.5]" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={exportWorkflowJson}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-900/10 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5 stroke-[1.5]" />
              <span>Export trace</span>
            </button>
          </div>
        </div>

        {/* Condition Selector + Native Semantic Progress Indicator */}
        <div className="mt-4 flex flex-col justify-between gap-3 border-t border-slate-900/6 pt-3.5 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-slate-500">Condition preset</span>
            {CONDITION_PRESETS.map((preset) => {
              const active = conditionId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyConditionAndRun(preset)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#0F5132] bg-[#0F5132] text-white'
                      : 'border-slate-900/10 bg-[#FAF8F2] text-slate-700 hover:bg-white'
                  }`}
                >
                  {isTe ? preset.labelTe : preset.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-600" role="status" aria-live="polite">
            <progress
              value={executedUpTo}
              max={6}
              aria-label="Workflow stages executed"
              className="h-2 w-28 accent-[#0F5132]"
            />
            <span className="font-mono tabular-nums text-slate-800">
              {executedUpTo}/6 stages executed
            </span>
          </div>
        </div>
      </div>

      {/* Main Split: Interactive 6-Node Workflow Graph (Left 8) + Active Node Inspector (Right 4) */}
      <div className="grid lg:grid-cols-12">
        {/* Left: 3D Live Spatial Twin + Connected Workflow Canvas */}
        <div className="relative space-y-5 bg-[#0C1410] p-4 text-white sm:p-6 lg:col-span-8 lg:border-r lg:border-slate-900/10">
          <Farm3DSimulationCanvas
            title="Live 3D Spatial Farm, Agrivoltaics, Drone & Solar Cold Twin"
            subtitle={`${activePlot.hubName} · Stage 0${executedUpTo}/06 · ${
              CONDITION_PRESETS.find((p) => p.id === conditionId)?.label ?? 'Simulation'
            }`}
            crop={activePlot.crop}
            acres={activePlot.acres}
            irrigationMode={irrigationMode}
            soilMoisturePct={soilMoisturePct}
            ndvi={model.ndvi}
            pestIdx={pestIdx}
            tempC={tempC}
            rainMm={rainMm}
            windKmh={windKmh}
            coldFillPct={executedUpTo >= 5 ? coldSharePct : Math.round(coldSharePct * 0.25)}
            spraySafe={model.spraySafe}
            droneActive={executedUpTo >= 4}
            netProfitInr={model.netProfitInr}
          />

          {/* Desktop Animated Flow Conduits Behind 3x2 Node Grid */}
          <div className="relative">
            <svg
              viewBox="0 0 900 340"
              className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {/* Row 1: Node 1 -> Node 2 -> Node 3 */}
              <path
                d="M 275 82 C 300 82, 305 82, 330 82"
                fill="none"
                stroke={executedUpTo >= 2 ? '#10B981' : '#334155'}
                strokeWidth="2.5"
                className={executedUpTo >= 2 ? 'twin-drip-flow' : ''}
              />
              <path
                d="M 575 82 C 600 82, 605 82, 630 82"
                fill="none"
                stroke={executedUpTo >= 3 ? '#38BDF8' : '#334155'}
                strokeWidth="2.5"
                className={executedUpTo >= 3 ? 'twin-drip-flow' : ''}
              />
              {/* Row 1 -> Row 2 Vertical/Serpentine drop from Node 3 down to Node 4 or straight S-curve */}
              <path
                d="M 760 148 C 760 182, 145 158, 145 192"
                fill="none"
                stroke={executedUpTo >= 4 ? '#10B981' : '#334155'}
                strokeWidth="2"
                strokeDasharray="6 6"
                className={executedUpTo >= 4 ? 'rice-branch-active' : ''}
              />
              {/* Row 2: Node 4 -> Node 5 -> Node 6 */}
              <path
                d="M 275 262 C 300 262, 305 262, 330 262"
                fill="none"
                stroke={executedUpTo >= 5 ? (model.pmfbyTriggered ? '#F59E0B' : '#10B981') : '#334155'}
                strokeWidth="2.5"
                className={executedUpTo >= 5 ? 'twin-drip-flow' : ''}
              />
              <path
                d="M 575 262 C 600 262, 605 262, 630 262"
                fill="none"
                stroke={executedUpTo >= 6 ? '#DF9F26' : '#334155'}
                strokeWidth="2.5"
                className={executedUpTo >= 6 ? 'twin-drip-flow' : ''}
              />
            </svg>

            {/* 6 Interactive Clickable Workflow Nodes */}
            <div className="relative z-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {nodes.map((node) => {
                const Icon = node.icon;
                const isSelected = selectedNode === node.id;
                const isExecuted = executedUpTo >= node.id;
                const isRunningNow = runningWorkflow && executedUpTo === node.id;

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => {
                      setRunningWorkflow(false);
                      setSelectedNode(node.id);
                      if (executedUpTo < node.id) setExecutedUpTo(node.id);
                    }}
                    className={`flex cursor-pointer flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                      isSelected
                        ? 'border-[#DF9F26] bg-[#16261E] ring-1 ring-[#DF9F26]/60'
                        : isExecuted
                        ? 'border-emerald-500/35 bg-[#121F18] hover:border-emerald-400/60'
                        : 'border-white/10 bg-white/[0.03] opacity-60 hover:opacity-90'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-slate-300">
                          <span
                            className={`inline-flex h-5 w-5 items-center justify-center rounded text-[10px] font-semibold ${
                              isSelected
                                ? 'bg-[#DF9F26] text-slate-950'
                                : isExecuted
                                ? 'bg-[#0F5132] text-emerald-200'
                                : 'bg-white/10 text-slate-400'
                            }`}
                          >
                            {node.code}
                          </span>
                          <span>{node.title}</span>
                        </span>

                        {node.alert && isExecuted ? (
                          <AlertTriangle className="h-4 w-4 shrink-0 stroke-[1.5] text-amber-400" />
                        ) : isExecuted ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 stroke-[1.5] text-emerald-400" />
                        ) : (
                          <Icon className="h-4 w-4 shrink-0 stroke-[1.5] text-slate-500" />
                        )}
                      </div>

                      {/* Node 01 shows live miniature plotted polygon geometry! */}
                      {node.id === 1 && (
                        <div className="mt-2.5 rounded-lg border border-white/10 bg-black/35 p-1.5">
                          <svg viewBox="0 0 180 90" className="h-14 w-full" aria-hidden="true">
                            <polygon
                              points={geom.svgPts.map((p) => `${p.x},${p.y}`).join(' ')}
                              fill="#0F5132"
                              fillOpacity="0.45"
                              stroke="#DF9F26"
                              strokeWidth="1.8"
                            />
                            {geom.svgPts.map((pt) => (
                              <circle key={pt.label} cx={pt.x} cy={pt.y} r="3.2" fill="#DF9F26" />
                            ))}
                          </svg>
                        </div>
                      )}

                      <div className="mt-2.5 font-mono text-sm font-medium text-white tabular-nums">
                        {node.metricPrimary}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-300">{node.metricSecondary}</div>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[10px] text-slate-400">
                      <span>{isRunningNow ? 'Executing...' : isExecuted ? 'Executed' : 'Pending'}</span>
                      <span className="inline-flex items-center gap-1 text-emerald-300">
                        Inspect <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Decision Routing Trace Strip */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#111C16] px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-2 text-slate-300">
              <span className="font-mono text-emerald-300">Active route:</span>
              <span>{activePlot.acres} ac</span>
              <span className="text-white/30">→</span>
              <span>{model.climateGateStatus}</span>
              <span className="text-white/30">→</span>
              <span>{model.dripTargetLiters.toLocaleString('en-IN')} L/d {irrigationMode}</span>
              <span className="text-white/30">→</span>
              <span className="text-amber-300">
                {model.coldDivertQ} q Cold WHR (₹{model.whrCashInr.toLocaleString('en-IN')})
              </span>
            </div>
            <span className="font-mono font-medium text-emerald-300 tabular-nums">
              Final Net: ₹{model.netProfitInr.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Right: Active Workflow Stage Inspector & Direct Controls */}
        <div className="flex flex-col justify-between space-y-4 bg-[#FAF8F2] p-5 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between border-b border-slate-900/10 pb-2.5">
              <span className="text-xs font-medium text-[#0F5132]">
                Stage 0{selectedNode} inspector
              </span>
              <div className="flex gap-1">
                {([1, 2, 3, 4, 5, 6] as NodeId[]).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setSelectedNode(n)}
                    className={`h-6 w-6 cursor-pointer rounded font-mono text-[11px] font-medium transition-colors ${
                      selectedNode === n
                        ? 'bg-[#0F5132] text-white'
                        : 'bg-white text-slate-600 ring-1 ring-slate-900/10 hover:bg-slate-100'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            {/* Stage 1 Controls: Area, Boundary & Soil */}
            {selectedNode === 1 && (
              <div className="mt-4 space-y-3.5 text-xs">
                <p className="text-slate-600">
                  Every downstream calculation in this workflow scales from the boundary plotted on Satellite Map or your chosen acreage below.
                </p>

                <div>
                  <div className="flex justify-between text-slate-700">
                    <span>Selected farm area</span>
                    <span className="font-mono font-medium text-slate-950 tabular-nums">
                      {activePlot.acres} ac ({(activePlot.acres * 40).toFixed(0)} guntas)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={15}
                    step={0.5}
                    value={activePlot.acres}
                    aria-label="Workflow farm area acres"
                    onChange={(e) => updatePlotFields({ acres: Number(e.target.value) })}
                    className="mt-1.5 w-full accent-[#0F5132]"
                  />
                </div>

                <div>
                  <label className="block text-slate-700">Crop cultivated</label>
                  <input
                    type="text"
                    value={activePlot.crop}
                    onChange={(e) => updatePlotFields({ crop: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-900/15 bg-white px-3 py-1.5 text-xs font-medium text-slate-950 focus:border-[#0F5132] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-slate-700">
                    <span>Soil pH</span>
                    <span className="font-mono text-slate-950 tabular-nums">pH {activePlot.soilPh}</span>
                  </div>
                  <input
                    type="range"
                    min={4.8}
                    max={8.4}
                    step={0.1}
                    value={activePlot.soilPh}
                    aria-label="Soil pH"
                    onChange={(e) => updatePlotFields({ soilPh: Number(e.target.value) })}
                    className="mt-1.5 w-full accent-[#0F5132]"
                  />
                </div>

                <Link
                  href="/?tab=inputs-plotter#platform"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-900/15 bg-white px-3 py-2 text-xs font-medium text-slate-900 transition-colors hover:bg-slate-50"
                >
                  <MapPin className="h-4 w-4 stroke-[1.5] text-[#0F5132]" />
                  <span>Open satellite map plotter</span>
                </Link>
              </div>
            )}

            {/* Stage 2 Controls: Climate & Stress Parameters */}
            {selectedNode === 2 && (
              <div className="mt-4 space-y-3.5 text-xs">
                <p className="text-slate-600">
                  Simulate microclimate extremes or sync live station data from OpenWeather &amp; Open-Meteo.
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between text-slate-700">
                      <span>Temp</span>
                      <span className="font-mono tabular-nums">{tempC}°C</span>
                    </div>
                    <input
                      type="range"
                      min={18}
                      max={43}
                      value={tempC}
                      onChange={(e) => setTempC(Number(e.target.value))}
                      className="mt-1 w-full accent-[#0F5132]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-slate-700">
                      <span>Rain</span>
                      <span className="font-mono tabular-nums">{rainMm} mm</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={60}
                      value={rainMm}
                      onChange={(e) => setRainMm(Number(e.target.value))}
                      className="mt-1 w-full accent-[#0F5132]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-slate-700">
                      <span>Humidity</span>
                      <span className="font-mono tabular-nums">{humidityPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={30}
                      max={96}
                      value={humidityPct}
                      onChange={(e) => setHumidityPct(Number(e.target.value))}
                      className="mt-1 w-full accent-[#0F5132]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-slate-700">
                      <span>Wind</span>
                      <span className="font-mono tabular-nums">{windKmh} km/h</span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={32}
                      value={windKmh}
                      onChange={(e) => setWindKmh(Number(e.target.value))}
                      className="mt-1 w-full accent-[#0F5132]"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void syncLivePlotTelemetry()}
                  disabled={telemetry.syncing}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-900/15 bg-white px-3 py-2 text-xs font-medium text-slate-900 hover:bg-slate-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 stroke-[1.5] ${telemetry.syncing ? 'animate-spin' : ''}`} />
                  <span>{telemetry.syncing ? 'Syncing live APIs...' : 'Sync live weather & soil'}</span>
                </button>
              </div>
            )}

            {/* Stage 3 Controls: Irrigation & Pond Routing */}
            {selectedNode === 3 && (
              <div className="mt-4 space-y-3.5 text-xs">
                <p className="text-slate-600">
                  Computes evapotranspiration ET₀ ({model.effectiveEt0} mm/d) across {activePlot.acres} ac and dispatches solar drip vs borewell.
                </p>

                <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-slate-900/10 bg-white p-1 sm:grid-cols-4">
                  {(['rainfed', 'borewell', 'solar-drip', 'agrivoltaics'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => onIrrigationModeChange?.(m)}
                      className={`cursor-pointer rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors ${
                        irrigationMode === m ? 'bg-[#0F5132] text-white' : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {m === 'agrivoltaics' ? 'agrivoltaics' : m}
                    </button>
                  ))}
                </div>

                <div>
                  <div className="flex justify-between text-slate-700">
                    <span>Root-zone soil moisture</span>
                    <span className="font-mono tabular-nums">{soilMoisturePct}%</span>
                  </div>
                  <input
                    type="range"
                    min={12}
                    max={75}
                    value={soilMoisturePct}
                    onChange={(e) => setSoilMoisturePct(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#0F5132]"
                  />
                </div>

                <div className="rounded-lg border border-slate-900/10 bg-white p-3 font-mono tabular-nums text-slate-800 space-y-1">
                  <div>Daily drip dispatch: {model.dripTargetLiters.toLocaleString('en-IN')} L/d</div>
                  <div>Solar pump runtime: {model.pumpHours} hrs/day</div>
                  <div>Farm pond capture: {model.pondFillPct}%</div>
                </div>
              </div>
            )}

            {/* Stage 4 Controls: Canopy & Bio-Drone IPM Gate */}
            {selectedNode === 4 && (
              <div className="mt-4 space-y-3.5 text-xs">
                <div>
                  <div className="flex justify-between text-slate-700">
                    <span>Season progression day</span>
                    <span className="font-mono tabular-nums">{simDay} / 115 d</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={115}
                    value={simDay}
                    onChange={(e) => setSimDay(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#0F5132]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-slate-700">
                    <span>Pest pressure index</span>
                    <span className="font-mono tabular-nums">{pestIdx}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={95}
                    value={pestIdx}
                    onChange={(e) => setPestIdx(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#0F5132]"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setBioDroneDispatched((p) => !p)}
                  className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    bioDroneDispatched
                      ? 'border-[#0F5132] bg-[#0F5132] text-white'
                      : 'border-slate-900/15 bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <Plane className="h-4 w-4 stroke-[1.5]" />
                  <span>{bioDroneDispatched ? 'Bio-IPM drone dispatch: ON' : 'Deploy bio-IPM drone'}</span>
                </button>

                <div className="rounded-lg border border-slate-900/10 bg-white p-3 text-slate-700">
                  {model.spraySafe
                    ? `Safe drift window: spray ${model.neemMlForPlot} ml Azadirachtin for ${activePlot.acres} ac.`
                    : `Spray blocked (${windKmh > 15 ? 'high wind' : 'rain risk'}): avoid washout loss.`}
                </div>
              </div>
            )}

            {/* Stage 5 Controls: Harvest Cold Buffer, WHR & PMFBY */}
            {selectedNode === 5 && (
              <div className="mt-4 space-y-3.5 text-xs">
                <div>
                  <div className="flex justify-between text-slate-700">
                    <span>Mandi price shock</span>
                    <span className="font-mono tabular-nums">
                      {priceShockPct >= 0 ? `+${priceShockPct}%` : `${priceShockPct}%`} (₹{model.spotPricePerQ}/q)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-40}
                    max={35}
                    value={priceShockPct}
                    onChange={(e) => setPriceShockPct(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#0F5132]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-slate-700">
                    <span>10 km cold room allocation</span>
                    <span className="font-mono tabular-nums">
                      {coldSharePct}% ({model.coldDivertQ} q)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={coldSharePct}
                    onChange={(e) => setColdSharePct(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#0F5132]"
                  />
                </div>

                <div className="space-y-1.5 rounded-lg border border-slate-900/10 bg-white p-3 font-mono tabular-nums text-slate-800">
                  <div>Instant 70% WHR loan: ₹{model.whrCashInr.toLocaleString('en-IN')}</div>
                  <div className="flex items-center gap-1.5 font-sans text-xs">
                    <ShieldCheck className="h-4 w-4 stroke-[1.5] text-[#0F5132]" />
                    <span>
                      {model.pmfbyTriggered
                        ? `PMFBY triggered: +₹${model.pmfbyPayoutInr.toLocaleString('en-IN')} claim buffer`
                        : 'PMFBY shield standing by'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Stage 6 Summary: Net Settlement & RL Policy */}
            {selectedNode === 6 && (
              <div className="mt-4 space-y-3 text-xs">
                <div className="space-y-1.5 rounded-lg border border-slate-900/10 bg-white p-3 font-mono tabular-nums text-slate-800">
                  <div className="flex justify-between">
                    <span className="font-sans text-slate-500">Gross revenue</span>
                    <span>₹{model.grossRevenue.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-slate-500">Cultivation + cold cost</span>
                    <span>-₹{model.baseCost.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-slate-500">Carbon MRV ({model.carbonTco2} t)</span>
                    <span className="text-[#0F5132]">+₹{model.carbonInr.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-900/10 pt-1.5 font-semibold text-slate-950">
                    <span className="font-sans">Projected season net</span>
                    <span className="text-[#0F5132]">₹{model.netProfitInr.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-900/10 bg-white p-3 text-slate-700">
                  <div className="font-medium text-slate-900">Recommended OpenEnv RL vector</div>
                  <div className="mt-1 font-mono text-[11px] text-slate-600">
                    {model.rlRecommendation.irrigation} · {model.rlRecommendation.nutrient} ·{' '}
                    {model.rlRecommendation.pestControl} · {model.rlRecommendation.market}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Persistent Output Summary Box at Inspector Base */}
          <div className="rounded-xl border border-slate-900/10 bg-white p-3.5 text-xs">
            <div className="flex items-center justify-between text-slate-500">
              <span>End-to-end outcome ({activePlot.acres} ac)</span>
              <span className="font-mono tabular-nums">{model.lossPct}% stress</span>
            </div>
            <div className="mt-1.5 flex items-baseline justify-between font-mono tabular-nums">
              <span className="text-lg font-medium text-[#0F5132]">
                ₹{model.netProfitInr.toLocaleString('en-IN')}
              </span>
              <span className="text-slate-700">
                {model.estYieldQ} q · {model.seasonWaterKl} kL
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
