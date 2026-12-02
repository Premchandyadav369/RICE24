'use client';

import { Compass, Cpu, ShieldCheck, Globe2, ArrowUpRight } from 'lucide-react';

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

const REGIONAL_CROPS_MATRIX = [
  { hubId: 'palamaner', hub: 'Palamaner, AP', crop: 'Tomato', soil: 'Red Sandy Loam', tag: 'Proving Ground' },
  { hubId: 'madanapalle', hub: 'Madanapalle, AP', crop: 'Tomato', soil: 'Red Sandy Loam', tag: 'Asia Tomato Hub' },
  { hubId: 'chittoor', hub: 'Chittoor, AP', crop: 'Mango', soil: 'Red Loam', tag: 'Export Pulp' },
  { hubId: 'guntur', hub: 'Guntur, AP', crop: 'Red Chilli', soil: 'Black Vertisol', tag: 'Spice Corridor' },
  { hubId: 'nizamabad', hub: 'Nizamabad, TG', crop: 'Turmeric', soil: 'Red Loam', tag: 'GI Curcumin' },
  { hubId: 'warangal', hub: 'Warangal, TG', crop: 'Cotton', soil: 'Deep Black Soil', tag: 'FPO Cluster' },
  { hubId: 'thanjavur', hub: 'Thanjavur, TN', crop: 'Paddy', soil: 'Cauvery Alluvial', tag: 'Delta Rice Bowl' },
  { hubId: 'erode', hub: 'Erode, TN', crop: 'Banana', soil: 'Calcareous Loam', tag: 'Cold-Chain' },
  { hubId: 'pollachi', hub: 'Pollachi, TN', crop: 'Coconut', soil: 'Sandy Red Loam', tag: 'Tender & Copra' },
  { hubId: 'kolar', hub: 'Kolar, KA', crop: 'Potato', soil: 'Lateritic Loam', tag: 'Processing Grade' },
  { hubId: 'chikmagalur', hub: 'Chikmagalur, KA', crop: 'Arabica Coffee', soil: 'Forest Humus', tag: 'Shade-Grown' },
  { hubId: 'wayanad', hub: 'Wayanad, KL', crop: 'Black Pepper', soil: 'Forest Laterite', tag: 'High-Value Spice' },
  { hubId: 'nashik', hub: 'Nashik, MH', crop: 'Onion', soil: 'Basaltic Black', tag: 'Storage Arbitrage' },
  { hubId: 'ludhiana', hub: 'Ludhiana, PB', crop: 'Wheat', soil: 'Alluvial Loam', tag: 'AWD / Zero-Till' },
];

export default function DesignPhilosophySection() {
  const jumpToHub = (hubId: string) => {
    window.dispatchEvent(new CustomEvent('rice:switch-plot', { detail: hubId }));
    document.getElementById('platform')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="design-philosophy" className="border-t border-slate-200 bg-slate-50/70 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-900">
            <Globe2 className="h-3.5 w-3.5 text-emerald-700" />
            Design Philosophy &amp; Pan-India Coverage
          </div>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            Engineered like Palantir. Grounded in Indian soil.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Every surface in RICE is built around three non-negotiable engineering principles and calibrated across 14 agro-climatic hubs and 12+ major crops.
          </p>
        </div>

        {/* 3 Design Philosophy Pillars */}
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {DESIGN_PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.tag}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                    {p.tag}
                  </span>
                  <Icon className="h-4 w-4 text-slate-400" />
                </div>
                <h3 className="mt-3 text-base font-semibold text-slate-950">{p.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{p.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Interactive 14-Hub / 12-Crop Quick Switcher Grid */}
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-950">
                Click any Hub &amp; Crop to load it live across all 15 OS Workspaces
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Deep South India coverage (AP, TG, TN, KA, KL) + Pan-India corridors (MH, PB)
              </p>
            </div>
            <span className="rounded bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700">
              14 Hubs · 12+ Crops Live
            </span>
          </div>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {REGIONAL_CROPS_MATRIX.map((item) => (
              <button
                key={item.hubId}
                type="button"
                onClick={() => jumpToHub(item.hubId)}
                className="group flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-left transition-colors hover:border-emerald-400 hover:bg-emerald-50/60"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-900">{item.hub}</div>
                  <div className="mt-0.5 text-[11px] text-slate-600">
                    <span className="font-medium text-emerald-800">{item.crop}</span> · {item.soil}
                  </div>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-colors group-hover:text-emerald-700" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
