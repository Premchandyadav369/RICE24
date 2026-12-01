'use client';

import { useState, useMemo } from 'react';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import {
  Sprout,
  Droplets,
  IndianRupee,
  CheckCircle2,
  TrendingUp,
  Download,
  Sparkles,
} from 'lucide-react';
import type { SharedPlotContext } from '@/types/rice-context';

interface ModernMethod {
  id: string;
  name: string;
  tag: string;
  minAcres: number;
  idealWater: ('limited' | 'reliable' | 'urban')[];
  budgetTier: 'low' | 'medium' | 'high';
  subsidyEligiblePct: number;
  capexPerAcre: number; // INR
  opexPerYearPerAcre: number; // INR
  revenuePerYearPerAcre: number; // INR
  waterSavingPct: number;
  paybackMonths: number;
  crops: string[];
  capexBreakdown: { item: string; sharePct: number }[];
  opexBreakdown: { item: string; sharePct: number }[];
  whyItFits: string;
}

const MODERN_METHODS: ModernMethod[] = [
  {
    id: 'drip-mulch',
    name: 'Precision Drip + Mulching + Fertigation',
    tag: 'Open-Field High ROI',
    minAcres: 0.5,
    idealWater: ['limited', 'reliable'],
    budgetTier: 'low',
    subsidyEligiblePct: 55,
    capexPerAcre: 58000,
    opexPerYearPerAcre: 64000,
    revenuePerYearPerAcre: 185000,
    waterSavingPct: 52,
    paybackMonths: 8,
    crops: ['Hybrid Tomato', 'Guntur Chilli', 'Capsicum', 'Papaya'],
    capexBreakdown: [
      { item: '16mm Inline Drip Laterals & Venturi', sharePct: 55 },
      { item: '25-Micron Silver-Black Mulch Film', sharePct: 22 },
      { item: 'Sand/Screen Filtration & Pressure Gauges', sharePct: 23 },
    ],
    opexBreakdown: [
      { item: 'Hybrid Seedlings & Bio-Fertilizers', sharePct: 40 },
      { item: 'Water-Soluble NPK & IPM Bio-Agents', sharePct: 30 },
      { item: 'Harvesting, Grading & APMC Haulage', sharePct: 30 },
    ],
    whyItFits: 'Fastest payback for Palamaner & Chittoor red soils; cuts evaporation by 52% and boosts marketable Grade-A fruit.',
  },
  {
    id: 'shade-net',
    name: 'UV-Stabilized 50% Shade-Net House',
    tag: 'Heat & Radiation Shield',
    minAcres: 0.25,
    idealWater: ['limited', 'reliable'],
    budgetTier: 'medium',
    subsidyEligiblePct: 50,
    capexPerAcre: 1850000,
    opexPerYearPerAcre: 240000,
    revenuePerYearPerAcre: 720000,
    waterSavingPct: 60,
    paybackMonths: 22,
    crops: ['Vegetable Nurseries', 'Capsicum', 'Ginger', 'Coriander'],
    capexBreakdown: [
      { item: 'GI Pipe Frame & 50% UV Shade Net', sharePct: 68 },
      { item: 'Micro-Fogger & Drip Automation', sharePct: 18 },
      { item: 'Raised Cocopeat Beds & Trellising', sharePct: 14 },
    ],
    opexBreakdown: [
      { item: 'Seedlings, Cocopeat & Micronutrients', sharePct: 45 },
      { item: 'Skilled Labor & Canopy Training', sharePct: 35 },
      { item: 'Cold-Chain Crates & Logistics', sharePct: 20 },
    ],
    whyItFits: 'Drops peak afternoon canopy heat by 4–6°C on high-radiation plateaus; ideal for year-round grafted seedling nurseries.',
  },
  {
    id: 'polyhouse',
    name: 'Naturally Ventilated Polyhouse',
    tag: 'Protected High-Density',
    minAcres: 0.25,
    idealWater: ['reliable', 'urban'],
    budgetTier: 'high',
    subsidyEligiblePct: 50,
    capexPerAcre: 3600000,
    opexPerYearPerAcre: 520000,
    revenuePerYearPerAcre: 1580000,
    waterSavingPct: 70,
    paybackMonths: 26,
    crops: ['Colored Capsicum', 'Seedless Cucumber', 'Cherry Tomato', 'Gerbera'],
    capexBreakdown: [
      { item: 'Galvanized Structure & 200-Micron UV Film', sharePct: 66 },
      { item: 'Insect-Proof 40-Mesh Net & Fogging', sharePct: 18 },
      { item: 'Automated Fertigation & Soil Sterilization', sharePct: 16 },
    ],
    opexBreakdown: [
      { item: 'Imported F1 Seeds & Substrates', sharePct: 38 },
      { item: 'Climate/Pest Management & Pruning Labor', sharePct: 42 },
      { item: 'B2B Retail Packaging & Refrigerated Dispatch', sharePct: 20 },
    ],
    whyItFits: 'Delivers 4–6x open-field yield with direct institutional B2B contracts to Bengaluru, Tirupati, and Chennai.',
  },
  {
    id: 'hydroponics',
    name: 'NFT / DWC Vertical Hydroponics',
    tag: 'Soilless Peri-Urban',
    minAcres: 0.05,
    idealWater: ['urban', 'reliable'],
    budgetTier: 'high',
    subsidyEligiblePct: 35,
    capexPerAcre: 5200000, // Scaled per acre equivalent; works on 0.05–0.25 ac
    opexPerYearPerAcre: 1100000,
    revenuePerYearPerAcre: 2950000,
    waterSavingPct: 90,
    paybackMonths: 20,
    crops: ['Butterhead Lettuce', 'Sweet Basil', 'Kale', 'Strawberries'],
    capexBreakdown: [
      { item: 'Food-Grade NFT Channels & A-Frame Racks', sharePct: 52 },
      { item: 'EC/pH Dosing Controllers & RO Unit', sharePct: 24 },
      { item: 'Climate Enclosure & Evaporative Cooling', sharePct: 24 },
    ],
    opexBreakdown: [
      { item: 'A+B Hydroponic Mineral Salts & Rockwool', sharePct: 35 },
      { item: 'Power (Pumps/Cooling) & Skilled Operator', sharePct: 45 },
      { item: 'Clamshell Retail Packs & Cold Delivery', sharePct: 20 },
    ],
    whyItFits: '90% water reduction on micro-plots (2,000–10,000 sq.ft); highest revenue per sq.ft near metro HORECA buyers.',
  },
  {
    id: 'syntropic',
    name: 'Syntropic Agroforestry & High-Density Orchard',
    tag: 'Regenerative Multi-Strata',
    minAcres: 1.0,
    idealWater: ['limited', 'reliable'],
    budgetTier: 'low',
    subsidyEligiblePct: 40,
    capexPerAcre: 48000,
    opexPerYearPerAcre: 24000,
    revenuePerYearPerAcre: 145000,
    waterSavingPct: 45,
    paybackMonths: 18,
    crops: ['Banganapalli Mango', 'Drumstick (Moringa)', 'Turmeric', 'Gliricidia'],
    capexBreakdown: [
      { item: 'Grafted Orchard Saplings & Alley Seeds', sharePct: 45 },
      { item: 'Keyline Contour Swale Earthworks', sharePct: 30 },
      { item: 'In-line Drip & Microbial Mycorrhizae', sharePct: 25 },
    ],
    opexBreakdown: [
      { item: 'Pruning & Biomass Chop-and-Drop', sharePct: 45 },
      { item: 'Jeevamrutham & Compost Top-Dressing', sharePct: 25 },
      { item: 'Multi-Harvest Picking & Sorting', sharePct: 30 },
    ],
    whyItFits: 'Zero-waste multi-tier canopy; understory turmeric/pulses pay bills in Year 1–2 while mango orchard matures.',
  },
  {
    id: 'aquaponics',
    name: 'Biofloc Aquaculture + Aquaponics',
    tag: 'Protein + Greens Loop',
    minAcres: 0.1,
    idealWater: ['limited', 'urban', 'reliable'],
    budgetTier: 'medium',
    subsidyEligiblePct: 40,
    capexPerAcre: 1400000,
    opexPerYearPerAcre: 460000,
    revenuePerYearPerAcre: 1080000,
    waterSavingPct: 85,
    paybackMonths: 16,
    crops: ['GIF Tilapia', 'Pangasius', 'Spinach / Mint Bio-Filter'],
    capexBreakdown: [
      { item: 'Tarpaulin / Concrete Biofloc Tanks & Liners', sharePct: 48 },
      { item: 'Roots Blowers, Solar Backup & Growbeds', sharePct: 34 },
      { item: 'Water Quality Sensors (DO, Ammonia, pH)', sharePct: 18 },
    ],
    opexBreakdown: [
      { item: 'Floating Fish Feed & Probiotic Floc', sharePct: 58 },
      { item: '24x7 Aeration Power & Fingerlings', sharePct: 27 },
      { item: 'Live Fish & Greens Cold Transport', sharePct: 15 },
    ],
    whyItFits: 'Produces high-protein fish + nutrient-rich hydroponic greens in one closed water loop on tiny footprints.',
  },
];

export default function ModernFarmingSuite({ sharedPlot }: { sharedPlot?: SharedPlotContext }) {
  const [acres, setAcres] = useState<number>(sharedPlot?.acres ?? 1.0);
  const [budget, setBudget] = useState<'low' | 'medium' | 'high'>('medium');
  const [water, setWater] = useState<'limited' | 'reliable' | 'urban'>('reliable');
  const [applySubsidy, setApplySubsidy] = useState<boolean>(true);
  const [selectedId, setSelectedId] = useState<string>('drip-mulch');

  const sqMeters = Math.round(acres * 4046.86);
  const sqFeet = Math.round(acres * 43560);

  const rankedMethods = useMemo(() => {
    return MODERN_METHODS.map((m) => {
      let score = 60;
      if (acres >= m.minAcres) score += 15;
      else score -= 20;

      if (m.idealWater.includes(water)) score += 15;
      if (m.budgetTier === budget) score += 12;
      else if (budget === 'low' && m.budgetTier === 'high') score -= 25;

      // Boost hydroponics/aquaponics for small <0.5 ac plots
      if (acres <= 0.3 && (m.id === 'hydroponics' || m.id === 'aquaponics')) score += 14;
      // Boost drip/syntropic for >= 1 ac open land
      if (acres >= 1.0 && (m.id === 'drip-mulch' || m.id === 'syntropic')) score += 10;

      return { ...m, fitScore: Math.min(98, Math.max(32, score)) };
    }).sort((a, b) => b.fitScore - a.fitScore);
  }, [acres, budget, water]);

  const activeMethod = rankedMethods.find((m) => m.id === selectedId) ?? rankedMethods[0];

  const financials = useMemo(() => {
    const grossCapex = Math.round(activeMethod.capexPerAcre * acres);
    const subsidyAmount = applySubsidy
      ? Math.round(grossCapex * (activeMethod.subsidyEligiblePct / 100))
      : 0;
    const netCapex = grossCapex - subsidyAmount;
    const annualOpex = Math.round(activeMethod.opexPerYearPerAcre * acres);
    const annualRevenue = Math.round(activeMethod.revenuePerYearPerAcre * acres);
    const annualNetProfit = annualRevenue - annualOpex;
    const paybackMonths =
      annualNetProfit > 0 ? Math.max(4, Math.round((netCapex / annualNetProfit) * 12)) : 36;
    const roiPct = netCapex > 0 ? Math.round((annualNetProfit / netCapex) * 100) : 0;

    return { grossCapex, subsidyAmount, netCapex, annualOpex, annualRevenue, annualNetProfit, paybackMonths, roiPct };
  }, [activeMethod, acres, applySubsidy]);

  const downloadCostSheet = () => {
    const lines = [
      `RICE — MODERN FARMING END-TO-END COST & ROI ANALYSIS`,
      `====================================================`,
      `Region        : ${sharedPlot?.hubName ?? 'Palamaner, Chittoor'}`,
      `Plot Area     : ${acres} Acres (${sqMeters.toLocaleString('en-IN')} m² / ${sqFeet.toLocaleString('en-IN')} sq.ft)`,
      `Method        : ${activeMethod.name} (Fit Score: ${activeMethod.fitScore}%)`,
      `Subsidy Mode  : ${applySubsidy ? `${activeMethod.subsidyEligiblePct}% PMKSY/MIDH Applied` : 'Unsubsidized'}`,
      `----------------------------------------------------`,
      `Gross CapEx   : ₹${financials.grossCapex.toLocaleString('en-IN')}`,
      `Govt Subsidy  : -₹${financials.subsidyAmount.toLocaleString('en-IN')}`,
      `Net Outlay    : ₹${financials.netCapex.toLocaleString('en-IN')}`,
      `Annual OpEx   : ₹${financials.annualOpex.toLocaleString('en-IN')}`,
      `Annual Revenue: ₹${financials.annualRevenue.toLocaleString('en-IN')}`,
      `Net Profit/Yr : ₹${financials.annualNetProfit.toLocaleString('en-IN')}`,
      `Annual ROI    : ${financials.roiPct}%`,
      `Est. Payback  : ${financials.paybackMonths} months`,
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RICE-${activeMethod.id}-cost-sheet.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 bg-white p-5 sm:p-6">
      {/* Top Configurator */}
      <div className="rounded-xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/50 via-white to-sky-50/50 p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-700">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Area-Based Modern Farming &amp; End-to-End Cost Engine</span>
            </div>
            <h3 className="mt-0.5 text-base font-semibold text-slate-900">
              Analyze Protected, Soilless, Biofloc &amp; Precision Open-Field Systems
            </h3>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800">
            <input
              type="checkbox"
              checked={applySubsidy}
              onChange={(e) => setApplySubsidy(e.target.checked)}
              className="rounded border-slate-300 text-[#0F5132]"
            />
            <span>Apply PMKSY / MIDH Govt Subsidy</span>
          </label>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-600">Land Area</span>
              <span className="font-mono font-semibold text-[#0F5132] tabular-nums">
                {acres} ac ({sqMeters.toLocaleString('en-IN')} m²)
              </span>
            </div>
            <Slider
              value={[acres]}
              min={0.1}
              max={10}
              step={0.1}
              onValueChange={([v]) => setAcres(Number(v.toFixed(1)))}
              className="mt-3"
            />
            <div className="mt-1.5 font-mono text-[10px] text-slate-400">
              {sqFeet.toLocaleString('en-IN')} sq.ft
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <span className="text-xs font-medium text-slate-600">Capital Budget Tier</span>
            <Select value={budget} onValueChange={(v) => setBudget(v as any)}>
              <SelectTrigger className="mt-2 h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low CapEx (&lt; ₹1.5 Lakh)</SelectItem>
                <SelectItem value="medium">Medium CapEx (₹1.5L – ₹10L)</SelectItem>
                <SelectItem value="high">Commercial CapEx (&gt; ₹10 Lakh)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <span className="text-xs font-medium text-slate-600">Water Availability</span>
            <Select value={water} onValueChange={(v) => setWater(v as any)}>
              <SelectTrigger className="mt-2 h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="limited">Limited Borewell / Rainfed</SelectItem>
                <SelectItem value="reliable">Reliable Drip / Canal</SelectItem>
                <SelectItem value="urban">Peri-Urban / Tank-Fed Micro Plot</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Main Split: Ranked Methods List + Full CapEx/OpEx Cost Sheet */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Ranked Modern Methods */}
        <div className="space-y-2.5 lg:col-span-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Ranked by Area &amp; Resource Fit
          </div>
          {rankedMethods.map((m) => {
            const isSelected = m.id === activeMethod.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedId(m.id)}
                className={`w-full rounded-xl border p-3.5 text-left transition-all ${
                  isSelected
                    ? 'border-[#0F5132] bg-emerald-50/70 shadow-sm'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900">{m.name}</span>
                  <span className="rounded-full bg-sky-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-900">
                    {m.fitScore}% Fit
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                  <span>{m.tag}</span>
                  <span className="font-mono text-emerald-700">-{m.waterSavingPct}% water</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: End-to-End Cost & ROI Breakdown */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="text-xs font-medium text-sky-700">
                  End-to-End Financial &amp; Technical Blueprint ({acres} ac)
                </div>
                <h4 className="mt-0.5 text-lg font-semibold text-slate-900">{activeMethod.name}</h4>
                <p className="mt-1 text-xs text-slate-600">{activeMethod.whyItFits}</p>
              </div>
              <Button size="sm" variant="outline" onClick={downloadCostSheet} className="h-8 gap-1.5 text-xs">
                <Download className="h-3.5 w-3.5" />
                <span>Export Cost Sheet</span>
              </Button>
            </div>

            {/* 4 Key Financial Cards */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-[11px] text-slate-500">Net CapEx Outlay</div>
                <div className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">
                  ₹{financials.netCapex.toLocaleString('en-IN')}
                </div>
                {applySubsidy && (
                  <div className="text-[10px] text-emerald-700">
                    Saves ₹{financials.subsidyAmount.toLocaleString('en-IN')} subsidy
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-[11px] text-slate-500">Annual OpEx</div>
                <div className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">
                  ₹{financials.annualOpex.toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] text-slate-500">Inputs + Labor</div>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                <div className="text-[11px] text-emerald-800">Net Annual Profit</div>
                <div className="mt-1 font-mono text-base font-semibold text-[#0F5132] tabular-nums">
                  ₹{financials.annualNetProfit.toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] text-emerald-700">ROI: {financials.roiPct}% / yr</div>
              </div>

              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3">
                <div className="text-[11px] text-sky-900">Break-Even</div>
                <div className="mt-1 font-mono text-base font-semibold text-sky-800 tabular-nums">
                  {financials.paybackMonths} mos
                </div>
                <div className="text-[10px] text-sky-700">Payback period</div>
              </div>
            </div>

            {/* CapEx vs OpEx Line-Item Breakdown */}
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-3.5">
                <div className="text-xs font-semibold text-slate-900">CapEx Line Items (Gross ₹{financials.grossCapex.toLocaleString('en-IN')})</div>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-600">
                  {activeMethod.capexBreakdown.map((c) => (
                    <li key={c.item} className="flex items-center justify-between gap-2">
                      <span>{c.item}</span>
                      <span className="font-mono font-medium text-slate-900 tabular-nums">
                        ₹{Math.round((financials.grossCapex * c.sharePct) / 100).toLocaleString('en-IN')}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 p-3.5">
                <div className="text-xs font-semibold text-slate-900">Annual OpEx Breakdown</div>
                <ul className="mt-2.5 space-y-2 text-xs text-slate-600">
                  {activeMethod.opexBreakdown.map((o) => (
                    <li key={o.item} className="flex items-center justify-between gap-2">
                      <span>{o.item}</span>
                      <span className="font-mono font-medium text-slate-900 tabular-nums">
                        ₹{Math.round((financials.annualOpex * o.sharePct) / 100).toLocaleString('en-IN')}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
            <div className="flex items-center gap-1.5">
              <Sprout className="h-3.5 w-3.5 text-[#0F5132]" />
              <span>Recommended Crops: <strong className="text-slate-900">{activeMethod.crops.join(', ')}</strong></span>
            </div>
            <div className="flex items-center gap-1 font-mono text-sky-700">
              <Droplets className="h-3.5 w-3.5" />
              <span>{activeMethod.waterSavingPct}% water saved vs flood</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
