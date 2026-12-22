'use client';

import { useCallback, useEffect, useState } from 'react';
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
  Lock,
  Unlock,
  ShieldCheck,
  Scale,
  TrendingUp,
  Layers,
  AlertTriangle,
  RefreshCw,
  LogOut,
  Zap,
  CheckCircle2,
  Download,
} from 'lucide-react';
import type { GameTheoryEquilibriumResult } from '@/lib/game-theory-engine';

interface FounderStudioProps {
  initialAuthenticated: boolean;
}

const HUB_OPTIONS = [
  'Palamaner / Madanapalle',
  'Guntur',
  'Lasalgaon / Nashik',
  'Karnal',
  'Malwa / Indore',
  'Jorhat',
];

export function FounderGameTheoryStudio({ initialAuthenticated }: FounderStudioProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [passkey, setPasskey] = useState('');
  const [authError, setAuthError] = useState('');
  const [unlocking, setUnlocking] = useState(false);

  const [hubName, setHubName] = useState('Palamaner / Madanapalle');
  const [season, setSeason] = useState('kharif');
  const [totalClusterAcres, setTotalClusterAcres] = useState(600);
  const [farmerCount, setFarmerCount] = useState(280);
  const [coldChambersActive, setColdChambersActive] = useState(2);
  const [staggeredWeeks, setStaggeredWeeks] = useState<1 | 2 | 3>(3);
  const [b2bForwardLockPct, setB2bForwardLockPct] = useState(30);
  const [processingDiversionPct, setProcessingDiversionPct] = useState(18);

  const [activeTab, setActiveTab] = useState<'mix' | 'cobweb' | 'matrix'>('mix');
  const [data, setData] = useState<GameTheoryEquilibriumResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusNote, setStatusNote] = useState('');

  const solveEquilibrium = useCallback(
    async (
      extra?: {
        action?: 'solve' | 'commit_intent' | 'reset_intents';
        cropId?: string;
        harvestWindow?: 'W0_Early' | 'W1_Mid' | 'W2_Late';
        deltaAcres?: number;
        b2bContractAcresDelta?: number;
      }
    ) => {
      setLoading(true);
      try {
        const res = await fetch('/api/game-theory/equilibrium', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            hubName,
            season,
            totalClusterAcres,
            farmerCount,
            coldChambersActive,
            staggeredWeeks,
            b2bForwardLockPct,
            processingDiversionPct,
            ...extra,
          }),
        });
        if (res.status === 401) {
          setAuthenticated(false);
          setData(null);
          return;
        }
        const json = await res.json();
        if (json?.equilibrium) {
          setData(json.equilibrium);
          if (extra?.action === 'commit_intent') {
            setStatusNote(
              `Committed ${extra.deltaAcres} ac (${extra.cropId}) to persistent cluster ledger — live recommend_crop congestion updated.`
            );
          } else if (extra?.action === 'reset_intents') {
            setStatusNote('Reset persistent cluster intent ledger to baseline.');
          }
        }
      } finally {
        setLoading(false);
      }
    },
    [
      hubName,
      season,
      totalClusterAcres,
      farmerCount,
      coldChambersActive,
      staggeredWeeks,
      b2bForwardLockPct,
      processingDiversionPct,
    ]
  );

  useEffect(() => {
    if (authenticated) {
      void solveEquilibrium();
    }
  }, [authenticated, solveEquilibrium]);

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    setUnlocking(true);
    try {
      const res = await fetch('/api/founder/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passkey }),
      });
      if (!res.ok) {
        setAuthError('Access denied. Invalid founder passkey.');
        return;
      }
      setPasskey('');
      setAuthenticated(true);
    } catch {
      setAuthError('Network error while verifying session.');
    } finally {
      setUnlocking(false);
    }
  }

  async function handleLockOut() {
    await fetch('/api/founder/unlock', { method: 'DELETE' });
    setAuthenticated(false);
    setData(null);
  }

  function downloadAllocationCsv() {
    if (!data) return;
    const header = [
      'Crop ID',
      'Crop Name',
      'Category',
      'RICE Optimal Share (%)',
      'RICE Optimal Acres',
      'W0 Early Acres',
      'W+2 Mid Acres',
      'W+4 Late Acres',
      'Expected Cleared Price (INR/Qtl)',
      'Expected Net Profit (INR/Acre)',
      'Shapley/B2B Transfer (INR/Acre)',
      'Nash Stable (IC)',
    ].join(',');
    const lines = data.crops.map((r) =>
      [
        r.cropId,
        `"${r.name}"`,
        r.category,
        r.stackelbergSharePct,
        r.stackelbergAcres,
        r.staggerSplit.W0_Early,
        r.staggerSplit.W1_Mid,
        r.staggerSplit.W2_Late,
        r.stackelbergExpectedPriceInrQtl,
        r.stackelbergNetProfitPerAcreInr,
        r.incentiveCompatibleTransferInrAcre,
        r.isNashStable ? 'YES' : 'REBALANCE',
      ].join(',')
    );
    const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RICE-FPO-Quota-Plan-${hubName.replace(/[^a-z0-9]+/gi, '-')}-${season}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#07130C] px-4 text-slate-100">
        <div className="w-full max-w-md rounded-2xl border border-emerald-800/60 bg-[#0D1E14] p-7 shadow-2xl">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-900/60 text-emerald-400 border border-emerald-700/50">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-emerald-400">
                Unlisted Internal Console
              </p>
              <h1 className="text-lg font-bold text-white">RICE Private Operator Gate</h1>
            </div>
          </div>
          <p className="mb-5 text-xs leading-relaxed text-slate-400">
            This module is strictly restricted to the RICE founder account. Enter your private founder passkey to mount the cluster Game-Theory &amp; Anti-Glut Equilibrium Workbench.
          </p>
          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label className="mb-1.5 block font-mono text-[11px] uppercase text-slate-300">
                Founder Passkey
              </label>
              <input
                type="password"
                value={passkey}
                onChange={(e) => setPasskey(e.target.value)}
                placeholder="Enter private passkey"
                className="w-full rounded-lg border border-emerald-800/70 bg-[#07130C] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                autoFocus
                required
              />
            </div>
            {authError && (
              <div className="rounded-lg border border-rose-800/60 bg-rose-950/40 px-3 py-2 text-xs text-rose-300">
                {authError}
              </div>
            )}
            <button
              type="submit"
              disabled={unlocking}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
            >
              <Unlock className="h-4 w-4" />
              {unlocking ? 'Verifying HMAC Cookie...' : 'Unlock Private Equilibrium Lab'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07130C] text-slate-100 pb-16">
      {/* Top Founder Bar */}
      <header className="border-b border-emerald-900/70 bg-[#0A1A11]/95 px-4 sm:px-8 py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300 border border-emerald-500/30">
                <ShieldCheck className="h-3 w-3" /> Private Founder Mode · Prem Only
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                noindex · unlisted · HttpOnly HMAC Session
              </span>
            </div>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-white">
              RICE Congestion-Game &amp; Stackelberg Anti-Glut Equilibrium Lab
            </h1>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={downloadAllocationCsv}
              disabled={!data}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-700/60 bg-sky-900/40 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-800/50 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              Export FPO Quota CSV
            </button>
            <button
              onClick={() => solveEquilibrium()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700/60 bg-emerald-900/40 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-800/50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Re-Solve Nash
            </button>
            <button
              onClick={handleLockOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-800/60 bg-rose-950/40 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-900/50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Lock Console
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-8 pt-6 space-y-6">
        {statusNote && (
          <div className="flex items-center justify-between rounded-xl border border-emerald-700/50 bg-emerald-950/50 px-4 py-2.5 text-xs text-emerald-200">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" /> {statusNote}
            </span>
            <button onClick={() => setStatusNote('')} className="text-emerald-400 underline">
              dismiss
            </button>
          </div>
        )}

        {/* Cluster Mechanism Parameters */}
        <section className="rounded-2xl border border-emerald-900/60 bg-[#0D1E14] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald-300">
              <Scale className="h-4 w-4" /> Mechanism Design &amp; Cluster Controls
            </h2>
            <span className="font-mono text-[11px] text-slate-400">
              Solves Rosenthal Potential / Wardrop Nash + Social Welfare Stackelberg Mix
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs text-slate-300">Catchment Hub</label>
              <select
                value={hubName}
                onChange={(e) => setHubName(e.target.value)}
                className="w-full rounded-lg border border-emerald-800/70 bg-[#07130C] px-3 py-2 text-xs text-white"
              >
                {HUB_OPTIONS.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Season</label>
              <select
                value={season}
                onChange={(e) => setSeason(e.target.value)}
                className="w-full rounded-lg border border-emerald-800/70 bg-[#07130C] px-3 py-2 text-xs text-white"
              >
                <option value="kharif">Kharif (Monsoon)</option>
                <option value="rabi">Rabi (Post-Monsoon)</option>
                <option value="zaid">Zaid (Summer)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 flex justify-between text-xs text-slate-300">
                <span>Cluster Area (Acres)</span>
                <span className="font-mono font-bold text-emerald-300">{totalClusterAcres} ac</span>
              </label>
              <input
                type="range"
                min={200}
                max={2500}
                step={50}
                value={totalClusterAcres}
                onChange={(e) => setTotalClusterAcres(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1 flex justify-between text-xs text-slate-300">
                <span>Participating Farmers</span>
                <span className="font-mono font-bold text-emerald-300">{farmerCount}</span>
              </label>
              <input
                type="range"
                min={60}
                max={1200}
                step={20}
                value={farmerCount}
                onChange={(e) => setFarmerCount(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>

            <div>
              <label className="mb-1 flex justify-between text-xs text-slate-300">
                <span>Solar Micro-Cold Chambers</span>
                <span className="font-mono font-bold text-amber-300">{coldChambersActive} units</span>
              </label>
              <input
                type="range"
                min={0}
                max={8}
                step={1}
                value={coldChambersActive}
                onChange={(e) => setColdChambersActive(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Harvest Staggering (Nursery Slots)</label>
              <select
                value={staggeredWeeks}
                onChange={(e) => setStaggeredWeeks(Number(e.target.value) as 1 | 2 | 3)}
                className="w-full rounded-lg border border-emerald-800/70 bg-[#07130C] px-3 py-2 text-xs text-white"
              >
                <option value={1}>1 Window (Synchronous Mandi Dump)</option>
                <option value={2}>2 Windows (+14 Day Split)</option>
                <option value={3}>3 Windows (W0 / W+2 / W+4 GDD Split)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 flex justify-between text-xs text-slate-300">
                <span>Pre-Sowing B2B Forward Floor</span>
                <span className="font-mono font-bold text-sky-300">{b2bForwardLockPct}%</span>
              </label>
              <input
                type="range"
                min={0}
                max={60}
                step={5}
                value={b2bForwardLockPct}
                onChange={(e) => setB2bForwardLockPct(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </div>
            <div>
              <label className="mb-1 flex justify-between text-xs text-slate-300">
                <span>Processing Diversion (Paste/Dry)</span>
                <span className="font-mono font-bold text-purple-300">{processingDiversionPct}%</span>
              </label>
              <input
                type="range"
                min={0}
                max={35}
                step={5}
                value={processingDiversionPct}
                onChange={(e) => setProcessingDiversionPct(Number(e.target.value))}
                className="w-full accent-purple-400"
              />
            </div>
          </div>
        </section>

        {/* KPI Strip */}
        {data && (
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-rose-800/50 bg-rose-950/25 p-4">
              <div className="flex items-center justify-between text-xs text-rose-300">
                <span>Naive AI Herding (Glut Trap)</span>
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div className="mt-2 text-2xl font-bold text-white">
                ₹{data.summary.naiveClusterProfitInrCr} Cr
              </div>
              <p className="mt-1 text-[11px] text-rose-200/80">
                ₹{data.summary.naiveAvgFarmerIncomeInr.toLocaleString('en-IN')}/farmer · HHI {data.summary.herfindahlNaive}
              </p>
            </div>

            <div className="rounded-xl border border-amber-700/50 bg-amber-950/20 p-4">
              <div className="flex items-center justify-between text-xs text-amber-300">
                <span>Pure Selfish Wardrop-Nash</span>
                <Layers className="h-4 w-4" />
              </div>
              <div className="mt-2 text-2xl font-bold text-white">
                ₹{data.summary.nashClusterProfitInrCr} Cr
              </div>
              <p className="mt-1 text-[11px] text-amber-200/80">
                ₹{data.summary.nashAvgFarmerIncomeInr.toLocaleString('en-IN')}/farmer · Price of Anarchy: {data.summary.priceOfAnarchy}x
              </p>
            </div>

            <div className="rounded-xl border border-emerald-600/60 bg-emerald-950/40 p-4">
              <div className="flex items-center justify-between text-xs text-emerald-300">
                <span>RICE Stackelberg Optimal Mix</span>
                <TrendingUp className="h-4 w-4" />
              </div>
              <div className="mt-2 text-2xl font-bold text-emerald-300">
                ₹{data.summary.stackelbergClusterProfitInrCr} Cr
              </div>
              <p className="mt-1 text-[11px] text-emerald-200">
                ₹{data.summary.stackelbergAvgFarmerIncomeInr.toLocaleString('en-IN')}/farmer · HHI {data.summary.herfindahlStackelberg}
              </p>
            </div>

            <div className="rounded-xl border border-sky-700/50 bg-sky-950/25 p-4">
              <div className="flex items-center justify-between text-xs text-sky-300">
                <span>Glut Protection &amp; Stability</span>
                <Zap className="h-4 w-4" />
              </div>
              <div className="mt-2 text-2xl font-bold text-sky-300">
                +{data.summary.antiGlutUpliftPct}% Uplift
              </div>
              <p className="mt-1 text-[11px] text-sky-200/80">
                {data.summary.incentiveCompatiblePct}% Nash-Stable · {data.summary.solverIterations} solver iters
              </p>
            </div>
          </section>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-emerald-900/60 pb-3">
          <button
            onClick={() => setActiveTab('mix')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold ${
              activeTab === 'mix'
                ? 'bg-emerald-600 text-white'
                : 'bg-[#0D1E14] text-slate-300 hover:bg-emerald-950'
            }`}
          >
            1. Equilibrium Crop Mix &amp; Transfer Schedule
          </button>
          <button
            onClick={() => setActiveTab('cobweb')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold ${
              activeTab === 'cobweb'
                ? 'bg-emerald-600 text-white'
                : 'bg-[#0D1E14] text-slate-300 hover:bg-emerald-950'
            }`}
          >
            2. 8-Season Cobweb Price Oscillation vs RICE Damping
          </button>
          <button
            onClick={() => setActiveTab('matrix')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold ${
              activeTab === 'matrix'
                ? 'bg-emerald-600 text-white'
                : 'bg-[#0D1E14] text-slate-300 hover:bg-emerald-950'
            }`}
          >
            3. 2×2 Strategic Payoff Matrix &amp; Live Store Ledger
          </button>
        </div>

        {/* Tab 1: Equilibrium Crop Mix */}
        {data && activeTab === 'mix' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-emerald-900/60 bg-[#0D1E14] p-5">
              <h3 className="mb-1 text-sm font-bold text-white">
                Cluster Acreage Share (%): Naive Herd vs Selfish Nash vs RICE Stackelberg Mix
              </h3>
              <p className="mb-4 text-xs text-slate-400">
                Naive AI stacks {data.crops[0]?.naiveSharePct}% into the top crop and crashes price; RICE Stackelberg internalizes marginal price drop dP/dA across all farmers.
              </p>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.crops}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e3a2a" />
                    <XAxis dataKey="cropId" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} unit="%" />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#07130C', borderColor: '#14532d', fontSize: 12 }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="naiveSharePct" name="Naive Herd %" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="nashSharePct" name="Selfish Nash %" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="stackelbergSharePct" name="RICE Stackelberg %" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-emerald-900/60 bg-[#0D1E14]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-emerald-900/70 bg-[#09160E] text-[11px] uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Crop</th>
                    <th className="px-3 py-3">Naive Ac / ₹Qtl</th>
                    <th className="px-3 py-3">Nash Ac / ₹Qtl</th>
                    <th className="px-3 py-3 text-emerald-300">RICE Optimal Ac / ₹Qtl</th>
                    <th className="px-3 py-3">Stagger W0 / W+2 / W+4</th>
                    <th className="px-3 py-3">Net ₹/Ac (Naive vs RICE)</th>
                    <th className="px-3 py-3">B2B / Shapley Transfer τᵢ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-900/40">
                  {data.crops.map((row) => (
                    <tr key={row.cropId} className="hover:bg-emerald-950/30">
                      <td className="px-4 py-3 font-semibold text-white">
                        {row.name}
                        <div className="text-[10px] text-slate-400">{row.category}</div>
                      </td>
                      <td className="px-3 py-3 font-mono text-rose-300">
                        {row.naiveAcres} ac · ₹{row.naiveExpectedPriceInrQtl}
                      </td>
                      <td className="px-3 py-3 font-mono text-amber-300">
                        {row.nashAcres} ac · ₹{row.nashExpectedPriceInrQtl}
                      </td>
                      <td className="px-3 py-3 font-mono font-bold text-emerald-300">
                        {row.stackelbergAcres} ac · ₹{row.stackelbergExpectedPriceInrQtl}
                      </td>
                      <td className="px-3 py-3 font-mono text-slate-300">
                        {row.staggerSplit.W0_Early} / {row.staggerSplit.W1_Mid} / {row.staggerSplit.W2_Late}
                      </td>
                      <td className="px-3 py-3 font-mono">
                        <span className={row.naiveNetProfitPerAcreInr < 0 ? 'text-rose-400' : 'text-slate-300'}>
                          ₹{row.naiveNetProfitPerAcreInr.toLocaleString('en-IN')}
                        </span>
                        <span className="mx-1 text-slate-500">→</span>
                        <span className="font-bold text-emerald-300">
                          ₹{row.stackelbergNetProfitPerAcreInr.toLocaleString('en-IN')}
                        </span>
                      </td>
                      <td className="px-3 py-3 font-mono text-sky-300">
                        +₹{row.incentiveCompatibleTransferInrAcre.toLocaleString('en-IN')}/ac
                        <span className="ml-1.5 rounded bg-emerald-900/60 px-1.5 py-0.5 text-[10px] text-emerald-300">
                          {row.isNashStable ? 'IC OK' : 'Rebalance'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Cobweb Oscillation */}
        {data && activeTab === 'cobweb' && (
          <div className="rounded-2xl border border-emerald-900/60 bg-[#0D1E14] p-5">
            <h3 className="mb-1 text-sm font-bold text-white">
              8-Season Cobweb Theorem Simulation — {data.cobwebCropName} (₹/qtl)
            </h3>
            <p className="mb-4 text-xs text-slate-400">
              Without cluster quotas, farmers chase Season t-1 peak prices, creating violent oversupply/undersupply cycles. RICE B2B floors + cold-buffer staggering damp price volatility.
            </p>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.cobwebTrajectory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e3a2a" />
                  <XAxis dataKey="label" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#07130C', borderColor: '#14532d', fontSize: 12 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line
                    type="monotone"
                    dataKey="naiveTomatoPriceInrQtl"
                    name="Naive Herd Price (₹/qtl)"
                    stroke="#f43f5e"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="ricePriceInrQtl"
                    name="RICE Stackelberg Price (₹/qtl)"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Tab 3: 2x2 Matrix + Live Store Ledger */}
        {data && activeTab === 'matrix' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-emerald-900/60 bg-[#0D1E14] p-5">
              <h3 className="mb-1 text-sm font-bold text-white">
                2×2 Strategic Normal-Form Game (Grower vs Neighboring Block)
              </h3>
              <p className="mb-4 text-xs text-slate-400">
                Why farmers fail alone (Prisoner&apos;s Dilemma / Hawk-Dove) and how RICE B2B Floor + Quota Lock makes cooperation Pareto-dominant.
              </p>
              <div className="grid grid-cols-2 gap-3">
                {data.payoffMatrix2x2.flat().map((cell, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl border p-3.5 ${
                      cell.equilibriumTag === 'RICE Stackelberg Pareto'
                        ? 'border-emerald-500/70 bg-emerald-950/50'
                        : cell.equilibriumTag === 'Herd Trap (Bad)'
                        ? 'border-rose-700/60 bg-rose-950/30'
                        : 'border-emerald-900/60 bg-[#09160E]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold text-slate-400">{cell.rowLabel}</span>
                    </div>
                    <div className="mt-0.5 text-[10px] text-slate-500">{cell.colLabel}</div>
                    <div className="mt-3 font-mono text-sm font-bold text-white">
                      You: ₹{cell.farmerAPayoffInr.toLocaleString('en-IN')}/ac
                    </div>
                    <div className="font-mono text-xs text-slate-300">
                      Block: ₹{cell.clusterNeighborsPayoffInr.toLocaleString('en-IN')}/ac · ₹{cell.pricePerQtl}/qtl
                    </div>
                    {cell.equilibriumTag && (
                      <span className="mt-2 inline-block rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-200">
                        {cell.equilibriumTag}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-900/60 bg-[#0D1E14] p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Live Cluster Intent Ledger (Feeds Public `recommend_crop`)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Simulate neighbor sowing rush or FPO B2B RFQ lock in persistent store.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() =>
                      solveEquilibrium({
                        action: 'commit_intent',
                        cropId: 'tomato',
                        harvestWindow: 'W0_Early',
                        deltaAcres: 60,
                      })
                    }
                    className="rounded-md bg-rose-700/80 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-600"
                  >
                    +60 ac Tomato Herd
                  </button>
                  <button
                    onClick={() =>
                      solveEquilibrium({
                        action: 'commit_intent',
                        cropId: 'tomato',
                        harvestWindow: 'W2_Late',
                        deltaAcres: 40,
                        b2bContractAcresDelta: 65,
                      })
                    }
                    className="rounded-md bg-emerald-700/80 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-600"
                  >
                    +65 ac B2B Contract
                  </button>
                  <button
                    onClick={() => solveEquilibrium({ action: 'reset_intents' })}
                    className="rounded-md border border-slate-700 px-2.5 py-1 text-[11px] text-slate-300 hover:bg-slate-800"
                  >
                    Reset
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {data.liveStoreSaturation.map((sat) => (
                  <div key={sat.cropId} className="rounded-lg border border-emerald-900/50 bg-[#09160E] p-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold uppercase text-white">{sat.cropId}</span>
                      <span className="font-mono text-slate-300">
                        {sat.committedAcres} / {sat.safeCapAcres} ac ({sat.saturationPct}%) · B2B Lock {sat.b2bContractAcres} ac
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                          sat.congestionPenaltyFactor < 0.9
                            ? 'bg-rose-900/70 text-rose-200'
                            : 'bg-emerald-900/70 text-emerald-200'
                        }`}
                      >
                        MCP Factor ×{sat.congestionPenaltyFactor}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full ${
                          sat.saturationPct > 90
                            ? 'bg-rose-500'
                            : sat.saturationPct > 70
                            ? 'bg-amber-400'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, sat.saturationPct)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
