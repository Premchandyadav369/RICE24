'use client';

import { useState, useMemo, useEffect } from 'react';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useRiceOs } from '@/context/rice-os-context';
import {
  RotateCw,
  ShieldCheck,
  Sprout,
  Warehouse,
  IndianRupee,
  Lock,
  CheckCircle2,
  MapPin,
  Cpu,
} from 'lucide-react';

export function FlywheelAndMoatsSection() {
  const [activeIdx, setActiveIdx] = useState(0);

  const nodes = [
    {
      step: '01',
      title: 'Farmer Onboarding',
      metric: '3 min via WhatsApp',
      detail: 'Farmers join in Telugu, Hindi, Tamil, or Kannada using voice or mandal coordinators—creating a georeferenced plot polygon.',
    },
    {
      step: '02',
      title: 'Ground-Truth Telemetry',
      metric: '14d NASA + SoilGrids',
      detail: 'Each plot accumulates soil lab tests, root-zone moisture, elevation keylines, and seasonal crop-stage observations.',
    },
    {
      step: '03',
      title: 'Sharper s4ag Models',
      metric: '49 Agronomy Protocols',
      detail: 'More local observations calibrate our irrigation ET₀, biological IPM thresholds, and yield predictions per mandal.',
    },
  {
      step: '04',
      title: 'Targeted Net Uplift',
      metric: '+19% Target Income',
      detail: 'Designed to cut chemical spend by 28% and avoid harvest-peak price crashes using RICE micro-cold rooms and APMC routing.',
    },
    {
      step: '05',
      title: 'Storage & Credit Density',
      metric: '4% Max Spoilage',
      detail: 'Higher cluster density lowers cold-room energy per quintal and unlocks 11.5% p.a. NBFC Warehouse Receipt credit.',
    },
    {
      step: '06',
      title: 'Direct B2B Offtake',
      metric: 'T+0 UPI Settlement',
      detail: 'Verified Grade-A supply attracts institutional processors, bringing more FPOs and farmers into the RICE network.',
    },
  ];

  const active = nodes[activeIdx];

  return (
    <section id="flywheel" className="border-b border-emerald-100 bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0F5132]">
              <RotateCw className="h-3.5 w-3.5" />
              <span>Compounding Infrastructure Moat</span>
            </div>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              The RICE Data &amp; Physical Infrastructure Flywheel.
            </h2>
          </div>
          <div className="font-mono text-xs text-sky-700">Click any stage to inspect compounding loop</div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7 lg:grid-cols-3">
            {nodes.map((node, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={node.step}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-[#0F5132] bg-gradient-to-br from-[#0F5132] to-sky-800 text-white shadow-md'
                      : 'border-slate-200 bg-slate-50/70 text-slate-900 hover:border-emerald-300 hover:bg-emerald-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className={isSelected ? 'text-emerald-200' : 'text-slate-400'}>{node.step}</span>
                    <span className={isSelected ? 'text-sky-200' : 'text-sky-700'}>{node.metric}</span>
                  </div>
                  <div className="mt-4 text-sm font-semibold">{node.title}</div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/50 via-white to-sky-50/60 p-6 lg:col-span-5">
            <div>
              <div className="font-mono text-xs font-semibold text-sky-700">
                Stage {active.step} · {active.metric}
              </div>
              <h3 className="mt-2 text-2xl font-semibold text-slate-900">{active.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">{active.detail}</p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-emerald-100 pt-4 text-xs text-slate-600">
              <span>Feeds directly into Digital Farm Passport</span>
              <button
                type="button"
                onClick={() => setActiveIdx((i) => (i + 1) % nodes.length)}
                className="font-semibold text-[#0F5132] hover:underline"
              >
                Next stage →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ImpactCalculatorsSection() {
  const { activePlot } = useRiceOs();

  // Farmer Simulator
  const [farmerAcres, setFarmerAcres] = useState(activePlot.acres || 3.0);
  const [cropSystem, setCropSystem] = useState<'tomato' | 'mango' | 'groundnut' | 'paddy'>('tomato');
  const [useColdStorage, setUseColdStorage] = useState(true);
  const [liveModalPerQ, setLiveModalPerQ] = useState<number>(activePlot.modalPricePerQ || 2450);
  const [liveMandiMarket, setLiveMandiMarket] = useState<string>(activePlot.mandiName || activePlot.hubName);
  const [liveMandiTag, setLiveMandiTag] = useState<string>('Hub Benchmark');

  // Franchise / FPO Hub Simulator
  const [hubFarmers, setHubFarmers] = useState(350);
  const [coldCapacityMt, setColdCapacityMt] = useState(500);

  useEffect(() => {
    setFarmerAcres(activePlot.acres || 3.0);
    const lc = activePlot.crop.toLowerCase();
    if (lc.includes('paddy') || lc.includes('rice')) setCropSystem('paddy');
    else if (lc.includes('mango')) setCropSystem('mango');
    else if (lc.includes('groundnut')) setCropSystem('groundnut');
    else if (lc.includes('tomato')) setCropSystem('tomato');
  }, [activePlot.hubId, activePlot.acres, activePlot.crop]);

  useEffect(() => {
    let cancelled = false;
    const commodityQuery =
      cropSystem === 'paddy'
        ? 'Paddy'
        : cropSystem === 'mango'
          ? 'Mango'
          : cropSystem === 'groundnut'
            ? 'Groundnut'
            : 'Tomato';
    const fallbackPrices: Record<string, number> = {
      tomato: 2450,
      mango: 4200,
      groundnut: 6400,
      paddy: 2320,
    };

    const run = async () => {
      try {
        const res = await fetch(
          `/api/india-mandi?commodity=${encodeURIComponent(commodityQuery)}&state=${encodeURIComponent(activePlot.state)}&limit=20`
        );
        let picked = null as null | { modalPerQ: number; market: string; state: string };
        let statusTag = 'CACP / Hub Benchmark';

        if (res.ok) {
          const j = await res.json();
          if (j.status === 'live') statusTag = 'LIVE AGMARKNET';
          if (Array.isArray(j.mandis) && j.mandis.length > 0) picked = j.mandis[0];
        }
        if (!picked) {
          const pan = await fetch(`/api/india-mandi?commodity=${encodeURIComponent(commodityQuery)}&limit=20`);
          if (pan.ok) {
            const j2 = await pan.json();
            if (j2.status === 'live') statusTag = 'LIVE AGMARKNET';
            if (Array.isArray(j2.mandis) && j2.mandis.length > 0) picked = j2.mandis[0];
          }
        }
        if (!cancelled) {
          if (picked && Number(picked.modalPerQ) > 0) {
            setLiveModalPerQ(Number(picked.modalPerQ));
            setLiveMandiMarket(`${picked.market}, ${picked.state}`);
            setLiveMandiTag(statusTag);
          } else {
            setLiveModalPerQ(fallbackPrices[cropSystem]);
            setLiveMandiMarket(activePlot.hubName);
            setLiveMandiTag('CACP Reference');
          }
        }
      } catch {
        if (!cancelled) {
          setLiveModalPerQ(fallbackPrices[cropSystem]);
          setLiveMandiMarket(activePlot.hubName);
        }
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [cropSystem, activePlot.state, activePlot.hubName]);

  const farmerProjection = useMemo(() => {
    const yieldQPerAc: Record<string, number> = {
      tomato: 85,
      mango: 42,
      groundnut: 11,
      paddy: 26,
    };
    const inputSavingPerAcre = cropSystem === 'tomato' ? 4200 : cropSystem === 'mango' ? 3500 : 2100;
    const yieldQ = yieldQPerAc[cropSystem] || 30;
    const baseTotal = Math.round(yieldQ * farmerAcres * liveModalPerQ);
    const spoilCutPct = cropSystem === 'tomato' ? 18 : cropSystem === 'mango' ? 14 : 5.5;
    const storageBoost = useColdStorage ? spoilCutPct / 100 : 0.06;
    const additionalProfit = Math.round(baseTotal * storageBoost + inputSavingPerAcre * farmerAcres);
    const totalProjected = Math.round(baseTotal + additionalProfit);
    const weightSavedKg = Math.round(farmerAcres * yieldQ * 100 * (useColdStorage ? spoilCutPct / 100 : 0.03));

    return {
      yieldQ,
      spoilCutPct,
      baseTotal,
      additionalProfit,
      totalProjected,
      inputSaved: Math.round(inputSavingPerAcre * farmerAcres),
      weightSavedKg,
    };
  }, [farmerAcres, cropSystem, useColdStorage, liveModalPerQ]);

  const hubProjection = useMemo(() => {
    const annualGmv = hubFarmers * 165000;
    const aggregationFee = Math.round(annualGmv * 0.035);
    const storageRevenue = Math.round(coldCapacityMt * 10 * 55 * 7);
    const totalHubRevenue = aggregationFee + storageRevenue;
    const capexEstimate = 2400000 + coldCapacityMt * 4200;
    const paybackMonths = Math.max(10, Math.round((capexEstimate / Math.max(1, totalHubRevenue)) * 12));

    return { annualGmv, capexEstimate, totalHubRevenue, storageRevenue, aggregationFee, paybackMonths };
  }, [hubFarmers, coldCapacityMt]);

  return (
    <section
      id="roi-calculators"
      className="border-b border-emerald-100 bg-gradient-to-b from-sky-50/50 via-white to-emerald-50/40 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-wider text-sky-700">
            Interactive Unit Economics
          </div>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Model farmer income uplift and rural hub payback.
          </h2>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {/* Card 1: Farmer Income Calculator */}
          <div className="rounded-2xl border border-emerald-200/80 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0F5132]">
                <Sprout className="h-4 w-4" />
                <span>Smallholder Annual Income Uplift</span>
              </div>
              <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0A3B1E]">
                {liveMandiTag} · ₹{liveModalPerQ.toLocaleString('en-IN')}/q ({liveMandiMarket})
              </span>
            </div>

            <div className="mt-5 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <span className="text-xs text-slate-500">Primary Crop System</span>
                  <Select value={cropSystem} onValueChange={(v) => setCropSystem(v as any)}>
                    <SelectTrigger className="mt-1 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tomato">Hybrid Tomato (Drip)</SelectItem>
                      <SelectItem value="mango">Banganapalli Mango</SelectItem>
                      <SelectItem value="groundnut">Groundnut (Kadiri-6)</SelectItem>
                      <SelectItem value="paddy">Sona Masoori Paddy</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end">
                  <label className="flex w-full cursor-pointer items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/60 px-3 py-2 text-xs font-medium text-emerald-900">
                    <input
                      type="checkbox"
                      checked={useColdStorage}
                      onChange={(e) => setUseColdStorage(e.target.checked)}
                      className="rounded border-emerald-300 text-[#0F5132]"
                    />
                    <span>Include Cold-Room Holding</span>
                  </label>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Farm Land Size</span>
                  <span className="font-mono font-semibold text-[#0F5132] tabular-nums">
                    {farmerAcres} Acres
                  </span>
                </div>
                <Slider
                  value={[farmerAcres]}
                  min={0.5}
                  max={20}
                  step={0.5}
                  onValueChange={([v]) => setFarmerAcres(v)}
                  className="mt-2"
                />
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[11px] text-slate-500">Additional Profit</div>
                  <div className="mt-1 font-mono text-base font-semibold text-[#0F5132] tabular-nums">
                    +₹{farmerProjection.additionalProfit.toLocaleString('en-IN')}
                  </div>
                  <div className="mt-0.5 font-mono text-[9.5px] text-slate-500">
                    {useColdStorage ? `+${farmerProjection.spoilCutPct}% saved` : '+6% grading'} + inputs
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[11px] text-slate-500">Bio-Input Saved</div>
                  <div className="mt-1 font-mono text-base font-semibold text-sky-700 tabular-nums">
                    ₹{farmerProjection.inputSaved.toLocaleString('en-IN')}
                  </div>
                  <div className="mt-0.5 font-mono text-[9.5px] text-slate-500">
                    {farmerAcres} ac × ICAR VRA cut
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[11px] text-slate-500">Harvest Saved</div>
                  <div className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">
                    {farmerProjection.weightSavedKg.toLocaleString('en-IN')} kg
                  </div>
                  <div className="mt-0.5 font-mono text-[9.5px] text-slate-500">
                    {farmerProjection.yieldQ} q/ac @ ₹{liveModalPerQ}/q
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Rural Hub / FPO Franchise Economics */}
          <div className="rounded-2xl border border-sky-200/80 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-sky-800">
                <Warehouse className="h-4 w-4" />
                <span>RICE Mandal Hub &amp; FPO Franchise ROI</span>
              </div>
              <span className="font-mono text-xs text-slate-500">Micro-Warehouse Economics</span>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Active Farmers Served</span>
                  <span className="font-mono font-semibold text-sky-800 tabular-nums">
                    {hubFarmers} Farmers
                  </span>
                </div>
                <Slider
                  value={[hubFarmers]}
                  min={50}
                  max={1500}
                  step={50}
                  onValueChange={([v]) => setHubFarmers(v)}
                  className="mt-2"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Solar Cold-Storage Capacity</span>
                  <span className="font-mono font-semibold text-[#0F5132] tabular-nums">
                    {coldCapacityMt} MT
                  </span>
                </div>
                <Slider
                  value={[coldCapacityMt]}
                  min={100}
                  max={2000}
                  step={50}
                  onValueChange={([v]) => setColdCapacityMt(v)}
                  className="mt-2"
                />
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[11px] text-slate-500">Annual Hub GMV</div>
                  <div className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">
                    ₹{(hubProjection.annualGmv / 10000000).toFixed(2)} Cr
                  </div>
                  <div className="mt-0.5 font-mono text-[9.5px] text-slate-500">
                    {hubFarmers} × ₹1.65L avg/yr
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                  <div className="text-[11px] text-emerald-900">Hub Revenue/Yr</div>
                  <div className="mt-1 font-mono text-base font-semibold text-[#0F5132] tabular-nums">
                    ₹{(hubProjection.totalHubRevenue / 100000).toFixed(1)} L
                  </div>
                  <div className="mt-0.5 font-mono text-[9.5px] text-emerald-800">
                    3.5% trade + ₹55/q cold
                  </div>
                </div>
                <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3">
                  <div className="text-[11px] text-sky-900">Est. Payback</div>
                  <div className="mt-1 font-mono text-base font-semibold text-sky-800 tabular-nums">
                    {hubProjection.paybackMonths} mos
                  </div>
                  <div className="mt-0.5 font-mono text-[9.5px] text-sky-800">
                    ₹{(hubProjection.capexEstimate / 100000).toFixed(1)}L capex ÷ rev
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TrustAndRoadmapSection() {
  const [activePhase, setActivePhase] = useState(0);

  const phases = [
    {
      phase: 'Phase 01 · Active Proving Ground',
      region: 'Palamaner & Chittoor District, AP',
      targets: '6 Mandals · 5,000 Acres · Solar Cold-Room & APMC Routing',
      details:
        'Live Open-Meteo, NASA POWER, ISRIC SoilGrids, OSRM haulage routing, and local APMC spread verification centered in Palamaner, Madanapalle, Punganur, and Kuppam.',
    },
    {
      phase: 'Phase 02 · Regional Corridor',
      region: 'Rayalaseema, Telangana & Karnataka Belt',
      targets: '25 FPO Clusters · 40,000 Acres · NBFC Warehouse Receipt Credit',
      details:
        'Scale micro-cold storage depots across Guntur, Kurnool, Warangal, and Belagavi with automated B2B processor contracts and WhatsApp voice workflows.',
    },
    {
      phase: 'Phase 03 · National Operating System',
      region: 'All 15 ICAR Agro-Climatic Zones',
      targets: '1M+ Smallholder Acres · State & Central Agri-Command APIs',
      details:
        'Full pan-India geospatial crop intelligence, regional GDD heat-stress alerts, and interoperable Digital Farm Passports across all 28 states.',
    },
  ];

  const faqs = [
    {
      q: 'How do farmers without smartphones or English literacy use RICE?',
      a: 'Farmers interact via regional voice notes and WhatsApp in Telugu, Hindi, Tamil, or Kannada, or through trained village coordinators stationed at local RICE Rural Centers.',
    },
    {
      q: 'Does RICE fabricate satellite or mandi accuracy claims?',
      a: 'No. Every data stream displays its explicit source and latency—Open-Meteo and OSRM are live, NASA POWER reflects 3–5 day satellite latency, and mandi prices distinguish live data.gov.in OGD records from CACP reference benchmarks.',
    },
    {
      q: 'Does RICE lend money directly to farmers?',
      a: 'No. RICE operates as a consent-based facilitation and Digital Farm Passport layer that connects verified farmers and stored-produce receipts to regulated NBFC and bank partners.',
    },
    {
      q: 'How does RICE prevent post-harvest spoilage for perishables like Tomato?',
      a: 'By pairing 24-hour harvest-readiness alerts with pre-cooled solar micro-cold rooms located within 10 km of the farm, cutting ambient weight loss from ~22% down to ~4%.',
    },
  ];

  return (
    <section className="border-b border-slate-200 bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Trust & Data Governance */}
        <div className="grid gap-8 rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-[#071D15] via-[#091912] to-[#081A2B] p-6 text-white sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-300">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Enterprise Trust &amp; Global Compliance</span>
            </div>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-white">
              Consent-first farmer data, open agricultural standards, and explainable AI.
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-200">
              Every recommendation shows its confidence, weather/satellite timestamp, and biological rationale—aligned with DPDP Act 2023, AgriStack DEPA, OGC GeoJSON, EU EUDR, and MCP JSON-RPC 2.0.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5 font-mono text-[10px] text-emerald-200">
              {['DPDP Act 2023', 'AgriStack UFSI', 'EU EUDR TRACES', 'Verra VM0042', 'ONDC:AGR10', 'MCP JSON-RPC 2.0'].map((std) => (
                <span key={std} className="rounded-md border border-emerald-400/30 bg-emerald-950/60 px-2 py-0.5">
                  {std}
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
            <div className="rounded-xl border border-white/15 bg-white/[0.05] p-4">
              <Lock className="h-4 w-4 text-emerald-300" aria-hidden="true" />
              <div className="mt-2 text-sm font-semibold text-white">Row-Level Sovereignty</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">
                Supabase Postgres RLS (ap-south-1) + explicit farmer consent required before sharing plot passports with NBFCs or buyers.
              </p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/[0.05] p-4">
              <Cpu className="h-4 w-4 text-sky-300" aria-hidden="true" />
              <div className="mt-2 text-sm font-semibold text-white">Audited Tooling</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">
                64 deterministic MCP tools retrieve live Open-Meteo, NASA POWER, SoilGrids, RTGS AWARE/RWSOne schemas, and AGMARKNET facts before AI responds.
              </p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/[0.05] p-4">
              <CheckCircle2 className="h-4 w-4 text-amber-300" aria-hidden="true" />
              <div className="mt-2 text-sm font-semibold text-white">Latency Transparency</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">
                Live feeds, near-real-time satellite passes, and curated ICAR benchmark models are explicitly tagged across the UI.
              </p>
            </div>
          </div>
        </div>

        {/* Rollout Roadmap + FAQ */}
        <div className="mt-16 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#0F5132]">
              Expansion Roadmap
            </div>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
              From Palamaner proving ground to all of Bharat.
            </h3>

            <div className="mt-6 space-y-3">
              {phases.map((p, idx) => (
                <button
                  key={p.phase}
                  type="button"
                  onClick={() => setActivePhase(idx)}
                  className={`w-full rounded-xl border p-4 text-left transition-all ${
                    activePhase === idx
                      ? 'border-[#0F5132] bg-emerald-50/60 shadow-sm'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-[#0F5132]">{p.phase}</span>
                    <span className="inline-flex items-center gap-1 text-sky-700">
                      <MapPin className="h-3 w-3" />
                      {p.region}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-semibold text-slate-900">{p.targets}</div>
                  {activePhase === idx && (
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{p.details}</p>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-sky-700">
              Questions &amp; Answers
            </div>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
              Built for field reality.
            </h3>

            <Accordion type="single" collapsible className="mt-6">
              {faqs.map((f, i) => (
                <AccordionItem key={f.q} value={`faq-${i}`}>
                  <AccordionTrigger className="text-left text-sm font-semibold text-slate-900">
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-slate-600">
                    {f.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  );
}
