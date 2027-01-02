'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Coins,
  FileCheck2,
  Scale,
  Send,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { FormattedAiMarkdown } from '@/components/ui/formatted-ai-markdown';
import { AiThinkingBanner } from '@/components/ui/ai-thinking-banner';

interface ReturnModel {
  ticketCr: number;
  preMoneyCr: number;
  postMoneyCr: number;
  ownershipPct: number;
  dilutedOwnershipPct: number;
  netArrAt18ClustersCr: number;
  seriesAValCr: number;
  netArrAtTargetCr: number;
  scaleExitValCr: number;
  impliedReturnMultiple: number;
}

const KILL_RISKS = [
  {
    risk: '1. Asset-Heavy Capex & 9–18 Mo Subsidy Lag',
    trap: 'Buying hardware on venture equity ruins ROIC, and PM-KUSUM/AIF subsidy reimbursements take 9–18 months.',
    mitigation: 'FPO SPVs use NABARD AIF 3%-subvented term loans + ESCo cold-as-a-service leases; govt subsidy repays bridge debt directly while RICE stays >72% GM software/escrow.',
  },
  {
    risk: '2. Cash-Rich & Credit-Free Side-Selling',
    trap: 'Lien locks only hold borrowers—debt-free growers take advisory/buyers on RICE, then sell offline in cash.',
    mitigation: '1.5% Seasonal Patronage Holdback (matched 2x via FPO cold/carbon pool at >=75% delivery) + 65% Spot-Spike Upside Collar + CHC drone priority lock in debt-free growers too.',
  },
  {
    risk: '3. Buyer Cargo-Rejection Extortion & Weighbridge Shaving',
    trap: 'Distant buyers falsely claim 20% transit bruising to force distress haircuts or shave manual weighbridge weights.',
    mitigation: 'Origin-locked IoT cold seal (12.5°C±1.8°C) + Brix/defect QC slip + 3% transit shrinkage cap block post-dispatch haircuts when telemetry stays unbroken.',
  },
  {
    risk: '4. Perishable vs WDRA e-NWR Legal Mismatch',
    trap: 'Fresh Tomato/Mango do NOT legally qualify for 9-month WDRA statutory e-NWR bank receipts.',
    mitigation: 'Dual-track credit rail: Dry grains/spices use WDRA e-NWR (11.5%, up to 180d); perishables use 7–21d Buyer-PO / TReDS Cold-Crate Bridge Advances (12.5%).',
  },
  {
    risk: '5. Off-Season Cold Vacancy & Insurance Basis Risk',
    trap: 'Single-crop cold rooms sit idle 5 months/yr, and distant IMD rain gauges cause unfair parametric claim misses.',
    mitigation: '330-day multi-use rotation (Mango/Tomato -> Dairy daily pre-chilling -> Rabi Onion -> Solar spice drying) + Mandal AWARE AWS + Sentinel-2 NDVI dual-trigger payouts.',
  },
  {
    risk: '6. Balance-Sheet NPAs & Individual CAC Blowup',
    trap: 'Unsecured agri loans trigger defaults and door-to-door onboarding costs >₹12,000/farm.',
    mitigation: 'Partner NBFCs hold loan principal (zero NPA contagion for RICE) while FPO Trust collective pooling drops onboarding CAC to ₹3,400 via voice WhatsApp.',
  },
];

const COHORT_TIMELINE = [
  { phase: 'Mo 1–2', milestone: 'Trust Pooling + 60s Voice + KML/SHC Scan', clusterGmv: '₹0.4 Cr', riceTake: '₹3.2 L', netMargin: '-₹6.3 L (CAC Invest)' },
  { phase: 'Mo 3–4', milestone: 'Bulk Input BNPL (22% Rebate) + Solar Cold Ready', clusterGmv: '₹2.6 Cr', riceTake: '₹12.8 L', netMargin: '+₹1.8 L' },
  { phase: 'Mo 5–6', milestone: 'Harvest Hold + 70% WHR + T+0 Buyer Escrow', clusterGmv: '₹6.4 Cr', riceTake: '₹31.4 L', netMargin: '+₹14.6 L (Payback ✓)' },
  { phase: 'Mo 7–12', milestone: 'Second Crop + Agrivoltaic Wheeling + Verra Carbon', clusterGmv: '₹10.1 Cr', riceTake: '₹50.8 L', netMargin: '+₹27.9 L / cluster' },
];

const SKEPTICAL_QUESTIONS = [
  'Won’t recommending the same profitable crop crash local mandi prices?',
  'Wait—why won’t Farmer #121 cheat and plant Tomato anyway?',
  'What if non-RICE farmers in neighboring villages still flood the mandi?',
  'Why will farmers not side-sell offline after Season 1?',
  'Are you burning VC equity on cold-storage hardware capex?',
  'Do you carry NBFC lending balance-sheet default risk?',
  'Why cannot DeHaat, Ninjacart, or ITC replicate this?',
];

export function InvestorIcSuite() {
  const [ticketCr, setTicketCr] = useState<number>(5);
  const [preMoneyCr, setPreMoneyCr] = useState<number>(35);
  const [targetClusters, setTargetClusters] = useState<number>(100);
  const [question, setQuestion] = useState<string>(SKEPTICAL_QUESTIONS[0]);
  const [loading, setLoading] = useState<boolean>(false);

  const [icVerdict, setIcVerdict] = useState<{
    topic: string;
    verdict: string;
    answer: string;
    modelUsed: string;
    returns: ReturnModel;
  } | null>(null);

  const runIcEval = useCallback(async (qOverride?: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/investors/ic-qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: qOverride ?? question,
          ticketCr,
          preMoneyCr,
          targetClusters,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setIcVerdict(json);
      }
    } finally {
      setLoading(false);
    }
  }, [question, ticketCr, preMoneyCr, targetClusters]);

  useEffect(() => {
    void runIcEval();
  }, [runIcEval]);

  const ret = icVerdict?.returns;

  return (
    <div className="space-y-6">
      {/* 1. Radical Honesty Scorecard: Built Today vs Seed Milestone Proof */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
          <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            Verified Asset Status Today (Pre-Cheque De-Risked)
          </div>
          <ul className="mt-3 space-y-2 text-xs text-slate-700">
            <li>• <strong>Production Software Stack Live:</strong> 27 integrated workspaces (plus 4-step Farmer Simple Mode), Google Maps + 760-district India GeoJSON, Offline PWA Service Worker &amp; IndexedDB sync.</li>
            <li>• <strong>70 MCP Engines &amp; 15/15 AgriBench:</strong> Deterministic FAO-56, ICAR Soil Card NPK, IoT VPD/VRA, 6 Multi-Physics &amp; Bio-Economic Simulators, EUDR Polygon Gate, Parametric Claims, Vector SVG Plotters &amp; WHR underwriting APIs.</li>
            <li>• <strong>Field-Ready Flows Built:</strong> OTP role auth, WhatsApp Webhook + Whisper Voice, KML boundary parser, Cold crate ledger &amp; GST E-Way slips.</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
          <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-amber-900">
            <Award className="h-4 w-4 text-amber-700" />
            What Seed Capital Proves (12-Month IC Conviction Milestones)
          </div>
          <ul className="mt-3 space-y-2 text-xs text-slate-700">
            <li>• <strong>Audited Physical Cohort:</strong> Transition from benchmark model to 5 → 18 paying 600-acre FPO clusters across AP, MH, MP &amp; HR.</li>
            <li>• <strong>Live Credit Performance:</strong> Demonstrate &lt;1.5% 90-DPD default rate on partner-funded 70% e-NWR cold-backed advances over 2 harvest cycles.</li>
            <li>• <strong>Escrow Stickiness &amp; Revenue Multiple:</strong> Lock 75%+ harvest sell-through inside closed-loop UPI escrow to qualify for Series A @ 8x–10x Net ARR.</li>
          </ul>
        </div>
      </div>

      {/* 2. Fund Return & Term-Sheet Ownership Modeler + Benchmark Comps */}
      <div className="rounded-3xl border border-slate-200 bg-slate-950 p-5 sm:p-6 text-white">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-white/10 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
              <Coins className="h-3.5 w-3.5" />
              SEED TERM SHEET &amp; MOIC RETURN SIMULATOR (SAAS + FINTECH MULTIPLE VS LOGISTICS COMPS)
            </div>
            <h3 className="mt-1 text-lg font-extrabold text-white">
              Clean Cap Table · Standard iSAFE / CCPS · Asset-Light Software Multiple
            </h3>
          </div>
          <span className="rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 font-mono text-xs font-bold text-emerald-300">
            Comps: 8x–10x Net ARR vs 1.2x Logistics GMV
          </span>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <label className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
            <div className="flex justify-between text-xs font-semibold">
              <span>Your Cheque / Tranche</span>
              <span className="font-mono font-bold text-amber-300">₹{ticketCr} Cr</span>
            </div>
            <input
              type="range"
              min={1}
              max={15}
              step={0.5}
              value={ticketCr}
              onChange={(e) => setTicketCr(Number(e.target.value))}
              className="mt-2 w-full accent-amber-400"
            />
          </label>

          <label className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
            <div className="flex justify-between text-xs font-semibold">
              <span>Pre-Money Valuation Cap</span>
              <span className="font-mono font-bold text-emerald-300">₹{preMoneyCr} Cr</span>
            </div>
            <input
              type="range"
              min={20}
              max={90}
              step={5}
              value={preMoneyCr}
              onChange={(e) => setPreMoneyCr(Number(e.target.value))}
              className="mt-2 w-full accent-emerald-400"
            />
          </label>

          <label className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
            <div className="flex justify-between text-xs font-semibold">
              <span>36-Mo Cluster Target</span>
              <span className="font-mono font-bold text-sky-300">{targetClusters} Clusters</span>
            </div>
            <input
              type="range"
              min={25}
              max={150}
              step={5}
              value={targetClusters}
              onChange={(e) => setTargetClusters(Number(e.target.value))}
              className="mt-2 w-full accent-sky-400"
            />
          </label>
        </div>

        {ret && (
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <div className="text-[10px] font-mono uppercase text-slate-400">Day-1 Entry Ownership</div>
              <div className="mt-1 text-2xl font-extrabold text-white">{ret.ownershipPct}%</div>
              <div className="text-[11px] text-slate-400">Post-Money: ₹{ret.postMoneyCr} Cr</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <div className="text-[10px] font-mono uppercase text-slate-400">18-Cluster Series A</div>
              <div className="mt-1 text-2xl font-extrabold text-emerald-300">₹{ret.seriesAValCr} Cr</div>
              <div className="text-[11px] text-slate-400">9x on ₹{ret.netArrAt18ClustersCr} Cr Net ARR</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <div className="text-[10px] font-mono uppercase text-slate-400">{targetClusters}-Cluster Exit Value</div>
              <div className="mt-1 text-2xl font-extrabold text-sky-300">₹{ret.scaleExitValCr} Cr</div>
              <div className="text-[11px] text-slate-400">10x on ₹{ret.netArrAtTargetCr} Cr Net ARR</div>
            </div>
            <div className="rounded-2xl border border-amber-400/40 bg-amber-400/10 p-3.5">
              <div className="text-[10px] font-mono uppercase text-amber-300">Implied Net Fund MOIC</div>
              <div className="mt-1 text-2xl font-extrabold text-amber-300">{ret.impliedReturnMultiple}x</div>
              <div className="text-[11px] text-amber-100">After 32% Series A+B dilution ({ret.dilutedOwnershipPct}%)</div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Cohort Cash-Conversion Table + Top 6 Kill Risks */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A3B1E]">
            <TrendingUp className="h-4 w-4" />
            Single 600-Acre Cluster 12-Month Cash-Conversion Cohort
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 font-mono text-[10px] uppercase text-slate-500">
                <tr>
                  <th className="py-2 pr-2">Window</th>
                  <th className="py-2 pr-2">Milestone</th>
                  <th className="py-2 pr-2">GMV</th>
                  <th className="py-2 pr-2">RICE Take</th>
                  <th className="py-2">Cumul. CM2</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {COHORT_TIMELINE.map((row) => (
                  <tr key={row.phase}>
                    <td className="py-2.5 pr-2 font-mono font-bold text-slate-900">{row.phase}</td>
                    <td className="py-2.5 pr-2 text-slate-600">{row.milestone}</td>
                    <td className="py-2.5 pr-2 font-mono">{row.clusterGmv}</td>
                    <td className="py-2.5 pr-2 font-mono font-semibold text-emerald-700">{row.riceTake}</td>
                    <td className="py-2.5 font-mono font-bold text-slate-900">{row.netMargin}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-600 flex items-center gap-2">
            <FileCheck2 className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>
              <strong>Governance Standard:</strong> 4-yr founder vesting w/ 1-yr cliff, 100% IP assigned to RICE, zero related-party land or machinery entities.
            </span>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-800">
            <ShieldAlert className="h-4 w-4" />
            Top 6 Agritech Kill-Risks &amp; How RICE Engineered Them Out
          </div>
          {KILL_RISKS.map((item) => (
            <div key={item.risk} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                {item.risk}
              </div>
              <div className="mt-1 text-slate-600">
                <span className="font-semibold text-emerald-800">Defense:</span> {item.mitigation}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Interactive Skeptical IC Partner Q&A */}
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A3B1E]">
            <Scale className="h-4 w-4" />
            Stress-Test Our Thesis (Live Investment Committee Q&amp;A)
          </div>
          <span className="font-mono text-[10px] text-slate-500">POST /api/investors/ic-qa</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SKEPTICAL_QUESTIONS.map((sq) => (
            <button
              key={sq}
              type="button"
              onClick={() => {
                setQuestion(sq);
                void runIcEval(sq);
              }}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                question === sq
                  ? 'border-[#0A3B1E] bg-[#0A3B1E] text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {sq}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            aria-label="Ask any skeptical investor question"
            placeholder="Ask any tough diligence question (e.g. unit margin sensitivity, regulatory risk)..."
            className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => void runIcEval()}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0A3B1E] px-5 py-2 text-xs font-extrabold text-white hover:bg-[#082d17] disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5" />
            {loading ? 'Analyzing...' : 'Ask IC Responder'}
          </button>
        </div>

        {loading && <AiThinkingBanner compact />}

        {!loading && icVerdict && (
          <div className="rounded-xl border border-emerald-200 bg-white p-4 text-xs space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-[#0A3B1E]">{icVerdict.topic}</span>
              <span className="font-mono text-[10px] text-slate-500">{icVerdict.modelUsed}</span>
            </div>
            <div className="font-semibold text-slate-900">{icVerdict.verdict}</div>
            <FormattedAiMarkdown text={icVerdict.answer} compact />
          </div>
        )}
      </div>
    </div>
  );
}
