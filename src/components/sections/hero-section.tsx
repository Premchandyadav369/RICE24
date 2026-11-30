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
      {/* Calibrated green-blue readability scrim */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#06281B]/80 via-[#071E26]/65 to-[#06140E]/85" />

      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-950/50 px-3.5 py-1 text-xs font-medium text-sky-100 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span>Palamaner &amp; Chittoor Proving Ground · 24 Pan-India Hubs Live</span>
        </div>

        <h1 className="mt-6 text-4xl font-semibold tracking-tight text-white drop-shadow-sm sm:text-6xl sm:leading-[1.08]">
          The operating system for Indian smallholder agriculture.
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-sky-50/90 sm:text-lg">
          RICE turns live satellite, weather, and mandi data into profitable field decisions, local micro-storage, and direct T+0 B2B payouts.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button
            asChild
            size="lg"
            className="h-11 rounded-lg bg-emerald-600 px-6 text-sm font-semibold text-white shadow-md hover:bg-emerald-500"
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
            className="h-11 rounded-lg border-sky-300/40 bg-sky-950/45 px-6 text-sm font-medium text-sky-50 backdrop-blur-md hover:bg-sky-900/60 hover:text-white"
          >
            <Link href="#pilot">Book a District Pilot</Link>
          </Button>
        </div>

        {/* Clean YC metric bar */}
        <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-6 rounded-2xl border border-white/15 bg-black/35 p-6 backdrop-blur-md sm:grid-cols-4">
          <div>
            <div className="font-mono text-2xl font-semibold text-white tabular-nums">24+</div>
            <div className="mt-1 text-xs text-zinc-300">All-India + PIN Coverage</div>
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
