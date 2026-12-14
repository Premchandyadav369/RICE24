'use client';

import { useState } from 'react';
import { Sun, CalendarRange, Sprout, PackageCheck, ArrowRight } from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';

type UtilTab = 'solar' | 'bio' | 'calendar' | 'packhouse';

const MARKET_WINDOWS: Record<
  string,
  { glutMonths: string; reboundMonths: string; spreadPct: number; adviceEn: string; adviceTe: string }
> = {
  Tomato: {
    glutMonths: 'Jan – Feb & Aug',
    reboundMonths: 'Apr – Jun & Oct – Nov',
    spreadPct: 165,
    adviceEn: 'Stagger nursery by 18 days and use 12°C micro-cold for 10–14 days during Feb/Aug gluts.',
    adviceTe: 'ఫిబ్రవరి/ఆగస్టు ధర తగ్గినప్పుడు 10–14 రోజులు 12°C కోల్డ్-రూమ్‌లో నిల్వ చేసి మంచి ధరకు విక్రయించండి.',
  },
  'Red Chilli': {
    glutMonths: 'Feb – Mar (Peak Guntur Yard Arrival)',
    reboundMonths: 'Aug – Nov',
    spreadPct: 38,
    adviceEn: 'Sun-dry to <10% moisture, lock Lot in Cold Storage + take 70% WHR loan to catch Oct export rally.',
    adviceTe: 'తేమ <10% వరకు ఎండబెట్టి కోల్డ్ స్టోరేజీలో నిల్వ చేసి 70% WHR రుణంతో అక్టోబర్ ధర పెరుగుదలను పొందండి.',
  },
  Turmeric: {
    glutMonths: 'Mar – Apr',
    reboundMonths: 'Sep – Dec',
    spreadPct: 34,
    adviceEn: 'Steam-boil & polish for >4.5% curcumin grade; hold under e-NWR instead of Apr spot sale.',
    adviceTe: 'ఆవిరి ఉడికించి పాలిష్ చేసి ఏప్రిల్‌లో అమ్మకుండా e-NWR పై సెప్టెంబర్-డిసెంబర్ వరకు నిల్వ చేయండి.',
  },
  Onion: {
    glutMonths: 'Mar – May (Rabi Peak)',
    reboundMonths: 'Sep – Nov',
    spreadPct: 112,
    adviceEn: 'Curing + ventilated bottom-airflow storage cuts sprouting loss below 6% for Sep–Oct peak.',
    adviceTe: 'గాలి ప్రసరణ ఉన్న నిల్వ గదిలో ఉంచడం ద్వారా నష్టాన్ని 6% లోపు ఉంచి సెప్టెంబర్-అక్టోబర్ ధర పొందండి.',
  },
  Paddy: {
    glutMonths: 'Nov – Dec (Kharif Harvest)',
    reboundMonths: 'Mar – May',
    spreadPct: 19,
    adviceEn: 'Verify <14% moisture on e-NAM assay desk first to avoid moisture-cut deductions at mill gate.',
    adviceTe: 'మిల్లు గేట్ వద్ద కోత లేకుండా ఉండటానికి ముందుగా 14% లోపు తేమ ఉండేలా చూసుకోండి.',
  },
};

export default function RuralUtilitiesSuite() {
  const { lang, activePlot } = useRiceOs();
  const isTe = lang === 'te';
  const [subTab, setSubTab] = useState<UtilTab>('solar');

  // 1. PM-KUSUM Solar Pump & Agrivoltaics controls
  const [energyMode, setEnergyMode] = useState<'pump' | 'agrivoltaics'>('agrivoltaics');
  const [depthFt, setDepthFt] = useState<number>(180);
  const [dieselHoursDay, setDieselHoursDay] = useState<number>(4);
  const [kwPerAcre, setKwPerAcre] = useState<number>(10);
  const [gcrPct, setGcrPct] = useState<number>(30);

  // 2. Packhouse crate sizer
  const [harvestQuintals, setHarvestQuintals] = useState<number>(Math.round(activePlot.acres * 35));

  // Solar HP sizing
  const recommendedHp = depthFt > 260 ? 7.5 : depthFt > 140 ? 5 : 3;
  const solarKwp = recommendedHp === 7.5 ? 7.5 : recommendedHp === 5 ? 5 : 3;
  const grossCostInr = solarKwp * 54000;
  const kusumSubsidy60Pct = Math.round(grossCostInr * 0.6);
  const farmerShareInr = grossCostInr - kusumSubsidy60Pct;
  const annualDieselSavedInr = Math.round(dieselHoursDay * 180 * 115); // 180 irrigation days/yr * Rs 115/hr fuel+maint
  const paybackYears = +(farmerShareInr / Math.max(1, annualDieselSavedInr)).toFixed(1);

  // Bio-Input DIY scaling for activePlot.acres
  const acres = activePlot.acres;
  const jeevamCowDungKg = Math.round(10 * acres);
  const jeevamUrineL = Math.round(10 * acres);
  const jeevamJaggeryKg = +(2 * acres).toFixed(1);
  const jeevamPulseKg = +(2 * acres).toFixed(1);
  const waterDrums = Math.ceil(acres); // 1 x 200L drum per acre

  // Packhouse math
  const crates20Kg = Math.ceil((harvestQuintals * 100) / 20);
  const preCoolingHours = +(harvestQuintals / 12).toFixed(1);
  const marketWin = MARKET_WINDOWS[activePlot.crop] ?? MARKET_WINDOWS.Tomato;

  const tabs: { id: UtilTab; label: string; icon: typeof Sun }[] = [
    { id: 'solar', label: isTe ? 'అగ్రివోల్టాయిక్స్ & సోలార్ పంప్' : 'Agrivoltaics & Solar Energy', icon: Sun },
    { id: 'bio', label: isTe ? 'జీవామృతం & సేంద్రీయ తయారీ' : 'On-Farm Bio-Input Recipes', icon: Sprout },
    { id: 'calendar', label: isTe ? 'మండి ధర సీజన్ క్యాలెండర్' : 'Arrival & Price Arbitrage Calendar', icon: CalendarRange },
    { id: 'packhouse', label: isTe ? 'ప్యాక్‌హౌస్ & క్రేట్ ప్లానర్' : 'Packhouse & Crate Sizer', icon: PackageCheck },
  ];

  return (
    <div key={lang} className="rice-lang-fade p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-amber-950 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-200">
              <Sun className="h-3 w-3" />
              {isTe ? 'గ్రామీణ మౌలిక సదుపాయాలు' : 'Rural Energy, Bio-Prep & Packhouse'}
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              {activePlot.hubName} · {activePlot.crop} · {acres} ac
            </span>
          </div>
          <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-slate-950">
            {isTe
              ? 'PM-KUSUM సోలార్ పంప్, జీవామృతం తయారీ, మండి సీజన్ & ప్యాక్‌హౌస్ ప్లానర్'
              : 'PM-KUSUM Solar Pumping, DIY ZBNF Bio-Recipes, Price Calendar & Crate Sizer'}
          </h3>
        </div>

        <div className="inline-flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-200'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <Icon className="h-3.5 w-3.5 text-amber-700" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. Agrivoltaics Canopy & PM-KUSUM Solar Pump */}
      {subTab === 'solar' && (
        <div className="rice-panel-enter mt-5 grid gap-5 lg:grid-cols-3">
          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5">
            <div className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-white p-1">
              <button
                type="button"
                onClick={() => setEnergyMode('agrivoltaics')}
                className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold ${
                  energyMode === 'agrivoltaics' ? 'bg-[#0A3B1E] text-white' : 'text-slate-600'
                }`}
              >
                Agrivoltaics
              </button>
              <button
                type="button"
                onClick={() => setEnergyMode('pump')}
                className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold ${
                  energyMode === 'pump' ? 'bg-[#0A3B1E] text-white' : 'text-slate-600'
                }`}
              >
                PM-KUSUM Pump
              </button>
            </div>

            {energyMode === 'agrivoltaics' ? (
              <>
                <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  Dual-Use Land + Clean Power ({acres} ac)
                </div>
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <span>Elevated Solar Array (kW / ac)</span>
                    <span className="font-mono font-semibold tabular-nums">{kwPerAcre} kW/ac</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={20}
                    step={2}
                    value={kwPerAcre}
                    onChange={(e) => setKwPerAcre(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#0A3B1E]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <span>Ground Coverage Ratio (GCR 25–35%)</span>
                    <span className="font-mono font-semibold tabular-nums">{gcrPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={45}
                    step={5}
                    value={gcrPct}
                    onChange={(e) => setGcrPct(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#0A3B1E]"
                  />
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600">
                  4.0m elevated rows preserve tractor clearance, boost shade-spice yield (turmeric/ginger) by <strong>+18%</strong>, cool PV panels <strong>+3.2%</strong>, and cut evaporation by <strong>{Math.round(18 + gcrPct * 0.6)}%</strong>.
                </p>
              </>
            ) : (
              <>
                <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  Borewell &amp; Diesel Replacement
                </div>
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <span>Borewell Head Depth (ft)</span>
                    <span className="font-mono font-semibold tabular-nums">{depthFt} ft</span>
                  </div>
                  <input
                    type="range"
                    min={60}
                    max={850}
                    step={20}
                    value={depthFt}
                    onChange={(e) => setDepthFt(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#0A3B1E]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <span>Current Pumping Hours / Day</span>
                    <span className="font-mono font-semibold tabular-nums">{dieselHoursDay} hrs</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={10}
                    step={1}
                    value={dieselHoursDay}
                    onChange={(e) => setDieselHoursDay(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#0A3B1E]"
                  />
                </div>
              </>
            )}
          </div>

          {energyMode === 'agrivoltaics' ? (
            <div className="grid gap-3 sm:grid-cols-3 lg:col-span-2">
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-amber-900">
                  Clean Generation &amp; LER ({acres} ac)
                </div>
                <div className="mt-2 font-mono text-2xl font-semibold text-slate-950 tabular-nums">
                  {Math.round(kwPerAcre * acres * 1496).toLocaleString('en-IN')} kWh
                </div>
                <div className="mt-1 text-xs text-amber-900">
                  LER {(0.98 + Math.min(0.85, gcrPct / 42)).toFixed(2)}x · +3.2% PV cooling · {((kwPerAcre * acres * 1496 * 0.716) / 1000).toFixed(1)} tCO₂ avoided
                </div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-800">
                  Net Solar Surplus (DISCOM ₹3.4/kWh)
                </div>
                <div className="mt-2 font-mono text-2xl font-semibold text-emerald-950 tabular-nums">
                  ₹{Math.round(kwPerAcre * acres * 1496 * 3.4 * 0.85).toLocaleString('en-IN')}/yr
                </div>
                <div className="mt-1 text-xs text-emerald-800">
                  Plus +{Math.round(42000 * acres).toLocaleString('en-IN')} crop value kept (not leased-only)
                </div>
              </div>
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-sky-900">
                  Aquifer Water Saved / Yr
                </div>
                <div className="mt-2 font-mono text-2xl font-semibold text-slate-950 tabular-nums">
                  {(1.25 * (gcrPct / 30) * acres).toFixed(2)} ML
                </div>
                <div className="mt-1 text-xs text-sky-800">-{Math.round(18 + gcrPct * 0.6)}% canopy evaporation loss</div>
              </div>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-3 lg:col-span-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Recommended Pump Size
                </div>
                <div className="mt-2 font-mono text-2xl font-semibold text-slate-950 tabular-nums">
                  {recommendedHp} HP Solar
                </div>
                <div className="mt-1 text-xs text-slate-600">{solarKwp} kWp PV Array</div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-800">
                  Net Cost After 60% Subsidy
                </div>
                <div className="mt-2 font-mono text-2xl font-semibold text-emerald-950 tabular-nums">
                  ₹{farmerShareInr.toLocaleString('en-IN')}
                </div>
                <div className="mt-1 text-xs text-emerald-800">
                  Subsidy saves ₹{kusumSubsidy60Pct.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-amber-900">
                  Diesel Fuel Saved / Year
                </div>
                <div className="mt-2 font-mono text-2xl font-semibold text-slate-950 tabular-nums">
                  ₹{annualDieselSavedInr.toLocaleString('en-IN')}
                </div>
                <div className="mt-1 text-xs text-amber-900">Payback ~{paybackYears} yrs</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. On-Farm DIY Bio-Input Recipes */}
      {subTab === 'bio' && (
        <div className="rice-panel-enter mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-5">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-800">
              Scaled for {acres} Acres · Zero-Cost Ferment
            </div>
            <h4 className="mt-1 text-base font-semibold text-slate-950">
              {isTe ? 'ద్రవ జీవామృతం తయారీ (ప్రతి 15 రోజులకు)' : 'Jeevamrutham Liquid Ferment (48h Cure)'}
            </h4>
            <ul className="mt-3 space-y-1.5 text-xs text-slate-700 tabular-nums">
              <li>• Desi Cow Dung: <strong>{jeevamCowDungKg} kg</strong></li>
              <li>• Desi Cow Urine: <strong>{jeevamUrineL} Liters</strong></li>
              <li>• Black Jaggery (Natu Bellam): <strong>{jeevamJaggeryKg} kg</strong></li>
              <li>• Pulse / Besan Flour: <strong>{jeevamPulseKg} kg</strong></li>
              <li>• Handful live bund soil in <strong>{waterDrums} × 200L drums</strong></li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Foliar &amp; Soil Immunity Stack
            </div>
            <h4 className="mt-1 text-base font-semibold text-slate-950">
              {isTe ? 'బీజామృతం విత్తన శుద్ధి & వానపాముల ఎరువు' : 'Beejamrutham Seed Coat + Enriched Vermicompost'}
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Coat planting material for {acres} ac in Beejamrutham (30 min shade dry) before transplanting to cut damping-off by 70%. Enrich {Math.round(acres * 250)} kg/ac vermicompost with 2 kg <em>Trichoderma viride</em> for root-zone shielding.
            </p>
          </div>
        </div>
      )}

      {/* 3. Arrival & Price Arbitrage Calendar */}
      {subTab === 'calendar' && (
        <div className="rice-panel-enter mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-5">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-rose-800">
              Mandi Arrival Glut (Avoid Spot Sale)
            </div>
            <div className="mt-2 text-lg font-semibold text-slate-950">{marketWin.glutMonths}</div>
            <p className="mt-1 text-xs text-slate-600">Heavy gate arrivals compress farm-gate prices.</p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-800">
              Target Price Peak Window
            </div>
            <div className="mt-2 text-lg font-semibold text-emerald-950">{marketWin.reboundMonths}</div>
            <p className="mt-1 text-xs font-medium text-emerald-800 tabular-nums">
              Historical seasonal spread: +{marketWin.spreadPct}%
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Actionable Strategy
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              {isTe ? marketWin.adviceTe : marketWin.adviceEn}
            </p>
          </div>
        </div>
      )}

      {/* 4. Packhouse & Crate Sizer */}
      {subTab === 'packhouse' && (
        <div className="rice-panel-enter mt-5 grid gap-5 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span>Harvest Volume to Pack (Quintals)</span>
              <span className="font-mono font-semibold tabular-nums">{harvestQuintals} q</span>
            </div>
            <input
              type="range"
              min={10}
              max={500}
              step={10}
              value={harvestQuintals}
              onChange={(e) => setHarvestQuintals(Number(e.target.value))}
              className="mt-2.5 w-full accent-[#0A3B1E]"
            />
            <p className="mt-3 text-[11px] text-slate-500">
              Standardized 20 kg ventilated HDPE crates eliminate 8% gunny-bag bruising loss during APMC/B2B transit.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                Ventilated Crates Needed (20 kg)
              </div>
              <div className="mt-2 font-mono text-3xl font-semibold text-slate-950 tabular-nums">
                {crates20Kg.toLocaleString('en-IN')} crates
              </div>
              <div className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-700">
                <ArrowRight className="h-3 w-3" />
                Zero-bruise optical Grade-A dispatch
              </div>
            </div>
            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-sky-900">
                Pre-Cooling Chamber Cycle Time
              </div>
              <div className="mt-2 font-mono text-3xl font-semibold text-slate-950 tabular-nums">
                {preCoolingHours} hrs
              </div>
              <div className="mt-1 text-xs text-sky-800">
                Drops field heat before reefer dispatch
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
