'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Coins,
  IndianRupee,
  Landmark,
  ShieldCheck,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';
import { simulateRegionalValueChainRupee } from '@/lib/rice-simulations-engine';

type BreakdownView = 'retail' | 'farm' | 'startup';

interface RupeeSlice {
  label: string;
  amount: number;
  detail: string;
  color: string;
}

function StackedRupeeBar({ title, totalLabel, slices }: { title: string; totalLabel: string; slices: RupeeSlice[] }) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-900">
        <span>{title}</span>
        <span className="font-mono text-[11px] text-[#0A3B1E]">{totalLabel}</span>
      </div>

      {/* Exact ₹100 Proportional Visual Bar */}
      <div className="flex h-8 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-inner">
        {slices.map((s) => (
          <div
            key={s.label}
            style={{ width: `${s.amount}%`, backgroundColor: s.color }}
            title={`${s.label}: ₹${s.amount}`}
            className="flex items-center justify-center overflow-hidden px-0.5 font-mono text-[10px] font-bold text-white transition-all"
          >
            {s.amount >= 6 ? `₹${s.amount}` : ''}
          </div>
        ))}
      </div>

      <div className="grid gap-1.5 pt-1 sm:grid-cols-2">
        {slices.map((s) => (
          <div key={s.label} className="flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-2.5 py-2 text-[11px]">
            <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: s.color }} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2 font-bold text-slate-900">
                <span className="truncate">{s.label}</span>
                <span className="shrink-0 font-mono text-[#0A3B1E]">₹{s.amount}</span>
              </div>
              <p className="text-[10px] leading-snug text-slate-600">{s.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RupeeHundredBreakdown({ embedded = false }: { embedded?: boolean }) {
  const { activePlot, lang } = useRiceOs();
  const isTe = lang === 'te';
  const [view, setView] = useState<BreakdownView>('retail');

  const valueChain = useMemo(
    () =>
      simulateRegionalValueChainRupee({
        hubName: activePlot.hubName,
        crop: activePlot.crop,
        modalPricePerQ: activePlot.modalPricePerQ,
      }),
    [activePlot.crop, activePlot.hubName, activePlot.modalPricePerQ]
  );

  const retailTraditional: RupeeSlice[] = useMemo(() => {
    const ch = valueChain.valueChainSplit[0];
    return [
      {
        label: 'Farmer Realization',
        amount: ch.farmerShare,
        detail: `Farmgate distress sale (~₹${valueChain.farmgateBeforePerQ.toLocaleString('en-IN')}/q) after grading cuts`,
        color: '#0A3B1E',
      },
      {
        label: 'Middlemen & Mandi Fees',
        amount: ch.middlemen,
        detail: 'Arhatiya / multi-tier broker spreads & informal weighbridge deductions',
        color: '#D97706',
      },
      {
        label: 'Ambient Post-Harvest Rot',
        amount: ch.spoilageLoss,
        detail: 'Heat bruising & moisture loss before reaching city retail crates',
        color: '#DC2626',
      },
      {
        label: 'Fragmented Freight',
        amount: ch.logistics,
        detail: 'Part-load solo pickups & repeated loading/unloading shrinkage',
        color: '#475569',
      },
    ];
  }, [valueChain]);

  const retailRice: RupeeSlice[] = useMemo(() => {
    const ch = valueChain.valueChainSplit[1];
    return [
      {
        label: 'Farmer Direct Share',
        amount: ch.farmerShare,
        detail: `T+0 UPI + 65% B2B collar + cold-hold premium (~₹${valueChain.riceDirectNetPerQ.toLocaleString('en-IN')}/q)`,
        color: '#059669',
      },
      {
        label: '10 km Solar Cold + Reefers',
        amount: ch.logistics,
        detail: 'Cluster pooled pre-cooling, plastic returnable crates & OSRM shared trucks',
        color: '#0284C7',
      },
      {
        label: 'RICE Platform & TReDS Spread',
        amount: ch.middlemen,
        detail: 'Transparent buyer fee, e-NWR financing spread & NPCI audit ledger',
        color: '#4F46E5',
      },
      {
        label: 'Residual Shrinkage',
        amount: ch.spoilageLoss,
        detail: 'Minimized via 4°C–8°C PCM cold hold & pre-dispatch QC seal',
        color: '#F59E0B',
      },
    ];
  }, [valueChain]);

  const farmNormal: RupeeSlice[] = [
    {
      label: 'Chemical Sprays & Blanket NPK',
      amount: 28,
      detail: 'Over-applied retail Urea/DAP & reactive fungicides without soil mapping',
      color: '#B91C1C',
    },
    {
      label: 'Pumping, Diesel & Water Loss',
      amount: 24,
      detail: 'Unscheduled flood pumping & generator diesel during grid cuts',
      color: '#D97706',
    },
    {
      label: 'Informal Debt Interest (36%+)',
      amount: 18,
      detail: 'Commission-agent crop loans & input-dealer credit markups',
      color: '#7C2D12',
    },
    {
      label: 'Spoilage & Distress Cuts',
      amount: 14,
      detail: 'Harvest rot + distressed truck-gate weight deductions',
      color: '#475569',
    },
    {
      label: 'Net Cash Kept by Farmer',
      amount: 16,
      detail: 'Residual household surplus left per ₹100 gross crop revenue',
      color: '#10B981',
    },
  ];

  const farmRice: RupeeSlice[] = [
    {
      label: 'Net Surplus Kept + Solar/Carbon',
      amount: 70,
      detail: 'Farmer keeps Patta land title + bulk yield, drip savings & Verra upside',
      color: '#059669',
    },
    {
      label: 'Pooled FCO Bio-NPK & IPM',
      amount: 14,
      detail: '12–18% wholesale cluster rebate + Trichoderma / precision Leaf AI dosing',
      color: '#0A3B1E',
    },
    {
      label: 'Solar Drip & Micro-Cold Fee',
      amount: 6,
      detail: 'ET₀ scheduled irrigation + pay-per-use solar pre-cooling',
      color: '#0284C7',
    },
    {
      label: '70% e-NWR Working Capital Cost',
      amount: 5,
      detail: '10.5%–12.5% formal Cold-Crate TReDS / WDRA bridge vs 36% sahukar debt',
      color: '#4F46E5',
    },
    {
      label: 'OSRM Freight & Assay',
      amount: 5,
      detail: 'Shared FPO truck pooling & transparent digital weighbridge QC',
      color: '#F59E0B',
    },
  ];

  const startupRevenueUse: RupeeSlice[] = [
    {
      label: 'Solar Cold Vault Ops',
      amount: 28,
      detail: '10 km pre-cooler maintenance, PCM thermal banks, IoT sensors & battery uptime',
      color: '#0A3B1E',
    },
    {
      label: 'AI, MCP & Cloud Rails',
      amount: 22,
      detail: 'Supabase Postgres, OpenEnv RL, 70 MCP tools, Groq/Sarvam voice & NDVI feeds',
      color: '#4F46E5',
    },
    {
      label: 'Village Agronomists',
      amount: 18,
      detail: 'Local soil testing, drone/CHC coordination, & 5-language farmer onboarding',
      color: '#0284C7',
    },
    {
      label: 'Escrow & Credit Reserves',
      amount: 16,
      detail: 'First-loss NBFC reserve buffer, cold spoilage guarantee & e-NWR insurance',
      color: '#D97706',
    },
    {
      label: 'Operating Margin',
      amount: 16,
      detail: 'Compounding cash reserve to seed new 600-acre district clusters',
      color: '#059669',
    },
  ];

  const startupSeedCapitalUse: RupeeSlice[] = [
    {
      label: 'Cold Nodes & IoT',
      amount: 38,
      detail: 'Modular 10 km solar cold rooms, weighbridges & thermal seal hardware in anchor FPOs',
      color: '#0A3B1E',
    },
    {
      label: 'AI, 70 MCP & Field PWA',
      amount: 26,
      detail: 'Offline Field App, Leaf AI Doctor, 70-tool RICE MCP & multi-physics simulators',
      color: '#4F46E5',
    },
    {
      label: 'FPO Launch & B2B Desk',
      amount: 18,
      detail: '30–50 acre pilot blocks, FPO president activation & corporate B2B buyer desk',
      color: '#0284C7',
    },
    {
      label: 'EUDR, WDRA & IP',
      amount: 10,
      detail: 'FCO PoS compliance, CIB&RC audits, e-NWR bank rails & QUBO optimization IP',
      color: '#D97706',
    },
    {
      label: 'Working Capital Buffer',
      amount: 8,
      detail: 'T+0 settlement liquidity timing & statutory financial audits',
      color: '#475569',
    },
  ];

  return (
    <section
      id="rupee-100"
      className={embedded ? 'space-y-6' : 'scroll-mt-16 border-b border-emerald-100 bg-white py-16 sm:py-20'}
    >
      <div className={embedded ? '' : 'mx-auto max-w-6xl px-4 sm:px-6'}>
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#0A3B1E]">
              <IndianRupee className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isTe
                  ? 'ప్రతి ₹100 పూర్తి లెక్క · సాధారణ ఖర్చు vs RICE విధానం & కంపెనీ వినియోగం'
                  : 'Every ₹100 Audited · Normal Spend vs. RICE Loop & Startup Capital Deployment'}
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
              {isTe
                ? 'ప్రతి ₹100 ఎలా ఖర్చవుతుంది — రైతు ఖాతా నుండి కంపెనీ ఆదాయం వరకు పూర్తి పారదర్శకత.'
                : 'Where every ₹100 goes normally, what changes with RICE, and how RICE allocates every ₹100.'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Live regional simulation for{' '}
              <strong className="text-slate-900">
                {activePlot.hubName} · {activePlot.crop} ({valueChain.categoryLabel})
              </strong>
              . Compare consumer food rupees, on-farm input &amp; debt outflows, and RICE&apos;s exact revenue &amp; seed capital budget.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Every 100 Rupees Breakdown Views"
            className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 shadow-2xs"
          >
            {(
              [
                { id: 'retail', label: '1. Retail ₹100 Split' },
                { id: 'farm', label: '2. Farm ₹100 Outflow' },
                { id: 'startup', label: '3. RICE Startup ₹100' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={view === t.id}
                onClick={() => setView(t.id)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  view === t.id
                    ? 'bg-[#0A3B1E] text-white shadow-2xs'
                    : 'text-slate-600 hover:bg-white hover:text-slate-950'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {view === 'retail' && (
            <>
              <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5 shadow-xs">
                <StackedRupeeBar
                  title={`Today's Normal Mandis (${activePlot.crop})`}
                  totalLabel="₹100 Consumer Spend · Leaky Chain"
                  slices={retailTraditional}
                />
              </div>
              <div className="rounded-2xl border border-emerald-300 bg-emerald-50/45 p-5 shadow-xs">
                <StackedRupeeBar
                  title={`With RICE Direct Cold Loop (+₹${valueChain.riceFarmerSharePct - valueChain.traditionalFarmerSharePct} Farmer Lift)`}
                  totalLabel="₹100 Consumer Spend · Tightened Chain"
                  slices={retailRice}
                />
              </div>
            </>
          )}

          {view === 'farm' && (
            <>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5 shadow-xs">
                <StackedRupeeBar
                  title="Normally on the Farm (Per ₹100 Gross Crop Value)"
                  totalLabel="Only ₹16 Kept Net"
                  slices={farmNormal}
                />
              </div>
              <div className="rounded-2xl border border-emerald-300 bg-emerald-50/45 p-5 shadow-xs">
                <StackedRupeeBar
                  title="On RICE Precision + Bio-Cold OS (Per ₹100 Gross)"
                  totalLabel="₹70 Kept Net (+₹54/₹100 Lift)"
                  slices={farmRice}
                />
              </div>
            </>
          )}

          {view === 'startup' && (
            <>
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/35 p-5 shadow-xs">
                <StackedRupeeBar
                  title="How RICE Allocates Every ₹100 of Platform Revenue"
                  totalLabel="74% Gross Margin Target · ₹100 Unit Revenue"
                  slices={startupRevenueUse}
                />
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 shadow-xs">
                <StackedRupeeBar
                  title="How RICE Deploys Every ₹100 of Seed Growth Capital"
                  totalLabel="64% Asset + AI Build · ₹100 Seed Budget"
                  slices={startupSeedCapitalUse}
                />
              </div>
            </>
          )}
        </div>

        {/* Summary Action Strip */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-[#FAF8F2] px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-4 text-slate-700">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-950">
              <ShieldCheck className="h-4 w-4 text-[#0A3B1E]" aria-hidden="true" />
              Farmer Net Lift on Retail ₹100: ₹{valueChain.traditionalFarmerSharePct} → ₹{valueChain.riceFarmerSharePct}
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-800">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              Spoilage Cut: {valueChain.valueChainSplit[0].spoilageLoss}% → {valueChain.valueChainSplit[1].spoilageLoss}%
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-indigo-800">
              <Coins className="h-3.5 w-3.5" aria-hidden="true" />
              Farm Surplus Kept: ₹16 → ₹70 / ₹100
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/investors"
              className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#0A3B1E] hover:underline"
            >
              <Landmark className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Full Investor Model</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
            <Link
              href="/#pilot"
              className="inline-flex items-center gap-1 rounded-lg bg-[#0A3B1E] px-3 py-1.5 font-semibold text-white hover:bg-[#082d17]"
            >
              <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Audit Your Own Plot</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default RupeeHundredBreakdown;
