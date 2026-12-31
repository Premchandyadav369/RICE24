'use client';

import { Compass, Cpu, ShieldCheck, Globe2, ArrowUpRight } from 'lucide-react';
import { ALL_PLOT_HUBS, useRiceOs } from '@/context/rice-os-context';

const DESIGN_PILLARS = [
  {
    tag: '01 · Precision Over Folklore',
    title: 'Grounded in Satellite, Soil & FAO-56 Physics',
    desc: 'Every recommendation—from Penman-Monteith drip minutes to NPK bio-dosing—computes directly from plot pH, NASA POWER irradiance, and Sentinel-2 vigor.',
    icon: Compass,
  },
  {
    tag: '02 · Zero-Latency Rural Ergonomics',
    title: 'Offline-First PWA, Tabular Clarity & Voice',
    desc: 'Built for bright-sunlight field use with high-contrast typography, 44px touch targets, Ctrl+K quick jump, and local-language voice advisories.',
    icon: Cpu,
  },
  {
    tag: '03 · Anti-Distress Economics',
    title: 'Micro-Cold Arbitrage & T+0 B2B Settlement',
    desc: 'We eliminate forced farm-gate dumping by pairing modular micro-cold rooms with QR-verified APEDA/e-NAM lots and 70% WHR credit.',
    icon: ShieldCheck,
  },
];

export default function DesignPhilosophySection() {
  const { lang } = useRiceOs();
  const isTe = lang === 'te';

  const jumpToHub = (hubId: string) => {
    window.dispatchEvent(new CustomEvent('rice:switch-plot', { detail: hubId }));
    document.getElementById('platform')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="design-philosophy" className="border-t border-amber-200/60 bg-[#FAF8F2] py-16 sm:py-20">
      <div key={lang} className="rice-lang-fade mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-900">
            <Globe2 className="h-3.5 w-3.5 text-emerald-700" />
            {isTe ? 'డిజైన్ తత్వం & ఆల్-ఇండియా కవరేజ్' : 'Design Philosophy & Pan-India Coverage'}
          </div>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            {isTe
              ? 'పాలంటిర్ స్థాయి సాంకేతికత. భారతీయ మట్టిపై ఆధారితం.'
              : 'Engineered like Palantir. Grounded in Indian soil.'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            {isTe
              ? `${ALL_PLOT_HUBS.length} వ్యవసాయ కేంద్రాలు, 26 OS వర్క్‌స్పేస్‌లు మరియు భారతదేశంలోని ఏ గ్రామంలోనైనా శాటిలైట్ ప్లాటింగ్ సౌకర్యంతో రూపొందించబడింది.`
              : `Every surface in RICE is engineered around three non-negotiable principles across ${ALL_PLOT_HUBS.length} agro-climatic hubs, 26 OS workspaces, and unrestricted live satellite/PIN parcel plotting across India.`}
          </p>
        </div>

        {/* 3 Design Philosophy Pillars */}
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {DESIGN_PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.tag}
                className="rice-card-elevated rounded-xl border border-slate-200 bg-white p-6 shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
                    {p.tag}
                  </span>
                  <Icon className="h-4 w-4 text-slate-600" />
                </div>
                <h3 className="mt-3 text-base font-semibold text-slate-950">{p.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-700">{p.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Interactive 24-Hub Pan-India Quick Switcher Grid */}
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-950">
                Click any Hub &amp; Crop to load it live across all 26 OS Workspaces
              </h3>
              <p className="mt-0.5 text-xs text-slate-700">
                Deep South India (AP, TG, TN, KA, KL) + West, North, Central, East &amp; North-East India
              </p>
            </div>
            <span className="rounded bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700">
              {ALL_PLOT_HUBS.length} Hubs · All-India PIN Plotting
            </span>
          </div>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {ALL_PLOT_HUBS.map((item) => (
              <button
                key={item.hubId}
                type="button"
                onClick={() => jumpToHub(item.hubId)}
                className="group flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-left transition-colors hover:border-emerald-400 hover:bg-emerald-50/60"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-900">{item.hubName}</div>
                  <div className="mt-0.5 text-[11px] text-slate-600">
                    <span className="font-medium text-emerald-800">{item.crop}</span> · {item.soilType}
                  </div>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-600 transition-colors group-hover:text-emerald-700" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
