'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  GitBranch,
  Droplets,
  TrendingUp,
  ShieldCheck,
  Download,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Play,
  Pause,
  ArrowLeftRight,
  RefreshCw,
  Compass,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';
import { useRiceOs, ALL_PLOT_HUBS } from '@/context/rice-os-context';
import type { WeatherRegime } from '@/lib/openenv-farm';
import InteractiveFarmTwin from './interactive-farm-twin';
import RlOpenEnvArena from './rl-openenv-arena';
import { MultiPhysicsSimulators } from './multi-physics-simulators';

interface RealityBranch {
  id: string;
  code: string;
  shortLabel: string;
  name: string;
  probabilityPct: number;
  tag: string;
  tone: 'emerald' | 'sky' | 'amber' | 'rose' | 'slate';
  strokeHex: string;
  yieldQ: number;
  pricePerQ: number;
  inputCost: number;
  grossRevenue: number;
  netProfit: number;
  waterKl: number;
  carbonTco2: number;
  summary: string;
  timeline: { day: string; event: string; action: string; delta: string }[];
}

const BRANCH_Y_COORDS = [46, 108, 170, 232, 294, 356];

export default function DigitalTwinMultiverse() {
  const {
    lang,
    activePlot: plot,
    selectHubById,
    updatePlotFields,
    syncLivePlotTelemetry,
    telemetry,
  } = useRiceOs();
  const isTe = lang === 'te';
  const acres = plot.acres;
  const soilPh = plot.soilPh;
  const [irrigationMode, setIrrigationMode] = useState<'rainfed' | 'borewell' | 'solar-drip' | 'agrivoltaics'>('solar-drip');
  const [activeRealityId, setActiveRealityId] = useState<string>('R2');
  const [compareRealityId, setCompareRealityId] = useState<string>('R1');
  const [autoCycle, setAutoCycle] = useState<boolean>(false);
  const [syncedRlRegime, setSyncedRlRegime] = useState<WeatherRegime>('stochastic');
  const [speaking, setSpeaking] = useState<boolean>(false);
  const [apTwinSummary, setApTwinSummary] = useState<{
    sprayWindow: string;
    gwStage: string;
    dripRisk: string;
    safeCeilingAc: number;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(
      `/api/ap-living-labs?lat=${encodeURIComponent(plot.lat)}&lon=${encodeURIComponent(plot.lon)}&hub=${encodeURIComponent(plot.hubName)}&crop=${encodeURIComponent(plot.crop)}&acres=${encodeURIComponent(acres)}`
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (cancelled || !j?.ok) return;
        const m = j.snapshot?.microclimate?.decisions;
        const w = j.snapshot?.waterAndGw;
        const c = j.snapshot?.cleanRoom?.aggregatedOutput;
        if (m && w && c) {
          setApTwinSummary({
            sprayWindow: String(m.sprayWindowStatus),
            gwStage: String(w.openGroundwaterSummary?.stressCategory || 'SEMI_CRITICAL'),
            dripRisk: String(w.rwsOneChemicalSummary?.dripScalingRisk || 'LOW'),
            safeCeilingAc: Number(c.approvedWaterSafeCeilingAcres || Math.round(acres * 0.7)),
          });
        }
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, [plot.hubId, plot.lat, plot.lon, plot.hubName, plot.crop, acres]);

  const handleHubChange = (id: string) => {
    selectHubById(id);
  };

  // Optional auto-cycle simulation through all 6 branches
  useEffect(() => {
    if (!autoCycle) return;
    const order = ['R1', 'R2', 'R3', 'R4', 'R5', 'R6'];
    const timer = setInterval(() => {
      setActiveRealityId((prev) => {
        const idx = order.indexOf(prev);
        return order[(idx + 1) % order.length];
      });
    }, 2400);
    return () => clearInterval(timer);
  }, [autoCycle]);

  // Compute all 6 parallel seasonal realities for ANY Indian crop (calibrated by crop family)
  const realities: RealityBranch[] = useMemo(() => {
    const cropLower = plot.crop.toLowerCase();
    let baseQPerAcre = 28;
    if (/pepper|coffee|cardamom|tea/.test(cropLower)) {
      baseQPerAcre = 8;
    } else if (/chilli|chili|turmeric|ginger|garlic|coriander|cumin/.test(cropLower)) {
      baseQPerAcre = 18;
    } else if (/cotton|kapas|groundnut|soy|mustard|gram|tur|arhar|moong|urad|sesam|sunflower/.test(cropLower)) {
      baseQPerAcre = 13;
    } else if (/tomato|potato|onion|banana|cabbage|cauliflower|brinjal|carrot|mango|papaya|watermelon/.test(cropLower)) {
      baseQPerAcre = 75;
    } else if (/paddy|rice|wheat|maize|jowar|bajra|ragi/.test(cropLower)) {
      baseQPerAcre = 32;
    }
    const baseYieldQ = Math.round(acres * baseQPerAcre);
    const basePrice = plot.modalPricePerQ;
    const baseCostPerAcre =
      irrigationMode === 'agrivoltaics'
        ? 15800
        : irrigationMode === 'solar-drip'
        ? 16500
        : irrigationMode === 'borewell'
        ? 19200
        : 14800;
    const baseCost = Math.round(acres * baseCostPerAcre);
    const phPenalty = Math.abs(soilPh - 6.5) > 1.1 ? 0.91 : 1.0;

    const build = (
      id: string,
      code: string,
      shortLabel: string,
      name: string,
      probabilityPct: number,
      tag: string,
      tone: RealityBranch['tone'],
      strokeHex: string,
      yieldMult: number,
      priceMult: number,
      costMult: number,
      waterKl: number,
      carbonTco2: number,
      extraBonus: number,
      summary: string,
      timeline: RealityBranch['timeline']
    ): RealityBranch => {
      const yieldQ = Math.max(2, Math.round(baseYieldQ * yieldMult * phPenalty));
      const pricePerQ = Math.round(basePrice * priceMult);
      const inputCost = Math.round(baseCost * costMult);
      const grossRevenue = yieldQ * pricePerQ + extraBonus;
      const netProfit = grossRevenue - inputCost;
      return {
        id,
        code,
        shortLabel,
        name,
        probabilityPct,
        tag,
        tone,
        strokeHex,
        yieldQ,
        pricePerQ,
        inputCost,
        grossRevenue,
        netProfit,
        waterKl: Math.round(waterKl * acres),
        carbonTco2: +(carbonTco2 * acres).toFixed(2),
        summary,
        timeline,
      };
    };

    const dripBoost =
      irrigationMode === 'agrivoltaics'
        ? 1.18
        : irrigationMode === 'solar-drip'
        ? 1.14
        : irrigationMode === 'borewell'
        ? 1.05
        : 0.88;
    const droughtSurvive =
      irrigationMode === 'agrivoltaics'
        ? 0.96
        : irrigationMode === 'solar-drip'
        ? 0.92
        : irrigationMode === 'borewell'
        ? 0.78
        : 0.48;
    const solarBonus = irrigationMode === 'agrivoltaics' ? Math.round(acres * 54000) : 0;
    const shadeWaterFactor = irrigationMode === 'agrivoltaics' ? 0.64 : 1.0;

    return [
      build(
        'R1',
        'REALITY A',
        'Status Quo',
        'Status Quo (Conventional + Gate Dump)',
        24,
        'Baseline',
        'slate',
        '#64748B',
        0.88 * (irrigationMode === 'rainfed' ? 0.9 : 1),
        0.8,
        1.12,
        1850,
        -0.2,
        0,
        'Unbuffered NPK overdosing + farm-gate middleman haircut (-20%) with zero cold-hold.',
        [
          { day: 'Day 01', event: 'Blanket NPK Basal', action: 'Full retail fertilizer spend', delta: '-₹6,400/ac' },
          { day: 'Day 35', event: 'Unscheduled Flood/Drip', action: 'Excess moisture leaching', delta: '-12% vigor' },
          { day: 'Day 75', event: 'Reactive Spray', action: 'Late chemical rescue', delta: '-₹2,900/ac' },
          { day: 'Day 105', event: 'Farm-Gate Distress Sale', action: 'Sold at 20% discount', delta: 'Baseline Net' },
        ]
      ),
      build(
        'R2',
        'REALITY B',
        'RICE Optimal',
        irrigationMode === 'agrivoltaics'
          ? 'Agrivoltaics + Food Forest + Micro-Cold OS'
          : 'RICE Optimal OS (s4ag + Micro-Cold + B2B)',
        32,
        'Recommended',
        'emerald',
        '#10B981',
        1.16 * dripBoost,
        1.18,
        0.88,
        Math.round(1180 * shadeWaterFactor),
        irrigationMode === 'agrivoltaics' ? 3.8 : 1.6,
        solarBonus,
        irrigationMode === 'agrivoltaics'
          ? 'Elevated solar panels (-36% evaporation) + clean kWh revenue + s4ag smart drip + 10-day Micro-Cold & Direct B2B T+0.'
          : 'Soil pH buffering, ET₀ smart drip, IPM spray window, and 10-day Micro-Cold + Direct B2B T+0.',
        [
          { day: 'Day 01', event: 's4ag Soil Bio-Consortium', action: '22% synthetic N replaced', delta: '+₹2,400/ac saved' },
          { day: 'Day 35', event: 'Penman-Monteith ET₀ Pulse', action: 'Exact canopy hydration', delta: '+16% yield' },
          { day: 'Day 75', event: 'Zero-Drift IPM Window', action: 'PHI-safe bio-control', delta: 'Grade-A Pass' },
          { day: 'Day 105', event: 'Micro-Cold + Direct B2B', action: 'T+0 UPI + 18% uplift', delta: 'Peak Margin' },
        ]
      ),
      build(
        'R3',
        'REALITY C',
        'El Niño Drought',
        'El Niño Drought (-25% Rain Deficit)',
        14,
        'Climate Stress',
        'amber',
        '#F59E0B',
        droughtSurvive,
        1.26,
        0.96,
        920,
        0.9,
        irrigationMode === 'rainfed' ? Math.round(acres * 9500) : 0,
        'Scarcity lifts mandi prices +26%, but rainfed plots lose 52% yield unless protected by Solar Drip + PMFBY.',
        [
          { day: 'Day 01', event: 'Moisture Deficit Flagged', action: 'AWD / Mulch cover active', delta: '-28% evap' },
          { day: 'Day 40', event: 'NASA Soil Moisture Alert', action: 'Drip pulse prioritized', delta: 'Canopy saved' },
          { day: 'Day 70', event: 'PMFBY Weather Trigger', action: 'Auto-logged claim dossier', delta: 'Risk hedged' },
          { day: 'Day 105', event: 'Scarcity Mandi Rebound', action: 'Captured +26% price spike', delta: 'Resilient Net' },
        ]
      ),
      build(
        'R4',
        'REALITY D',
        'Cyclone / Blight',
        'Excess Cyclone / Blight Outbreak',
        10,
        'Pathogen Shock',
        'rose',
        '#F43F5E',
        0.74 * dripBoost,
        0.95,
        1.08,
        1340,
        0.5,
        Math.round(acres * 11200),
        '48h continuous leaf wetness triggers fungal blight; early Trichoderma + PMFBY payout cushions downside.',
        [
          { day: 'Day 01', event: 'Raised-Bed Drainage', action: 'Trench clearing prep', delta: 'Root-rot cut' },
          { day: 'Day 48', event: 'RH > 85% Blight Alert', action: 'Preventive copper/bio spray', delta: 'Saved 74% lot' },
          { day: 'Day 80', event: 'PMFBY Loss Telemetry', action: 'Geo-tagged dossier filed', delta: '+₹11,200/ac' },
          { day: 'Day 105', event: 'Sorted Grade-B Dispatch', action: 'Processed pulp/spice channel', delta: 'Floor protected' },
        ]
      ),
      build(
        'R5',
        'REALITY E',
        'Mandi Crash',
        'Harvest Mandi Glut (-35% Price Crash)',
        12,
        'Market Crash',
        'sky',
        '#0EA5E9',
        1.1 * dripBoost,
        1.08,
        0.94,
        1210,
        1.3,
        0,
        'Spot prices crash -35% during peak week; RICE locks lot in Micro-Cold + unlocks 70% WHR credit to wait 14 days.',
        [
          { day: 'Day 01', event: 'Pre-Season B2B Floor', action: '40% lot forward-indexed', delta: 'Floor locked' },
          { day: 'Day 65', event: 'e-NAM FAQ Pre-Assay', action: 'Moisture & grade certified', delta: 'WHR Eligible' },
          { day: 'Day 95', event: 'Mandi -35% Crash', action: 'Diverted to Micro-Cold', delta: 'Avoided dump' },
          { day: 'Day 112', event: '70% WHR + Rebound Sale', action: 'Sold after glut cleared', delta: '+43% vs spot' },
        ]
      ),
      build(
        'R6',
        'REALITY F',
        'Export + Carbon',
        'Export APEDA QR + Carbon MRV Stack',
        8,
        'Max Upside',
        'emerald',
        '#34D399',
        1.18 * dripBoost,
        1.28,
        0.95,
        1120,
        2.6,
        Math.round(acres * 4200),
        'Zero-residue GlobalG.A.P. QR lot + FPO aggregation + Verra Carbon Credit payout (+₹4,200/ac carbon revenue).',
        [
          { day: 'Day 01', event: 'APEDA TraceNet Geo-Fence', action: 'Zero-till + Biochar logged', delta: '+2.6 tCO₂e/ac' },
          { day: 'Day 45', event: 'Sentinel-2 NDVI Audit', action: 'MRV carbon proof synced', delta: '+₹4,200/ac' },
          { day: 'Day 85', event: 'PHI & MRL Lab Pass', action: 'QR Passport minted', delta: '+28% Export' },
          { day: 'Day 108', event: 'Direct Export Container', action: 'Zero middleman margin', delta: 'All-Time High' },
        ]
      ),
    ];
  }, [plot, acres, soilPh, irrigationMode]);

  const activeReality = realities.find((r) => r.id === activeRealityId) ?? realities[1];
  const compareReality = realities.find((r) => r.id === compareRealityId) ?? realities[0];
  const expectedWeightedProfit = Math.round(
    realities.reduce((acc, r) => acc + (r.netProfit * r.probabilityPct) / 100, 0)
  );

  const profitDiff = activeReality.netProfit - compareReality.netProfit;
  const waterDiff = activeReality.waterKl - compareReality.waterKl;
  const yieldDiff = activeReality.yieldQ - compareReality.yieldQ;

  const cashflowCurve = useMemo(() => {
    const baseline = realities[0];
    const optimal = realities[1];
    return [
      { stage: 'Day 0 (Sowing)', Baseline: -Math.round(baseline.inputCost * 0.45), Optimal: -Math.round(optimal.inputCost * 0.4) },
      { stage: 'Day 30 (Vegetative)', Baseline: -Math.round(baseline.inputCost * 0.72), Optimal: -Math.round(optimal.inputCost * 0.68) },
      { stage: 'Day 60 (Flowering)', Baseline: -baseline.inputCost, Optimal: -optimal.inputCost },
      { stage: 'Day 90 (Harvest)', Baseline: Math.round(baseline.netProfit * 0.75), Optimal: Math.round(optimal.netProfit * 0.65) },
      { stage: 'Day 115 (Settled)', Baseline: baseline.netProfit, Optimal: optimal.netProfit },
    ];
  }, [realities]);

  const exportMultiverse = () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      farmland: plot,
      irrigationMode,
      expectedWeightedProfitInr: expectedWeightedProfit,
      allRealities: realities,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RICE-DIGITAL-TWIN-${plot.hubId.toUpperCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleSpeakSummary = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const text = isTe
      ? `${plot.hubName} లో ${acres} ఎకరాల ${plot.crop}. ${activeReality.name}: నికర ఆదాయం ₹${activeReality.netProfit.toLocaleString('en-IN')}. నీటి వినియోగం ${activeReality.waterKl} వేల లీటర్లు.`
      : `${plot.hubName}, ${acres} acres ${plot.crop} under ${irrigationMode}. Active branch ${activeReality.name}: net profit ${activeReality.netProfit} rupees, water used ${activeReality.waterKl} kiloliters, carbon ${activeReality.carbonTco2} tons CO2.`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = isTe ? 'te-IN' : 'en-IN';
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  return (
    <div key={lang} className="rice-lang-fade mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Top Command Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-900/10 pb-6 lg:flex-row lg:items-end">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#0F5132]">
            <GitBranch className="h-4 w-4 stroke-[1.5]" />
            <span>
              {isTe
                ? 'సమగ్ర వ్యవసాయ డిజిటల్ ట్విన్ · బహుళ దృశ్య ఇంజిన్'
                : 'Farmland Digital Twin · 6-Reality & OpenEnv RL Simulator'}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-medium tracking-tight text-slate-950 sm:text-4xl">
            {isTe
              ? 'పంట భూమి డిజిటల్ ట్విన్ & 6 భవిష్యత్ దృశ్యాల అనుకరణ'
              : 'Farm Land Digital Twin & Season Multiverse'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            {isTe
              ? 'మీ పొలం నుండి 6 సమాంతర సీజనల్ ఫలితాలను (వర్షాభావం, మండి ధర పతనం, కోల్డ్-చైన్, ఎగుమతి QR) ఒకే పేజీలో పరీక్షించండి.'
              : 'Simulate your plotted parcel across weather, soil, pest, and mandi conditions—connected live to all 6 seasonal realities and our OpenEnv RL agent.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/?tab=decision#platform"
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-100"
          >
            <Compass className="h-3.5 w-3.5 text-emerald-700" />
            <span>{isTe ? 'రైతు నిర్ణయ కేంద్రం' : 'Common Decision Centre'}</span>
          </Link>

          <Link
            href="/?tab=inputs-plotter#platform"
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2.5 text-xs font-semibold text-sky-900 transition-colors hover:bg-sky-100"
          >
            <span>{isTe ? 'పొలం మ్యాప్ ప్లాటర్' : 'Plot Field Boundary'}</span>
          </Link>

          <button
            type="button"
            onClick={() => void syncLivePlotTelemetry()}
            disabled={telemetry.syncing}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-sky-700 ${telemetry.syncing ? 'animate-spin' : ''}`} />
            <span>{telemetry.syncing ? 'Syncing Live API...' : 'Sync Live Soil & Weather'}</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoCycle((p) => !p)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
              autoCycle
                ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            {autoCycle ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 text-emerald-700" />}
            <span>{autoCycle ? 'Pause Branch Cycle' : 'Play All-Branch Simulation'}</span>
          </button>

          <button
            type="button"
            onClick={toggleSpeakSummary}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            {speaking ? <VolumeX className="h-3.5 w-3.5 text-rose-600" /> : <Volume2 className="h-3.5 w-3.5 text-[#0F5132]" />}
            <span>{speaking ? 'Stop Voice' : isTe ? 'వాయిస్ సారాంశం' : 'Listen Summary'}</span>
          </button>

          <button
            type="button"
            onClick={exportMultiverse}
            className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-[#0F5132] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B3D26]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Farmland Twin Parameter Bar */}
      <div className="mt-6 grid gap-4 rounded-2xl border border-slate-900/10 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Select Hub (or GPS Plot)
          </label>
          <select
            value={plot.hubId}
            onChange={(e) => handleHubChange(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-emerald-600 focus:outline-none"
          >
            {ALL_PLOT_HUBS.map((h) => (
              <option key={h.hubId} value={h.hubId}>
                {h.hubName} · {h.crop} (₹{h.modalPricePerQ}/q)
              </option>
            ))}
            {!ALL_PLOT_HUBS.some((h) => h.hubId === plot.hubId) && (
              <option value={plot.hubId}>
                {plot.hubName} · {plot.crop} ({plot.acres} ac)
              </option>
            )}
          </select>
        </div>

        <div>
          <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Active Crop (Any Crop)
          </label>
          <input
            type="text"
            value={plot.crop}
            onChange={(e) => updatePlotFields({ crop: e.target.value })}
            placeholder="e.g. Maize, Onion, Paddy"
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div>
          <div className="flex justify-between font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            <span>Plot Area</span>
            <span className="text-slate-900 tabular-nums">{acres} acres</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={15}
            step={0.5}
            value={acres}
            onChange={(e) => updatePlotFields({ acres: Number(e.target.value) })}
            className="mt-3 w-full accent-[#0F5132]"
          />
        </div>

        <div>
          <div className="flex justify-between font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            <span>Soil pH</span>
            <span className="text-slate-900 tabular-nums">pH {soilPh}</span>
          </div>
          <input
            type="range"
            min={4.8}
            max={8.4}
            step={0.1}
            value={soilPh}
            onChange={(e) => updatePlotFields({ soilPh: Number(e.target.value) })}
            className="mt-3 w-full accent-[#0F5132]"
          />
        </div>

        <div>
          <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Irrigation Infrastructure
          </label>
          <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-white p-1">
            {(
              [
                { id: 'rainfed', label: 'Rainfed' },
                { id: 'borewell', label: 'Borewell' },
                { id: 'solar-drip', label: 'Solar Drip' },
                { id: 'agrivoltaics', label: 'Agrivoltaics' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setIrrigationMode(m.id)}
                className={`cursor-pointer truncate rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                  irrigationMode === m.id
                    ? 'bg-[#0F5132] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 6-Stage End-to-End Interactive Digital Twin Workflow */}
      <InteractiveFarmTwin
        irrigationMode={irrigationMode}
        onIrrigationModeChange={setIrrigationMode}
        onSyncScenario={({ realityId, rlRegime }) => {
          setAutoCycle(false);
          setActiveRealityId(realityId);
          setSyncedRlRegime(rlRegime);
        }}
      />

      {/* Interactive Animated SVG Multiverse Branch Tree */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-800 bg-[#07130E] p-4 text-white shadow-lg sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-emerald-400" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              LIVE MULTIVERSE BRANCH GRAPH · CLICK ANY REALITY NODE
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
            Expected Value: ₹{expectedWeightedProfit.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="mt-4 grid items-center gap-4 lg:grid-cols-12">
          {/* Root Node Card */}
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/60 p-4 lg:col-span-3">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-300">
              ROOT · DAY 00
            </div>
            <div className="mt-1 text-base font-semibold text-white">{plot.hubName}</div>
            <div className="mt-1 font-mono text-xs text-emerald-200">
              {plot.crop} · {acres} ac · pH {soilPh}
            </div>
            <div className="mt-3 rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 font-mono text-[11px] text-slate-300">
              Infra: {irrigationMode.toUpperCase()}
            </div>
          </div>

          {/* Animated SVG Bezier Curves */}
          <div className="hidden lg:col-span-4 lg:block">
            <svg viewBox="0 0 320 402" className="h-[370px] w-full overflow-visible" aria-hidden="true">
              {realities.map((r, idx) => {
                const targetY = BRANCH_Y_COORDS[idx];
                const isSelected = r.id === activeReality.id;
                const d = `M 0 201 C 140 201, 175 ${targetY}, 320 ${targetY}`;
                return (
                  <g key={r.id}>
                    <path
                      d={d}
                      fill="none"
                      stroke={r.strokeHex}
                      strokeOpacity={isSelected ? 0.35 : 0.16}
                      strokeWidth={isSelected ? 4 : 1.75}
                    />
                    {isSelected && (
                      <path
                        d={d}
                        fill="none"
                        stroke={r.strokeHex}
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        className="rice-branch-active"
                      />
                    )}
                    <circle
                      cx={320}
                      cy={targetY}
                      r={isSelected ? 5 : 3}
                      fill={isSelected ? r.strokeHex : '#475569'}
                    />
                  </g>
                );
              })}
              <circle cx={0} cy={201} r={6} fill="#10B981" />
            </svg>
          </div>

          {/* 6 Interactive Branch Endpoints */}
          <div className="grid gap-2 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {realities.map((r) => {
              const isSelected = r.id === activeReality.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setAutoCycle(false);
                    setActiveRealityId(r.id);
                  }}
                  className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                    isSelected
                      ? 'border-emerald-400 bg-white/12 ring-1 ring-emerald-400/50'
                      : 'border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/8'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: r.strokeHex }}
                      />
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                        {r.code} · {r.probabilityPct}%
                      </span>
                    </div>
                    <div className="truncate text-xs font-semibold text-white">{r.shortLabel}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-sm font-semibold text-emerald-300 tabular-nums">
                      ₹{r.netProfit.toLocaleString('en-IN')}
                    </div>
                    <div className="font-mono text-[10px] text-slate-400 tabular-nums">
                      {r.yieldQ} q · {r.carbonTco2} tCO₂e
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Head-to-Head Reality Comparator Bar */}
      <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
            <ArrowLeftRight className="h-3.5 w-3.5 text-emerald-700" />
            Compare Selected ({activeReality.shortLabel}) vs:
          </span>
          <select
            aria-label="Compare against reality"
            value={compareRealityId}
            onChange={(e) => setCompareRealityId(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-emerald-600 focus:outline-none"
          >
            {realities.map((r) => (
              <option key={r.id} value={r.id}>
                {r.code}: {r.shortLabel}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums">
          <span
            className={`rounded-lg px-2.5 py-1 font-semibold ${
              profitDiff >= 0 ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
            }`}
          >
            Net Profit: {profitDiff >= 0 ? `+₹${profitDiff.toLocaleString('en-IN')}` : `-₹${Math.abs(profitDiff).toLocaleString('en-IN')}`}
          </span>
          <span className="rounded-lg bg-sky-100 px-2.5 py-1 font-semibold text-sky-900">
            Water: {waterDiff >= 0 ? `+${waterDiff}` : waterDiff} kL
          </span>
          <span className="rounded-lg bg-slate-200 px-2.5 py-1 font-semibold text-slate-900">
            Yield: {yieldDiff >= 0 ? `+${yieldDiff}` : yieldDiff} q
          </span>
        </div>
      </div>

      {/* Selected Branch Day-by-Day Decision Tree */}
      <div
        key={activeReality.id}
        className="rice-panel-enter mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-700" />
            <span className="text-sm font-semibold text-slate-950">
              {activeReality.code}: {activeReality.name}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-slate-600 tabular-nums">
            <span>Water: {activeReality.waterKl.toLocaleString('en-IN')} kL</span>
            <span>Carbon: {activeReality.carbonTco2} tCO₂e</span>
            <span className="font-semibold text-emerald-800">
              Net: ₹{activeReality.netProfit.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <p className="mt-2.5 text-xs text-slate-600">{activeReality.summary}</p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {activeReality.timeline.map((step, i) => (
            <div key={step.day} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-center justify-between font-mono text-[10px] font-semibold text-emerald-800">
                <span>{step.day}</span>
                <span>STAGE 0{i + 1}</span>
              </div>
              <div className="mt-1.5 text-xs font-semibold text-slate-950">{step.event}</div>
              <div className="mt-1 text-[11px] text-slate-600">{step.action}</div>
              <div className="mt-2 inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-900">
                <ArrowRight className="h-3 w-3" />
                {step.delta}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Side-by-Side Analytics Charts */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Cross-Reality Outcome Distribution
              </div>
              <h3 className="mt-0.5 text-sm font-semibold text-slate-950">
                Net Profit Across All 6 Realities (₹)
              </h3>
            </div>
            <TrendingUp className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={realities} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="shortLabel" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="netProfit" name="Net Profit (₹)" fill="#0F5132" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                115-Day Cashflow Trajectory
              </div>
              <h3 className="mt-0.5 text-sm font-semibold text-slate-950">
                Status Quo vs. RICE Optimal Cumulative Cashflow (₹)
              </h3>
            </div>
            <Droplets className="h-4 w-4 text-sky-700" />
          </div>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cashflowCurve} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="stage" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="Optimal" stroke="#0F5132" fill="#10B981" fillOpacity={0.22} />
                <Area type="monotone" dataKey="Baseline" stroke="#64748B" fill="#94A3B8" fillOpacity={0.18} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 4-Stack One-Acre Arithmetic & Clean Energy Panel */}
      <div className="mt-6 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/70 via-white to-amber-50/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-800">
              Multi-Stream Land Reset · Clean Energy + Food Forest Arithmetic
            </div>
            <h3 className="mt-0.5 text-base font-semibold text-slate-950">
              {isTe
                ? 'ఒకే ఎకరం — 4 ఆదాయ వనరుల సమగ్ర నమూనా (₹5,000/ఎకరం నుండి ₹1L+ దిశగా)'
                : `4-Stack Integrated Acre Reset (${acres} ac · ${plot.hubName})`}
            </h3>
          </div>
          <span className="rounded-full border border-emerald-300 bg-white px-3 py-1 font-mono text-[11px] font-semibold text-emerald-900">
            Baseline ₹{(5000 * acres).toLocaleString('en-IN')}/yr → Stacked{' '}
            {Math.round(
              ((42000 + 16500 + (irrigationMode === 'agrivoltaics' ? 54000 : 12000) + 21500) * acres) /
                Math.max(1, 5000 * acres)
            )}
            x Uplift
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: 'STACK 01',
              title: 'Food Forest + Livestock',
              val: `₹${Math.round(42000 * acres).toLocaleString('en-IN')}/yr`,
              sub: 'Multi-tier fruit/veg + dairy & bio-inputs',
            },
            {
              step: 'STACK 02',
              title: 'Clean Solar Agrivoltaics',
              val: `₹${Math.round((irrigationMode === 'agrivoltaics' ? 54000 : 12000) * acres).toLocaleString('en-IN')}/yr`,
              sub: `${Math.round(10 * acres)} kW solar + 36% shade ET₀ savings`,
            },
            {
              step: 'STACK 03',
              title: 'Micro-Cold & Agro-Wellness',
              val: `₹${Math.round(19500 * acres).toLocaleString('en-IN')}/yr`,
              sub: 'Zero-distress holding + farm-to-table premium',
            },
            {
              step: 'STACK 04',
              title: 'Carbon MRV & Village Youth Ops',
              val: `₹${Math.round(16500 * acres).toLocaleString('en-IN')}/yr`,
              sub: 'STEM digital twins keep skilled youth local',
            },
          ].map((card) => (
            <div key={card.step} className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
              <div className="font-mono text-[10px] font-bold text-emerald-700">{card.step}</div>
              <div className="mt-1 text-xs font-semibold text-slate-900">{card.title}</div>
              <div className="mt-1.5 font-mono text-lg font-bold text-slate-950 tabular-nums">{card.val}</div>
              <p className="mt-1 text-[11px] text-slate-600">{card.sub}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Live RL-Based OpenEnv Policy Training & Interactive Stepper Arena */}
      <RlOpenEnvArena externalRegime={syncedRlRegime} />

      {/* 4 Multi-Physics & Stochastic Monte Carlo Simulators (Cold Thermal, Drip Solar TDH, Carbon, Mandi) */}
      <div className="mt-8">
        <MultiPhysicsSimulators />
      </div>

      {apTwinSummary && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-amber-950">
            <span className="rounded bg-amber-200/80 px-2 py-0.5 font-mono text-[10px] font-bold uppercase">
              AP AI Living Labs Twin Guardrail
            </span>
            <span>
              AWARE Spray: <strong>{apTwinSummary.sprayWindow}</strong> · Groundwater: <strong>{apTwinSummary.gwStage}</strong> · RWSOne Drip Risk: <strong>{apTwinSummary.dripRisk}</strong> · Clean-Room Safe Cap: <strong>{apTwinSummary.safeCeilingAc} ac</strong>
            </span>
          </div>
          <Link href="/mcp?tab=living-labs" className="font-mono text-[11px] font-bold text-[#0A3B1E] hover:underline">
            Inspect Live 28 RTGS APIs →
          </Link>
        </div>
      )}

      {/* Provenance Footer */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-700" />
          <span>
            Simulations parameterized on {plot.hubName} ({plot.soilType}, pH {soilPh}) using FAO-56 ET₀, PMFBY stress bands, and Micro-Cold WHR pricing.
          </span>
        </div>
        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5" />
          6/6 Branches Active
        </span>
      </div>
    </div>
  );
}
