'use client';

import { MapPin, ShieldCheck, Cpu, Truck, Network } from 'lucide-react';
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
      </div>
    </section>
  );
}
