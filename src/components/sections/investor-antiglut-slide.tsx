'use client';

import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  Layers,
  Lock,
  MessageSquareQuote,
  Navigation,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  ThermometerSnowflake,
  TrendingUp,
} from 'lucide-react';
import { solveClusterGameEquilibrium } from '@/lib/game-theory-engine';
import { ExplainPopover } from '@/components/ui/explain-popover';

interface ScenarioPreset {
  id: 'baseline' | 'crash_stress' | 'high_density' | 'full_b2b';
  label: string;
  params: {
    hubName: string;
    season: 'kharif' | 'rabi' | 'zaid';
    totalClusterAcres: number;
    farmerCount: number;
    coldChambersActive: number;
    staggeredWeeks: 1 | 2 | 3;
    b2bForwardLockPct: number;
    processingDiversionPct: number;
    soilPh: number;
  };
}

const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'baseline',
    label: 'Seed Pilot (600 ac · 3-Wk)',
    params: {
      hubName: 'Palamaner / Madanapalle',
      season: 'kharif',
      totalClusterAcres: 600,
      farmerCount: 280,
      coldChambersActive: 2,
      staggeredWeeks: 3,
      b2bForwardLockPct: 30,
      processingDiversionPct: 18,
      soilPh: 6.7,
    },
  },
  {
    id: 'crash_stress',
    label: 'Stress Test (0 Cold · 1-Wk Dump)',
    params: {
      hubName: 'Palamaner / Madanapalle',
      season: 'kharif',
      totalClusterAcres: 900,
      farmerCount: 420,
      coldChambersActive: 0,
      staggeredWeeks: 1,
      b2bForwardLockPct: 0,
      processingDiversionPct: 0,
      soilPh: 6.7,
    },
  },
  {
    id: 'high_density',
    label: 'Dense Horticulture (1,200 ac)',
    params: {
      hubName: 'Lasalgaon / Nashik',
      season: 'kharif',
      totalClusterAcres: 1200,
      farmerCount: 540,
      coldChambersActive: 4,
      staggeredWeeks: 3,
      b2bForwardLockPct: 35,
      processingDiversionPct: 22,
      soilPh: 6.8,
    },
  },
  {
    id: 'full_b2b',
    label: 'Scaled Cluster (50% B2B Floor)',
    params: {
      hubName: 'Palamaner / Madanapalle',
      season: 'kharif',
      totalClusterAcres: 900,
      farmerCount: 410,
      coldChambersActive: 5,
      staggeredWeeks: 3,
      b2bForwardLockPct: 50,
      processingDiversionPct: 28,
      soilPh: 6.7,
    },
  },
];

const HUB_CHOICES = [
  'Palamaner / Madanapalle',
  'Guntur',
  'Lasalgaon / Nashik',
  'Karnal / Punjab',
  'Jorhat / Assam',
];

const STAGE_PITCH_QUOTE =
  '"Other Agri-AI apps tell 500 farmers the same crop and cause a harvest traffic jam at the mandi. RICE acts like Google Maps for farming: once the Tomato highway hits 80% capacity, we re-route Farmer #121 to Chilli or Groundnut with a pre-signed buyer floor and cold-room guarantee—doubling cluster income without anyone losing money."';

const LAYMAN_ANALOGIES = [
  {
    badge: 'ANALOGY 1 • THE GOOGLE MAPS EFFECT',
    title: 'Google Maps for Crop Selection',
    plain:
      'If Google Maps sent every car onto the same shortcut, that shortcut turns into a 2-hour traffic jam. Old Agri-AI sends every farmer to the same #1 crop ("grow Tomato!"), creating a mandi glut. RICE sees live village capacity and routes the next farmer onto an open, profitable road.',
    quote: '"We don\'t optimize one acre in a vacuum—we balance the entire mandi traffic flow."',
  },
  {
    badge: 'ANALOGY 2 • THE AIRLINE OVERBOOKING GUARD',
    title: 'Staggered Windows + Solar Cold Buffer',
    plain:
      'Even when farmers grow the same high-demand crop, we don\'t dump 100 trucks at the market on the same Tuesday. We stagger nursery transplant dates (+14 / +28 days) and hold peak surplus inside 10 km solar cold rooms for 14–45 days while issuing 70% Day-1 cash.',
    quote: '"Same harvest size, spread across 6 weeks instead of 6 days—zero distress dumping."',
  },
  {
    badge: 'ANALOGY 3 • NO POLICE, ONLY VIP PERKS',
    title: 'Why Farmer #121 Doesn\'t Cheat ("Nash Stable")',
    plain:
      'Farmers hate being banned from growing a crop. So we don\'t ban anyone. Instead, farmers who follow RICE\'s quota get 20% cheaper pooled inputs, priority cold-storage crates, and a pre-signed B2B buyer floor. Going rogue forfeits all three and puts you back in spot-price gambling.',
    quote: '"We turn cooperation from a sacrifice into the highest guaranteed paycheck in the village."',
  },
];

const JURY_QA_BATTLECARDS = [
  {
    q: '1. "Won\'t telling every farmer in one district to plant the best crop crash prices at harvest?"',
    tag: 'The Headline Jury Question',
    soundbite:
      '"That is the exact Cobweb Trap that kills pure-advisory startups—and why RICE acts like Google Maps, not a static PDF."',
    simpleAnswer:
      'When 500 neighboring farmers hear "Tomato is ₹2,400/qtl," naive AI creates a 78% Tomato stampede and prices crash to ₹400/qtl at harvest. RICE counts committed acres per 30 km catchment in real time inside `recommend_crop`. Once Tomato hits 80% of local mandi + cold + processor capacity, farmer #121 automatically sees Groundnut or Chilli score higher—before seeds are even bought.',
  },
  {
    q: '2. "Wait—why won\'t Farmer #121 ignore RICE and plant Tomato secretly anyway?"',
    tag: 'Incentive Compatibility / Defection',
    soundbite:
      '"We don\'t police farmers with rules—we make sticking to the RICE mix strictly beat going rogue."',
    simpleAnswer:
      'In game theory terms, pure advice fails the Prisoner\'s Dilemma. RICE breaks the dilemma with physical assets: only quota-aligned blocks unlock (a) 20% cheaper pooled inputs on BNPL, (b) reserved solar micro-cold crates + Day-1 70% e-NWR cash, and (c) pre-sowing ONDC / processor floor contracts. Cheating means paying full input retail and gambling alone in the spot mandi.',
  },
  {
    q: '3. "What if non-RICE farmers in the next village still flood the mandi with Tomato?"',
    tag: 'Externalities & Real-World Chaos',
    soundbite:
      '"We can\'t control the next district\'s planting—so we control WHEN and WHERE our cluster sells."',
    simpleAnswer:
      'First, RICE spreads our growers across 3 staggered harvest weeks (W0 / W+2 / W+4). Second, when external gluts still hit, RICE\'s 10 km solar cold chambers hold Tomatoes up to 14–45 days while our 70% WHR credit pays the farmer Day-1 cash so they never panic-sell. Third, our live OSRM road-arbitrage engine routes crates to deficit out-of-state mandis (Hyderabad/Bengaluru) or processing paste lines.',
  },
  {
    q: '4. "Aren\'t quotas hard to explain to a smallholder who only farms 2 acres?"',
    tag: 'UX & Farmer Adoption',
    soundbite:
      '"The farmer never sees a math equation—they just see 3 profitable, buyer-backed options in Telugu or Hindi."',
    simpleAnswer:
      'All congestion math stays completely invisible on the backend. On the farmer\'s WhatsApp or 60-second voice screen, RICE simply ranks crops where capacity & buyers are open and stamps them "Buyer Floor Ready + Cold Slot Guaranteed." To the grower, it feels like picking a guaranteed job rather than playing a stock market.',
  },
  {
    q: '5. "Wait—what does RICE earn from this? Isn\'t avoiding price crashes only good for the farmer?"',
    tag: 'VC Unit Economics Link',
    soundbite:
      '"Stable farmer cashflow turns risky agri-loans into <1.5% NPA fintech infrastructure."',
    simpleAnswer:
      'When spot prices crash 70%, input BNPL loans default and cold rooms sit half-empty next season. By keeping cluster net profit +198.5% higher and price variance flat, partner NBFCs stay confident underwriting 70% WHR credit, cold-room utilization stays >85% year-round, and RICE compounds a clean 3.6% net take-rate across every recurring harvest.',
  },
  {
    q: '6. "Is this live in code right now, or just a deck slide?"',
    tag: 'Technical Diligence Proof',
    soundbite:
      '"Open `/api/rice-mcp` or adjust the live sliders above right now—the congestion guard runs live in production."',
    simpleAnswer:
      'Our cluster intent ledger tracks committed acres per hub/season and dynamically re-weights `recommend_crop` in real time. Under a simulated +160 acre Tomato rush in Palamaner, Tomato is automatically rotated out of the top 5 recommendations in favor of Mango, Groundnut, Banana, Paddy, and Chilli—verifiable in 1 HTTP call.',
  },
];

export function InvestorAntiglutSlide() {
  const [presetId, setPresetId] = useState<ScenarioPreset['id']>('baseline');
  const [hubName, setHubName] = useState('Palamaner / Madanapalle');
  const [season, setSeason] = useState<'kharif' | 'rabi' | 'zaid'>('kharif');
  const [totalClusterAcres, setTotalClusterAcres] = useState(600);
  const [farmerCount, setFarmerCount] = useState(280);
  const [coldChambersActive, setColdChambersActive] = useState(2);
  const [staggeredWeeks, setStaggeredWeeks] = useState<1 | 2 | 3>(3);
  const [b2bForwardLockPct, setB2bForwardLockPct] = useState(30);
  const [processingDiversionPct, setProcessingDiversionPct] = useState(18);
  const [soilPh, setSoilPh] = useState(6.7);
  const [copiedQuote, setCopiedQuote] = useState(false);
  const [openQaIdx, setOpenQaIdx] = useState<number>(0);

  function applyPreset(preset: ScenarioPreset) {
    setPresetId(preset.id);
    setHubName(preset.params.hubName);
    setSeason(preset.params.season);
    setTotalClusterAcres(preset.params.totalClusterAcres);
    setFarmerCount(preset.params.farmerCount);
    setColdChambersActive(preset.params.coldChambersActive);
    setStaggeredWeeks(preset.params.staggeredWeeks);
    setB2bForwardLockPct(preset.params.b2bForwardLockPct);
    setProcessingDiversionPct(preset.params.processingDiversionPct);
    setSoilPh(preset.params.soilPh);
  }

  function copyPitchQuote() {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(STAGE_PITCH_QUOTE.replace(/^"|"$/g, '')).catch(() => {});
      setCopiedQuote(true);
      setTimeout(() => setCopiedQuote(false), 2000);
    }
  }

  const liveInput = useMemo(
    () => ({
      hubName,
      season,
      totalClusterAcres,
      farmerCount,
      coldChambersActive,
      staggeredWeeks,
      b2bForwardLockPct,
      processingDiversionPct,
      soilPh,
    }),
    [
      hubName,
      season,
      totalClusterAcres,
      farmerCount,
      coldChambersActive,
      staggeredWeeks,
      b2bForwardLockPct,
      processingDiversionPct,
      soilPh,
    ]
  );

  const eq = useMemo(() => solveClusterGameEquilibrium(liveInput), [liveInput]);

  // Counterfactual variable sensitivity: isolates how each individual variable alters cluster profit & Nash stability
  const sensitivityBars = useMemo(() => {
    const curProfitCr = eq.summary.stackelbergClusterProfitInrCr;

    const noStagger = solveClusterGameEquilibrium({ ...liveInput, staggeredWeeks: 1 });
    const fullStagger = solveClusterGameEquilibrium({ ...liveInput, staggeredWeeks: 3 });
    const staggerGainL = Number(
      ((fullStagger.summary.stackelbergClusterProfitInrCr - noStagger.summary.stackelbergClusterProfitInrCr) * 100).toFixed(1)
    );

    const noCold = solveClusterGameEquilibrium({ ...liveInput, coldChambersActive: 0 });
    const plus2Cold = solveClusterGameEquilibrium({ ...liveInput, coldChambersActive: Math.min(8, coldChambersActive + 2) });
    const coldGainL = Number(
      ((plus2Cold.summary.stackelbergClusterProfitInrCr - noCold.summary.stackelbergClusterProfitInrCr) * 100).toFixed(1)
    );

    const noB2b = solveClusterGameEquilibrium({ ...liveInput, b2bForwardLockPct: 0 });
    const lockedB2b = solveClusterGameEquilibrium({ ...liveInput, b2bForwardLockPct: Math.max(25, b2bForwardLockPct) });
    const b2bGainL = Number(
      ((lockedB2b.summary.stackelbergClusterProfitInrCr - noB2b.summary.stackelbergClusterProfitInrCr) * 100).toFixed(1)
    );

    const noProc = solveClusterGameEquilibrium({ ...liveInput, processingDiversionPct: 0 });
    const withProc = solveClusterGameEquilibrium({ ...liveInput, processingDiversionPct: Math.max(20, processingDiversionPct) });
    const procGainL = Number(
      ((withProc.summary.stackelbergClusterProfitInrCr - noProc.summary.stackelbergClusterProfitInrCr) * 100).toFixed(1)
    );

    const phShift = solveClusterGameEquilibrium({ ...liveInput, soilPh: 6.7 });
    const phDeltaL = Number(((curProfitCr - phShift.summary.stackelbergClusterProfitInrCr) * 100).toFixed(1));

    return [
      { lever: '3-Wk Stagger (1→3w)', impactLakhs: staggerGainL, fill: '#0A3B1E', note: '1.72x absorption capacity' },
      { lever: 'Solar Cold (+2 units)', impactLakhs: coldGainL, fill: '#0EA5E9', note: 'Absorbs perishable spikes' },
      { lever: 'B2B Floor Lock', impactLakhs: b2bGainL, fill: '#DF9F26', note: 'Raises Nash stability' },
      { lever: 'Processing Diversion', impactLakhs: procGainL, fill: '#6366F1', note: 'Paste / spice floor' },
      { lever: 'Soil pH Deviation', impactLakhs: phDeltaL, fill: phDeltaL >= 0 ? '#10B981' : '#F43F5E', note: `Current pH ${soilPh}` },
    ];
  }, [eq.summary.stackelbergClusterProfitInrCr, liveInput, coldChambersActive, b2bForwardLockPct, processingDiversionPct, soilPh]);

  return (
    <div className="space-y-6">
      {/* Thesis Masthead + Presets */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-amber-50/50 p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-100/80 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-900">
                <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                Game-Theoretic Allocation &amp; Variable Sensitivity Simulator • Anti-Cobweb Moat
              </div>
              <ExplainPopover
                buttonLabel="Formula"
                title="Stackelberg Anti-Glut Clearing Model"
                confidence="Simulation Model"
                meaning="Prevents Cobweb harvest gluts without banning crops: caps village acreage per mandi absorption limit, staggers planting by +14/+28 days, and backs compliant plots with cold crates and B2B buyer floors."
                formula="Cluster Profit = Σ (Crop_Acres × Yield × Cleared_Price(Glut_Load, Cold_Cap, B2B_Floor%))"
                inputs={[
                  { label: 'Hub / Season', value: `${hubName} (${season})` },
                  { label: 'Cluster Size', value: `${totalClusterAcres} ac` },
                  { label: 'Stagger Span', value: `${staggeredWeeks} wk` },
                  { label: 'Cold Units', value: `${coldChambersActive}` },
                ]}
                source="src/lib/game-theory-engine.ts (solveClusterGameEquilibrium)"
              />
            </div>
            <h3 className="mt-2.5 text-lg sm:text-xl font-extrabold text-slate-900">
              How Our Game Theory &amp; Crop Allocation Engine Works Under Changing Real-World Variables
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
              Adjust any cluster variable below—acres, solar cold chambers, harvest stagger weeks, B2B forward lock, processing diversion, or soil pH—to see live <strong>Naive Herd vs. Selfish Nash vs. RICE Stackelberg Cooperative</strong> clearing outcomes.
            </p>
          </div>

          <div className="flex flex-col gap-1.5 shrink-0">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Quick Stress Presets
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {SCENARIO_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={preset.id === presetId}
                  onClick={() => applyPreset(preset)}
                  className={`cursor-pointer rounded-xl px-2.5 py-2 text-left text-[11px] font-bold transition ${
                    preset.id === presetId
                      ? 'bg-[#0A3B1E] text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* How the Allocation Solver Runs Step-by-Step + Interactive Multi-Variable Controls */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#0A3B1E]">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Live Allocation Variables (Tune Anything)
            </div>
            <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
              Real-Time Solver
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <label className="block">
              <span className="font-semibold text-slate-700">Regional Hub</span>
              <select
                value={hubName}
                onChange={(e) => setHubName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAF8F2] px-2.5 py-2 font-medium text-slate-900"
              >
                {HUB_CHOICES.map((h) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="font-semibold text-slate-700">Season</span>
              <select
                value={season}
                onChange={(e) => setSeason(e.target.value as 'kharif' | 'rabi' | 'zaid')}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAF8F2] px-2.5 py-2 font-medium text-slate-900"
              >
                <option value="kharif">Kharif (Monsoon)</option>
                <option value="rabi">Rabi (Winter)</option>
                <option value="zaid">Zaid (Summer)</option>
              </select>
            </label>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-[#FAF8F2] p-4 text-xs">
            <label className="block">
              <div className="flex justify-between font-semibold text-slate-700">
                <span>1. Total Pooled Cluster Acres</span>
                <span className="font-mono font-bold text-[#0A3B1E]">{totalClusterAcres} ac ({farmerCount} farms)</span>
              </div>
              <input
                type="range"
                min={150}
                max={2400}
                step={50}
                value={totalClusterAcres}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setTotalClusterAcres(val);
                  setFarmerCount(Math.max(40, Math.round(val * 0.46)));
                }}
                className="mt-1 w-full accent-emerald-700"
              />
            </label>

            <label className="block">
              <div className="flex justify-between font-semibold text-slate-700">
                <span>2. Solar Micro-Cold Chambers Active</span>
                <span className="font-mono font-bold text-sky-800">{coldChambersActive} units</span>
              </div>
              <input
                type="range"
                min={0}
                max={8}
                step={1}
                value={coldChambersActive}
                onChange={(e) => setColdChambersActive(Number(e.target.value))}
                className="mt-1 w-full accent-sky-600"
              />
            </label>

            <div>
              <div className="flex justify-between font-semibold text-slate-700">
                <span>3. Harvest Stagger Windows (GDD Split)</span>
                <span className="font-mono font-bold text-[#0A3B1E]">
                  {staggeredWeeks === 1 ? '1.0x Dump' : staggeredWeeks === 2 ? '1.35x Cap' : '1.72x Cap'}
                </span>
              </div>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                {([1, 2, 3] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setStaggeredWeeks(w)}
                    className={`cursor-pointer rounded-lg py-1.5 font-mono text-[11px] font-bold transition ${
                      staggeredWeeks === w
                        ? 'bg-[#0A3B1E] text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {w === 1 ? '1 Wk (Glut)' : `${w} Weeks`}
                  </button>
                ))}
              </div>
            </div>

            <label className="block">
              <div className="flex justify-between font-semibold text-slate-700">
                <span>4. B2B / ONDC Floor Contract Lock</span>
                <span className="font-mono font-bold text-amber-800">{b2bForwardLockPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={65}
                step={5}
                value={b2bForwardLockPct}
                onChange={(e) => setB2bForwardLockPct(Number(e.target.value))}
                className="mt-1 w-full accent-amber-600"
              />
            </label>

            <label className="block">
              <div className="flex justify-between font-semibold text-slate-700">
                <span>5. Processing / Puree Diversion</span>
                <span className="font-mono font-bold text-indigo-800">{processingDiversionPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={35}
                step={2}
                value={processingDiversionPct}
                onChange={(e) => setProcessingDiversionPct(Number(e.target.value))}
                className="mt-1 w-full accent-indigo-700"
              />
            </label>

            <label className="block">
              <div className="flex justify-between font-semibold text-slate-700">
                <span>6. Hub Soil pH Match (Optimal ~6.7)</span>
                <span className="font-mono font-bold text-slate-900">pH {soilPh.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={5.2}
                max={8.2}
                step={0.1}
                value={soilPh}
                onChange={(e) => setSoilPh(Number(e.target.value))}
                className="mt-1 w-full accent-slate-800"
              />
            </label>
          </div>
        </div>

        {/* Variable Sensitivity Chart + Allocation Logic */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  Isolated Variable Impact (₹ Lakhs Added to Cluster)
                </div>
                <h4 className="text-sm font-extrabold text-slate-900">
                  How Each Variable Drives Price Stability &amp; Net Cluster Income
                </h4>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0A3B1E]">
                Price of Anarchy: {eq.summary.priceOfAnarchy}x
              </span>
            </div>

            <div className="mt-3 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sensitivityBars} layout="vertical" margin={{ top: 4, right: 24, left: 16, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: '#475569' }} unit=" L" />
                  <YAxis type="category" dataKey="lever" width={145} tick={{ fontSize: 10.5, fill: '#0F172A', fontWeight: 600 }} />
                  <Tooltip formatter={(val: number) => [`₹${val} Lakhs`, 'Marginal Impact']} />
                  <Bar dataKey="impactLakhs" name="Net Cluster Uplift (₹ Lakhs)" radius={[0, 6, 6, 0]}>
                    {sensitivityBars.map((entry) => (
                      <Cell key={entry.lever} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 4-Step Allocation Mechanics */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A3B1E]">
              How the Engine Allocates Every Farmer&apos;s Plot (320 Replicator-Nash Iterations &lt; 3 ms)
            </div>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-4 text-[11px]">
              <div className="rounded-xl border border-emerald-200 bg-white p-2.5">
                <div className="font-bold text-[#0A3B1E]">1. Intent &amp; Capacity</div>
                <p className="mt-0.5 text-slate-600">Logs regional acres vs safe mandi demand <code className="font-mono">A_cap</code>.</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-white p-2.5">
                <div className="font-bold text-[#0A3B1E]">2. Elasticity Crash</div>
                <p className="mt-0.5 text-slate-600">Applies <code className="font-mono">(A / A_cap)^ε</code> price decay when neighbors overplant.</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-white p-2.5">
                <div className="font-bold text-[#0A3B1E]">3. Stackelberg Opt.</div>
                <p className="mt-0.5 text-slate-600">Solves <code className="font-mono">max Σ A_i·π_i(A_i)</code> internalizing neighbor gluts.</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-white p-2.5">
                <div className="font-bold text-[#0A3B1E]">4. Lock Incentives</div>
                <p className="mt-0.5 text-slate-600">Binds quota to cold slots, W0/W1/W2 dates &amp; B2B floors.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Headline Economics Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4">
          <div className="flex items-center justify-between text-xs font-bold text-rose-800">
            <span>Naive AI Herd Outcome</span>
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold text-rose-950">
            ₹{eq.summary.naiveClusterProfitInrCr} Cr
          </div>
          <p className="mt-1 text-[11px] text-rose-800">
            ₹{eq.summary.naiveAvgFarmerIncomeInr.toLocaleString('en-IN')}/farmer · HHI {eq.summary.herfindahlNaive}
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
          <div className="flex items-center justify-between text-xs font-bold text-amber-900">
            <span>Uncoordinated Nash Equil.</span>
            <Layers className="h-4 w-4 text-amber-700" />
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold text-amber-950">
            ₹{eq.summary.nashClusterProfitInrCr} Cr
          </div>
          <p className="mt-1 text-[11px] text-amber-900">
            ₹{eq.summary.nashAvgFarmerIncomeInr.toLocaleString('en-IN')}/farmer · PoA {eq.summary.priceOfAnarchy}x
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-300 bg-emerald-50/80 p-4">
          <div className="flex items-center justify-between text-xs font-bold text-[#0A3B1E]">
            <span>RICE Stackelberg Optimal</span>
            <TrendingUp className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold text-[#0A3B1E]">
            ₹{eq.summary.stackelbergClusterProfitInrCr} Cr
          </div>
          <p className="mt-1 text-[11px] text-emerald-900">
            ₹{eq.summary.stackelbergAvgFarmerIncomeInr.toLocaleString('en-IN')}/farmer · <strong>+{eq.summary.antiGlutUpliftPct}% Uplift</strong>
          </p>
        </div>

        <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4">
          <div className="flex items-center justify-between text-xs font-bold text-sky-900">
            <span>Mechanism Defensibility</span>
            <ShieldCheck className="h-4 w-4 text-sky-700" />
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold text-sky-950">
            {eq.summary.incentiveCompatiblePct}% Nash-Stable
          </div>
          <p className="mt-1 text-[11px] text-sky-900">
            HHI {eq.summary.herfindahlNaive} → {eq.summary.herfindahlStackelberg} · Stagger {staggeredWeeks} wks
          </p>
        </div>
      </div>

      {/* Dual Visual Charts */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
            1. Cluster Acreage De-Synchronization (% Share)
          </div>
          <p className="mt-1 mb-3 text-[11px] text-slate-500">
            Naive AI dumps {eq.crops[0]?.naiveSharePct}% into #1 crop. RICE balances acreage inside {totalClusterAcres}-ac regional capacity.
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={eq.crops}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="cropId" tick={{ fontSize: 11, fill: '#334155' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} unit="%" />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="naiveSharePct" name="Naive Herd %" fill="#e11d48" radius={[4, 4, 0, 0]} />
                <Bar dataKey="nashSharePct" name="Selfish Nash %" fill="#d97706" radius={[4, 4, 0, 0]} />
                <Bar dataKey="stackelbergSharePct" name="RICE Optimal %" fill="#0A3B1E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
            2. 8-Season Cobweb Oscillation vs RICE Price Stability ({eq.cobwebCropName})
          </div>
          <p className="mt-1 mb-3 text-[11px] text-slate-500">
            Uncoordinated growers suffer boom-bust collapses; RICE staggering + {coldChambersActive} cold chambers + {b2bForwardLockPct}% B2B lock smooth price variance.
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={eq.cobwebTrajectory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#334155' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} tickFormatter={(v) => `₹${v}`} />
                <Tooltip formatter={(val: number) => [`₹${val}/qtl`, 'Cleared Price']} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line
                  type="monotone"
                  dataKey="naiveTomatoPriceInrQtl"
                  name="Naive Herd Price (₹/qtl)"
                  stroke="#e11d48"
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                />
                <Line
                  type="monotone"
                  dataKey="ricePriceInrQtl"
                  name="RICE Stackelberg Price (₹/qtl)"
                  stroke="#0A3B1E"
                  strokeWidth={3}
                  dot={{ r: 3.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Live Crop-by-Crop Allocation & W0/W1/W2 Stagger Table */}
      <div className="min-w-0 w-full max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Live Block Allocation Ledger ({hubName} · {season.toUpperCase()})
            </div>
            <h4 className="text-sm font-extrabold text-slate-900">
              Allocated Acres, W0/W1/W2 Harvest Split, Cleared Price &amp; Nash Incentive Lock
            </h4>
          </div>
          <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-[10.5px] font-bold text-slate-700">
            Total Allocated: {totalClusterAcres} ac
          </span>
        </div>
        <div className="w-full overflow-x-auto pb-1">
          <table className="w-full min-w-[620px] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2 pr-3">Crop</th>
              <th className="py-2 pr-3 text-right">Naive Herd</th>
              <th className="py-2 pr-3 text-right">RICE Optimal</th>
              <th className="py-2 pr-3 text-right">W0 / W1 / W2 Split</th>
              <th className="py-2 pr-3 text-right">Cleared Price</th>
              <th className="py-2 pr-3 text-right">Net / Acre</th>
              <th className="py-2 text-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {eq.crops.map((row) => (
              <tr key={row.cropId} className="border-b border-slate-100">
                <td className="py-2 pr-3 font-bold text-slate-900">{row.name}</td>
                <td className="py-2 pr-3 text-right font-mono text-rose-700">{row.naiveAcres} ac</td>
                <td className="py-2 pr-3 text-right font-mono font-bold text-[#0A3B1E]">
                  {row.stackelbergAcres} ac ({row.stackelbergSharePct}%)
                </td>
                <td className="py-2 pr-3 text-right font-mono text-slate-600">
                  {row.staggerSplit.W0_Early} / {row.staggerSplit.W1_Mid} / {row.staggerSplit.W2_Late}
                </td>
                <td className="py-2 pr-3 text-right font-mono text-slate-900">
                  ₹{row.stackelbergExpectedPriceInrQtl.toLocaleString('en-IN')}/q
                </td>
                <td className="py-2 pr-3 text-right font-mono font-bold text-emerald-800">
                  ₹{row.stackelbergNetProfitPerAcreInr.toLocaleString('en-IN')}
                </td>
                <td className="py-2 text-right font-mono text-[10.5px]">
                  {row.isNashStable ? (
                    <span className="rounded bg-emerald-100 px-2 py-0.5 font-bold text-[#0A3B1E]">Nash Stable ✓</span>
                  ) : (
                    <span className="rounded bg-amber-100 px-2 py-0.5 font-bold text-amber-900">Bonus +₹{row.incentiveCompatibleTransferInrAcre}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>

      {/* Layman Pitch Quote + Analogies */}
      <div className="rounded-2xl border border-amber-300/70 bg-gradient-to-r from-[#071D12] via-[#0B2E1E] to-slate-900 p-5 sm:p-6 text-white shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300 border border-amber-300/30">
              <MessageSquareQuote className="h-5 w-5" />
            </div>
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-300">
                30-SECOND FOUNDER PITCH QUOTE • IN PLAIN ENGLISH
              </div>
              <p className="mt-2 text-sm sm:text-base font-medium leading-relaxed text-emerald-50">
                {STAGE_PITCH_QUOTE}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={copyPitchQuote}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20 transition"
          >
            {copiedQuote ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedQuote ? 'Copied Quote' : 'Copy Stage Quote'}
          </button>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-3 border-t border-white/10 pt-4">
          {LAYMAN_ANALOGIES.map((card) => (
            <div key={card.title} className="rounded-xl border border-white/10 bg-white/5 p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-amber-300">
                <Navigation className="h-3 w-3 shrink-0" />
                {card.badge}
              </div>
              <div className="mt-1 text-xs font-extrabold text-white">{card.title}</div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">{card.plain}</p>
              <div className="mt-2 border-t border-white/10 pt-2 text-[11px] italic font-semibold text-emerald-300">
                {card.quote}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4 Enforcement Levers */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#0A3B1E]">
            Why Pure-Advisory Competitors Fail the Prisoner&apos;s Dilemma (4 Physical Enforcement Rails)
          </div>
          <span className="font-mono text-[10px] font-bold text-slate-500">
            Live inside MCP `recommend_crop` &amp; `optimize_cluster_qubo_quantum`
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Scale,
              title: '1. Live Congestion Penalty',
              desc: 'Tracks committed acres vs local mandi capacity; recommend_crop automatically rotates grower #121+ before seed purchase.',
            },
            {
              icon: ArrowRight,
              title: '2. 3-Window GDD Staggering',
              desc: 'Nursery seedlings & Open-Meteo ET₀ schedules stagger harvests across W0 / W+2 / W+4 weeks—expanding absorption 1.72x.',
            },
            {
              icon: ThermometerSnowflake,
              title: '3. Cold + 70% e-NWR Gate',
              desc: 'Quota-aligned farmers unlock solar micro-cold crates (14–45d hold) + Day-1 70% WHR cash; defectors face open spot risk.',
            },
            {
              icon: Lock,
              title: '4. Pre-Sowing B2B RFQ Floors',
              desc: '30–50% of acreage clears onto ONDC & processor floors prior to sowing, eliminating defection upside.',
            },
          ].map((item) => (
            <div key={item.title} className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0A3B1E]">
                <item.icon className="h-3.5 w-3.5 text-emerald-700" />
                {item.title}
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Probable Jury & Investor Q&A Battlecards */}
      <div className="rounded-2xl border border-emerald-200 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              JURY &amp; VC BATTLECARDS • PROBABLE QUESTIONS &amp; QUOTABLE ANSWERS
            </div>
            <h4 className="mt-1 text-base font-extrabold text-slate-900">
              Every Tough Question a Competition Jury or Seed Partner Will Ask — Answered Simply
            </h4>
          </div>
          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 font-mono text-[10px] font-bold text-emerald-900">
            Click any question to expand
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {JURY_QA_BATTLECARDS.map((qa, idx) => {
            const isOpen = openQaIdx === idx;
            return (
              <div
                key={qa.q}
                className={`rounded-2xl border p-4 transition cursor-pointer ${
                  isOpen
                    ? 'border-[#0A3B1E] bg-emerald-50/50 shadow-xs'
                    : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100/70'
                }`}
                onClick={() => setOpenQaIdx(idx)}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                    {qa.tag}
                  </span>
                  <span className="font-mono text-[10px] font-bold text-emerald-800">
                    {isOpen ? 'OPEN' : 'READ →'}
                  </span>
                </div>
                <div className="mt-2 text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">
                  {qa.q}
                </div>
                <div className="mt-2 rounded-xl border border-emerald-200/80 bg-white px-3 py-2 text-[11.5px] italic font-bold text-[#0A3B1E]">
                  {qa.soundbite}
                </div>
                <p className="mt-2 text-[11.5px] leading-relaxed text-slate-700">
                  {qa.simpleAnswer}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
