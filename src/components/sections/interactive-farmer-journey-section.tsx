'use client';

import { useState } from 'react';
import {
  Smartphone,
  Sprout,
  Banknote,
  Warehouse,
  ShoppingCart,
  TrendingUp,
  CheckCircle2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface JourneyStage {
  step: string;
  title: string;
  channel: string;
  icon: LucideIcon;
  summary: string;
  fieldExample: string;
  outcomeMetric: string;
}

const STAGES: JourneyStage[] = [
  {
    step: '01',
    title: 'Vernacular Onboarding',
    channel: 'WhatsApp & Field Agent',
    icon: Smartphone,
    summary: 'Farmer registers via voice or WhatsApp in Telugu, Hindi, Tamil, or Kannada. Plot coordinates and soil card baseline are linked to a Digital Farm ID.',
    fieldExample: 'Plot #CHT-0281 · 2.4 acres in Madanapalle georeferenced in under 3 minutes.',
    outcomeMetric: 'Zero app literacy required',
  },
  {
    step: '02',
    title: 's4ag Crop & Soil Planning',
    channel: 'RICE Agronomy Engine',
    icon: Sprout,
    summary: 'Combines soil pH, organic carbon, 48h weather, and seasonal mandi outlook to recommend a resilient crop rotation and bio-amendment schedule.',
    fieldExample: 'Hybrid Tomato + Marigold border with Trichoderma seed treatment.',
    outcomeMetric: '-18% chemical input cost',
  },
  {
    step: '03',
    title: 'Input Credit & Bio-Delivery',
    channel: 'RICE Rural Center',
    icon: Banknote,
    summary: 'Verified seeds, Neem Cake, pheromone traps, and bio-fertilizers delivered to the farm gate on transparent seasonal credit via regulated NBFC partners.',
    fieldExample: '₹24,000 input kit disbursed with zero middleman markup.',
    outcomeMetric: '100% quality-verified inputs',
  },
  {
    step: '04',
    title: 'Micro-Storage & Grading',
    channel: 'Solar Cold Room',
    icon: Warehouse,
    summary: 'Instead of distress-selling at harvest peak, produce is pre-cooled and stored at a local RICE micro-warehouse within 10 km of the farm.',
    fieldExample: '60 quintals held for 21 days at ₹55/q/month, cutting spoilage from 22% to 4%.',
    outcomeMetric: '4% max post-harvest loss',
  },
  {
    step: '05',
    title: 'Direct B2B Matchmaking',
    channel: 'Mandi & Offtake Network',
    icon: ShoppingCart,
    summary: 'Net-realization engine compares APMC yards and institutional processors after deducting haulage, matching farmers directly with verified bulk buyers.',
    fieldExample: 'Matched with institutional processor at ₹3,200/q farmgate pickup.',
    outcomeMetric: '+19% net realization',
  },
  {
    step: '06',
    title: 'Instant Payout & Credit History',
    channel: 'UPI Settlement',
    icon: TrendingUp,
    summary: 'Direct T+0 UPI settlement at weighbridge. Verified harvest and repayment records build a portable credit passport for lower-interest expansion next season.',
    fieldExample: '₹1,78,500 settled directly; credit limit unlocked for Rabi pulse rotation.',
    outcomeMetric: 'T+0 transparent payout',
  },
];

export default function InteractiveFarmerJourneySection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = STAGES[activeIndex];

  return (
    <section id="interactive-journey" className="border-b border-border bg-background py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 md:px-6">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-primary">End-to-End Operating Loop</div>
          <h2 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
            From soil sample to T+0 payout.
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            Click any stage below to inspect how RICE connects agronomy, credit, storage, and market linkage into one continuous loop.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Left: 6 Stage Buttons */}
          <div className="grid gap-2 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isActive = idx === activeIndex;
              return (
                <button
                  key={stage.step}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`flex items-center gap-3.5 rounded-xl border p-3.5 text-left transition-colors ${
                    isActive
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-foreground hover:bg-secondary'
                  }`}
                >
                  <span
                    className={`font-mono text-xs font-medium ${
                      isActive ? 'text-primary-foreground/80' : 'text-muted-foreground'
                    }`}
                  >
                    {stage.step}
                  </span>
                  <Icon className="h-4 w-4 shrink-0 stroke-[1.5]" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{stage.title}</div>
                    <div
                      className={`truncate text-xs ${
                        isActive ? 'text-primary-foreground/80' : 'text-muted-foreground'
                      }`}
                    >
                      {stage.channel}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Active Stage Detail Panel */}
          <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 md:p-8 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background text-primary">
                    <current.icon className="h-5 w-5 stroke-[1.5]" />
                  </div>
                  <div>
                    <div className="font-mono text-xs text-muted-foreground">Stage {current.step} · {current.channel}</div>
                    <h3 className="text-xl font-semibold text-foreground">{current.title}</h3>
                  </div>
                </div>
              </div>

              <p className="mt-6 text-base leading-relaxed text-foreground">
                {current.summary}
              </p>

              <div className="mt-6 rounded-xl border border-border bg-background/60 p-4">
                <div className="text-xs font-medium text-muted-foreground">Field Example (Chittoor Pilot)</div>
                <div className="mt-1.5 text-sm font-medium text-foreground">{current.fieldExample}</div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
              <div className="flex items-center gap-2 text-sm font-medium text-primary">
                <CheckCircle2 className="h-4 w-4 stroke-[1.5]" />
                <span>{current.outcomeMetric}</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={activeIndex === 0}
                  onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                  className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((i) => (i + 1) % STAGES.length)}
                  className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                >
                  {activeIndex === STAGES.length - 1 ? 'Restart loop' : 'Next stage'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
