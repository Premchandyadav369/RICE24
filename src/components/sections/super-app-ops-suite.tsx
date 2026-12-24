'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { BookOpen, Download, FlaskConical, Milk, Microscope, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import type { SharedPlotContext } from '@/types/rice-context';

interface KhataEntry {
  id: string;
  type: 'expense' | 'income';
  label: string;
  amount: number;
  date: string;
}

const DEFAULT_KHATA: KhataEntry[] = [
  { id: 'k1', type: 'expense', label: 'Hybrid Tomato Seedlings & Mulch', amount: 14500, date: '2026-08-12' },
  { id: 'k2', type: 'expense', label: 'Vermicompost + Trichoderma + Drip Bio-NPK', amount: 8200, date: '2026-08-25' },
  { id: 'k3', type: 'expense', label: 'Picking & Crates Labor', amount: 9400, date: '2026-09-14' },
  { id: 'k4', type: 'income', label: 'Grade-A Tomato Sale (28 q @ ₹3,120)', amount: 87360, date: '2026-09-17' },
];

const TANK_PROTOCOLS: Record<string, { name: string; ratePerLiter: string; unit: string; dosePer15L: number; dosePer200L: number; note: string }> = {
  neem: { name: 'Azadirachtin 1500 ppm Neem Oil', ratePerLiter: '3 ml / L', unit: 'ml', dosePer15L: 45, dosePer200L: 600, note: 'Spray after 17:00 IST to protect pollinators.' },
  trichoderma: { name: 'Trichoderma viride Bio-Fungicide', ratePerLiter: '5 g / L', unit: 'g', dosePer15L: 75, dosePer200L: 1000, note: 'Ideal for soil drench & root-zone wilt prevention.' },
  npk: { name: 'Water-Soluble NPK 19:19:19', ratePerLiter: '5 g / L', unit: 'g', dosePer15L: 75, dosePer200L: 1000, note: 'Run through drip venturi during vegetative-flowering shift.' },
  pseudomonas: { name: 'Pseudomonas fluorescens', ratePerLiter: '10 g / L', unit: 'g', dosePer15L: 150, dosePer200L: 2000, note: 'Never mix directly with copper fungicides.' },
};

export default function SuperAppOpsSuite({ sharedPlot }: { sharedPlot?: SharedPlotContext }) {
  // 1. Khata Ledger
  const [entries, setEntries] = useState<KhataEntry[]>(DEFAULT_KHATA);
  const [entryType, setEntryType] = useState<'expense' | 'income'>('expense');
  const [entryLabel, setEntryLabel] = useState('');
  const [entryAmount, setEntryAmount] = useState('');
  const [expectedYieldQ, setExpectedYieldQ] = useState(55);
  const [cloudSynced, setCloudSynced] = useState(false);
  const activeHubKey = (sharedPlot?.hubId || 'palamaner').toLowerCase();

  // 2. Tank-Mix Calculator
  const [tankProtocol, setTankProtocol] = useState('neem');
  const [tankSize, setTankSize] = useState<'15' | '200'>('15');
  const [tankAcres, setTankAcres] = useState(sharedPlot?.acres ?? 2.4);

  // 3. Livestock & Dairy Integration
  const [dairyCows, setDairyCows] = useState(3);
  const [poultryBirds, setPoultryBirds] = useState(40);

  // 4. Agronomist Visit Dispatch
  const [visitType, setVisitType] = useState('Soil Core Sampling + Lab Report');
  const [visitToken, setVisitToken] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const saved = localStorage.getItem('rice_khata_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const safeEntries = parsed
            .filter(
              (item): item is KhataEntry =>
                Boolean(item) &&
                typeof item === 'object' &&
                typeof item.id === 'string' &&
                (item.type === 'expense' || item.type === 'income' || (item as { type?: string }).type === 'sale') &&
                typeof item.amount === 'number' &&
                Number.isFinite(item.amount)
            )
            .map((item) => ({
              ...item,
              type: ((item as { type?: string }).type === 'sale' ? 'income' : item.type) as 'expense' | 'income',
            }));
          if (safeEntries.length > 0) {
            setEntries(safeEntries);
          } else if (parsed.length > 0) {
            localStorage.removeItem('rice_khata_v1');
          }
        } else {
          localStorage.removeItem('rice_khata_v1');
        }
      }
    } catch {
      try {
        localStorage.removeItem('rice_khata_v1');
      } catch {}
    }
    // Hydrate from Supabase Postgres Khata ledger (non-blocking)
    fetch(`/api/khata?hubId=${encodeURIComponent(activeHubKey)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j?.synced) setCloudSynced(true);
        if (Array.isArray(j?.entries) && j.entries.length > 0) {
          setEntries(j.entries);
          try {
            localStorage.setItem('rice_khata_v1', JSON.stringify(j.entries));
          } catch {}
        }
      })
      .catch(() => {});
  }, [activeHubKey]);

  const persistKhata = (next: KhataEntry[], added?: KhataEntry, deletedId?: string) => {
    setEntries(next);
    try {
      localStorage.setItem('rice_khata_v1', JSON.stringify(next));
    } catch {}
    if (added) {
      fetch('/api/khata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...added, hubId: activeHubKey }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          if (j?.synced) setCloudSynced(true);
        })
        .catch(() => {});
    }
    if (deletedId) {
      fetch(`/api/khata?id=${encodeURIComponent(deletedId)}`, { method: 'DELETE' }).catch(() => {});
    }
  };

  const exportKhataCsv = () => {
    const header = 'ID,Type,Label,Amount_INR,Date';
    const rows = entries.map((e) => `${e.id},${e.type},"${e.label.replace(/"/g, '""')}",${e.amount},${e.date}`);
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RICE-Farm-Khata-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const addKhataEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(entryAmount);
    if (!entryLabel.trim() || !amt) return;
    const item: KhataEntry = {
      id: `k-${Date.now()}`,
      type: entryType,
      label: entryLabel,
      amount: amt,
      date: new Date().toISOString().slice(0, 10),
    };
    const next: KhataEntry[] = [item, ...entries];
    persistKhata(next, item);
    setEntryLabel('');
    setEntryAmount('');
  };

  const khataSummary = useMemo(() => {
    const totalExpense = entries.filter((e) => e.type === 'expense').reduce((a, b) => a + b.amount, 0);
    const totalIncome = entries.filter((e) => e.type === 'income').reduce((a, b) => a + b.amount, 0);
    const netProfit = totalIncome - totalExpense;
    const breakEvenPerQ = expectedYieldQ > 0 ? Math.round(totalExpense / expectedYieldQ) : 0;
    return { totalExpense, totalIncome, netProfit, breakEvenPerQ };
  }, [entries, expectedYieldQ]);

  const activeMix = TANK_PROTOCOLS[tankProtocol];
  const tanksPerAcre = tankSize === '15' ? 12 : 1; // 180-200L spray volume per acre
  const totalTanks = Math.ceil(tanksPerAcre * tankAcres);
  const dosePerTank = tankSize === '15' ? activeMix.dosePer15L : activeMix.dosePer200L;

  const dairyMetrics = useMemo(() => {
    const greenFodderKgDay = dairyCows * 22;
    const dryFodderKgDay = dairyCows * 6;
    const dailyMilkLiters = dairyCows * 11;
    const monthlyMilkRevenue = dailyMilkLiters * 42 * 30;
    const monthlyCompostTonnes = Number(((dairyCows * 15 * 30 + poultryBirds * 0.12 * 30) / 1000).toFixed(2));
    return { greenFodderKgDay, dryFodderKgDay, dailyMilkLiters, monthlyMilkRevenue, monthlyCompostTonnes };
  }, [dairyCows, poultryBirds]);

  const bookAgronomistVisit = async () => {
    let ref = `RICE-AG-${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      const res = await fetch('/api/pilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'pilot',
          name: 'Agronomist Field Dispatch',
          phone: '9030822369',
          district: sharedPlot?.hubName ?? 'Palamaner, Chittoor',
          details: visitType,
        }),
      });
      const data = await res.json();
      if (data.referenceId) ref = data.referenceId;
    } catch {}
    setVisitToken(`${ref} · ${visitType} scheduled for ${sharedPlot?.hubName ?? 'Palamaner'}`);
    toast({ title: 'Field Visit Dispatched', description: `Tracking ${ref}` });
  };

  return (
    <div className="space-y-6 bg-white p-5 sm:p-6">
      {/* Row 1: Farm Khata + Tank-Mix Calculator */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Khata Ledger */}
        <div className="rounded-xl border border-slate-200 p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0F5132]">
              <BookOpen className="h-4 w-4" />
              <span>Farm Khata &amp; Break-Even P&amp;L Ledger</span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                  cloudSynced ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {cloudSynced ? 'Supabase Cloud Synced' : 'Offline Cache'}
              </span>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs text-slate-600">
              <span>
                Break-Even: <strong className="text-sky-700">₹{khataSummary.breakEvenPerQ}/q</strong> ({expectedYieldQ}q)
              </span>
              <button
                type="button"
                onClick={exportKhataCsv}
                className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-700 hover:bg-slate-100"
              >
                <Download className="h-3 w-3" />
                CSV
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg bg-slate-50 p-2.5">
              <div className="text-[10px] text-slate-500">Total Cost</div>
              <div className="font-mono text-sm font-semibold text-rose-700 tabular-nums">
                ₹{khataSummary.totalExpense.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-2.5">
              <div className="text-[10px] text-slate-500">Sales Logged</div>
              <div className="font-mono text-sm font-semibold text-sky-700 tabular-nums">
                ₹{khataSummary.totalIncome.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="rounded-lg bg-emerald-50 p-2.5">
              <div className="text-[10px] text-emerald-800">Net Season P&amp;L</div>
              <div className="font-mono text-sm font-semibold text-[#0F5132] tabular-nums">
                ₹{khataSummary.netProfit.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <form onSubmit={addKhataEntry} className="mt-4 flex flex-wrap gap-2">
            <Select value={entryType} onValueChange={(v) => setEntryType(v as any)}>
              <SelectTrigger className="w-28 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="expense">Expense</SelectItem>
                <SelectItem value="income">Sale</SelectItem>
              </SelectContent>
            </Select>
            <Input
              value={entryLabel}
              onChange={(e) => setEntryLabel(e.target.value)}
              placeholder="Item (e.g. Neem Cake 100kg)"
              className="flex-1 text-xs"
            />
            <Input
              type="number"
              value={entryAmount}
              onChange={(e) => setEntryAmount(e.target.value)}
              placeholder="₹ Amount"
              className="w-28 font-mono text-xs"
            />
            <Button type="submit" size="sm" className="bg-[#0F5132] text-white">
              <Plus className="h-4 w-4" />
            </Button>
          </form>

          <div className="mt-3 max-h-40 divide-y divide-slate-100 overflow-y-auto text-xs">
            {entries.map((e) => (
              <div key={e.id} className="flex items-center justify-between py-2">
                <div>
                  <span className="font-medium text-slate-800">{e.label}</span>
                  <span className="ml-2 font-mono text-[10px] text-slate-400">{e.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`font-mono font-semibold ${e.type === 'income' ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {e.type === 'income' ? '+' : '-'}₹{e.amount.toLocaleString('en-IN')}
                  </span>
                  <button
                    type="button"
                    onClick={() => persistKhata(entries.filter((x) => x.id !== e.id), undefined, e.id)}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tank-Mix Dosage Calculator */}
        <div className="flex flex-col justify-between rounded-xl border border-sky-200 bg-sky-50/40 p-5 lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-800">
              <FlaskConical className="h-4 w-4" />
              <span>Tank-Mix &amp; Sprayer Dosage Calculator</span>
            </div>
            <h4 className="mt-1 text-base font-semibold text-slate-900">Exact grams/ml per sprayer tank</h4>

            <div className="mt-4 space-y-3">
              <Select value={tankProtocol} onValueChange={setTankProtocol}>
                <SelectTrigger className="bg-white text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(TANK_PROTOCOLS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>
                      {v.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="grid grid-cols-2 gap-2">
                <Select value={tankSize} onValueChange={(v) => setTankSize(v as any)}>
                  <SelectTrigger className="bg-white text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15L Knapsack Sprayer</SelectItem>
                    <SelectItem value="200">200L Drip Venturi Drum</SelectItem>
                  </SelectContent>
                </Select>

                <Input
                  type="number"
                  min={0.5}
                  max={20}
                  step={0.5}
                  value={tankAcres}
                  onChange={(e) => setTankAcres(Number(e.target.value) || 1)}
                  className="bg-white font-mono text-xs"
                />
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-sky-200 bg-white p-4">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Dosage per {tankSize}L tank</span>
                <span className="font-mono text-sky-700">{activeMix.ratePerLiter}</span>
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold text-[#0F5132] tabular-nums">
                {dosePerTank} {activeMix.unit} / tank
              </div>
              <div className="mt-1 text-xs text-slate-600">
                Total for {tankAcres} ac: <strong>{totalTanks} tanks</strong> ({(dosePerTank * totalTanks).toLocaleString('en-IN')} {activeMix.unit})
              </div>
            </div>
          </div>

          <p className="mt-3 text-[11px] text-slate-600">{activeMix.note}</p>
        </div>
      </div>

      {/* Row 2: Integrated Livestock/Dairy + Village Agronomist Dispatch */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/30 p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0F5132]">
            <Milk className="h-4 w-4" />
            <span>Integrated Dairy &amp; Poultry Nutrient Loop (/s4ag-livestock)</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <span className="text-[11px] text-slate-500">Dairy Cows / Buffaloes</span>
              <Input
                type="number"
                min={0}
                max={50}
                value={dairyCows}
                onChange={(e) => setDairyCows(Number(e.target.value) || 0)}
                className="mt-1 bg-white font-mono text-xs"
              />
            </div>
            <div>
              <span className="text-[11px] text-slate-500">Backyard Poultry Birds</span>
              <Input
                type="number"
                min={0}
                max={1000}
                value={poultryBirds}
                onChange={(e) => setPoultryBirds(Number(e.target.value) || 0)}
                className="mt-1 bg-white font-mono text-xs"
              />
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center font-mono text-xs">
            <div className="rounded-lg border border-emerald-100 bg-white p-2.5">
              <div className="text-[10px] text-slate-500">Fodder / Day</div>
              <div className="font-semibold text-slate-900">{dairyMetrics.greenFodderKgDay} kg</div>
            </div>
            <div className="rounded-lg border border-emerald-100 bg-white p-2.5">
              <div className="text-[10px] text-slate-500">Milk Rev / Mo</div>
              <div className="font-semibold text-[#0F5132]">₹{dairyMetrics.monthlyMilkRevenue.toLocaleString('en-IN')}</div>
            </div>
            <div className="rounded-lg border border-emerald-100 bg-white p-2.5">
              <div className="text-[10px] text-slate-500">Compost Credit</div>
              <div className="font-semibold text-sky-700">{dairyMetrics.monthlyCompostTonnes} t/mo</div>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200 p-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-800">
              <Microscope className="h-4 w-4" />
              <span>Village Agronomist &amp; Soil-Core Dispatch</span>
            </div>
            <h4 className="mt-1 text-base font-semibold text-slate-900">
              Book physical soil sampling or drone visit ({sharedPlot?.hubName ?? 'Palamaner'})
            </h4>
            <Select value={visitType} onValueChange={setVisitType}>
              <SelectTrigger className="mt-3 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Soil Core Sampling + Lab Report">Soil Core Sampling + Lab Report (₹350)</SelectItem>
                <SelectItem value="Agri-Drone Bio-Foliar Spray">Agri-Drone Bio-Foliar Spray (₹420/ac)</SelectItem>
                <SelectItem value="Drip Line Pressure Audit">Drip Line Pressure Audit (Free for FPO)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="mt-4 space-y-2.5">
            {visitToken && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 font-mono text-xs text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                <span>{visitToken}</span>
              </div>
            )}
            <Button onClick={bookAgronomistVisit} className="w-full bg-[#0F5132] text-xs text-white hover:bg-[#0B3D26]">
              Dispatch Village Agronomist
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
