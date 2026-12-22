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
  Layers,
  Lock,
  Scale,
  ShieldCheck,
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

export function InvestorAntiglutSlide() {
  const [presetId, setPresetId] = useState<ScenarioPreset['id']>('baseline');
  const activePreset = SCENARIO_PRESETS.find((p) => p.id === presetId) || SCENARIO_PRESETS[0];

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
    </div>
  );
}
