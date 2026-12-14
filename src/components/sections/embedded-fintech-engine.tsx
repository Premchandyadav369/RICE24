'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from 'recharts';
import {
  Banknote,
  CheckCircle2,
  Copy,
  Landmark,
  Layers,
  Play,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';

interface UnderwriteResponse {
  engine: string;
  status: string;
  generatedAt?: string;
  input: {
    crop: string;
    acres: number;
    storedQuintals: number;
    modalPricePerQ: number;
    holdDays: number;
    inputBnplInr: number;
    clusterFarmers: number;
    avgGmvPerFarmerInr: number;
    whrAdoptionPct: number;
    coldAdoptionPct: number;
  };
  underwriting: {
    riskGrade: string;
    storedGrossValueInr: number;
    spotDistressRealizationInr: number;
    spotAfterBnplInr: number;
    whrCreditLimitInr: number;
    kccAnchorLimitInr: number;
    formalInterestInr: number;
    informalInterestInr: number;
    interestSavedInr: number;
    expectedOffPeakGrossInr: number;
    coldStorageFeeInr: number;
    escrowTakeFeeInr: number;
    netEscrowPayoutInr: number;
    netFarmerGainInr: number;
    settlementRail: string;
  };
  takeRateModel: {
    annualClusterGmvInr: number;
    saasArrInr: number;
    bnplTakeInr: number;
    whrTakeInr: number;
    escrowTakeInr: number;
    energyCarbonTakeInr: number;
    totalFintechTakeInr: number;
    totalRevenueInr: number;
    fintechMultiplier: number;
    effectiveTakeRatePct: number;
    annualArpuInr: number;
    cacPerFarmerInr: number;
    ltv3YrInr: number;
    ltvToCacRatio: number;
    cacPaybackMonths: number;
  };
}

function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function EmbeddedFintechEngine() {
  const { lang, activePlot } = useRiceOs();
  const isTe = lang === 'te';

  const [activeMode, setActiveMode] = useState<'whr' | 'takerate'>('whr');
  const [storedQuintals, setStoredQuintals] = useState<number>(140);
  const [modalPricePerQ, setModalPricePerQ] = useState<number>(2450);
  const [holdDays, setHoldDays] = useState<number>(45);
  const [inputBnplInr, setInputBnplInr] = useState<number>(42000);
  const [clusterFarmers, setClusterFarmers] = useState<number>(280);
  const [whrAdoptionPct, setWhrAdoptionPct] = useState<number>(62);
  const [coldAdoptionPct, setColdAdoptionPct] = useState<number>(75);

  const [loading, setLoading] = useState<boolean>(false);
  const [copiedCurl, setCopiedCurl] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [result, setResult] = useState<UnderwriteResponse | null>(null);

  const payload = useMemo(
    () => ({
      crop: activePlot.crop || 'Tomato (Hybrid)',
      acres: activePlot.acres || 2.4,
      storedQuintals,
      modalPricePerQ,
      holdDays,
      inputBnplInr,
      clusterFarmers,
      avgGmvPerFarmerInr: 360000,
      whrAdoptionPct,
      coldAdoptionPct,
    }),
    [activePlot.crop, activePlot.acres, storedQuintals, modalPricePerQ, holdDays, inputBnplInr, clusterFarmers, whrAdoptionPct, coldAdoptionPct]
  );

  const runUnderwrite = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await fetch('/api/fintech/underwrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json = (await res.json()) as UnderwriteResponse;
      setResult(json);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Underwrite failed');
    } finally {
      setLoading(false);
    }
  }, [payload]);

  useEffect(() => {
    void runUnderwrite();
  }, [runUnderwrite]);

  const curlSnippet = useMemo(
    () =>
      `curl -X POST https://rice-24.vercel.app/api/fintech/underwrite \\\n  -H "Content-Type: application/json" \\\n  -d '${JSON.stringify(payload)}'`,
    [payload]
  );

  const handleCopyCurl = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(curlSnippet);
      setCopiedCurl(true);
      setTimeout(() => setCopiedCurl(false), 1800);
    }
  };

  const whrChartData = useMemo(() => {
    if (!result) return [];
    return [
      {
        stage: isTe ? 'తక్షణ అమ్మకం' : 'Harvest Dump',
        amount: result.underwriting.spotAfterBnplInr,
        fill: '#94a3b8',
      },
      {
        stage: isTe ? '70% WHR రుణం' : 'Day-1 WHR Loan',
        amount: result.underwriting.whrCreditLimitInr,
        fill: '#0284c7',
      },
      {
        stage: isTe ? 'నెట్ ఎస్క్రో చెల్లింపు' : 'Hold Escrow Net',
        amount: result.underwriting.netEscrowPayoutInr,
        fill: '#059669',
      },
    ];
  }, [result, isTe]);

  const takeRateChartData = useMemo(() => {
    if (!result) return [];
    const m = result.takeRateModel;
    return [
      {
        stream: isTe ? 'ప్యూర్ SaaS' : 'Pure SaaS ARR',
        amount: m.saasArrInr,
        fill: '#64748b',
      },
      {
        stream: isTe ? 'BNPL స్ప్రెడ్' : 'Input BNPL (2.5%)',
        amount: m.bnplTakeInr,
        fill: '#f59e0b',
      },
      {
        stream: isTe ? 'WHR క్రెడిట్' : 'WHR Credit (1.5%)',
        amount: m.whrTakeInr,
        fill: '#0284c7',
      },
      {
        stream: isTe ? 'ONDC ఎస్క్రో' : 'T+0 Escrow (1.4%)',
        amount: m.escrowTakeInr,
        fill: '#10b981',
      },
      {
        stream: isTe ? 'సోలార్ + కార్బన్' : 'Energy & Carbon',
        amount: m.energyCarbonTakeInr,
        fill: '#0f766e',
      },
    ];
  }, [result, isTe]);

  return (
    <div className="space-y-6 rounded-3xl border border-emerald-200 bg-white p-5 sm:p-7 shadow-sm">
      {/* Header + Sub-mode switcher */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-100 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-800">
            <Landmark className="h-3.5 w-3.5" />
            {isTe ? 'సిస్టమ్ ఆఫ్ యాక్షన్ & ఫిన్‌టెక్ ఇంజిన్' : 'System of Action • Embedded Fintech Studio'}
          </div>
          <h3 className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            {isTe
              ? '70% e-NWR క్రెడిట్, T+0 UPI ఎస్క్రో & SaaS → ఫిన్‌టెక్ టేక్-రేట్ మోడల్'
              : '70% WHR Instant Credit, T+0 Escrow & SaaS-to-Fintech Take-Rate Waterfall'}
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            {isTe
              ? `${activePlot.hubName} (${activePlot.acres} ఎకరాలు • ${activePlot.crop}) ఆధారంగా లైవ్ అండర్‌రైటింగ్`
              : `Live underwriting grounded in ${activePlot.hubName} (${activePlot.acres} ac • ${activePlot.crop}) via POST /api/fintech/underwrite`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveMode('whr')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeMode === 'whr'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Banknote className="h-3.5 w-3.5" />
            {isTe ? '70% WHR & ఎస్క్రో' : '70% WHR & T+0 Escrow'}
          </button>
          <button
            type="button"
            onClick={() => setActiveMode('takerate')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeMode === 'takerate'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5" />
            {isTe ? 'a16z టేక్-రేట్ మోడల్' : 'a16z Take-Rate Waterfall'}
          </button>
        </div>
      </div>

      {/* Controls Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>{isTe ? 'నిల్వ పరిమాణం (క్వింటాళ్లు)' : 'Cold Stored Qty (q)'}</span>
            <span className="font-mono font-bold text-emerald-700">{storedQuintals} q</span>
          </div>
          <input
            type="range"
            min={20}
            max={400}
            step={10}
            value={storedQuintals}
            onChange={(e) => setStoredQuintals(Number(e.target.value))}
            className="mt-2 w-full accent-emerald-600"
          />
        </label>

        <label className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>{isTe ? 'హార్వెస్ట్ మండి ధర (₹/q)' : 'Harvest Modal Price (₹/q)'}</span>
            <span className="font-mono font-bold text-emerald-700">{formatInr(modalPricePerQ)}</span>
          </div>
          <input
            type="range"
            min={1000}
            max={6000}
            step={50}
            value={modalPricePerQ}
            onChange={(e) => setModalPricePerQ(Number(e.target.value))}
            className="mt-2 w-full accent-emerald-600"
          />
        </label>

        <label className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>{isTe ? 'ఇన్‌పుట్ BNPL లోన్ (₹)' : 'Input BNPL Drawn (₹)'}</span>
            <span className="font-mono font-bold text-amber-700">{formatInr(inputBnplInr)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={120000}
            step={2000}
            value={inputBnplInr}
            onChange={(e) => setInputBnplInr(Number(e.target.value))}
            className="mt-2 w-full accent-amber-600"
          />
        </label>

        <label className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>{isTe ? 'క్లస్టర్ రైతులు / WHR %' : 'Cluster Farms & WHR %'}</span>
            <span className="font-mono font-bold text-sky-700">
              {clusterFarmers} / {whrAdoptionPct}%
            </span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <input
              type="range"
              min={50}
              max={2000}
              step={10}
              value={clusterFarmers}
              onChange={(e) => setClusterFarmers(Number(e.target.value))}
              aria-label="Cluster Farmers"
              className="w-full accent-sky-600"
            />
            <input
              type="range"
              min={15}
              max={90}
              step={1}
              value={whrAdoptionPct}
              onChange={(e) => setWhrAdoptionPct(Number(e.target.value))}
              aria-label="WHR Adoption Percent"
              className="w-full accent-emerald-600"
            />
          </div>
        </label>
      </div>

      {activeMode === 'whr' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="rounded-2xl border border-slate-200 bg-white p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>{isTe ? 'నిల్వ రోజులు (హోల్డ్)' : 'Cold Hold Duration (Days)'}</span>
              <span className="font-mono font-bold text-emerald-700">{holdDays}d</span>
            </div>
            <input
              type="range"
              min={15}
              max={120}
              step={5}
              value={holdDays}
              onChange={(e) => setHoldDays(Number(e.target.value))}
              className="mt-2 w-full accent-emerald-600"
            />
          </label>
          <label className="rounded-2xl border border-slate-200 bg-white p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>{isTe ? 'కోల్డ్ + ఎస్క్రో స్వీకరణ (%)' : 'Cold + Escrow Adoption (%)'}</span>
              <span className="font-mono font-bold text-teal-700">{coldAdoptionPct}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={95}
              step={5}
              value={coldAdoptionPct}
              onChange={(e) => setColdAdoptionPct(Number(e.target.value))}
              className="mt-2 w-full accent-teal-600"
            />
          </label>
          <div className="sm:col-span-2 flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                {isTe ? 'రిస్క్ గ్రేడ్ & సెటిల్‌మెంట్ రైల్' : 'Underwriting Grade & Settlement Rail'}
              </div>
              <div className="mt-0.5 text-sm font-bold text-slate-900">
                {result?.underwriting.riskGrade ?? 'A- (Cold + e-NWR Collateral)'}
              </div>
              <div className="text-xs text-slate-600">
                {result?.underwriting.settlementRail ?? 'e-NWR Lien + UPI T+0 Split Escrow'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => void runUnderwrite()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              <Play className="h-3.5 w-3.5" />
              {loading ? (isTe ? 'గణిస్తోంది...' : 'Scoring...') : isTe ? 'మళ్లీ స్కోర్ చేయండి' : 'Re-Score Live'}
            </button>
          </div>
        </div>
      )}

      {apiError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
          API Warning: {apiError}
        </div>
      )}

      {/* Results Area */}
      {result && activeMode === 'whr' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4">
              <div className="text-[11px] font-bold uppercase text-sky-800">
                {isTe ? 'తక్షణ 70% WHR క్రెడిట్' : 'Instant 70% WHR Liquidity'}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900">
                {formatInr(result.underwriting.whrCreditLimitInr)}
              </div>
              <div className="mt-1 text-xs text-slate-600">
                @ 11.5% p.a. vs 36% sahukar
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="text-[11px] font-bold uppercase text-emerald-800">
                {isTe ? 'రైతుకు నికర లాభం లిఫ్ట్' : 'Net Farmer Gain vs Spot Dump'}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-emerald-700">
                +{formatInr(result.underwriting.netFarmerGainInr)}
              </div>
              <div className="mt-1 text-xs text-slate-600">
                {isTe ? 'కోల్డ్ + BNPL మినహాయించిన తర్వాత' : 'Post cold fee, BNPL & interest'}
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
              <div className="text-[11px] font-bold uppercase text-amber-800">
                {isTe ? 'ఆదా అయిన వడ్డీ' : 'Predatory Interest Saved'}
              </div>
              <div className="mt-1 text-xl font-extrabold text-slate-900">
                {formatInr(result.underwriting.interestSavedInr)}
              </div>
              <div className="mt-1 text-xs text-slate-600">
                {holdDays}d informal vs formal credit
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-[11px] font-bold uppercase text-slate-600">
                {isTe ? 'T+0 ఎస్క్రో నెట్ పేమెంట్' : 'Net T+0 Escrow Payout'}
              </div>
              <div className="mt-1 text-xl font-extrabold text-slate-900">
                {formatInr(result.underwriting.netEscrowPayoutInr)}
              </div>
              <div className="mt-1 text-xs text-slate-600">
                KCC anchor: {formatInr(result.underwriting.kccAnchorLimitInr)}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                {isTe ? 'లిక్విడిటీ & ఎస్క్రో విశ్లేషణ (₹)' : 'Distress Spot vs Day-1 WHR Liquidity vs Hold Net (₹)'}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Live Underwrite Verified
              </span>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={whrChartData} margin={{ top: 10, right: 16, left: 6, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="stage" tick={{ fontSize: 12, fill: '#334155' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                  <Tooltip formatter={(val: number) => [formatInr(val), 'INR']} />
                  <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                    {whrChartData.map((entry, idx) => (
                      <Cell key={`whr-${idx}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {result && activeMode === 'takerate' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
              <div className="text-[11px] font-bold uppercase text-emerald-800">
                {isTe ? 'SaaS → ఫిన్‌టెక్ గుణకం' : 'SaaS → Fintech Multiplier'}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-emerald-700">
                {result.takeRateModel.fintechMultiplier}x
              </div>
              <div className="mt-1 text-xs text-slate-600">
                a16z Vertical SaaS benchmark (2x–5x)
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-900 p-4 text-white">
              <div className="text-[11px] font-bold uppercase text-emerald-300">
                {isTe ? 'నెట్ క్లస్టర్ ఆదాయం / ఏడాది' : 'Cluster Annual Revenue'}
              </div>
              <div className="mt-1 text-2xl font-extrabold">
                {formatInr(result.takeRateModel.totalRevenueInr)}
              </div>
              <div className="mt-1 text-xs text-slate-300">
                Take Rate: {result.takeRateModel.effectiveTakeRatePct}% of {formatInr(result.takeRateModel.annualClusterGmvInr)} GMV
              </div>
            </div>

            <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4">
              <div className="text-[11px] font-bold uppercase text-sky-800">
                {isTe ? 'LTV : CAC నిష్పత్తి (3-ఏళ్లు)' : '3-Yr LTV : CAC Ratio'}
              </div>
              <div className="mt-1 text-xl font-extrabold text-slate-900">
                {result.takeRateModel.ltvToCacRatio}x
              </div>
              <div className="mt-1 text-xs text-slate-600">
                CAC {formatInr(result.takeRateModel.cacPerFarmerInr)} / farm
              </div>
            </div>

            <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4">
              <div className="text-[11px] font-bold uppercase text-teal-800">
                {isTe ? 'CAC పేబ్యాక్ సమయం' : 'CAC Payback Period'}
              </div>
              <div className="mt-1 text-xl font-extrabold text-slate-900">
                {result.takeRateModel.cacPaybackMonths} mo
              </div>
              <div className="mt-1 text-xs text-slate-600">
                ARPU: {formatInr(result.takeRateModel.annualArpuInr)}/yr
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                {isTe ? 'రెవెన్యూ స్టాక్ (SaaS vs BNPL + WHR + Escrow + Energy)' : 'Monetization Stack: Pure SaaS vs Embedded Fintech Streams'}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
                <Layers className="h-3.5 w-3.5 text-emerald-700" />
                {clusterFarmers} Farms
              </span>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={takeRateChartData} margin={{ top: 10, right: 16, left: 6, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="stream" tick={{ fontSize: 11, fill: '#334155' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} tickFormatter={(v) => `₹${Math.round(v / 100000)}L`} />
                  <Tooltip formatter={(val: number) => [formatInr(val), 'Annual INR']} />
                  <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                    {takeRateChartData.map((entry, idx) => (
                      <Cell key={`tr-${idx}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Live API & Escrow Settlement Ribbon */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-900 p-4 text-slate-100 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-emerald-500/20 p-2 text-emerald-300">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              {isTe ? 'వెండర్/లెండర్ API లైవ్ ఎండ్‌పాయింట్' : 'Live Lender & Buyer Escrow Endpoint'}
            </div>
            <p className="mt-0.5 text-xs text-slate-300 font-mono">
              POST /api/fintech/underwrite • Non-disintermediated T+0 split across Farmer Trust, Cold Opex &amp; Lender
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleCopyCurl}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-700"
        >
          {copiedCurl ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copiedCurl ? 'Copied cURL' : 'Copy Live cURL'}
        </button>
      </div>
    </div>
  );
}
