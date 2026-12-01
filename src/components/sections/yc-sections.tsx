'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { ArrowRight, CheckCircle2, Satellite, Warehouse, Banknote } from 'lucide-react';

export function HowItWorksSection() {
  const pillars = [
    {
      num: '01',
      icon: Satellite,
      title: 'Sense & Diagnose',
      desc: 'Live Open-Meteo weather, FAO-56 ET₀ water budgets, and s4ag soil & IPM protocols tell farmers exactly what to apply—and when to skip.',
    },
    {
      num: '02',
      icon: Warehouse,
      title: 'Store & Preserve',
      desc: 'Solar micro-cold rooms within 10 km of the farm cut post-harvest spoilage from 22% to 4%, eliminating distress sales at harvest peak.',
    },
    {
      num: '03',
      icon: Banknote,
      title: 'Sell & Settle',
      desc: 'Net-realization routing deducts transport costs across APMC yards and connects graded lots directly to institutional buyers with T+0 UPI payouts.',
    },
  ];

  return (
    <section id="how-it-works" className="border-b border-emerald-100 bg-gradient-to-br from-emerald-50/50 via-white to-sky-50/60 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-wider text-sky-700">
            Architecture
          </div>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Full-stack infrastructure, not another advisory app.
          </h2>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {pillars.map((p) => (
            <div key={p.num} className="rounded-2xl border border-emerald-100 bg-white/90 p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium text-sky-600">{p.num}</span>
                <p.icon className="h-5 w-5 text-[#0F5132]" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-slate-900">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.desc}</p>
            </div>
          ))}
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
    { value: '12 Hubs', label: 'Pan-India live telemetry', sub: 'Open-Meteo + OSM Overpass' },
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
            Unit Economics
          </div>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Built for smallholder profitability from day one.
          </h2>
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
          district: org || 'Palamaner / Chittoor',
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
        description: 'Our Chittoor operations team will reach out within 24 hours.',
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
              Ecosystem
            </div>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Aligned incentives across the entire value chain.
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
        <div className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Deploy RICE in your district or FPO.
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Start with a 50-farm geospatial & mandi pilot in Andhra Pradesh, Telangana, or across India.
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
                placeholder="FPO / Company / District"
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
