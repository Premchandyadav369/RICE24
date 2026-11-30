'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-slate-900/10 bg-[#091912] py-20 text-white sm:py-28">
      {/* Uploaded Agricultural Field Background */}
      <img
        src="/images/hero-field.jpg"
        alt="Sunlit green crop rows across Indian farmland"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />
      {/* Calibrated readability scrim */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#06140E]/75 via-[#06140E]/60 to-[#06140E]/85" />

      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/35 px-3.5 py-1 text-xs font-medium text-emerald-100 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span>RICE Bharat · Live across 16 Indian Agro-Climatic Hubs</span>
        </div>

        <h1 className="mt-6 text-4xl font-semibold tracking-tight text-white drop-shadow-sm sm:text-6xl sm:leading-[1.08]">
          The operating system for Indian smallholder agriculture.
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-200 sm:text-lg">
          RICE turns live satellite, weather, and mandi data into profitable field decisions, local micro-storage, and direct T+0 B2B payouts.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button
            asChild
            size="lg"
            className="h-11 rounded-lg bg-white px-6 text-sm font-semibold text-[#091912] shadow-md hover:bg-zinc-100"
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
            className="h-11 rounded-lg border-white/30 bg-black/30 px-6 text-sm font-medium text-white backdrop-blur-md hover:bg-white/15 hover:text-white"
          >
            <Link href="#pilot">Book a District Pilot</Link>
          </Button>
        </div>

        {/* Clean YC metric bar */}
        <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-6 rounded-2xl border border-white/15 bg-black/35 p-6 backdrop-blur-md sm:grid-cols-4">
          <div>
            <div className="font-mono text-2xl font-semibold text-white tabular-nums">16</div>
            <div className="mt-1 text-xs text-zinc-300">Live Open-Meteo Hubs</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold text-white tabular-nums">49</div>
            <div className="mt-1 text-xs text-zinc-300">s4ag Field Protocols</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold text-white tabular-nums">4%</div>
            <div className="mt-1 text-xs text-zinc-300">Cold-Store Loss Cap</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold text-white tabular-nums">T+0</div>
            <div className="mt-1 text-xs text-zinc-300">Direct UPI Settlement</div>
          </div>
        </div>
      </div>
    </section>
  );
}
