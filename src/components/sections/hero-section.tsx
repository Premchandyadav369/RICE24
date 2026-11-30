'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Droplets, MapPin, Sprout, TrendingUp } from 'lucide-react';

interface ProvingPlot {
  id: string;
  mandal: string;
  crop: string;
  variety: string;
  areaAcres: number;
  stage: string;
  ndvi: string;
  ndviDelta: string;
  soilPh: string;
  moisture: string;
  rain48h: string;
  mandiPrice: string;
  advisory: string;
}

const PROVING_PLOTS: ProvingPlot[] = [
  {
    id: 'CHT-0281',
    mandal: 'Madanapalle',
    crop: 'Tomato',
    variety: 'Hybrid Sivam',
    areaAcres: 2.4,
    stage: 'Flowering',
    ndvi: '0.82',
    ndviDelta: '+7.9% vs 14d ago',
    soilPh: '6.8',
    moisture: '61%',
    rain48h: '19 mm',
    mandiPrice: '₹3,200 / q',
    advisory: 'Delay drip irrigation for 24h; expected rainfall covers root-zone ETc demand.',
  },
  {
    id: 'CHT-0104',
    mandal: 'Bangarupalem',
    crop: 'Mango',
    variety: 'Banganapalli',
    areaAcres: 5.2,
    stage: 'Vegetative flush',
    ndvi: '0.86',
    ndviDelta: '+3.2% vs 14d ago',
    soilPh: '6.5',
    moisture: '68%',
    rain48h: '12 mm',
    mandiPrice: '₹4,850 / q',
    advisory: 'Canopy vigor stable. Apply Trichoderma viride soil drench around feeder roots.',
  },
  {
    id: 'CHT-0351',
    mandal: 'Palamaner',
    crop: 'Groundnut',
    variety: 'Kadiri-6',
    areaAcres: 3.8,
    stage: 'Pod formation',
    ndvi: '0.68',
    ndviDelta: '-4.1% vs 14d ago',
    soilPh: '6.3',
    moisture: '48%',
    rain48h: '6 mm',
    mandiPrice: '₹6,420 / q',
    advisory: 'Mild moisture deficit detected. Schedule 20 mm supplementary irrigation at dawn.',
  },
  {
    id: 'CHT-0410',
    mandal: 'Chittoor East',
    crop: 'Paddy',
    variety: 'Sona Masoori',
    areaAcres: 4.0,
    stage: 'Tillering',
    ndvi: '0.79',
    ndviDelta: '+6.4% vs 14d ago',
    soilPh: '7.1',
    moisture: '84%',
    rain48h: '22 mm',
    mandiPrice: '₹2,640 / q',
    advisory: 'Standing water depth sufficient at 3 cm. Hold nitrogen top-dressing until rain clears.',
  },
];

export default function HeroSection() {
  const [selectedId, setSelectedId] = useState<string>(PROVING_PLOTS[0].id);
  const activePlot = PROVING_PLOTS.find((p) => p.id === selectedId) ?? PROVING_PLOTS[0];

  return (
    <section className="relative border-b border-border bg-background py-14 md:py-20">
      <div className="container mx-auto max-w-7xl px-4 md:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left: Calm editorial copy */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
              <span>RICE — Revolution In Cultivating Excellence</span>
            </div>

            <h1 className="mt-5 font-serif text-4xl leading-[1.06] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Precision agronomy and market clarity for every Indian acre.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
              RICE connects practitioner-grounded soil, water, and IPM decision protocols with micro-warehousing and live mandi net-realization pricing—built specifically for smallholder farmers across Bharat.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="rounded-lg bg-primary px-6 text-primary-foreground hover:bg-primary/90">
                <Link href="#workbench">
                  Open Field Workbench
                  <ArrowRight className="ml-2 h-4 w-4 stroke-[1.5]" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-lg border-border bg-card px-6 text-foreground hover:bg-secondary">
                <Link href="#marketplace">Explore Mandi Index</Link>
              </Button>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-border pt-6">
              <div>
                <div className="font-mono text-2xl font-medium text-foreground tabular-nums">49</div>
                <div className="mt-0.5 text-xs text-muted-foreground">s4ag agronomy protocols</div>
              </div>
              <div>
                <div className="font-mono text-2xl font-medium text-foreground tabular-nums">6</div>
                <div className="mt-0.5 text-xs text-muted-foreground">APMC mandis tracked</div>
              </div>
              <div>
                <div className="font-mono text-2xl font-medium text-foreground tabular-nums">22% → 4%</div>
                <div className="mt-0.5 text-xs text-muted-foreground">Post-harvest loss target</div>
              </div>
            </div>
          </div>

          {/* Right: One bright product moment — Interactive Field Intelligence Card */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm md:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <div>
                  <div className="text-xs font-medium text-muted-foreground">Chittoor Proving Ground</div>
                  <div className="mt-0.5 text-base font-semibold text-foreground">
                    Live Plot Telemetry
                  </div>
                </div>
                <div className="font-mono text-xs text-muted-foreground tabular-nums">
                  Plot #{activePlot.id}
                </div>
              </div>

              {/* Plot Selector */}
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {PROVING_PLOTS.map((plot) => {
                  const isActive = plot.id === activePlot.id;
                  return (
                    <button
                      key={plot.id}
                      type="button"
                      onClick={() => setSelectedId(plot.id)}
                      className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                        isActive
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-background/60 text-foreground hover:bg-secondary'
                      }`}
                    >
                      <div className="text-xs font-medium">{plot.mandal}</div>
                      <div className={`text-[11px] ${isActive ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                        {plot.crop}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Plot Details */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-secondary/70 px-4 py-3 text-xs">
                <div className="flex items-center gap-2 text-foreground">
                  <MapPin className="h-4 w-4 stroke-[1.5] text-primary" />
                  <span className="font-medium">{activePlot.mandal} Mandal</span>
                  <span className="text-muted-foreground">· {activePlot.areaAcres} acres</span>
                </div>
                <div className="flex items-center gap-2 text-foreground">
                  <Sprout className="h-4 w-4 stroke-[1.5] text-primary" />
                  <span>
                    {activePlot.crop} ({activePlot.variety}) · {activePlot.stage}
                  </span>
                </div>
              </div>

              {/* 4 Key Metrics */}
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-border p-3">
                  <div className="text-xs text-muted-foreground">NDVI Index</div>
                  <div className="mt-1 font-mono text-xl font-medium text-foreground tabular-nums">
                    {activePlot.ndvi}
                  </div>
                  <div className="mt-0.5 text-[11px] text-emerald-700">{activePlot.ndviDelta}</div>
                </div>
                <div className="rounded-xl border border-border p-3">
                  <div className="text-xs text-muted-foreground">Soil Moisture</div>
                  <div className="mt-1 font-mono text-xl font-medium text-foreground tabular-nums">
                    {activePlot.moisture}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">pH {activePlot.soilPh}</div>
                </div>
                <div className="rounded-xl border border-border p-3">
                  <div className="text-xs text-muted-foreground">48h Rain</div>
                  <div className="mt-1 font-mono text-xl font-medium text-foreground tabular-nums">
                    {activePlot.rain48h}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">IMD + ECMWF</div>
                </div>
                <div className="rounded-xl border border-border p-3">
                  <div className="text-xs text-muted-foreground">Mandi Modal</div>
                  <div className="mt-1 font-mono text-xl font-medium text-accent tabular-nums">
                    {activePlot.mandiPrice}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">e-NAM ref</div>
                </div>
              </div>

              {/* Actionable Field Decision */}
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
                <Droplets className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-primary" />
                <div className="text-sm leading-relaxed text-foreground">
                  <span className="font-semibold">Today’s field advisory: </span>
                  {activePlot.advisory}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                <span>Sentinel-2 L2A & local soil test calibrated</span>
                <Link
                  href="#workbench"
                  className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                >
                  <span>Run your own plot in Workbench</span>
                  <TrendingUp className="h-3.5 w-3.5 stroke-[1.5]" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
