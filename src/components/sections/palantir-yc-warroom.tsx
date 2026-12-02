'use client';

import { useState } from 'react';
import {
  Cpu,
  GitBranch,
  TrendingUp,
  AlertCircle,
  Download,
  Sliders,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { DEFAULT_PLOT_CONTEXT, type SharedPlotContext } from '@/types/rice-context';

interface PalantirYcWarRoomProps {
  sharedPlot?: SharedPlotContext;
}

export default function PalantirYcWarRoom({
  sharedPlot = DEFAULT_PLOT_CONTEXT,
}: PalantirYcWarRoomProps) {
  const [subTab, setSubTab] = useState<'foundry' | 'yc'>('foundry');

  // Palantir What-If Digital Twin Controls
  const [rainShockPct, setRainShockPct] = useState(-10); // -30% to +25%
  const [priceShockPct, setPriceShockPct] = useState(-15); // -40% to +35%
  const [coldBufferPct, setColdBufferPct] = useState(75); // 0% to 100%

  // YC Unit Economics Simulator Controls
  const [activeFarmers, setActiveFarmers] = useState(2500);
  const [b2bTakeRatePct, setB2bTakeRatePct] = useState(3.2);
  const [coldUtilPct, setColdUtilPct] = useState(82);

  // Palantir Simulation Math
  const baseYieldQ = Math.round(sharedPlot.acres * 42);
  const adjustedYieldQ = Math.max(
    10,
    Math.round(baseYieldQ * (1 + (rainShockPct < 0 ? rainShockPct * 0.004 : rainShockPct * 0.002)))
  );
  const spotPricePerQ = Math.round(sharedPlot.modalPricePerQ * (1 + priceShockPct / 100));
  const coldRecoveryPricePerQ = Math.round(sharedPlot.modalPricePerQ * 1.18);
  const bufferedQ = Math.round((adjustedYieldQ * coldBufferPct) / 100);
  const spotQ = adjustedYieldQ - bufferedQ;

  const withoutRiceRev = adjustedYieldQ * spotPricePerQ;
  const withRiceRev =
    spotQ * spotPricePerQ + bufferedQ * coldRecoveryPricePerQ - bufferedQ * 110;
  const deltaSavedInr = withRiceRev - withoutRiceRev;
  const whrLiquidityInr = Math.round(bufferedQ * coldRecoveryPricePerQ * 0.7);

  const recommendedAction =
    priceShockPct <= -10
      ? `HOLD ${coldBufferPct}% in Micro-Cold & Trigger 70% WHR Liquidity (₹${whrLiquidityInr.toLocaleString('en-IN')})`
      : rainShockPct <= -15
        ? `ACTIVATE ET₀ Deficit Drip + File PMFBY Weather Telemetry Log`
        : `DISPATCH Grade-A QR Lot to Direct B2B RFQ (+18% realization)`;

  // YC Unit Economics Math
  const annualGmvPerFarmer = 165000; // ₹1.65L avg annual marketed output per 2.5 ac cluster
  const totalGmvCr = +((activeFarmers * annualGmvPerFarmer) / 10000000).toFixed(2);
  const b2bRevCr = +((totalGmvCr * b2bTakeRatePct) / 100).toFixed(2);
  const saasAndColdRevCr = +(
    (activeFarmers * (1200 + 2400 * (coldUtilPct / 100))) /
    10000000
  ).toFixed(2);
  const totalNetRevCr = +(b2bRevCr + saasAndColdRevCr).toFixed(2);
  const cacInr = 1450;
  const ltvInr = Math.round(((totalNetRevCr * 10000000) / activeFarmers) * 3.2);
  const ltvCacRatio = +(ltvInr / cacInr).toFixed(1);
  const grossMarginPct = Math.round(58 + (coldUtilPct - 60) * 0.25);

  const exportWarRoomMemo = () => {
    const memo = {
      platform: 'RICE Foundry & YC War Room',
      generatedAt: new Date().toISOString(),
      activePlot: sharedPlot,
      digitalTwinSimulation: {
        rainShockPct,
        priceShockPct,
        coldBufferPct,
        withoutRiceRevenueInr: withoutRiceRev,
        withRiceRevenueInr: withRiceRev,
        netDistressSavedInr: deltaSavedInr,
        whrCreditUnlockedInr: whrLiquidityInr,
        recommendedAction,
      },
      ycUnitEconomics: {
        activeFarmers,
        totalGmvCr,
        totalNetRevCr,
        ltvCacRatio,
        grossMarginPct,
      },
    };
    const blob = new Blob([JSON.stringify(memo, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RICE-WARROOM-${sharedPlot.hubId.toUpperCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-slate-950 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
              <Cpu className="h-3 w-3" />
              Palantir Foundry &amp; YC War Room
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              {sharedPlot.hubName} · {sharedPlot.crop} · {sharedPlot.acres} ac
            </span>
          </div>
          <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-slate-950">
            Digital Twin Scenario Simulator, Object Lineage &amp; YC Unit Economics
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => setSubTab('foundry')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                subTab === 'foundry'
                  ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-200'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <GitBranch className="h-3.5 w-3.5 text-emerald-700" />
              <span>Foundry Digital Twin</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('yc')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                subTab === 'yc'
                  ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-200'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5 text-amber-600" />
              <span>YC Unit Economics</span>
            </button>
          </div>

          <button
            type="button"
            onClick={exportWarRoomMemo}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-emerald-700" />
            <span>Export Brief</span>
          </button>
        </div>
      </div>

      {/* Mode 1: Palantir Foundry Digital Twin */}
      {subTab === 'foundry' && (
        <div className="rice-panel-enter mt-5 space-y-5">
          {/* Dark Palantir Ontology Lineage Strip */}
          <div className="rounded-xl border border-slate-800 bg-[#07130E] p-4 text-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-300">
                ONTOLOGY OBJECT → TELEMETRY → ACTION LINEAGE
              </span>
              <span className="font-mono text-[10px] text-slate-400">
                LIVE GRAPH · {sharedPlot.hubId.toUpperCase()}
              </span>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-4">
              <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                <div className="font-mono text-[10px] text-emerald-300">1. PLOT OBJECT</div>
                <div className="mt-1 text-xs font-semibold">{sharedPlot.hubName}</div>
                <div className="mt-0.5 font-mono text-[11px] text-slate-300">
                  {sharedPlot.crop} · {sharedPlot.acres} ac · pH {sharedPlot.soilPh}
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                <div className="font-mono text-[10px] text-sky-300">2. LIVE SIGNALS</div>
                <div className="mt-1 text-xs font-semibold">NASA + Open-Meteo</div>
                <div className="mt-0.5 font-mono text-[11px] text-slate-300">
                  ET₀ {sharedPlot.et0MmDay} mm/d · Rain {sharedPlot.rain5dMm} mm
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                <div className="font-mono text-[10px] text-amber-300">3. MARKET NODE</div>
                <div className="mt-1 text-xs font-semibold">{sharedPlot.mandiName}</div>
                <div className="mt-0.5 font-mono text-[11px] text-slate-300">
                  Spot ₹{spotPricePerQ}/q vs Cold ₹{coldRecoveryPricePerQ}/q
                </div>
              </div>
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/60 p-3">
                <div className="font-mono text-[10px] text-emerald-300">4. AIP ACTION</div>
                <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-white">
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{coldBufferPct > 40 ? 'Micro-Cold + WHR' : 'Direct B2B RFQ'}</span>
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-emerald-200 tabular-nums">
                  +₹{deltaSavedInr.toLocaleString('en-IN')} saved
                </div>
              </div>
            </div>
          </div>

          {/* Scenario Controls + Output */}
          <div className="grid gap-5 lg:grid-cols-3">
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
                <Sliders className="h-3.5 w-3.5" />
                Stress-Test Parameters
              </div>
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>Monsoon / Rain Shock</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {rainShockPct > 0 ? `+${rainShockPct}%` : `${rainShockPct}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min={-30}
                  max={25}
                  step={5}
                  value={rainShockPct}
                  onChange={(e) => setRainShockPct(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[#0F5132]"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>Mandi Price Shock</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {priceShockPct > 0 ? `+${priceShockPct}%` : `${priceShockPct}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min={-40}
                  max={35}
                  step={5}
                  value={priceShockPct}
                  onChange={(e) => setPriceShockPct(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[#0F5132]"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>Micro-Cold Buffer Allocation</span>
                  <span className="font-mono font-semibold tabular-nums">{coldBufferPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={coldBufferPct}
                  onChange={(e) => setColdBufferPct(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[#0F5132]"
                />
              </div>
            </div>

            <div className="space-y-4 lg:col-span-2">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Unbuffered Spot Sale
                  </div>
                  <div className="mt-1 font-mono text-xl font-semibold text-slate-700 tabular-nums">
                    ₹{withoutRiceRev.toLocaleString('en-IN')}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">{adjustedYieldQ} q @ ₹{spotPricePerQ}/q</div>
                </div>
                <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-4">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-800">
                    With RICE OS Execution
                  </div>
                  <div className="mt-1 font-mono text-xl font-semibold text-emerald-950 tabular-nums">
                    ₹{withRiceRev.toLocaleString('en-IN')}
                  </div>
                  <div className="mt-0.5 text-[11px] text-emerald-800">
                    +{deltaSavedInr.toLocaleString('en-IN')} net uplift
                  </div>
                </div>
                <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-sky-900">
                    Instant WHR Liquidity (70%)
                  </div>
                  <div className="mt-1 font-mono text-xl font-semibold text-slate-950 tabular-nums">
                    ₹{whrLiquidityInr.toLocaleString('en-IN')}
                  </div>
                  <div className="mt-0.5 text-[11px] text-sky-800">T+0 UPI working capital</div>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div>
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-900">
                    Automated Decision Trigger
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-slate-900">
                    {recommendedAction}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mode 2: YC Unit Economics Simulator */}
      {subTab === 'yc' && (
        <div className="rice-panel-enter mt-5 grid gap-5 lg:grid-cols-3">
          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-5">
            <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
              District Scaling Levers
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span>Onboarded Farmers</span>
                <span className="font-mono font-semibold tabular-nums">
                  {activeFarmers.toLocaleString('en-IN')}
                </span>
              </div>
              <input
                type="range"
                min={500}
                max={25000}
                step={500}
                value={activeFarmers}
                onChange={(e) => setActiveFarmers(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0F5132]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span>B2B Marketplace Take-Rate</span>
                <span className="font-mono font-semibold tabular-nums">{b2bTakeRatePct}%</span>
              </div>
              <input
                type="range"
                min={1.5}
                max={6}
                step={0.1}
                value={b2bTakeRatePct}
                onChange={(e) => setB2bTakeRatePct(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0F5132]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span>Micro-Cold Utilization</span>
                <span className="font-mono font-semibold tabular-nums">{coldUtilPct}%</span>
              </div>
              <input
                type="range"
                min={50}
                max={96}
                step={2}
                value={coldUtilPct}
                onChange={(e) => setColdUtilPct(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0F5132]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                Annualized Platform GMV
              </div>
              <div className="mt-1.5 font-mono text-3xl font-semibold text-slate-950 tabular-nums">
                ₹{totalGmvCr} Cr
              </div>
              <div className="mt-1 text-xs text-slate-600">
                Across {activeFarmers.toLocaleString('en-IN')} smallholders
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-800">
                RICE Net ARR (SaaS + B2B + Cold)
              </div>
              <div className="mt-1.5 font-mono text-3xl font-semibold text-emerald-950 tabular-nums">
                ₹{totalNetRevCr} Cr
              </div>
              <div className="mt-1 text-xs text-emerald-800">
                {grossMarginPct}% Blended Gross Margin
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                LTV : CAC Ratio
              </div>
              <div className="mt-1.5 font-mono text-3xl font-semibold text-slate-950 tabular-nums">
                {ltvCacRatio}x
              </div>
              <div className="mt-1 text-xs text-slate-600">
                CAC ₹{cacInr.toLocaleString('en-IN')} via FPO cluster onboarding
              </div>
            </div>

            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-sky-900">
                <ShieldCheck className="h-3.5 w-3.5" />
                Moat &amp; Retention
              </div>
              <div className="mt-1.5 font-mono text-3xl font-semibold text-slate-950 tabular-nums">
                94%
              </div>
              <div className="mt-1 text-xs text-sky-800">
                Seasonal retention anchored by WHR credit + Khata
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
