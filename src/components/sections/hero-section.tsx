'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sprout, Building2, Landmark } from 'lucide-react';

type PersonaKey = 'farmer' | 'buyer' | 'lender';

const PERSONA_MODES: Record<
  PersonaKey,
  {
    label: string;
    icon: typeof Sprout;
    headline: string;
    subtext: string;
    primaryCta: string;
  }
> = {
  farmer: {
    label: 'Farmer & FPO',
    icon: Sprout,
    headline: 'The operating system for Indian smallholder agriculture.',
    subtext:
      'RICE turns live satellite, weather, and mandi data into profitable field decisions, local micro-storage, and direct T+0 B2B payouts.',
    primaryCta: 'Explore Live Platform',
  },
  buyer: {
    label: 'B2B & Export Buyer',
    icon: Building2,
    headline: 'Traceable Grade-A procurement direct from FPO clusters.',
    subtext:
      'Source APEDA & GlobalG.A.P.-aligned lots with QR provenance, cold-chain telemetry, and OSRM-verified haulage across South & Pan-India.',
    primaryCta: 'Open B2B & Traceability Desk',
  },
  lender: {
    label: 'NBFC & Insurer',
    icon: Landmark,
    headline: 'Underwrite rural credit with live agronomy & WHR telemetry.',
    subtext:
      'Verify KCC & 70% Warehouse Receipt eligibility, PMFBY loss triggers, and multi-season soil/NDVI performance in one Farm Passport.',
    primaryCta: 'Inspect Farm Passport & Credit',
  },
};

export default function HeroSection() {
  const [persona, setPersona] = useState<PersonaKey>('farmer');
  const active = PERSONA_MODES[persona];

  return (
    <section className="relative overflow-hidden border-b border-slate-900/10 bg-[#091912] py-16 text-white sm:py-24">
      {/* Uploaded Agricultural Field Background */}
      <img
        src="/images/hero-field.jpg"
        alt="Sunlit green crop rows across Indian farmland"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />
      {/* Calibrated green-blue readability scrim */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#06281B]/85 via-[#071E26]/72 to-[#06140E]/90" />

      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-950/60 px-3.5 py-1 text-xs font-medium text-emerald-100 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span>Palamaner &amp; South India Proving Ground · 24 Pan-India Hubs Live</span>
        </div>

        {/* Enterprise Gateway Role Switcher */}
        <div
          role="tablist"
          aria-label="Select your role"
          className="mx-auto mt-6 inline-flex flex-wrap justify-center gap-1 rounded-xl border border-white/15 bg-black/40 p-1 backdrop-blur-md"
        >
          {(Object.keys(PERSONA_MODES) as PersonaKey[]).map((key) => {
            const item = PERSONA_MODES[key];
            const Icon = item.icon;
            const isSelected = persona === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setPersona(key)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isSelected ? 'text-emerald-700' : 'text-emerald-300'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <h1 className="mt-6 text-4xl font-semibold tracking-tight text-white drop-shadow-sm sm:text-6xl sm:leading-[1.08]">
          {active.headline}
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-sky-50/90 sm:text-lg">
          {active.subtext}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button
            asChild
            size="lg"
            className="h-11 rounded-lg bg-emerald-500 px-6 text-sm font-semibold text-slate-950 shadow-md transition-colors hover:bg-emerald-400"
          >
            <Link href="#platform">
              {active.primaryCta}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-11 rounded-lg border-white/25 bg-black/35 px-6 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white"
          >
            <Link href="/digital-twin">6-Reality Digital Twin</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-11 rounded-lg border-white/25 bg-black/35 px-6 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white"
          >
            <Link href="#pilot">Book a District Pilot</Link>
          </Button>
        </div>

        {/* 3-tier Enterprise KPI Bar */}
        <div className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-4 rounded-2xl border border-white/15 bg-black/45 p-5 backdrop-blur-md sm:grid-cols-4 sm:gap-6">
          <div className="text-left sm:text-center">
            <div className="font-mono text-[10px] font-medium uppercase tracking-widest text-emerald-300/80">
              Network
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">24+ Hubs</div>
            <div className="mt-0.5 text-[11px] text-slate-300">South &amp; Pan-India PINs</div>
          </div>
          <div className="text-left sm:text-center">
            <div className="font-mono text-[10px] font-medium uppercase tracking-widest text-emerald-300/80">
              Agronomy
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">49 Rules</div>
            <div className="mt-0.5 text-[11px] text-slate-300">s4ag Field Protocols</div>
          </div>
          <div className="text-left sm:text-center">
            <div className="font-mono text-[10px] font-medium uppercase tracking-widest text-emerald-300/80">
              Cold-Chain
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">&le;4% Loss</div>
            <div className="mt-0.5 text-[11px] text-slate-300">Micro-Cold Arbitrage</div>
          </div>
          <div className="text-left sm:text-center">
            <div className="font-mono text-[10px] font-medium uppercase tracking-widest text-emerald-300/80">
              Settlement
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">T+0 UPI</div>
            <div className="mt-0.5 text-[11px] text-slate-300">Direct B2B &amp; WHR</div>
          </div>
        </div>
      </div>
    </section>
  );
}
