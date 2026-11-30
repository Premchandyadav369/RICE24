'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
  Warehouse,
  Tractor,
  PiggyBank,
  ShoppingBag,
  GraduationCap,
  CheckCircle2,
  MapPin,
} from 'lucide-react';

interface InfraItem {
  id: string;
  category: 'storage' | 'equipment' | 'finance';
  title: string;
  location: string;
  spec: string;
  rate: string;
  availability: string;
}

const INFRA_DIRECTORY: InfraItem[] = [
  {
    id: 'st-1',
    category: 'storage',
    title: 'Madanapalle Solar Cold Room',
    location: '8.2 km from Madanapalle APMC',
    spec: '4°C–8°C Pre-cooling · 1,250 MT free capacity',
    rate: '₹55 / quintal / month',
    availability: 'Available',
  },
  {
    id: 'st-2',
    category: 'storage',
    title: 'Palamaner Dry Grain Warehouse',
    location: 'Palamaner Industrial Estate',
    spec: 'WDRA-registered · Hermetic moisture-sealed',
    rate: '₹28 / quintal / month',
    availability: 'Available',
  },
  {
    id: 'eq-1',
    category: 'equipment',
    title: '45HP Tractor + Keyline Subsoiler',
    location: 'Chittoor Custom Hiring Hub',
    spec: 'On-contour soil aeration & seedbed prep',
    rate: '₹650 / hour (incl. operator)',
    availability: '3 slots this week',
  },
  {
    id: 'eq-2',
    category: 'equipment',
    title: 'Agri-Drone Bio-Foliar Sprayer',
    location: 'Madanapalle FPO Cluster',
    spec: '10L tank · Covers 1 acre in 7 minutes',
    rate: '₹420 / acre',
    availability: 'Available',
  },
  {
    id: 'fn-1',
    category: 'finance',
    title: 'Warehouse Receipt Input Credit',
    location: 'Regulated NBFC Partner Layer',
    spec: 'Up to 70% collateral value on stored grain',
    rate: '11.5% p.a. · Zero middleman fee',
    availability: 'Instant eligibility check',
  },
  {
    id: 'fn-2',
    category: 'finance',
    title: 'B2B Direct Processor Offtake',
    location: 'Chittoor & Tirupati Corridor',
    spec: 'Grade-A Tomato & Mango pulp contracts',
    rate: 'T+0 UPI settlement at weighbridge',
    availability: '4 active buyers',
  },
];

export default function ProductsServicesSection() {
  const [filter, setFilter] = useState<'all' | 'storage' | 'equipment' | 'finance'>('all');
  const [bookedIds, setBookedIds] = useState<string[]>([]);
  const { toast } = useToast();

  const visible = INFRA_DIRECTORY.filter((item) => filter === 'all' || item.category === filter);

  const handleBook = (item: InfraItem) => {
    if (!bookedIds.includes(item.id)) {
      setBookedIds((prev) => [...prev, item.id]);
    }
    toast({
      title: 'Reservation Request Logged',
      description: `${item.title} (${item.rate}) has been queued for your local RICE coordinator.`,
    });
  };

  const getIcon = (cat: InfraItem['category']) => {
    if (cat === 'storage') return Warehouse;
    if (cat === 'equipment') return Tractor;
    return PiggyBank;
  };

  return (
    <section id="products-services" className="border-b border-border bg-card py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 md:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-primary">Physical & Financial Infrastructure</div>
            <h2 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
              Micro-warehousing, custom hiring, and direct credit.
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              Agronomy advice only creates income when backed by local cold rooms, shared machinery, and fair working capital.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-background p-1">
            {(
              [
                { id: 'all', label: 'All Hubs' },
                { id: 'storage', label: 'Micro-Storage' },
                { id: 'equipment', label: 'Equipment' },
                { id: 'finance', label: 'Credit & B2B' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  filter === tab.id
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => {
            const Icon = getIcon(item.category);
            const isBooked = bookedIds.includes(item.id);

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-border bg-background/50 p-5 transition-colors hover:border-primary/40"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-primary">
                      <Icon className="h-5 w-5 stroke-[1.5]" />
                    </div>
                    <span className="font-mono text-[11px] font-medium text-primary">
                      {item.availability}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-semibold text-foreground">{item.title}</h3>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 stroke-[1.5]" />
                    <span>{item.location}</span>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">{item.spec}</p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                  <div className="font-mono text-xs font-semibold text-foreground tabular-nums">
                    {item.rate}
                  </div>
                  <Button
                    size="sm"
                    variant={isBooked ? 'secondary' : 'outline'}
                    onClick={() => handleBook(item)}
                    className="h-8 rounded-lg px-3 text-xs"
                  >
                    {isBooked ? (
                      <>
                        <CheckCircle2 className="mr-1.5 h-3.5 w-3.5 stroke-[1.5] text-primary" />
                        Queued
                      </>
                    ) : (
                      'Reserve Slot'
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Supporting pillars row */}
        <div className="mt-10 grid gap-4 rounded-2xl border border-border bg-background/60 p-6 sm:grid-cols-3">
          <div className="flex items-start gap-3">
            <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 stroke-[1.5] text-primary" />
            <div>
              <div className="text-sm font-semibold text-foreground">WhatsApp Skill Lab</div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                3-minute voice and visual lessons in Telugu, Hindi, Tamil, and Kannada covering composting, IPM, and grading.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShoppingBag className="mt-0.5 h-5 w-5 shrink-0 stroke-[1.5] text-primary" />
            <div>
              <div className="text-sm font-semibold text-foreground">Verified Input Kits</div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Lab-tested seeds, Trichoderma, Azospirillum, and pheromone traps delivered at FPO bulk rates.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Warehouse className="mt-0.5 h-5 w-5 shrink-0 stroke-[1.5] text-primary" />
            <div>
              <div className="text-sm font-semibold text-foreground">RICE Rural Centers</div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Physical mandal hubs staffed by trained village agronomists for soil sampling and weighbridge grading.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
