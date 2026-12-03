'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sprout, Building2, Landmark } from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';

type PersonaKey = 'farmer' | 'buyer' | 'lender';

const PERSONA_MODES: Record<
  PersonaKey,
  {
    labelEn: string;
    labelTe: string;
    icon: typeof Sprout;
    headlineEn: string;
    headlineTe: string;
    subtextEn: string;
    subtextTe: string;
    primaryCtaEn: string;
    primaryCtaTe: string;
  }
> = {
  farmer: {
    labelEn: 'Farmer & FPO',
    labelTe: 'రైతు & FPO',
    icon: Sprout,
    headlineEn: 'The operating system for Indian smallholder agriculture.',
    headlineTe: 'భారతీయ చిన్న రైతుల వ్యవసాయానికి పూర్తి ఆపరేటింగ్ సిస్టమ్.',
    subtextEn:
      'RICE turns live satellite, weather, and mandi data into profitable field decisions, local micro-storage, and direct T+0 B2B payouts.',
    subtextTe:
      'ఉపగ్రహ, వాతావరణ మరియు మండి ధరల సమాచారాన్ని లాభదాయక పంట నిర్ణయాలు, శీతల నిల్వ మరియు T+0 నేరుగా UPI చెల్లింపులుగా మారుస్తుంది.',
    primaryCtaEn: 'Explore Live Platform',
    primaryCtaTe: 'లైవ్ ప్లాట్‌ఫామ్ చూడండి',
  },
  buyer: {
    labelEn: 'B2B & Export Buyer',
    labelTe: 'B2B & ఎగుమతి కొనుగోలుదారు',
    icon: Building2,
    headlineEn: 'Traceable Grade-A procurement direct from FPO clusters.',
    headlineTe: 'FPO క్లస్టర్ల నుండి నేరుగా QR ధృవీకరించబడిన గ్రేడ్-A కొనుగోళ్లు.',
    subtextEn:
      'Source APEDA & GlobalG.A.P.-aligned lots with QR provenance, cold-chain telemetry, and OSRM-verified haulage across South & Pan-India.',
    subtextTe:
      'APEDA & GlobalG.A.P. ప్రమాణాలు, శీతల గది టెలిమెట్రీ మరియు OSRM రవాణాతో దక్షిణ భారతదేశం నుండి నేరుగా నాణ్యమైన పంటను సేకరించండి.',
    primaryCtaEn: 'Open B2B & Traceability Desk',
    primaryCtaTe: 'B2B & ట్రేసబిలిటీ తెరవండి',
  },
  lender: {
    labelEn: 'NBFC & Insurer',
    labelTe: 'NBFC & పంట బీమా',
    icon: Landmark,
    headlineEn: 'Underwrite rural credit with live agronomy & WHR telemetry.',
    headlineTe: 'లైవ్ వ్యవసాయ డేటా & WHR టెలిమెట్రీతో సురక్షిత గ్రామీణ రుణాలు.',
    subtextEn:
      'Verify KCC & 70% Warehouse Receipt eligibility, PMFBY loss triggers, and multi-season soil/NDVI performance in one Farm Passport.',
    subtextTe:
      'KCC మరియు 70% వేర్‌హౌస్ రసీదు రుణ అర్హత, PMFBY బీమా మరియు మట్టి/NDVI చరిత్రను ఒకే ఫార్మ్ పాస్‌పోర్ట్‌లో ధృవీకరించండి.',
    primaryCtaEn: 'Inspect Farm Passport & Credit',
    primaryCtaTe: 'ఫార్మ్ పాస్‌పోర్ట్ పరిశీలించండి',
  },
};

export default function HeroSection() {
  const [persona, setPersona] = useState<PersonaKey>('farmer');
  const { lang } = useRiceOs();
  const isTe = lang === 'te';
  const active = PERSONA_MODES[persona];

  return (
    <section className="relative overflow-hidden border-b border-slate-900/10 bg-[#091912] py-16 text-white sm:py-24">
      {/* Uploaded Agricultural Field Background */}
      <img
        src="/images/hero-field.jpg"
        alt="Sunlit green crop rows across Indian farmland"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />
      {/* Calibrated deep chlorophyll + warm dusk readability scrim */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#06281B]/88 via-[#0A2218]/76 to-[#06140E]/92" />

      <div key={lang} className="rice-lang-fade relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-[#0A3B1E]/75 px-3.5 py-1 text-xs font-medium text-amber-100 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          <span>
            {isTe
              ? 'పలమనేరు & దక్షిణ భారతదేశ ప్రధాన కేంద్రం · 24 ఆల్-ఇండియా హబ్‌లు'
              : 'Palamaner & South India Proving Ground · 24 Pan-India Hubs Live'}
          </span>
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
                <Icon className={`h-3.5 w-3.5 ${isSelected ? 'text-[#0A3B1E]' : 'text-amber-300'}`} />
                <span>{isTe ? item.labelTe : item.labelEn}</span>
              </button>
            );
          })}
        </div>

        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-white drop-shadow-sm sm:text-6xl sm:leading-[1.1]">
          {isTe ? active.headlineTe : active.headlineEn}
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-amber-50/90 sm:text-lg">
          {isTe ? active.subtextTe : active.subtextEn}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button
            asChild
            size="lg"
            className="h-11 rounded-lg bg-[#DF9F26] px-6 text-sm font-semibold text-slate-950 shadow-md transition-colors hover:bg-amber-400"
          >
            <Link href="#platform">
              {isTe ? active.primaryCtaTe : active.primaryCtaEn}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-11 rounded-lg border-white/25 bg-black/35 px-6 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white"
          >
            <Link href="/digital-twin">
              {isTe ? '6-రియాలిటీ డిజిటల్ ట్విన్' : '6-Reality Digital Twin'}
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

        {/* 3-tier Enterprise KPI Bar */}
        <div className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-4 rounded-2xl border border-amber-300/20 bg-black/45 p-5 backdrop-blur-md sm:grid-cols-4 sm:gap-6">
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
