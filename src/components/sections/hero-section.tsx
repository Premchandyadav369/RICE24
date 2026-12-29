'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sprout, Building2, Landmark, TrendingUp, Satellite, Sun, Snowflake, IndianRupee } from 'lucide-react';
import { PattaTitleLockSeal } from '@/components/icons/agri-pictograms';
import { useRiceOs } from '@/context/rice-os-context';

type PersonaKey = 'farmer' | 'buyer' | 'lender' | 'investor';

const PERSONA_MODES: Record<
  PersonaKey,
  {
    labelEn: string;
    labelTe: string;
    icon: typeof Sprout;
    headlineEn: string;
    headlineTe: string;
    kickerEn: string;
    kickerTe: string;
    subtextEn: string;
    subtextTe: string;
    primaryCtaEn: string;
    primaryCtaTe: string;
    primaryHref: string;
  }
> = {
  farmer: {
    labelEn: 'Farmer & FPO',
    labelTe: 'రైతు & FPO',
    icon: Sprout,
    headlineEn: 'Stop gambling with your harvest. Own every drop to final rupee.',
    headlineTe: 'వాతావరణం, మండి ధరలతో జూదం ఆపండి — ప్రతి ఎకరా లాభం మీ చేతిలో.',
    kickerEn: '60-Second Voice Wedge · 10 km Solar Micro-Cold · 70% Instant WHR Cash.',
    kickerTe: '60-సెకన్ల వాయిస్ వెడ్జ్ · 10 కి.మీ. సోలార్ శీతల నిల్వ · 70% తక్షణ WHR రుణం.',
    subtextEn:
      'Live satellite ET₀ irrigation, AI leaf & pest doctor, solar micro-cold storage, and instant T+0 UPI escrow settlement—built as a rural System of Action in English & Telugu.',
    subtextTe:
      'ఉపగ్రహ ET₀ నీటిపారుదల, AI ఆకు & పురుగుల వైద్యం, సోలార్ శీతల నిల్వ మరియు T+0 UPI ఎస్క్రో చెల్లింపులు — అన్నీ ఒక్క తెలుగు & English సిస్టమ్ ఆఫ్ యాక్షన్ వేదికలో.',
    primaryCtaEn: 'Explore Live Platform',
    primaryCtaTe: 'లైవ్ ప్లాట్‌ఫామ్ చూడండి',
    primaryHref: '#platform',
  },
  buyer: {
    labelEn: 'B2B & Export Buyer',
    labelTe: 'B2B & ఎగుమతి కొనుగోలుదారు',
    icon: Building2,
    headlineEn: 'Farm-fresh Grade-A lots. Zero blind spots from soil to port.',
    headlineTe: 'పొలం నుండి ఎగుమతి వరకు 100% నమ్మకం — నేరుగా FPOల నుండి గ్రేడ్-A పంట.',
    kickerEn: 'Audit every spray, chill curve, and route kilometer before the truck leaves.',
    kickerTe: 'ప్రతి స్ప్రే చరిత్ర, కోల్డ్-చైన్ మరియు OSRM రవాణా వివరాలతో ఖచ్చితమైన సేకరణ.',
    subtextEn:
      'Source APEDA & GlobalG.A.P.-aligned Tomato, Chilli, Mango, Cotton & Paddy directly from FPO clusters with QR Farm Passports and live haulage telemetry.',
    subtextTe:
      'APEDA & GlobalG.A.P. ప్రమాణాలు, శీతల గది టెలిమెట్రీ మరియు QR పాస్‌పోర్ట్‌తో FPO క్లస్టర్ల నుండి నేరుగా నాణ్యమైన పంటను సేకరించండి.',
    primaryCtaEn: 'Open B2B & Traceability Desk',
    primaryCtaTe: 'B2B & ట్రేసబిలిటీ తెరవండి',
    primaryHref: '#platform',
  },
  lender: {
    labelEn: 'NBFC & Insurer',
    labelTe: 'NBFC & పంట బీమా',
    icon: Landmark,
    headlineEn: 'Underwrite live crops & stored crates, not dusty guesswork.',
    headlineTe: 'అంచనాలతో కాదు — లైవ్ మట్టి, పంట మరియు కోల్డ్-స్టోర్ ఆధారంగా రుణాలు.',
    kickerEn: 'Turn invisible rural plots into verifiable, bank-grade balance sheets.',
    kickerTe: 'చిన్న రైతుల పొలాలను బ్యాంకు ఆధారిత డిజిటల్ ఫార్మ్ పాస్‌పోర్ట్‌లుగా మార్చండి.',
    subtextEn:
      'Verify KCC & 70% Warehouse Receipt (WHR) collateral, PMFBY stress triggers, and multi-season soil/NDVI history inside one live dossier.',
    subtextTe:
      'KCC & 70% వేర్‌హౌస్ రసీదు (WHR) అర్హత, PMFBY వాతావరణ హెచ్చరికలు మరియు మట్టి/NDVI చరిత్రను క్షణాల్లో ధృవీకరించండి.',
    primaryCtaEn: 'Inspect Farm Passport & Credit',
    primaryCtaTe: 'ఫార్మ్ పాస్‌పోర్ట్ పరిశీలించండి',
    primaryHref: '#platform',
  },
  investor: {
    labelEn: 'Investor & Partner',
    labelTe: 'ఇన్వెస్టర్ & భాగస్వామి',
    icon: TrendingUp,
    headlineEn: 'The Operating System for Rural Acreage & Embedded Agrifintech.',
    headlineTe: 'భారతీయ గ్రామీణ వ్యవసాయానికి ఆపరేటింగ్ సిస్టమ్ + ఫిన్‌టెక్ మౌలిక వసతులు.',
    kickerEn: '3.4x–4.2x Fintech Take Rate · 280 Farms/Cluster · Zero Title Alienation.',
    kickerTe: '3.4x–4.2x ఫిన్‌టెక్ టేక్-రేట్ · 280 రైతు క్లస్టర్లు · భూమి యాజమాన్య భద్రత.',
    subtextEn:
      'Four compounding cashflows on every pooled acre: precision crop margin, elevated agrivoltaic solar, 10 km micro-cold WHR arbitrage, and T+0 B2B UPI escrow.',
    subtextTe:
      'ప్రతి ఎకరాలో నాలుగు ఆదాయ వనరులు: ఆధునిక పంట దిగుబడి, సోలార్ శక్తి, కోల్డ్-స్టోర్ ఆర్బిట్రేజ్ మరియు డిజిటల్ B2B ఎస్క్రో.',
    primaryCtaEn: 'Open Investor Data Room',
    primaryCtaTe: 'ఇన్వెస్టర్ డేటా రూమ్ తెరవండి',
    primaryHref: '/investors',
  },
};

export default function HeroSection() {
  const [persona, setPersona] = useState<PersonaKey>('farmer');
  const { lang } = useRiceOs();
  const isTe = lang === 'te';
  const active = PERSONA_MODES[persona];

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
          <span>
            {isTe
              ? '15 ICAR జోన్లు · భారత వ్యవసాయ విప్లవ OS · రైతు చేతికే అసలైన మండి & ఫిన్‌టెక్ బలం'
              : 'All 15 ICAR Agro-Climatic Zones · Revolutionizing Indian Agriculture · Zero Middleman Blindness'}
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

        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white drop-shadow-sm sm:text-5xl sm:leading-[1.08]">
          {isTe ? active.headlineTe : active.headlineEn}
        </h1>

        <p className="mx-auto mt-3 inline-block rounded-lg border border-amber-300/25 bg-black/45 px-3.5 py-1 font-mono text-xs font-semibold tracking-wide text-amber-200 backdrop-blur-sm sm:text-sm">
          {isTe ? active.kickerTe : active.kickerEn}
        </p>

        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-100 sm:text-base">
          {isTe ? active.subtextTe : active.subtextEn}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Button
            asChild
            size="lg"
            className="h-11 rounded-lg bg-[#DF9F26] px-6 text-sm font-semibold text-slate-950 shadow-md transition-colors hover:bg-amber-400"
          >
            <Link href={active.primaryHref}>
              {isTe ? active.primaryCtaTe : active.primaryCtaEn}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-11 rounded-lg border-emerald-300/45 bg-emerald-950/70 px-5 text-sm font-semibold text-emerald-200 backdrop-blur-md transition-colors hover:bg-emerald-900/90 hover:text-white"
          >
            <Link href="/app">{isTe ? 'పాకెట్ సూపర్-యాప్ డెమో' : 'Mobile SuperApp & B2B'}</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-11 rounded-lg border-amber-300/40 bg-emerald-950/60 px-5 text-sm font-semibold text-amber-200 backdrop-blur-md transition-colors hover:bg-emerald-900/80 hover:text-white"
          >
            <Link href="/investors">{isTe ? 'ఇన్వెస్టర్ డేటా రూమ్' : 'Investor Data Room'}</Link>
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
