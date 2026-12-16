'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Droplets,
  Globe2,
  MapPin,
  Sun,
  TrendingUp,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';

interface CorridorSpec {
  id: string;
  hubId: string;
  regionLabel: string;
  states: string;
  icarZone: string;
  crops: string;
  problem: string;
  transformation: string;
  incomeLift: string;
  waterEnergyMetric: string;
  svgX: number;
  svgY: number;
}

const INDIA_CORRIDORS: CorridorSpec[] = [
  {
    id: 'gangetic',
    hubId: 'karnal',
    regionLabel: 'Indo-Gangetic Basmati & Wheat Belt',
    states: 'Punjab · Haryana · Western UP',
    icarZone: 'Zone VI · Trans-Gangetic Plains',
    crops: 'Basmati Paddy, Wheat, Mustard',
    problem: 'Falling water tables & seasonal stubble burning penalties across high-intensity grain plots.',
    transformation: 'AWD + Direct-Seeded Rice sensors, in-situ biochar Verra VM0042 carbon monetization & 70% e-NWR silo hold.',
    incomeLift: '+₹24,500 / ac / yr (Carbon + Post-MSP Hold)',
    waterEnergyMetric: '-38% Borewell kWh · +1.6 tCO₂e/ac',
    svgX: 168,
    svgY: 82,
  },
  {
    id: 'western',
    hubId: 'anand',
    regionLabel: 'Gujarat & Saurashtra Clean-Energy Belt',
    states: 'Gujarat · Rajasthan',
    icarZone: 'Zone XIII · Gujarat Plains & Hills',
    crops: 'Cotton, Cumin, Groundnut, Dairy Fodder',
    problem: 'Grid voltage drops & high diesel irrigation bills eat farmer net margins during peak summer winds.',
    transformation: 'PM-KUSUM solar pumps + agrivoltaic shade microgrids paired with APEDA zero-residue spice traceability.',
    incomeLift: '+₹29,200 / ac / yr (Export Grade + Power Sale)',
    waterEnergyMetric: '10 kW Solar/ac · -65% Grid Dependency',
    svgX: 98,
    svgY: 162,
  },
  {
    id: 'central',
    hubId: 'indore',
    regionLabel: 'Malwa Soy, Wheat & Pulse Heartland',
    states: 'Madhya Pradesh · Chhattisgarh',
    icarZone: 'Zone VIII · Central Plateau & Hills',
    crops: 'Soybean, Sharbati Wheat, Chickpea, Potato',
    problem: 'Opaque oil-content mandi cuts & distressed harvest-week sales keep farmers below fair market realization.',
    transformation: 'Optical assay grading at FPO gate + bulk NPK input indent pooling (18%–22% discount) + automated GST E-Way bills.',
    incomeLift: '+₹18,400 / ac / yr (Assay Fairness + Bulk Savings)',
    waterEnergyMetric: '22% → 4% Storage Loss · T+0 UPI',
    svgX: 175,
    svgY: 168,
  },
  {
    id: 'sahyadri',
    hubId: 'nashik',
    regionLabel: 'Deccan Onion, Grape & Tomato Belt',
    states: 'Maharashtra · North Karnataka',
    icarZone: 'Zone IX · Western Plateau & Hills',
    crops: 'Onion, Table Grapes, Tomato, Pomegranate',
    problem: 'Sharp cyclical glut swings force growers into 48-hour distressed auctions every harvest peak.',
    transformation: 'Solar Controlled-Atmosphere pre-cooling within 10 km + Day-1 70% WHR working-capital credit + ONDC dispatch.',
    incomeLift: '+₹41,000 / ac / yr (Off-Peak Hold + Zero Waste)',
    waterEnergyMetric: '-42% ET₀ Drip · +14–45d Shelf Gain',
    svgX: 132,
    svgY: 214,
  },
  {
    id: 'eastern',
    hubId: 'siliguri',
    regionLabel: 'Eastern Terai, Potato & Makhana Bowl',
    states: 'West Bengal · Bihar · Odisha · Jharkhand',
    icarZone: 'Zone III · Lower Gangetic & Eastern Plateau',
    crops: 'Potato, Tea, Paddy, Makhana, Maize',
    problem: 'High-humidity fungal spikes and fragmented micro-plots (<1.5 ac) block institutional buyer contracting.',
    transformation: 'Collective Trust 30-ac operational pooling without losing land deeds + solar cold rooms + WhatsApp vernacular voice AI.',
    incomeLift: '+₹22,800 / ac / yr (Pooling + Fungal Early Alert)',
    waterEnergyMetric: '-31% Pesticide Cost · 100% Ownership Retained',
    svgX: 290,
    svgY: 138,
  },
  {
    id: 'northeast',
    hubId: 'jorhat',
    regionLabel: 'North-East Organic Spice & Bamboo Corridor',
    states: 'Assam · Meghalaya · Sikkim · Arunachal',
    icarZone: 'Zone II · Eastern Himalayan Region',
    crops: 'Nadia Ginger, Lakadong Turmeric, Black Tea, Mustard',
    problem: 'High-potency organic crops earn commodity spot prices due to missing export MRL audit & dehydration hubs.',
    transformation: 'Solar heat-pump spice dryers + QR farm passports + direct B2B spice-board & global wellness buyer contracts.',
    incomeLift: '+₹34,600 / ac / yr (Organic Export Premium)',
    waterEnergyMetric: 'Zero-Residue Audit · Solar Dehydration',
    svgX: 356,
    svgY: 128,
  },
  {
    id: 'southern-horti',
    hubId: 'palamaner',
    regionLabel: 'Southern Red-Soil Horticulture & Dairy Belt',
    states: 'Andhra Pradesh · Telangana · Tamil Nadu · Karnataka',
    icarZone: 'Zone X · Southern Plateau & Hills',
    crops: 'Tomato, Mango, Red Chilli, Groundnut, Maize',
    problem: 'Groundwater depletion (>800 ft) & peak summer harvest gluts trap rainfed families in cycle debt.',
    transformation: 'Integrated 4-Stack Model: food-forest intercropping, agrivoltaics shade, 10 km solar cold, and livestock fodder integration.',
    incomeLift: '+₹38,500 / ac / yr (4-Stack Integrated Acre)',
    waterEnergyMetric: '-45% Water via ET₀ · 70% WHR Credit',
    svgX: 196,
    svgY: 288,
  },
  {
    id: 'coastal-spices',
    hubId: 'wayanad',
    regionLabel: 'Western Ghats Coffee, Pepper & Cardamom Belt',
    states: 'Kerala · Coastal Karnataka · Goa',
    icarZone: 'Zone XII · West Coast Plains & Ghats',
    crops: 'Black Pepper, Arabica Coffee, Coconut, Cardamom',
    problem: 'Export lots face rejection from strict European EUDR deforestation rules & erratic monsoon curing losses.',
    transformation: 'Geo-fenced polygon EUDR compliance + solar biomass spice curing + GI-verified direct export escrow.',
    incomeLift: '+₹46,000 / ac / yr (EUDR Compliant Export)',
    waterEnergyMetric: 'Polygon Verified · Direct Exporter Escrow',
    svgX: 162,
    svgY: 318,
  },
];

const NATIONAL_DPI_PILLARS = [
  'AgriStack UFSI Ready',
  '1,389+ e-NAM Mandis',
  'ONDC AGR10 Protocol',
  'WDRA e-NWR 70% Credit',
  'PM-KUSUM 60% Solar',
  'Verra VM0042 Carbon',
  '12+ Indian Languages',
];

export function IndiaAgriRevolutionAtlas() {
  const { lang, activePlot, selectHubById } = useRiceOs();
  const isTe = lang === 'te';

  const [selectedId, setSelectedId] = useState<string>('gangetic');
  const current = INDIA_CORRIDORS.find((c) => c.id === selectedId) ?? INDIA_CORRIDORS[0];

  const activateCorridor = (hubId: string) => {
    selectHubById(hubId);
    const el = document.getElementById('platform');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="india-revolution" className="border-y border-emerald-200/70 bg-gradient-to-b from-white via-emerald-50/35 to-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-900">
              <Globe2 className="h-3.5 w-3.5 text-emerald-700" />
              {isTe
                ? 'ఆల్-ఇండియా 15 ICAR జోన్లు • భారత వ్యవసాయ విప్లవం'
                : 'Pan-India Infrastructure • Built for All 15 ICAR Agro-Climatic Zones'}
            </div>
            <h2 className="mt-3 text-2xl sm:text-4xl font-bold tracking-tight text-slate-950">
              {isTe
                ? 'పంజాబ్ నుండి కేరళ వరకు, గుజరాత్ నుండి అస్సాం వరకు — ప్రతి భారతీయ ఎకరానికి ఒకే ఆపరేటింగ్ సిస్టమ్.'
                : 'Built to Revolutionize Indian Agriculture — From Punjab Wheat to Assam Spices.'}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              {isTe
                ? 'ఏ ప్రాంతపు రైతు అయినా తమ పంట, మట్టి, సోలార్ & కోల్డ్ చైన్ కారిడార్‌ను ఎంచుకొని లైవ్ OS లో చూడవచ్చు.'
                : 'Not locked to any single district: every crop regime across Bharat plugs into one deterministic agronomy, clean-energy, micro-cold, and embedded fintech stack.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs shadow-2xs shrink-0">
            <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Active OS Corridor</div>
            <div className="font-bold text-[#0A3B1E]">
              {activePlot.hubName} • {activePlot.crop}
            </div>
          </div>
        </div>

        {/* DPI Stack Ribbon */}
        <div className="mt-6 flex flex-wrap gap-2">
          {NATIONAL_DPI_PILLARS.map((pill) => (
            <span
              key={pill}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1 font-mono text-[11px] font-semibold text-slate-700 shadow-2xs"
            >
              {pill}
            </span>
          ))}
        </div>

        {/* Interactive National Corridor Map + Deep-Dive Card */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12 items-stretch">
          {/* Interactive Map Schematic */}
          <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-[#071B12] p-5 text-white flex flex-col justify-between shadow-lg">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-300">
                National Corridor Explorer (8 Belts)
              </span>
              <Compass className="h-4 w-4 text-emerald-400" />
            </div>

            <svg
              viewBox="0 0 420 365"
              role="img"
              aria-label="Interactive Pan-India agricultural revolution corridors map"
              className="my-3 w-full h-auto select-none"
            >
              {/* Stylized India Polygon Backdrop */}
              <path
                d="M158 24 L208 32 L224 72 L268 96 L338 112 L392 108 L384 152 L344 166 L306 154 L288 192 L252 224 L216 276 L192 344 L162 344 L132 288 L112 224 L74 176 L88 134 L126 98 L142 54 Z"
                fill="#0D3322"
                stroke="#34D399"
                strokeOpacity="0.45"
                strokeWidth="2"
              />

              {/* National Mesh Connection Lines */}
              {INDIA_CORRIDORS.map((c) => (
                <line
                  key={`line-${c.id}`}
                  x1={c.svgX}
                  y1={c.svgY}
                  x2={current.svgX}
                  y2={current.svgY}
                  stroke="#38BDF8"
                  strokeOpacity={c.id === current.id ? 0 : 0.22}
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
              ))}

              {/* Clickable Corridor Nodes */}
              {INDIA_CORRIDORS.map((c) => {
                const active = c.id === current.id;
                return (
                  <g
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className="cursor-pointer"
                  >
                    {active && <circle cx={c.svgX} cy={c.svgY} r="18" fill="#FBBF24" fillOpacity="0.22" />}
                    <circle
                      cx={c.svgX}
                      cy={c.svgY}
                      r={active ? 8 : 5.5}
                      fill={active ? '#FBBF24' : '#10B981'}
                      stroke="#FFFFFF"
                      strokeWidth={active ? 2 : 1.2}
                    />
                    <text
                      x={c.svgX}
                      y={c.svgY - 11}
                      textAnchor="middle"
                      fill={active ? '#FDE68A' : '#CBD5E1'}
                      fontSize={active ? '10.5' : '9'}
                      fontWeight={active ? 'bold' : 'normal'}
                      fontFamily="monospace"
                    >
                      {c.hubId.toUpperCase()}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="text-[11px] font-mono text-emerald-200/80">
              Click any pin across North, West, East, North-East, Central &amp; South India
            </div>
          </div>

          {/* Corridor Details & Live OS Activation */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {INDIA_CORRIDORS.map((c) => {
                const active = c.id === current.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedId(c.id)}
                    className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${
                      active
                        ? 'border-[#0A3B1E] bg-[#0A3B1E] text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="truncate">{c.hubId.toUpperCase()}</div>
                    <div className={`truncate text-[10px] font-normal ${active ? 'text-amber-300' : 'text-slate-500'}`}>
                      {c.states.split('·')[0].trim()}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex-1 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 font-mono text-[11px] font-bold text-emerald-900">
                    <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                    {current.states}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">{current.icarZone}</span>
                </div>

                <h3 className="mt-3 text-xl sm:text-2xl font-extrabold text-slate-900">
                  {current.regionLabel}
                </h3>
                <div className="mt-1 text-xs font-semibold text-emerald-800">
                  Focus Crops: {current.crops}
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-rose-100 bg-rose-50/60 p-3.5">
                    <div className="font-mono text-[10px] font-bold uppercase text-rose-800">Structural Bottleneck</div>
                    <p className="mt-1 text-xs text-slate-700 leading-relaxed">{current.problem}</p>
                  </div>
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                    <div className="font-mono text-[10px] font-bold uppercase text-emerald-800">RICE Full-Stack Reset</div>
                    <p className="mt-1 text-xs text-slate-700 leading-relaxed">{current.transformation}</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap gap-3 text-xs">
                  <span className="inline-flex items-center gap-1 font-bold text-[#0A3B1E]">
                    <TrendingUp className="h-4 w-4 text-emerald-700" />
                    {current.incomeLift}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-sky-800">
                    <Sun className="h-4 w-4 text-amber-500" />
                    <Droplets className="h-3.5 w-3.5 text-sky-600" />
                    {current.waterEnergyMetric}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => activateCorridor(current.hubId)}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0A3B1E] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#082d17] transition"
                >
                  <CheckCircle2 className="h-4 w-4 text-amber-300" />
                  Load {current.hubId.toUpperCase()} in Live OS
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
