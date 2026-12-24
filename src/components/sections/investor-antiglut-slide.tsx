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
  Sparkles,
  ThermometerSnowflake,
  TrendingUp,
} from 'lucide-react';
import { solveClusterGameEquilibrium } from '@/lib/game-theory-engine';

interface ScenarioPreset {
  id: 'baseline' | 'high_density' | 'full_b2b';
  label: string;
  badge: string;
  params: {
    hubName: string;
    totalClusterAcres: number;
    farmerCount: number;
    coldChambersActive: number;
    staggeredWeeks: 1 | 2 | 3;
    b2bForwardLockPct: number;
    processingDiversionPct: number;
  };
}

const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'baseline',
    label: 'Seed Pilot (600 ac · 280 Farms)',
    badge: 'Standard FPO Block',
    params: {
      hubName: 'Palamaner / Madanapalle',
      totalClusterAcres: 600,
      farmerCount: 280,
      coldChambersActive: 2,
      staggeredWeeks: 3,
      b2bForwardLockPct: 30,
      processingDiversionPct: 18,
    },
  },
  {
    id: 'high_density',
    label: 'Dense Horticulture Belt (1,200 ac)',
    badge: 'High Glut Risk Zone',
    params: {
      hubName: 'Lasalgaon / Nashik',
      totalClusterAcres: 1200,
      farmerCount: 540,
      coldChambersActive: 4,
      staggeredWeeks: 3,
      b2bForwardLockPct: 35,
      processingDiversionPct: 22,
    },
  },
  {
    id: 'full_b2b',
    label: 'Scaled Cluster + 50% B2B Floor',
    badge: 'Series-A Target State',
    params: {
      hubName: 'Palamaner / Madanapalle',
      totalClusterAcres: 900,
      farmerCount: 410,
      coldChambersActive: 5,
      staggeredWeeks: 3,
      b2bForwardLockPct: 50,
      processingDiversionPct: 28,
    },
  },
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
      '"Open `/api/rice-mcp` or our IC Diligence tab right now—the congestion guard runs live in production."',
    simpleAnswer:
      'Our cluster intent ledger tracks committed acres per hub/season and dynamically re-weights `recommend_crop` in real time. Under a simulated +160 acre Tomato rush in Palamaner, Tomato is automatically rotated out of the top 5 recommendations in favor of Mango, Groundnut, Banana, Paddy, and Chilli—verifiable in 1 HTTP call.',
  },
];

export function InvestorAntiglutSlide() {
  const [presetId, setPresetId] = useState<ScenarioPreset['id']>('baseline');
  const [copiedQuote, setCopiedQuote] = useState(false);
  const [openQaIdx, setOpenQaIdx] = useState<number>(0);
  const activePreset = SCENARIO_PRESETS.find((p) => p.id === presetId) || SCENARIO_PRESETS[0];

  function copyPitchQuote() {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(STAGE_PITCH_QUOTE.replace(/^"|"$/g, '')).catch(() => {});
      setCopiedQuote(true);
      setTimeout(() => setCopiedQuote(false), 2000);
    }
  }

  const eq = useMemo(() => {
    return solveClusterGameEquilibrium({
      ...activePreset.params,
      season: 'kharif',
    });
  }, [activePreset]);

  return (
    <div className="space-y-6">
      {/* Thesis Masthead */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-amber-50/50 p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-100/80 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-900">
              <Scale className="h-3.5 w-3.5" />
              Game-Theoretic Market-Clearing Moat • Anti-Cobweb Architecture
            </div>
            <h3 className="mt-2.5 text-lg sm:text-xl font-extrabold text-slate-900">
              Why RICE Doesn&apos;t Crash Mandi Prices When 500 Farmers Follow One AI
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
              Naive Agri-AI optimizes one farm at a time—causing synchronized planting of the same top crop (<strong>Cobweb Theorem</strong>) and collapsing harvest prices 50–70%. RICE runs a <strong>Stackelberg–Nash Congestion Solver</strong> enforced by cold-room slots, staggered sowing windows, and pre-sowing B2B floors.
            </p>
          </div>

          <div className="flex flex-col gap-1.5 shrink-0">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Interactive Cluster Regime
            </span>
            <div className="flex flex-wrap gap-1.5">
              {SCENARIO_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setPresetId(preset.id)}
                  className={`rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
                    preset.id === presetId
                      ? 'bg-[#0A3B1E] text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div>{preset.label}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Layman Pitch Quote + Analogies (Say Verbatim on Stage) */}
      <div className="rounded-2xl border border-amber-300/70 bg-gradient-to-r from-[#071D12] via-[#0B2E1E] to-slate-900 p-5 sm:p-6 text-white shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300 border border-amber-300/30">
              <MessageSquareQuote className="h-5 w-5" />
            </div>
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-300">
                30-SECOND FOUNDER PITCH QUOTE • IN PLAIN ENGLISH (NO MATH JARGON)
              </div>
              <p className="mt-2 text-sm sm:text-base font-medium leading-relaxed text-emerald-50">
                {STAGE_PITCH_QUOTE}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={copyPitchQuote}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20 transition"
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
            ₹{eq.summary.naiveAvgFarmerIncomeInr.toLocaleString('en-IN')}/farmer · HHI {eq.summary.herfindahlNaive} (severe monoculture glut)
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
            ₹{eq.summary.nashAvgFarmerIncomeInr.toLocaleString('en-IN')}/farmer · Price of Anarchy: {eq.summary.priceOfAnarchy}x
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
            HHI drops {eq.summary.herfindahlNaive} → {eq.summary.herfindahlStackelberg} · Zero defection incentive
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
            Naive AI over-allocates {eq.crops[0]?.naiveSharePct}% into #1 crop. RICE spreads cluster acreage cleanly across 6 crops inside regional absorption capacity.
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
            Uncoordinated growers chase last season&apos;s peak price and suffer violent boom-bust cycles. RICE B2B floors + cold-chain staggering damp price variance.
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

      {/* 4 Enforcement Levers — Why Pure Software Rivals Can't Copy */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#0A3B1E]">
            Why Pure-Advisory Competitors Fail the Prisoner&apos;s Dilemma (4 Physical Enforcement Rails)
          </div>
          <span className="font-mono text-[10px] font-bold text-slate-500">
            Live inside MCP `recommend_crop`
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Scale,
              title: '1. Live Congestion Penalty',
              desc: 'Every FPO block tracks committed acres vs local mandi capacity; recommend_crop automatically rotates grower #121+ before seed purchase.',
            },
            {
              icon: ArrowRight,
              title: '2. 3-Window GDD Staggering',
              desc: 'Nursery seedlings & Open-Meteo ET₀ schedules stagger harvests across W0 / W+2 / W+4 weeks—expanding absorption 1.7x without extra land.',
            },
            {
              icon: ThermometerSnowflake,
              title: '3. Cold + 70% e-NWR Gate',
              desc: 'Quota-compliant farmers receive priority solar micro-cold crates (14–45d hold) + Day-1 70% WHR liquidity; defectors face open spot risk.',
            },
            {
              icon: Lock,
              title: '4. Pre-Sowing B2B RFQ Floors',
              desc: '30–50% of acreage clears onto ONDC & processor floors (e.g., high-Brix paste / dehydrated spice) prior to sowing, eliminating defection upside.',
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
