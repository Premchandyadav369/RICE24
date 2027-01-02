'use client';

import { MapPin, ShieldCheck, Cpu, Truck, Network, GraduationCap, FlaskConical } from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';

interface FounderProfile {
  initials: string;
  name: string;
  role: string;
  focusTag: string;
  pillar: string;
  description: string;
  icon: typeof Cpu;
  accentBg: string;
  accentText: string;
}

const FOUNDERS: FounderProfile[] = [
  {
    initials: 'VP',
    name: 'V C Premchand Yadav',
    role: 'Founder & CEO',
    focusTag: 'Product, AI & Agri-OS Architecture',
    pillar: 'Palantir Ontology · Digital Twin · Product Strategy',
    description:
      'Leads RICE’s end-to-end Agri-OS architecture, uniting satellite/weather telemetry, s4ag agronomy intelligence, and direct farmer-to-buyer settlement workflows.',
    icon: Cpu,
    accentBg: 'bg-[#0A3B1E]',
    accentText: 'text-amber-300',
  },
  {
    initials: 'PK',
    name: 'P R Kiran Kumar Reddy',
    role: 'Co-Founder & COO',
    focusTag: 'Field Operations, FPOs & Cold-Chain',
    pillar: 'Micro-Storage Hubs · OSRM Logistics · CHC Execution',
    description:
      'Directs multi-state cluster rollouts across Indo-Gangetic, Deccan, Western & Southern belts—managing FPO hubs, solar cold utilization, and reliable pickup dispatch.',
    icon: Truck,
    accentBg: 'bg-sky-900',
    accentText: 'text-sky-200',
  },
  {
    initials: 'KS',
    name: 'Kurapati SriHarshaVardhan',
    role: 'Co-Founder',
    focusTag: 'Market Linkages & Growth Infrastructure',
    pillar: 'B2B Offtake · Mandi Network · Institutional Partnerships',
    description:
      'Drives B2B buyer corridors, e-NAM/APMC realization benchmarks, and institutional partnerships across input networks, agronomy bodies, and credit desks.',
    icon: Network,
    accentBg: 'bg-slate-900',
    accentText: 'text-emerald-300',
  },
];

export default function TeamSection() {
  const { lang } = useRiceOs();
  const isTe = lang === 'te';

  return (
    <section id="team" className="border-t border-slate-200 bg-[#FAF8F2]/60 py-16 sm:py-24">
      <div key={lang} className="rice-lang-fade mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-900">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
              {isTe ? 'నాయకత్వం & వ్యవస్థాపక బృందం' : 'Leadership & Founding Team'}
            </div>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              {isTe
                ? 'క్షేత్ర స్థాయి అనుభవం & సాంకేతిక నిపుణులచే నిర్మించబడింది.'
                : 'Built from the field outward by operators & engineers.'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {isTe
                ? 'భారతదేశంలోని అన్ని ప్రధాన వ్యవసాయ క్లస్టర్లలో చిన్న రైతుల సాగును శాస్త్రీయ, సోలార్ మరియు లాభదాయక వ్యవస్థగా మార్చడమే మా లక్ష్యం.'
                : 'Scaling from our South India proving ground across Maharashtra, Punjab, MP, Gujarat, Bihar & Assam—turning smallholder farming into predictable, data-backed enterprise infrastructure.'}
            </p>
          </div>

          <div className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-amber-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-700">
            <MapPin className="h-3.5 w-3.5 text-emerald-700" />
            <span>{isTe ? 'ఆల్-ఇండియా: 15 ICAR జోన్లు' : 'Pan-India Ops • Launch Lab: AP'}</span>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {FOUNDERS.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.name}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/50 p-6 transition-colors hover:border-emerald-300 hover:bg-white"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-bold tracking-tight shadow-xs ${f.accentBg} ${f.accentText}`}
                    >
                      {f.initials}
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-700">
                      <Icon className="h-3 w-3 text-emerald-700" />
                      {f.role}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-semibold tracking-tight text-slate-950">
                    {f.name}
                  </h3>
                  <div className="mt-0.5 text-xs font-medium text-emerald-800">{f.focusTag}</div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-600">{f.description}</p>
                </div>

                <div className="mt-5 border-t border-slate-200/80 pt-3 font-mono text-[10px] font-medium uppercase tracking-wider text-slate-500">
                  {f.pillar}
                </div>
              </div>
            );
          })}
        </div>

        {/* Faculty Mentor & Scientific Advisor Card */}
        <div className="mt-8 rounded-2xl border border-amber-200/90 bg-white p-6 sm:p-7 shadow-xs">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A3B1E] to-emerald-800 font-mono text-base font-bold text-amber-300 shadow-sm">
                RS
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-900">
                    <GraduationCap className="h-3 w-3 text-amber-700" />
                    {isTe ? 'ఫ్యాకల్టీ మెంటర్ & శాస్త్రీయ సలహాదారు' : 'Faculty Mentor & Scientific Advisor'}
                  </span>
                  <span className="font-mono text-[11px] font-medium text-slate-500">
                    VIT-AP University · Amaravati / Vijayawada, AP
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950">
                  Dr. Rajarshi Sarkar
                </h3>
                <div className="text-xs font-semibold text-emerald-800">
                  {isTe
                    ? 'అసోసియేట్ ప్రొఫెసర్, రసాయన శాస్త్ర విభాగం (SAS), VIT-AP విశ్వవిద్యాలయం'
                    : 'Associate Professor, Department of Chemistry · School of Advanced Sciences (SAS), VIT-AP University'}
                </div>
                <p className="mt-2 max-w-3xl text-xs sm:text-sm leading-relaxed text-slate-600">
                  {isTe
                    ? 'యూనివర్సిటీ ఆఫ్ అక్రోన్ (USA) నుండి కెమిస్ట్రీలో Ph.D., ప్రెసిడెన్సీ యూనివర్సిటీ నుండి M.Sc., మరియు సుప్రామాలిక్యులర్ కెమిస్ట్రీ, ఫంక్షనల్ మెటీరియల్స్, ఆర్గానిక్ క్యాటాలిసిస్ & కెమికల్ సెన్సింగ్ నిపుణులు — RICE మట్టి రసాయన శాస్త్రం, బయో-ఫార్ములేషన్లు మరియు సెన్సింగ్ ప్రమాణాలకు మార్గదర్శకత్వం వహిస్తున్నారు.'
                    : 'Ph.D. in Chemistry (The University of Akron, Ohio, USA) and M.Sc. (Presidency University, Kolkata), with prior faculty & SERB-NPDF experience at NMIMS and Jadavpur University. Advises RICE on supramolecular functional materials, organic catalysis, chemical sensing protocols, and scientific rigor across soil & bio-input formulations.'}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-col items-start lg:items-end gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 font-mono text-[11px] font-semibold text-emerald-900">
                <FlaskConical className="h-3.5 w-3.5 text-emerald-700" />
                <span>Chemistry · Sensing · Functional Materials</span>
              </div>
              <a
                href="https://www.google.com/search?kgmid=%2Fg%2F11f0z5ymnl&q=rajarshi+sarkar+vitap+faculty+rajarshi+sarkar"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[11px] font-semibold text-sky-800 hover:underline"
              >
                Academic &amp; Faculty Profile ↗
              </a>
            </div>
          </div>
        </div>

        {/* Institutional Validation & Active Pilot Gate (100% Transparent Traction Ledger) */}
        <div className="mt-6 grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 md:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-[#FAF8F2] p-4">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              Startup Pitches &amp; Executive Reviews
            </div>
            <div className="mt-1.5 text-sm font-bold text-slate-950">
              Multiple Startup Pitch Wins + Leadership Reviews
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {isTe
                ? 'పలు స్టార్టప్ పిచ్ పోటీల్లో విజయాలు; గోపాల్ శర్మ (COO, PhysicsWallah) కు పిచ్ & తెలంగాణ ప్రభుత్వ సీనియర్ IAS అధికారి జయేష్ రంజన్ గారితో పాలసీ సమన్వయ చర్చలు.'
                : 'Winner across multiple startup pitch competitions; pitched architecture directly to Gopal Sharma (COO, PhysicsWallah) and met Jayesh Ranjan (IAS, Govt. of Telangana) on state agri-DPI alignment.'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-[#FAF8F2] p-4">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-indigo-800">
              Verified Technical Infrastructure
            </div>
            <div className="mt-1.5 text-sm font-bold text-slate-950">
              68-Tool Open MCP + IBM Heron r2 QPU Run
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {isTe
                ? '214 ఆఫ్‌లైన్ పైథాన్ పరీక్షలు, 15/15 AgriBench, మరియు నిజమైన IBM Heron r2 QPU (ibm_kingston 156q) 2,048-షాట్ పంట ఆప్టిమైజేషన్ పూర్తి.'
                : '214/214 offline pytest checks, 15/15 AgriBench accuracy, live ap-south-1 Supabase AES-256-GCM auth, and verified 12-qubit QAOA run on IBM Heron r2 (ibm_kingston).'}
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-900">
              Active Field Gate (Transparent Next Milestone)
            </div>
            <div className="mt-1.5 text-sm font-bold text-slate-950">
              10 Audited Grower P&amp;Ls + First 30–50 Ac FPO LOI
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              {isTe
                ? 'ప్రస్తుతం ఫీల్డ్ ట్రాక్షన్ ముందు దశ: రాబోయే సీజన్ కోసం ఆంధ్రప్రదేశ్ / తెలంగాణ FPO లతో 30–50 ఎకరాల పైలట్ LOI లను ఖరారు చేస్తున్నాము.'
                : 'Pre-pilot commercial transparency: currently logging 10 line-item farmer cost ledgers and formalizing initial 30–50 acre non-dilutive FPO pilot MOUs in Andhra Pradesh & Telangana.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
