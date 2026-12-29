'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sprout, Building2, Landmark, TrendingUp, Satellite, Sun, Snowflake, IndianRupee } from 'lucide-react';
import { PattaTitleLockSeal } from '@/components/icons/agri-pictograms';
import { useRiceOs } from '@/context/rice-os-context';
import { HERO_COPY } from '@/lib/i18n';

type PersonaKey = 'farmer' | 'buyer' | 'lender' | 'investor';

const PERSONA_META: Record<
  PersonaKey,
  { icon: typeof Sprout; primaryHref: string }
> = {
  farmer: { icon: Sprout, primaryHref: '#platform' },
  buyer: { icon: Building2, primaryHref: '#platform' },
  lender: { icon: Landmark, primaryHref: '#platform' },
  investor: { icon: TrendingUp, primaryHref: '/investors' },
};

export default function HeroSection() {
  const [persona, setPersona] = useState<PersonaKey>('farmer');
  const { lang } = useRiceOs();
  const isTe = lang === 'te';
  const heroCopy = HERO_COPY[lang];
  const activeCopy = heroCopy.personas[persona];
  const activeMeta = PERSONA_META[persona];

  return (
    <section className="relative overflow-hidden border-b border-slate-900/10 bg-[#061810] py-10 text-white sm:py-12">
      {/* Uploaded Agricultural Field Background */}
      <img
        src="/images/hero-field.jpg"
        alt="Sunlit green crop rows across Indian farmland"
        fetchPriority="high"
        decoding="sync"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-55"
      />
      {/* High-contrast deep forest gradient scrim for crisp mobile & desktop legibility */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#04180F]/92 via-[#072417]/82 to-[#04120C]/95" />

      <div key={lang} className="rice-lang-fade relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-[#0A3B1E]/75 px-3.5 py-1 text-xs font-medium text-amber-100 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          <span>{heroCopy.zoneBadge}</span>
        </div>

        {/* Enterprise Gateway Role Switcher */}
        <div
          role="tablist"
          aria-label="Select your role"
          className="mx-auto mt-6 inline-flex flex-wrap justify-center gap-1 rounded-xl border border-white/15 bg-black/40 p-1 backdrop-blur-md"
        >
          {(Object.keys(PERSONA_META) as PersonaKey[]).map((key) => {
            const item = PERSONA_META[key];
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
                <Icon className={`h-3.5 w-3.5 ${isSelected ? 'text-[#0A3B1E]' : 'text-amber-300'}`} />
                <span>{heroCopy.personas[key].label}</span>
              </button>
            );
          })}
        </div>

        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white drop-shadow-sm sm:text-5xl sm:leading-[1.08]">
          {activeCopy.headline}
        </h1>

        <p className="mx-auto mt-3 inline-block rounded-lg border border-amber-300/25 bg-black/45 px-3.5 py-1 font-mono text-xs font-semibold tracking-wide text-amber-200 backdrop-blur-sm sm:text-sm">
          {activeCopy.kicker}
        </p>

        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-100 sm:text-base">
          {activeCopy.subtext}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Button
            asChild
            size="lg"
            className="h-11 rounded-lg bg-[#DF9F26] px-6 text-sm font-semibold text-slate-950 shadow-md transition-colors hover:bg-amber-400"
          >
            <Link href={activeMeta.primaryHref}>
              {activeCopy.primaryCta}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-11 rounded-lg border-emerald-300/45 bg-emerald-950/70 px-5 text-sm font-semibold text-emerald-200 backdrop-blur-md transition-colors hover:bg-emerald-900/90 hover:text-white"
          >
            <Link href="/app">{heroCopy.superAppCta}</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-11 rounded-lg border-amber-300/40 bg-emerald-950/60 px-5 text-sm font-semibold text-amber-200 backdrop-blur-md transition-colors hover:bg-emerald-900/80 hover:text-white"
          >
            <Link href="/investors">{heroCopy.investorCta}</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-11 rounded-lg border-white/25 bg-black/35 px-6 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white"
          >
            <Link href="/digital-twin">
              {heroCopy.twinCta}
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-11 rounded-lg border-white/25 bg-black/35 px-6 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white"
          >
            <Link href="#pilot">{isTe ? 'జిల్లా పైలట్ బుక్ చేయండి' : 'Book a District Pilot'}</Link>
          </Button>
        </div>

        {/* Mini 4-Step Physical & Rupee Loop Signpost */}
        <div className="mx-auto mt-5 flex max-w-2xl flex-wrap items-center justify-center gap-1.5 text-[11px] font-medium text-emerald-100 sm:gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/40 px-2.5 py-1 backdrop-blur-xs">
            <Satellite className="h-3.5 w-3.5 text-sky-300" />
            <span>{isTe ? '1. ప్లాట్ సెన్సింగ్' : '1. Plot Sense'}</span>
          </span>
          <span className="text-amber-300/80" aria-hidden="true">→</span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/40 px-2.5 py-1 backdrop-blur-xs">
            <Sun className="h-3.5 w-3.5 text-amber-300" />
            <span>{isTe ? '2. సోలార్ & డ్రిప్' : '2. Solar Shade & Drip'}</span>
          </span>
          <span className="text-amber-300/80" aria-hidden="true">→</span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/40 px-2.5 py-1 backdrop-blur-xs">
            <Snowflake className="h-3.5 w-3.5 text-cyan-300" />
            <span>{isTe ? '3. 10km కోల్డ్ నిల్వ' : '3. 10 km Cold Hold'}</span>
          </span>
          <span className="text-amber-300/80" aria-hidden="true">→</span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/40 px-2.5 py-1 backdrop-blur-xs">
            <IndianRupee className="h-3.5 w-3.5 text-emerald-300" />
            <span>{isTe ? '4. T+0 UPI చెల్లింపు' : '4. T+0 UPI'}</span>
          </span>
        </div>

        <div className="mt-4 flex justify-center">
          <PattaTitleLockSeal compact isTe={isTe} />
        </div>

        {/* 3-tier Enterprise KPI Bar */}
        <div className="mx-auto mt-8 grid max-w-3xl grid-cols-2 gap-4 rounded-2xl border border-amber-300/25 bg-black/55 p-4 backdrop-blur-md sm:grid-cols-4 sm:gap-5">
          <div className="text-left sm:text-center">
            <div className="font-mono text-[10px] font-medium uppercase tracking-widest text-amber-300/90">
              {isTe ? 'నెట్‌వర్క్' : 'Network'}
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">24+ Hubs</div>
            <div className="mt-0.5 text-[11px] text-slate-300">
              {isTe ? 'దక్షిణ & ఆల్-ఇండియా పిన్' : 'All-India + PIN Plotter'}
            </div>
          </div>
          <div className="text-left sm:text-center">
            <div className="font-mono text-[10px] font-medium uppercase tracking-widest text-amber-300/90">
              {isTe ? 'వ్యవసాయ శాస్త్రం' : 'Agronomy'}
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">49 Rules</div>
            <div className="mt-0.5 text-[11px] text-slate-300">
              {isTe ? 'ICAR & s4ag నియమాలు' : 'ICAR + s4ag Protocols'}
            </div>
          </div>
          <div className="text-left sm:text-center">
            <div className="font-mono text-[10px] font-medium uppercase tracking-widest text-amber-300/90">
              {isTe ? 'శీతల నిల్వ' : 'Cold-Chain'}
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">&le;4% Loss</div>
            <div className="mt-0.5 text-[11px] text-slate-300">
              {isTe ? 'మైక్రో-కోల్డ్ రక్షణ' : 'Micro-Cold Arbitrage'}
            </div>
          </div>
          <div className="text-left sm:text-center">
            <div className="font-mono text-[10px] font-medium uppercase tracking-widest text-amber-300/90">
              {isTe ? 'చెల్లింపు' : 'Settlement'}
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">T+0 UPI</div>
            <div className="mt-0.5 text-[11px] text-slate-300">
              {isTe ? 'నేరుగా B2B & WHR రుణం' : 'Direct B2B & WHR'}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
