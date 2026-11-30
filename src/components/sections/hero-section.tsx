'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-white py-20 sm:py-28">
      {/* Subtle linear dot/grid background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          maskImage: 'radial-gradient(ellipse 70% 65% at 50% 35%, #000 60%, transparent 100%)',
        }}
      />

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-xs font-medium text-slate-600">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
          <span>RICE Bharat · Live across 12 Indian Agro-Climatic Hubs</span>
        </div>

        <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-900 sm:text-6xl sm:leading-[1.08]">
          The operating system for Indian smallholder agriculture.
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
          RICE turns live satellite, weather, and mandi data into profitable field decisions, local micro-storage, and direct T+0 B2B payouts.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button
            asChild
            size="lg"
            className="h-11 rounded-lg bg-[#0F5132] px-6 text-sm font-medium text-white shadow-sm hover:bg-[#0B3D26]"
          >
            <Link href="#platform">
              Explore Live Platform
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-11 rounded-lg border-slate-200 bg-white px-6 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Link href="#pilot">Book a District Pilot</Link>
          </Button>
        </div>

        {/* Clean YC metric bar */}
        <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-6 border-t border-slate-200/80 pt-8 sm:grid-cols-4">
          <div>
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">12</div>
            <div className="mt-1 text-xs text-slate-500">Live Open-Meteo Hubs</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">49</div>
            <div className="mt-1 text-xs text-slate-500">s4ag Field Protocols</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">4%</div>
            <div className="mt-1 text-xs text-slate-500">Cold-Store Loss Cap</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">T+0</div>
            <div className="mt-1 text-xs text-slate-500">Direct UPI Settlement</div>
          </div>
        </div>
      </div>
    </section>
  );
}
