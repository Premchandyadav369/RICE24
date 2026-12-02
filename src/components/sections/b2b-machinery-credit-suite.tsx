'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { ShoppingBag, Tractor, PiggyBank, CheckCircle2 } from 'lucide-react';
import type { SharedPlotContext } from '@/types/rice-context';

const B2B_RFQS = [
  { id: 'rfq1', buyer: 'ITC Agri Business Division', region: 'Madanapalle / Palamaner (AP)', crop: 'Grade-A Processing Tomato', qtyMt: 50, offerPerQ: 3350, settlement: 'T+0 UPI Weighbridge' },
  { id: 'rfq2', buyer: 'Reliance Fresh Procurement', region: 'Chittoor Fruit Corridor (AP)', crop: 'Banganapalli Mango', qtyMt: 25, offerPerQ: 5100, settlement: '24h Bank Transfer' },
  { id: 'rfq3', buyer: 'Heritage Foods Silage Pool', region: 'Palamaner Dairy Belt (AP)', crop: 'Yellow Maize / Fodder', qtyMt: 40, offerPerQ: 2450, settlement: 'Weekly Settlement' },
  { id: 'rfq4', buyer: 'Spices Board Export Cluster', region: 'Wayanad / Guntur (KL/AP)', crop: 'Black Pepper / Chilli', qtyMt: 15, offerPerQ: 15600, settlement: 'Escrow Verified' },
];

const CHC_MACHINERY = [
  { id: 'chc1', name: '45HP Tractor + Keyline Subsoiler', hub: 'Palamaner CHC', rate: '₹650 / hour' },
  { id: 'chc2', name: '10L Agri-Drone Bio-Sprayer', hub: 'Madanapalle FPO', rate: '₹420 / acre' },
  { id: 'chc3', name: 'Groundnut Pod Stripper & Grader', hub: 'Punganur Hub', rate: '₹550 / hour' },
  { id: 'chc4', name: 'Multi-Crop Paddy Harvester', hub: 'Thanjavur / Chittoor', rate: '₹1,800 / acre' },
];

export default function B2bMachineryCreditSuite({ sharedPlot }: { sharedPlot?: SharedPlotContext }) {
  const [committedRfqs, setCommittedRfqs] = useState<string[]>([]);
  const [bookedChc, setBookedChc] = useState<string[]>([]);

  // Credit Eligibility Engine
  const [creditAcres, setCreditAcres] = useState(sharedPlot?.acres ?? 2.4);
  const [storedQuintals, setStoredQuintals] = useState(40);
  const { toast } = useToast();

  const creditCalc = useMemo(() => {
    const kccLimit = Math.round(creditAcres * 38000);
    const whrLoan = Math.round(storedQuintals * (sharedPlot?.modalPricePerQ ?? 3120) * 0.7);
    const totalEligible = kccLimit + whrLoan;
    const interestSavedVsInformal = Math.round(totalEligible * (0.36 - 0.115));
    return { kccLimit, whrLoan, totalEligible, interestSavedVsInformal };
  }, [creditAcres, storedQuintals, sharedPlot?.modalPricePerQ]);

  const handleCommitLot = async (rfqId: string, buyer: string) => {
    if (!committedRfqs.includes(rfqId)) setCommittedRfqs((p) => [...p, rfqId]);
    try {
      await fetch('/api/pilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'buyer-inquiry',
          name: sharedPlot?.hubName ?? 'Palamaner Farmer',
          phone: '9030822369',
          details: `Lot committed to ${buyer}`,
        }),
      });
    } catch {}
    toast({ title: 'B2B Lot Committed', description: `Weighbridge slot queued with ${buyer}.` });
  };

  const handleBookChc = (id: string, name: string) => {
    if (!bookedChc.includes(id)) setBookedChc((p) => [...p, id]);
    toast({ title: 'Machinery Slot Requested', description: `${name} assigned from nearest CHC.` });
  };

  return (
    <div className="space-y-6 bg-white p-5 sm:p-6">
      {/* 1. B2B Buyer RFQs */}
      <div className="rounded-xl border border-slate-200 p-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0F5132]">
            <ShoppingBag className="h-4 w-4" />
            <span>Direct B2B Buyer RFQ &amp; Contract Board</span>
          </div>
          <span className="font-mono text-xs text-sky-700">Zero Middleman Commission</span>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {B2B_RFQS.map((rfq) => {
            const done = committedRfqs.includes(rfq.id);
            return (
              <div key={rfq.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div>
                  <div className="text-xs font-semibold text-slate-900">{rfq.buyer}</div>
                  <div className="text-[11px] text-slate-600">{rfq.crop} · {rfq.qtyMt} MT needed</div>
                  <div className="mt-1 font-mono text-xs text-[#0F5132]">
                    ₹{rfq.offerPerQ.toLocaleString('en-IN')}/q · {rfq.settlement}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={done ? 'secondary' : 'default'}
                  onClick={() => handleCommitLot(rfq.id, rfq.buyer)}
                  className={done ? 'text-xs' : 'bg-[#0F5132] text-xs text-white hover:bg-[#0B3D26]'}
                >
                  {done ? <><CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Committed</> : 'Commit Lot'}
                </Button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Custom Hiring Equipment + 3. NBFC Credit Eligibility */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Custom Hiring Center */}
        <div className="rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-800">
            <Tractor className="h-4 w-4" />
            <span>Custom Hiring Center (CHC) Machinery Dispatch</span>
          </div>
          <div className="mt-3 space-y-2.5">
            {CHC_MACHINERY.map((m) => {
              const booked = bookedChc.includes(m.id);
              return (
                <div key={m.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-xs">
                  <div>
                    <div className="font-semibold text-slate-900">{m.name}</div>
                    <div className="text-[11px] text-slate-500">{m.hub} · <span className="font-mono text-slate-700">{m.rate}</span></div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleBookChc(m.id, m.name)}
                    className="h-7 text-xs"
                  >
                    {booked ? 'Queued' : 'Book'}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>

        {/* NBFC & Warehouse Receipt Credit Engine */}
        <div className="flex flex-col justify-between rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50/50 to-sky-50/50 p-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0F5132]">
              <PiggyBank className="h-4 w-4" />
              <span>NBFC Input Credit &amp; Warehouse Receipt (WHR) Eligibility</span>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Facilitation layer powered by your Digital Farm Passport &amp; stored cold-room receipts.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <span className="text-[11px] text-slate-500">Verified Acres</span>
                <Input
                  type="number"
                  min={0.5}
                  max={50}
                  step={0.5}
                  value={creditAcres}
                  onChange={(e) => setCreditAcres(Number(e.target.value) || 1)}
                  className="mt-1 bg-white font-mono text-xs"
                />
              </div>
              <div>
                <span className="text-[11px] text-slate-500">Cold-Room Stored (Quintals)</span>
                <Input
                  type="number"
                  min={0}
                  max={500}
                  value={storedQuintals}
                  onChange={(e) => setStoredQuintals(Number(e.target.value) || 0)}
                  className="mt-1 bg-white font-mono text-xs"
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-emerald-200 bg-white p-3">
                <div className="text-[11px] text-slate-500">Eligible Working Capital</div>
                <div className="mt-1 font-mono text-lg font-semibold text-[#0F5132] tabular-nums">
                  ₹{creditCalc.totalEligible.toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] text-slate-500">KCC + 70% WHR LTV @ 11.5%</div>
              </div>
              <div className="rounded-xl border border-sky-200 bg-white p-3">
                <div className="text-[11px] text-slate-500">Interest Saved vs Informal</div>
                <div className="mt-1 font-mono text-lg font-semibold text-sky-700 tabular-nums">
                  ₹{creditCalc.interestSavedVsInformal.toLocaleString('en-IN')} / yr
                </div>
                <div className="text-[10px] text-slate-500">Vs. 36% moneylender rate</div>
              </div>
            </div>
          </div>

          <div className="mt-3 text-[11px] text-slate-500">
            RICE acts strictly as a consent-based facilitation layer with regulated NBFC &amp; bank partners.
          </div>
        </div>
      </div>
    </div>
  );
}
