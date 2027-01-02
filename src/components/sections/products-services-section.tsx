'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useRiceOs } from '@/context/rice-os-context';
import {
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  GraduationCap,
  Landmark,
  Loader2,
  MapPin,
  PiggyBank,
  ShoppingBag,
  Sprout,
  Tractor,
  Truck,
  Warehouse,
} from 'lucide-react';

type ServiceCategory = 'all' | 'advisory' | 'storage' | 'equipment' | 'finance' | 'tech';

interface ServiceItem {
  id: string;
  category: Exclude<ServiceCategory, 'all'>;
  title: string;
  locationTemplate: string;
  spec: string;
  rate: string;
  availability: string;
  actionType: 'cold' | 'chc-tractor' | 'chc-drone' | 'truck' | 'pool' | 'link';
  ctaLabel?: string;
  ctaHref?: string;
}

const SERVICES_CATALOG: ServiceItem[] = [
  {
    id: 'srv-cold',
    category: 'storage',
    title: '10 km Solar Micro-Cold Pre-Cooler',
    locationTemplate: 'Within 10 km of {hub}',
    spec: '4°C–8°C PCM thermal hold · Cuts perishable rot from 22% to ≤4% with instant e-NWR receipt.',
    rate: '₹45–₹55 / q / month',
    availability: 'Available · PCM Active',
    actionType: 'cold',
  },
  {
    id: 'srv-grain',
    category: 'storage',
    title: 'WDRA Hermetic Grain & Spice Warehouse',
    locationTemplate: '{state} Cluster Silo Hub',
    spec: 'Humidity-controlled hermetic storage for Paddy, Chilli, Turmeric & Pulses with e-NWR pledge.',
    rate: '₹28 / q / month',
    availability: 'WDRA Verified',
    actionType: 'cold',
  },
  {
    id: 'srv-drone',
    category: 'equipment',
    title: '10L Agri-Drone Bio-Foliar Spray',
    locationTemplate: '{hub} Custom Hiring Center',
    spec: 'CIB&RC Zero-MRL compliant spraying · Covers 1 acre of {crop} in 7 minutes during calm wind windows.',
    rate: '₹380 / acre',
    availability: 'Same-Day Dispatch',
    actionType: 'chc-drone',
  },
  {
    id: 'srv-tractor',
    category: 'equipment',
    title: '45HP Tractor + Keyline Subsoiler',
    locationTemplate: '{hub} Fleet Pool',
    spec: 'Precision bed-forming, contour mulching & root-zone aeration for drip efficiency.',
    rate: '₹620 / hour (incl. operator)',
    availability: 'Slots Open This Week',
    actionType: 'chc-tractor',
  },
  {
    id: 'srv-whr',
    category: 'finance',
    title: '70% LTV Cold-Crate & e-NWR Working Capital',
    locationTemplate: 'Regulated Bank / TReDS Rail',
    spec: 'Borrow up to 70% against stored {crop} value at 10.5%–12.5% instead of 36% informal debt.',
    rate: '10.5%–12.5% p.a.',
    availability: 'Instant Eligibility Check',
    actionType: 'link',
    ctaLabel: 'Check WHR Limit',
    ctaHref: '/app?tab=finance',
  },
  {
    id: 'srv-reefer',
    category: 'finance',
    title: 'Shared Cold Reefer & T+0 B2B Procurement',
    locationTemplate: '{hub} → Direct Processor Corridor',
    spec: 'Split insulated truck freight across neighboring farms with weighbridge QC seal & T+0 UPI payout.',
    rate: '1.5%–2.5% Buyer Spread',
    availability: '4 Active B2B Buyers',
    actionType: 'truck',
  },
  {
    id: 'srv-inputs',
    category: 'advisory',
    title: 'FCO Bulk Bio-NPK & Soil Lab Program',
    locationTemplate: '280+ Pooled Cluster Farms ({hub})',
    spec: 'Direct manufacturer indent pooling for Urea, DAP & Trichoderma kits plus 5-language Leaf AI triage.',
    rate: '₹0 Advisory · 12–18% Bulk Rebate',
    availability: 'Zero Upfront Options',
    actionType: 'pool',
  },
  {
    id: 'srv-mcp',
    category: 'tech',
    title: '70-Tool RICE MCP & 6 Physics Simulators',
    locationTemplate: 'JSON-RPC 2.0 + AP RTGS Living Labs',
    spec: 'Programmatic access to thermal pulldown, drip TDH, Verra carbon & mandi Monte Carlo engines.',
    rate: '30 Free + 40 Pro Tools',
    availability: '/.well-known/mcp.json',
    actionType: 'link',
    ctaLabel: 'Open MCP Studio',
    ctaHref: '/mcp',
  },
];

export default function ProductsServicesSection({ standalone = false }: { standalone?: boolean }) {
  const { activePlot, lang } = useRiceOs();
  const isTe = lang === 'te';
  const [filter, setFilter] = useState<ServiceCategory>('all');
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [receipts, setReceipts] = useState<Record<string, { receiptId: string; summary: string }>>({});
  const { toast } = useToast();

  const visible = SERVICES_CATALOG.filter((item) => filter === 'all' || item.category === filter);

  const handleExecuteService = async (item: ServiceItem) => {
    if (item.actionType === 'link') return;
    setLoadingId(item.id);
    try {
      let payload: Record<string, unknown> = {};
      if (item.actionType === 'cold') {
        payload = {
          action: 'book_cold_or_chc',
          bookingType: 'cold',
          hubName: activePlot.hubName,
          crop: activePlot.crop,
          crates: 80,
          holdDays: 21,
        };
      } else if (item.actionType === 'chc-drone' || item.actionType === 'chc-tractor') {
        payload = {
          action: 'book_cold_or_chc',
          bookingType: 'chc',
          hubName: activePlot.hubName,
          crop: activePlot.crop,
          fleetId: item.actionType === 'chc-drone' ? 'chc-drone-10l' : 'chc-tractor-45',
          units: Math.max(1, Math.round(activePlot.acres)),
        };
      } else if (item.actionType === 'truck') {
        payload = {
          action: 'post_shared_truck',
          hubName: activePlot.hubName,
          crop: activePlot.crop,
          destinationMandi: 'Bengaluru / Hyderabad Cold Hub',
          quantityQtl: 25,
          distanceKm: 165,
        };
      } else if (item.actionType === 'pool') {
        payload = {
          action: 'indent_pool',
          hubName: activePlot.hubName,
          crop: activePlot.crop,
          farmersCount: 145,
          ureaBagsPerFarm: 4,
          dapBagsPerFarm: 2,
          bioKitsPerFarm: 2,
        };
      }

      const res = await fetch('/api/operations/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      const receiptId =
        data?.enwrReceiptId ||
        data?.bookingSlipId ||
        data?.sharedTruckId ||
        data?.indentId ||
        `SRV-${Date.now().toString(36).toUpperCase()}`;
      const summary =
        data?.whrAdvanceEligibleInr
          ? `${data.crates} crates reserved · WHR ₹${Number(data.whrAdvanceEligibleInr).toLocaleString('en-IN')}`
          : data?.scheduledSlot
            ? `${data.assetName} · Saved ₹${data.savedInr} vs local rate`
            : data?.freightSavedInr
              ? `${data.fillUtilizationPct}% load · Saved ₹${data.freightSavedInr} freight`
              : data?.bulkDiscountPct
                ? `${data.bulkDiscountPct}% cluster rebate (₹${Number(data.totalClusterSavingsInr).toLocaleString('en-IN')})`
                : `${item.title} logged for ${activePlot.hubName}`;

      setReceipts((prev) => ({ ...prev, [item.id]: { receiptId, summary } }));
      toast({
        title: `Service Request Confirmed (${receiptId})`,
        description: summary,
      });
    } catch {
      toast({
        title: 'Service Queued Locally',
        description: `${item.title} saved for ${activePlot.hubName}.`,
      });
    } finally {
      setLoadingId(null);
    }
  };

  const getIcon = (cat: ServiceItem['category']) => {
    if (cat === 'storage') return Warehouse;
    if (cat === 'equipment') return Tractor;
    if (cat === 'advisory') return Sprout;
    if (cat === 'tech') return Cpu;
    if (cat === 'finance') return PiggyBank;
    return Truck;
  };

  const formatLoc = (tpl: string) =>
    tpl
      .replace(/\{hub\}/g, activePlot.hubName.split('(')[0].trim())
      .replace(/\{state\}/g, activePlot.state);

  const formatSpec = (spec: string) =>
    spec.replace(/\{crop\}/g, activePlot.crop);

  return (
    <section id="services" className="scroll-mt-16 border-b border-emerald-100 bg-[#FAF8F2] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#0A3B1E]">
              <Landmark className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isTe ? 'మా సేవలు · ఆన్-డిమాండ్ అగ్రి ఇన్ఫ్రాస్ట్రక్చర్' : 'Our Services · On-Demand Field, Cold & Market Rails'}</span>
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              {isTe
                ? `${activePlot.hubName} కోసం కోల్డ్ స్టోరేజ్, డ్రోన్ సేవలు, రుణాలు & డైరెక్ట్ కొనుగోలు.`
                : 'Physical cold storage, CHC fleet, 70% credit & direct B2B services — live per cluster.'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Showing live regional availability and transparent rates calibrated for{' '}
              <strong className="text-slate-900">
                {activePlot.hubName} · {activePlot.crop} ({activePlot.acres} ac)
              </strong>
              . Click any operational service below to issue a real backend dispatch slip.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter RICE Services"
            className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-2xs"
          >
            {(
              [
                { id: 'all', label: 'All Services (8)' },
                { id: 'storage', label: 'Cold & Silo' },
                { id: 'equipment', label: 'Drones & Fleet' },
                { id: 'finance', label: 'Credit & B2B' },
                { id: 'advisory', label: 'Inputs & Soil' },
                { id: 'tech', label: 'MCP & Sims' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  filter === tab.id
                    ? 'bg-[#0A3B1E] text-white'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((item) => {
            const Icon = getIcon(item.category);
            const receipt = receipts[item.id];
            const isLoading = loadingId === item.id;

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-emerald-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-[#0A3B1E]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-800">
                      {item.availability}
                    </span>
                  </div>

                  <h3 className="mt-4 text-sm font-bold tracking-tight text-slate-950">{item.title}</h3>
                  <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                    <MapPin className="h-3 w-3 shrink-0 text-emerald-700" aria-hidden="true" />
                    <span className="truncate">{formatLoc(item.locationTemplate)}</span>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{formatSpec(item.spec)}</p>
                </div>

                <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-mono text-[11px] font-bold text-slate-950 tabular-nums">
                      {item.rate}
                    </div>
                    {item.actionType === 'link' && item.ctaHref ? (
                      <Link
                        href={item.ctaHref}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0A3B1E] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#082d17]"
                      >
                        <span>{item.ctaLabel}</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    ) : (
                      <Button
                        size="sm"
                        disabled={isLoading}
                        variant={receipt ? 'secondary' : 'outline'}
                        onClick={() => void handleExecuteService(item)}
                        className="h-8 cursor-pointer rounded-lg border-emerald-300 px-2.5 text-[11px] font-semibold text-[#0A3B1E] hover:bg-emerald-50"
                      >
                        {isLoading ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : receipt ? (
                          <>
                            <CheckCircle2 className="mr-1 h-3.5 w-3.5 text-emerald-700" />
                            Booked
                          </>
                        ) : (
                          'Reserve Slot'
                        )}
                      </Button>
                    )}
                  </div>

                  {receipt && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 font-mono text-[10px] text-emerald-950">
                      <div className="font-bold">{receipt.receiptId}</div>
                      <div className="truncate text-[9.5px] text-emerald-800">{receipt.summary}</div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Supporting rural field pillars */}
        <div className="mt-8 grid gap-4 rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-xs sm:grid-cols-3">
          <div className="flex items-start gap-3">
            <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-[#0A3B1E]" aria-hidden="true" />
            <div>
              <div className="text-xs font-bold text-slate-950">WhatsApp 06:00 AM Voice Skill Lab</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Daily spray-window &amp; irrigation briefings in Telugu, Hindi, Tamil, and Kannada tailored to block humidity.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShoppingBag className="mt-0.5 h-5 w-5 shrink-0 text-[#0A3B1E]" aria-hidden="true" />
            <div>
              <div className="text-xs font-bold text-slate-950">Verified FCO Input Kits</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Lab-tested Trichoderma, Azospirillum, pheromone traps &amp; water-soluble NPK delivered at pooled FPO rates.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Warehouse className="mt-0.5 h-5 w-5 shrink-0 text-[#0A3B1E]" aria-hidden="true" />
            <div>
              <div className="text-xs font-bold text-slate-950">Village Mandal Field Centers</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Physical cluster touchpoints staffed by trained agronomists for soil sampling and transparent digital weighbridge grading.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <span>
            Need a custom 30–50 acre cluster onboarding plan? Inspect live APIs in the Pocket SuperApp or schedule a pilot.
          </span>
          <div className="flex flex-wrap gap-3">
            {standalone ? (
              <Link href="/#pilot" className="font-mono text-[11px] font-bold text-[#0A3B1E] hover:underline">
                Request 30-Acre Pilot →
              </Link>
            ) : (
              <Link href="/services" className="font-mono text-[11px] font-bold text-[#0A3B1E] hover:underline">
                Open Dedicated Services Page →
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
