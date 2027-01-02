'use client';

import Link from 'next/link';
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Cpu,
  Landmark,
  Layers,
  Sprout,
  Users,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';

interface StartupOfferCard {
  id: string;
  audience: string;
  pricingTag: string;
  accentBg: string;
  accentBorder: string;
  iconBg: string;
  iconColor: string;
  icon: typeof Sprout;
  headline: string;
  deliverables: string[];
  guarantee: string;
  ctaLabel: string;
  ctaHref: string;
}

const OFFER_CARDS: StartupOfferCard[] = [
  {
    id: 'offer-farmers',
    audience: 'For Farmers & Smallholders',
    pricingTag: '₹0 Core App Forever',
    accentBg: 'bg-emerald-50/60',
    accentBorder: 'border-emerald-200',
    iconBg: 'bg-emerald-100',
    iconColor: 'text-[#0A3B1E]',
    icon: Sprout,
    headline: '5-Language Field OS, Leaf AI & Instant Cold Liquidity',
    deliverables: [
      'FAO-56 ET₀ irrigation, rainfall spray windows & 06:00 AM WhatsApp voice briefs (EN, తె, हि, த, ಕ)',
      'Offline-ready PWA: Rear-Camera Leaf AI Doctor, Voice Khata P&L & Bank KCC CSV export',
      'Live pan-India AGMARKNET comparison, CHC drone/tractor booking & 10 km solar pre-cooler crates',
      '70% LTV credit via e-NWR / Cold-Crate TReDS bridge replacing 36% informal crop debt',
    ],
    guarantee: '100% Patta land title stays untouched with the farmer. Pay storage/credit only on harvest realization.',
    ctaLabel: 'Open Farmer App',
    ctaHref: '/app',
  },
  {
    id: 'offer-fpos',
    audience: 'For FPOs & Producer Collectives',
    pricingTag: '₹499–₹999 / acre SaaS',
    accentBg: 'bg-amber-50/60',
    accentBorder: 'border-amber-200',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-900',
    icon: Users,
    headline: 'Anti-Glut Sowing Coordination & Cluster Profit Engine',
    deliverables: [
      'Stackelberg anti-glut optimizer staggering 280+ farms across W0/W1/W2 windows to stop mandi crashes',
      'Bulk FCO fertilizer & bio-input indent pooling capturing 12%–18% wholesale factory rebates',
      'Shared 10 km solar cold vault & reefer routing reducing post-harvest spoilage from ~22% to ≤4%',
      'Automated NPCI DBT member ledger, clean-room water caps & transparent per-acre dividend audit',
    ],
    guarantee: 'Zero capex pilot onboarding for qualified 30–50 acre FPO blocks backed by baseline 12-month P&L audit.',
    ctaLabel: 'Request 30-Acre Pilot',
    ctaHref: '/#pilot',
  },
  {
    id: 'offer-b2b',
    audience: 'For B2B Buyers, Processors & Exporters',
    pricingTag: '1.5%–2.5% Direct Spread',
    accentBg: 'bg-sky-50/60',
    accentBorder: 'border-sky-200',
    iconBg: 'bg-sky-100',
    iconColor: 'text-sky-900',
    icon: Building2,
    headline: 'Traceable Zero-MRL Procurement with T+0 Settlement',
    deliverables: [
      'Broadcast programmable harvest RFQs straight onto verified farmer & FPO mobile screens',
      'CIB&RC Zero-MRL spray compliance logs + EU EUDR Dec-2020 polygon export (RFC 7946 GeoJSON)',
      'Origin-sealed cold transit weighbridge receipts, QR lot passports & GST E-Way bill automation',
      'Reliable multi-week supply fill-rates backed by 65% upside price-collar contracts',
    ],
    guarantee: 'Shrinkage-insured cold logistics + pre-assayed Grade-A quality before truck dispatch.',
    ctaLabel: 'Try B2B Terminal',
    ctaHref: '/app',
  },
  {
    id: 'offer-lenders-devs',
    audience: 'For Banks, NBFCs & Enterprise Agri-AI',
    pricingTag: '30 Free + 40 Pro MCP Tools',
    accentBg: 'bg-indigo-50/60',
    accentBorder: 'border-indigo-200',
    iconBg: 'bg-indigo-100',
    iconColor: 'text-indigo-900',
    icon: Cpu,
    headline: 'Underwriting Risk Feeds, 70-Tool MCP & Physics Simulators',
    deliverables: [
      'Real-time cold-crate collateral monitoring & KCC/WHR underwriting risk APIs (4.05x take-rate model)',
      '70 deterministic rice-mcp JSON-RPC 2.0 tools discoverable via /.well-known/mcp.json',
      '6 Multi-Physics & Bio-Economic Simulators (thermal cold pulldown, drip TDH, carbon & price Monte Carlo)',
      'OpenEnv 12-tick farm RL sandbox & AP AI Living Labs (28 RTGS APIs + Sovereign Voice gateway)',
    ],
    guarantee: 'Free open-core developer access (30 MCP tools); commercial SLA & Pro simulations for institutions.',
    ctaLabel: 'Explore MCP & Data Room',
    ctaHref: '/mcp',
  },
];

export function StartupOffersSection() {
  const { activePlot, lang } = useRiceOs();
  const isTe = lang === 'te';

  return (
    <section
      id="offers"
      className="scroll-mt-16 border-b border-emerald-100 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#0A3B1E]">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isTe
                  ? 'RICE స్టార్టప్ ఆఫర్లు · రైతులు, FPOలు, B2B కొనుగోలుదారులు & బ్యాంకుల కోసం'
                  : 'What RICE Offers as a Startup · Product, Infra & Pricing Clarity'}
              </span>
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              {isTe
                ? 'ప్రతి భాగస్వామికి స్పష్టమైన విలువ — రైతుకు ఉచిత యాప్ నుండి B2B మరియు బ్యాంక్ APIల వరకు.'
                : 'Built as a four-sided agritech operating stack — here is exactly what RICE delivers to each partner.'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {isTe
                ? `${activePlot.hubName} (${activePlot.crop}) మరియు భారతదేశంలోని 24 క్లస్టర్లలో ఒకే మౌలిక సదుపాయం ద్వారా నీరు, ఎరువులు, కోల్డ్-చైన్ మరియు డైరెక్ట్ అమ్మకాలను అనుసంధానిస్తుంది.`
                : `Active across ${activePlot.hubName} (${activePlot.crop}) and 24 regional hubs: software stays free for smallholders while RICE monetizes institutional B2B sourcing spreads, FPO SaaS, cold-chain utilization, and lender risk intelligence.`}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Link
              href="/investors"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-xs font-semibold text-slate-800 hover:bg-slate-100"
            >
              <Landmark className="h-3.5 w-3.5 text-[#0A3B1E]" aria-hidden="true" />
              <span>Unit Economics (4.05x)</span>
            </Link>
            <Link
              href="/app"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A3B1E] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#082d17]"
            >
              <span>Launch SuperApp</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {OFFER_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                className={`flex flex-col justify-between rounded-2xl border ${card.accentBorder} ${card.accentBg} p-6 shadow-xs transition-shadow hover:shadow-md`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.iconBg}`}>
                        <Icon className={`h-5 w-5 ${card.iconColor}`} aria-hidden="true" />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        {card.audience}
                      </span>
                    </div>
                    <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#0A3B1E]">
                      {card.pricingTag}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-bold tracking-tight text-slate-950">
                    {card.headline}
                  </h3>

                  <ul className="mt-3.5 space-y-2 text-xs leading-relaxed text-slate-700">
                    {card.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 flex flex-col gap-3 border-t border-slate-200/80 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[11px] font-medium text-slate-600">{card.guarantee}</p>
                  <Link
                    href={card.ctaHref}
                    className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0A3B1E]"
                  >
                    <span>{card.ctaLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default StartupOffersSection;
