'use client';

import React, { useState } from 'react';
import {
  Cpu,
  Database,
  Layers,
  Lock,
  Scale,
  ShieldCheck,
  SunMedium,
  Users,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

type ChallengerKey = 'giants' | 'input_ecom' | 'b2b_mandi' | 'saas_ai';

const CHALLENGERS: Record<
  ChallengerKey,
  {
    name: string;
    subtitle: string;
    replicationCapexCr: string;
    replicationTimeMonths: string;
    structuralConflict: string;
    farmerSwitchLossInr: string;
    barriersFailed: string[];
  }
> = {
  giants: {
    name: 'Conglomerates / ITC / JioMart',
    subtitle: 'Deep balance sheet retail & commodity procurement',
    replicationCapexCr: '₹450+ Cr across 60 districts',
    replicationTimeMonths: '36–48 Months',
    structuralConflict:
      'Corporate procurement pushes down farmgate price to pad retail gross margin and lacks 7-year zero-alienation Community Trust governance.',
    farmerSwitchLossInr: '₹44,200 / ac / yr forfeited',
    barriersFailed: [
      'Cannot form neutral Village Trusts without distrust over land alienation',
      'No unified 52-tool deterministic MCP + Telugu Whisper voice onboarding',
      'Procurement spread conflicts directly with farmer T+0 mandi optimization',
    ],
  },
  input_ecom: {
    name: 'DeHaat / AgroStar / Input Apps',
    subtitle: 'Agrochemical & seed distribution networks',
    replicationCapexCr: '₹220+ Cr franchise rebuild',
    replicationTimeMonths: '24–36 Months',
    structuralConflict:
      'Commission revenue depends on selling larger fertilizer/chemical baskets; RICE bio-IPM & VRA immediately cannibalizes their core margin.',
    farmerSwitchLossInr: '₹38,500 / ac / yr forfeited',
    barriersFailed: [
      'Bio-first (-48% chemical spend) breaks their core retailer commission model',
      'No on-site 10 km solar micro-cold chambers or PM-KUSUM energy arbitrage',
      'No closed-loop 70% e-NWR WHR + buyer UPI split escrow anti-leakage rail',
    ],
  },
  b2b_mandi: {
    name: 'Ninjacart / WayCool / Grain WHR',
    subtitle: 'B2B logistics trucks & dry-grain warehouses',
    replicationCapexCr: '₹185+ Cr cold + telemetry retrofit',
    replicationTimeMonths: '24–30 Months',
    structuralConflict:
      'Trucking fresh produce without pre-harvest agronomic control, VPD disease warnings, or anti-glut planting coordination suffers chronic margin volatility.',
    farmerSwitchLossInr: '₹31,800 / ac / yr forfeited',
    barriersFailed: [
      'Zero farm-level soil/IoT/NDVI control prior to harvest day',
      'No Game-Theoretic anti-glut staggering — regional oversupply kills B2B spreads',
      'No agrivoltaic shade/water loop subsidizing daytime cold compressor power',
    ],
  },
  saas_ai: {
    name: 'Cropin / SatSure / LLM Copilots',
    subtitle: 'Pure remote-sensing SaaS or chat wrappers',
    replicationCapexCr: 'Cannot cross the physical last-mile',
    replicationTimeMonths: '36+ Months',
    structuralConflict:
      'Pure software stops at dashboards or PDF advice; without physical cold storage and 70% WHR escrow, farmers dump perishable crops within 48 hours anyway.',
    farmerSwitchLossInr: '₹52,000 / ac / yr forfeited',
    barriersFailed: [
      'Pure SaaS caps at $2/ac; misses 3.6% blended fintech+energy+cold take-rate',
      'LLMs hallucinate NPK/pesticide doses without deterministic ICAR/CIB&RC rails',
      'Zero buyer settlement lock — high churn after Season 1 free advisory',
    ],
  },
};

const SEVEN_MOATS = [
  {
    icon: Users,
    badge: 'MOAT 01 · GOVERNANCE',
    title: 'Zero-Alienation Land Pooling Trust',
    desc: 'Farmers retain 100% Patta title while pooling contiguous 30-acre blocks inside a Village Development Trust for 7 years—unblocking industrial solar + drip scale without corporate land grabs.',
  },
  {
    icon: SunMedium,
    badge: 'MOAT 02 · THERMODYNAMICS',
    title: 'Self-Powered Agrivoltaic + Micro-Cold Loop',
    desc: 'Overhead 10 kW/ac solar panels cut crop evaporation 35% while generating DC power for adjacent 12.5°C cold rooms—driving cold-storage OPEX 55% below grid-dependent competitors.',
  },
  {
    icon: Lock,
    badge: 'MOAT 03 · FINTECH LOCK-IN',
    title: 'Closed-Loop Anti-Disintermediation Escrow',
    desc: '20% FPO Input BNPL + Day-1 70% e-NWR WHR loans carry an automated lien inside ONDC/B2B T+0 UPI split settlement—side-selling offline forfeits cheap credit and cold access.',
  },
  {
    icon: Scale,
    badge: 'MOAT 04 · GAME THEORY',
    title: 'Anti-Glut Cluster Equilibrium',
    desc: 'Other advisory apps cause local mandi gluts as adoption grows. RICE’s Nash/Stackelberg quota + 3-window GDD staggering + B2B collars make denser adoption more profitable for every farmer.',
  },
  {
    icon: Cpu,
    badge: 'MOAT 05 · ZERO HALLUCINATION',
    title: '52-Engine Deterministic Provenance Stack',
    desc: 'Every spray dose, EUDR polygon, parametric claim strike, and WHR advance runs through audited deterministic rules (ICAR, FAO-56, CIB&RC, VM0042) that banks and EU buyers can legally underwrite.',
  },
  {
    icon: Layers,
    badge: 'MOAT 06 · 12-MONTH UTILIZATION',
    title: 'Year-Round Multi-Crop & Dairy Cold Arbitration',
    desc: 'Chambers rotate through Summer Mango/Tomato, Kharif Chilli, Rabi Onion/Potato, daily Dairy pre-chilling, and solar spice dehydration—holding >75% utilization while rivals stall 5 months/yr.',
  },
];

export function InvestorMoatFortress() {
  const [selected, setSelected] = useState<ChallengerKey>('input_ecom');
  const active = CHALLENGERS[selected];

  return (
    <div className="space-y-6">
      {/* Interactive Challenger Replication Cost Simulator */}
      <div className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-[#071D12] via-[#0B2E1E] to-slate-950 p-5 sm:p-6 text-white">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Anti-Replication Stress Test • Why Rivals Cannot Copy RICE
            </div>
            <h3 className="mt-2 text-lg sm:text-xl font-extrabold text-white">
              Select a Challenger to Audit Their Structural Replication Barrier
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(CHALLENGERS) as ChallengerKey[]).map((key) => {
              const isSelected = selected === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelected(key)}
                  className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap ${
                    isSelected
                      ? 'bg-amber-400 text-slate-950 shadow-xs'
                      : 'border border-white/15 bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  {CHALLENGERS[key].name.split('/')[0].trim()}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <div className="text-sm font-bold text-amber-300">{active.name}</div>
            <div className="text-xs text-slate-300">{active.subtitle}</div>
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                <div className="font-mono text-[10px] uppercase text-slate-400">Replication Cost</div>
                <div className="mt-0.5 text-xs sm:text-sm font-extrabold text-white">{active.replicationCapexCr}</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                <div className="font-mono text-[10px] uppercase text-slate-400">Time to Parity</div>
                <div className="mt-0.5 text-xs sm:text-sm font-extrabold text-emerald-300">{active.replicationTimeMonths}</div>
              </div>
            </div>
            <div className="rounded-xl border border-rose-400/25 bg-rose-500/10 p-3 text-xs text-rose-100">
              <span className="font-bold text-rose-300">Incentive Trap: </span>
              {active.structuralConflict}
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  3 Compounding Barriers They Fail Simultaneously
                </span>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-200">
                  Farmer Switch Penalty: {active.farmerSwitchLossInr}
                </span>
              </div>
              <ul className="mt-3 space-y-2.5 text-xs sm:text-sm text-slate-200">
                {active.barriersFailed.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>
                <strong>RICE Compounding Advantage:</strong> Every new FPO block raises credit underwriting precision, drops per-quintal cold OPEX, and strengthens B2B buyer contract power.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Symmetrical 6-Card Grid + Full-Width Layer 7 Capstone (Zero Empty Voids) */}
      <div className="grid gap-4 md:grid-cols-2">
        {SEVEN_MOATS.map((m) => (
          <div key={m.title} className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                {m.badge}
              </span>
              <m.icon className="h-4 w-4 shrink-0 text-[#0A3B1E]" />
            </div>
            <h4 className="mt-1.5 text-sm sm:text-base font-bold text-slate-900">{m.title}</h4>
            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600">{m.desc}</p>
          </div>
        ))}

        {/* Layer 7 Capstone Spanning Full Width */}
        <div className="md:col-span-2 rounded-2xl border border-emerald-300 bg-emerald-50/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-[#0A3B1E]">
              <Database className="h-5 w-5 text-emerald-700 shrink-0" />
              <span>
                7. Proprietary Ground-Truth Data Network Effect (Supabase Postgres RLS + pgvector + Sentinel-2)
              </span>
            </div>
            <span className="rounded-full bg-[#0A3B1E] px-3 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
              Irreplaceable After Season 2
            </span>
          </div>
          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-700">
            Unlike horizontal apps that only see app clicks, RICE captures multi-season soil-moisture telemetry, actual harvest crate weight at the weighbridge, grade-A defect ratios, cold-storage respiration curves, and 90-DPD repayment performance linked via Supabase RLS inside every cluster. A late entrant starts with zero physical truth—making our credit scoring and parametric underwriting structurally unassailable.
          </p>
        </div>
      </div>
    </div>
  );
}
