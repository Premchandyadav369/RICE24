'use client';

import { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { ShoppingBag, Tractor, PiggyBank, CheckCircle2 } from 'lucide-react';
import type { SharedPlotContext } from '@/types/rice-context';

const B2B_RFQS = [
  { id: 'rfq1', buyer: 'ITC Agri Business Division', region: 'Malwa (MP) / Deccan Corridor', crop: 'Grade-A Processing Tomato & Soybean', qtyMt: 80, offerPerQ: 4890, settlement: 'T+0 UPI Weighbridge' },
  { id: 'rfq2', buyer: 'Reliance Fresh Procurement', region: 'Nashik (MH) / South Horti Hub', crop: 'Export Onion, Tomato & Mango', qtyMt: 45, offerPerQ: 3450, settlement: '24h Bank Escrow' },
  { id: 'rfq3', buyer: 'National Dairy & Grain Pool', region: 'Karnal (HR) / Anand (GJ)', crop: 'Basmati Paddy, Wheat & Silage', qtyMt: 120, offerPerQ: 4150, settlement: 'e-NWR + T+0 UPI' },
  { id: 'rfq4', buyer: 'Spices Board Export Cluster', region: 'Guntur (AP) / Wayanad (KL) / Jorhat (AS)', crop: 'Black Pepper, Chilli & Organic Ginger', qtyMt: 20, offerPerQ: 15600, settlement: 'Escrow Verified' },
];

const CHC_MACHINERY = [
  { id: 'chc1', name: '45HP Tractor + Happy Seeder / Rotavator', hub: 'Punjab / Haryana / AP Hubs', rate: '₹620 / hour' },
  { id: 'chc2', name: '10L DGCA Agri-Drone Bio-Sprayer', hub: 'Nashik / Indore / South FPOs', rate: '₹380 / acre' },
  { id: 'chc3', name: 'Solar Mobile Grader & Pod Stripper', hub: 'Gujarat / Rayalaseema Belts', rate: '₹550 / hour' },
  { id: 'chc4', name: 'Multi-Crop Combine Harvester', hub: 'Pan-India Cluster CHCs', rate: '₹1,650 / acre' },
];

export default function B2bMachineryCreditSuite({ sharedPlot }: { sharedPlot?: SharedPlotContext }) {
  const [committedRfqs, setCommittedRfqs] = useState<string[]>([]);
  const [bookedChc, setBookedChc] = useState<string[]>([]);

  // Credit Eligibility Engine (auto-syncs when active hub or plot changes)
  const [creditAcres, setCreditAcres] = useState(sharedPlot?.acres ?? 2.4);
  const [storedQuintals, setStoredQuintals] = useState(40);
  const { toast } = useToast();

  useEffect(() => {
    if (typeof sharedPlot?.acres === 'number' && sharedPlot.acres > 0) {
      setCreditAcres(sharedPlot.acres);
      setStoredQuintals(Math.max(10, Math.round(sharedPlot.acres * 18)));
    }
  }, [sharedPlot?.hubId, sharedPlot?.acres]);

  const modalPerQ = sharedPlot?.modalPricePerQ ?? 3120;
  const creditCalc = useMemo(() => {
    const safeAcres = Math.max(0.25, creditAcres);
    const safeQ = Math.max(0, storedQuintals);
    const kccLimit = Math.round(safeAcres * 38000);
    const whrLoan = Math.round(safeQ * modalPerQ * 0.7);
    const totalEligible = kccLimit + whrLoan;
    const interestSavedVsInformal = Math.round(totalEligible * (0.36 - 0.115));
    return { kccLimit, whrLoan, totalEligible, interestSavedVsInformal };
  }, [creditAcres, storedQuintals, modalPerQ]);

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
                <div className="text-[10px] text-slate-500">
                  KCC ₹{creditCalc.kccLimit.toLocaleString('en-IN')} ({creditAcres} ac×₹38k) + WHR ₹{creditCalc.whrLoan.toLocaleString('en-IN')} ({storedQuintals}q×₹{modalPerQ}×70%)
                </div>
              </div>
              <div className="rounded-xl border border-sky-200 bg-white p-3">
                <div className="text-[11px] text-slate-500">Interest Saved vs Informal</div>
                <div className="mt-1 font-mono text-lg font-semibold text-sky-700 tabular-nums">
                  ₹{creditCalc.interestSavedVsInformal.toLocaleString('en-IN')} / yr
                </div>
                <div className="text-[10px] text-slate-500">24.5% APR gap (36% informal vs 11.5% e-NWR)</div>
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
