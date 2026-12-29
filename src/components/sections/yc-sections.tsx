'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { ArrowRight, CheckCircle2, Satellite, Warehouse, Banknote, Sun } from 'lucide-react';
import { FarmerPnlPilotAudit } from '@/components/sections/farmer-pnl-pilot-audit';
import { PattaTitleLockSeal } from '@/components/icons/agri-pictograms';

export function HowItWorksSection() {
  const pillars = [
    {
      num: '01',
      icon: Satellite,
      tag: 'Satellite + Soil',
      title: 'Sense & Diagnose',
      desc: 'Live Open-Meteo ET₀ water budgets, Sentinel-2 NDVI, ICAR soil stoichiometry & CIB&RC chemical blocks guide every dose.',
    },
    {
      num: '02',
      icon: Sun,
      tag: 'Agrivoltaics + VRA',
      title: 'Shade & Precisely Drip',
      desc: 'Elevated solar arrays cut crop heat stress & pump evaporation by 30-50% while generating clean feeder revenue.',
    },
    {
      num: '03',
      icon: Warehouse,
      tag: '10 km Solar Cold',
      title: 'Store & Preserve',
      desc: 'Pre-cooling within 10 km cuts spoilage from 22% to 4% and issues 70% e-NWR credit so farmers do not panic-sell at harvest.',
    },
    {
      num: '04',
      icon: Banknote,
      tag: 'e-NAM + ONDC',
      title: 'Sell & Settle T+0',
      desc: 'OSRM freight-deducted routing pairs graded FPO lots with direct institutional buyers and instant T+0 UPI payouts.',
    },
  ];

  return (
    <section id="how-it-works" className="border-b border-emerald-100 bg-gradient-to-br from-emerald-50/50 via-white to-sky-50/60 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <div className="text-xs font-semibold uppercase tracking-wider text-sky-700">
              Field-to-Mandi Chain
            </div>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              From soil moisture check to direct bank payout, step by step.
            </h2>
          </div>
          <PattaTitleLockSeal />
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p, idx) => (
            <div key={p.num} className="relative flex flex-col justify-between rounded-2xl border border-emerald-100 bg-white/95 p-6 shadow-sm">
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-sky-50 px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-sky-700">
                    {p.num} · {p.tag}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50">
                    <p.icon className="h-5 w-5 text-[#0F5132]" />
                  </div>
                </div>
                <h3 className="mt-5 text-base font-bold text-slate-900">{p.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{p.desc}</p>
              </div>
              {idx < pillars.length - 1 && (
                <div className="pointer-events-none absolute -right-4 top-1/2 z-10 hidden -translate-y-1/2 lg:block" aria-hidden="true">
                  <svg width="26" height="16" viewBox="0 0 26 16" fill="none">
                    <line x1="0" y1="8" x2="18" y2="8" stroke="#10B981" strokeWidth="2" className="rice-branch-active" />
                    <path d="M16 3l6 5-6 5" stroke="#0A3B1E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white/90 px-4 py-3 text-xs">
          <span className="text-slate-600">
            <strong className="text-slate-900">Why prices don&apos;t crash:</strong> RICE routes neighboring blocks into staggered harvest windows, cold storage, and pre-signed B2B floors.
          </span>
          <a
            href="/investors#game-theory"
            className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#0A3B1E] hover:underline"
          >
            Simulate Crop Allocation &amp; Price Variables
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}

export function MissionAndImprovementsSection() {
  const improvements = [
    {
      dimension: 'Irrigation Water Use',
      before: 'Schedule guesswork & flood runoff',
      after: '-45% water via NASA root-zone + ET₀',
      impact: '-45% Water',
    },
    {
      dimension: 'Chemical Input Spend',
      before: 'Blanket NPK & reactive pesticides',
      after: 's4ag Albrecht soil prescription & IPM',
      impact: '-28% Spend',
    },
    {
      dimension: 'Post-Harvest Spoilage',
      before: '22% ambient heat & transit loss',
      after: 'Solar cold rooms within 10 km of farm',
      impact: '22% → 4%',
    },
    {
      dimension: 'Mandi Price Realization',
      before: 'Distress sale at farmgate',
      after: 'Haulage-adjusted APMC + B2B contracts',
      impact: '+19% Net',
    },
    {
      dimension: 'Working Capital Access',
      before: '36%+ informal moneylender rates',
      after: 'Farm Passport + Warehouse Receipt LTV',
      impact: '24h Credit',
    },
  ];

  return (
    <section id="mission" className="border-b border-emerald-100 bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-sky-700">
              Our Mission
            </div>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Keep more water in the soil, less rot in transit, and higher cash per acre.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Smallholders grow most of India&apos;s food yet lose up to a fifth of perishable harvests in ambient heat and pay 36%+ annual interest on informal loans.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Anchored at our <strong className="text-slate-900">Palamaner and Chittoor proving ground</strong>, RICE links satellite ET0 alerts, soil NPK ratios, 10 km solar cold rooms, and haulage-adjusted APMC routing into one app built in regional scripts.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/40 via-white to-sky-50/40 lg:col-span-7">
            <div className="border-b border-emerald-100 bg-white/80 px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#0F5132]">
              What RICE Improves End-to-End
            </div>
            <div className="divide-y divide-slate-200/70">
              {improvements.map((row) => (
                <div
                  key={row.dimension}
                  className="grid items-center gap-3 px-5 py-3.5 sm:grid-cols-12"
                >
                  <div className="text-sm font-semibold text-slate-900 sm:col-span-4">
                    {row.dimension}
                  </div>
                  <div className="text-xs text-slate-500 line-through sm:col-span-3">
                    {row.before}
                  </div>
                  <div className="text-xs font-medium text-slate-700 sm:col-span-3">
                    {row.after}
                  </div>
                  <div className="text-right font-mono text-xs font-semibold text-[#0F5132] sm:col-span-2">
                    {row.impact}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TractionSection() {
  const stats = [
    { value: '+19%', label: 'Net farmer realization uplift', sub: 'Via haulage-adjusted mandi routing' },
    { value: '22% → 4%', label: 'Post-harvest spoilage drop', sub: 'Solar cold-room pre-cooling' },
    { value: '₹1,800/ac', label: 'Chemical input savings', sub: 'Bio-NPK & biological IPM ladder' },
    { value: '-45%', label: 'Irrigation water saved', sub: 'NASA root-zone + FAO-56 ET₀' },
    { value: '24 Hubs', label: 'Pan-India live telemetry', sub: 'Open-Meteo + NASA POWER' },
    { value: '15 Zones', label: 'ICAR Agro-Climatic coverage', sub: 'Any PIN or village in India' },
    { value: '49', label: 's4ag field protocols', sub: 'Soil, water, IPM & rotation' },
    { value: 'T+0', label: 'Direct UPI settlement', sub: 'Zero middleman payout delay' },
  ];

  return (
    <section id="traction" className="relative overflow-hidden bg-[#091912] py-20 text-white sm:py-24">
      <img
        src="/images/hero-field.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
      />
      <div className="pointer-events-none absolute inset-0 bg-[#091912]/80" />
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Target Unit Economics &amp; Live Coverage
          </div>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Benchmarks calibrated for smallholder net income.
          </h2>
          <p className="mt-2 text-xs text-slate-400">
            Efficiency gains reflect RICE engineering benchmarks under field calibration across our 24 live telemetry hubs.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <div className="font-mono text-3xl font-semibold text-emerald-400 tabular-nums">
                {s.value}
              </div>
              <div className="mt-3 text-sm font-medium text-white">{s.label}</div>
              <div className="mt-1 text-xs text-slate-400">{s.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PartnersAndPilotSection() {
  const [name, setName] = useState('');
  const [org, setOrg] = useState('');
  const [phone, setPhone] = useState('');
  const [track, setTrack] = useState('Collective Land Block & Trust');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const stakeholders = [
    {
      title: 'For FPOs & Cooperatives',
      points: [
        'Aggregate 500–2,500 farmer plots in one GIS view',
        'Bulk bio-input procurement & soil testing',
        'Scheduled cold-storage allocation per harvest window',
      ],
    },
    {
      title: 'For Institutional Buyers',
      points: [
        'Verified Grade-A Tomato, Mango, Chilli & Paddy supply',
        '14-day advance harvest readiness visibility',
        'Direct weighbridge quality grading & T+0 UPI',
      ],
    },
    {
      title: 'For Rural Franchisees',
      points: [
        'Turnkey RICE Rural Center & micro-warehouse playbook',
        'Transaction & storage margin share per quintal',
        'Local village agronomist training & WhatsApp tools',
      ],
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/pilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'pilot',
          name,
          organization: org,
          phone,
          details: track,
          district: org || 'Pan-India Hub',
        }),
      });
      const data = await res.json();
      const refId = data.referenceId || `RICE-${Date.now().toString(36).toUpperCase().slice(-6)}`;
      setSubmittedRef(refId);
      try {
        localStorage.setItem('rice_pilot_ref_v1', JSON.stringify({ refId, name, org, phone }));
      } catch {}
      toast({
        title: `Pilot Request Logged (${refId})`,
        description: 'Our Pan-India cluster engineering team will reach out within 24 hours.',
      });
    } catch {
      toast({
        title: 'Submission Error',
        description: 'Please check your phone number and try again.',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section id="partners" className="border-b border-slate-200/80 bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#0F5132]">
              Who Runs On RICE
            </div>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Built for the FPO office, the buyer weighbridge, and the village center.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {stakeholders.map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                <ul className="mt-4 space-y-3">
                  {item.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5 text-sm text-slate-600">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5132]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final YC Pilot CTA */}
      <section id="pilot" className="relative overflow-hidden bg-slate-50 py-20 sm:py-24">
        <img
          src="/images/hero-field.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/90 via-white/80 to-white/95" />
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <FarmerPnlPilotAudit />
        </div>
        <div className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Deploy RICE in your district or FPO.
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Start with a 50-farm geospatial, clean-energy &amp; mandi pilot across any of India&apos;s 15 ICAR agro-climatic zones.
          </p>

          {submittedRef ? (
            <div className="mx-auto mt-8 max-w-md rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-sm text-emerald-900">
              <CheckCircle2 className="mx-auto mb-2 h-6 w-6 text-emerald-700" />
              <div className="font-semibold">Pilot request logged for {org || name}</div>
              <div className="mt-1 font-mono text-xs text-emerald-700">Tracking ID: {submittedRef}</div>
              <p className="mt-1.5 text-xs text-emerald-800">
                We will contact {phone} with onboarding credentials.
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mx-auto mt-8 grid max-w-xl gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-3"
            >
              <Input
                required
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border-slate-200 text-sm"
              />
              <Input
                placeholder="FPO / District"
                value={org}
                onChange={(e) => setOrg(e.target.value)}
                className="border-slate-200 text-sm"
              />
              <Input
                required
                placeholder="Phone / WhatsApp"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="border-slate-200 text-sm"
              />
              <select
                aria-label="Partnership or Deployment Track"
                value={track}
                onChange={(e) => setTrack(e.target.value)}
                className="h-10 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800 sm:col-span-3"
              >
                <option value="Collective Land Block & Trust">Collective Land Block / Community Trust (30–600+ ac)</option>
                <option value="Clean Energy & Agrivoltaics Partner">Clean Energy, Agrivoltaics &amp; Solar Cold-Chain Partner</option>
                <option value="CSR & Impact Investor">CSR / Rural Development &amp; Impact Backer</option>
                <option value="Farmer / FPO Cluster">Farmer / FPO Cluster Deployment</option>
                <option value="B2B & Zero-Residue Buyer">B2B / Agro-Wellness &amp; Traceable Supply Partner</option>
              </select>
              <Button
                type="submit"
                disabled={submitting}
                className="h-10 rounded-lg bg-[#0F5132] text-sm font-medium text-white hover:bg-[#0B3D26] sm:col-span-3"
              >
                {submitting ? 'Submitting...' : 'Request Pilot Access'}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
