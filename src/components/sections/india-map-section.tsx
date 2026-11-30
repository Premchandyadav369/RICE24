'use client';

import dynamic from 'next/dynamic';

const IndiaPalantirMap = dynamic(() => import('./india-palantir-map'), {
  ssr: false,
  loading: () => (
    <section id="india-map" className="border-b border-border bg-[#07130E] py-16 text-zinc-300">
      <div className="container mx-auto max-w-7xl px-4 md:px-6">
        <div className="flex h-[520px] items-center justify-center rounded-2xl border border-zinc-800 bg-[#0A1912] font-mono text-xs text-zinc-400">
          Initializing All-India Leaflet Geospatial Engine...
        </div>
      </div>
    </section>
  ),
});

export default function IndiaMapSection() {
  return <IndiaPalantirMap />;
}
