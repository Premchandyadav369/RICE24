'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  Compass,
  Cpu,
  Layers,
  Mic,
  Pause,
  Play,
  ShieldCheck,
  ThermometerSnowflake,
  TrendingUp,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';

interface AcreLayer {
  id: 'solar' | 'crops' | 'cold' | 'fintech';
  badge: string;
  titleEn: string;
  titleTe: string;
  metric: string;
  revPerAcreInr: number;
  bullets: string[];
  accent: string;
}

const ACRE_LAYERS: AcreLayer[] = [
  {
    id: 'solar',
    badge: 'LAYER 01 • CLEAN ENERGY CANOPY',
    titleEn: 'Elevated Agrivoltaic Solar + Pump Microgrid',
    titleTe: 'అగ్రివోల్టాయిక్స్ సోలార్ ప్యానెల్ & పంప్ మైక్రోగ్రిడ్',
    metric: '10 kW/ac • -35% Evaporation',
    revPerAcreInr: 42000,
    bullets: [
      'Overhead panels cut crop ET₀ transpiration loss by 30%–35% in summer heat',
      'Powers drip bores, micro-cold compressors, and surplus wheeling credit',
      'PM-KUSUM / community infrastructure SPV lowers farmer capex barrier',
    ],
    accent: 'text-amber-600 bg-amber-50 border-amber-200',
  },
  {
    id: 'crops',
    badge: 'LAYER 02 • REGENERATIVE AGRONOMY',
    titleEn: '30-Acre Pooled Block • Drip, Food Forest & s4ag AI',
    titleTe: '30-ఎకరాల సమీకృత బ్లాక్ • డ్రిప్ & AI పంట సలహా',
    metric: '+19% Yield • -28% Chemical Input',
    revPerAcreInr: 118000,
    bullets: [
      'Farmers keep 100% land title while farming shared contiguous blocks',
      'Live SoilGrids + Sentinel-2 NDVI + 49 deterministic ICAR/FAO-56 rules',
      'Bulk FPO input pooling slashes Urea/DAP/bio-input procurement cost by 18%–22%',
    ],
    accent: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  },
  {
    id: 'cold',
    badge: 'LAYER 03 • 10 KM MICRO-COLD & ASSAY GATE',
    titleEn: 'Solar Pre-Cooling + Digital Weighbridge & e-NWR',
    titleTe: '10 కి.మీ. సోలార్ కోల్డ్ రూమ్ + డిజిటల్ తూకం & e-NWR',
    metric: 'Spoilage 22% → 4% • 14–45d Hold',
    revPerAcreInr: 36000,
    bullets: [
      'Eliminates forced 48-hour distress dumping at harvest-peak price bottoms',
      'Computer-vision + moisture grading locks Grade-A off-take premiums',
      'Issues instant e-NWR crate receipt collateralized inside rural cold hubs',
    ],
    accent: 'text-sky-700 bg-sky-50 border-sky-200',
  },
  {
    id: 'fintech',
    badge: 'LAYER 04 • EMBEDDED FINTECH & CARBON RAIL',
    titleEn: '70% WHR Credit + T+0 UPI Escrow + Verra VM0042',
    titleTe: '70% WHR రుణం + T+0 UPI ఎస్క్రో + కార్బన్ ఆదాయం',
    metric: '3.4x–4.2x SaaS Multiplier',
    revPerAcreInr: 29500,
    bullets: [
      'Growers unlock 70% cash on Day 1 @ 11.5% p.a. vs 36% informal sahukar rates',
      'B2B ONDC / processor invoice auto-splits input BNPL, cold tariff & grower T+0 UPI',
      'Verified AWD irrigation & organic mulch generate additional Verra carbon cashflows',
    ],
    accent: 'text-teal-800 bg-teal-50 border-teal-200',
  },
];

interface FlowNode {
  id: string;
  step: string;
  title: string;
  actor: string;
  valueLabel: string;
  detail: string;
  rupeeDelta: string;
}

const VALUE_FLOW_NODES: FlowNode[] = [
  {
    id: 'voice',
    step: '01',
    title: '60s Voice Note',
    actor: 'Farmer (Telugu / EN)',
    valueLabel: 'CAC < ₹3,400',
    detail: 'Farmer records a 15-sec WhatsApp audio. Zero manual ERP typing required.',
    rupeeDelta: '₹0 Onboarding Friction',
  },
  {
    id: 'mcp',
    step: '02',
    title: 'MCP AI + Twin',
    actor: '41 Deterministic Engines',
    valueLabel: '12/12 AgriBench',
    detail: 'Combines Open-Meteo ET₀, SoilGrids, Sentinel-2 & bulk FPO input indenting.',
    rupeeDelta: '-₹7,400 Chemical Saved',
  },
  {
    id: 'cold',
    step: '03',
    title: 'Solar Micro-Cold',
    actor: '10 km Block Hub',
    valueLabel: '22% → 4% Loss',
    detail: 'Harvest is pre-cooled instead of dumped at distress mandi glut prices.',
    rupeeDelta: '+₹26,000 Spoilage Saved',
  },
  {
    id: 'whr',
    step: '04',
    title: '70% WHR Cash',
    actor: 'NBFC / KCC Rail',
    valueLabel: '11.5% vs 36% p.a.',
    detail: 'Farmer receives ₹70,000 Day-1 liquidity per ₹1L lot via e-NWR collateral.',
    rupeeDelta: '+₹3,800 Interest Saved',
  },
  {
    id: 'escrow',
    step: '05',
    title: 'Buyer T+0 Escrow',
    actor: 'ONDC / B2B & RICE',
    valueLabel: '3.6% Net Take-Rate',
    detail: 'Assayed Grade-A sale settles cleanly: Grower net payout + RICE fintech fee.',
    rupeeDelta: '₹3,600 RICE Net Revenue / ₹1L',
  },
];

export function InvestorVisualFlows() {
  const { lang } = useRiceOs();
  const isTe = lang === 'te';

  const [selectedLayerId, setSelectedLayerId] = useState<AcreLayer['id']>('solar');
  const [flowStepIdx, setFlowStepIdx] = useState<number>(0);
  const [isPlayingFlow, setIsPlayingFlow] = useState<boolean>(true);
  const [activeMarketTier, setActiveMarketTier] = useState<'tam' | 'sam' | 'som'>('som');

  useEffect(() => {
    if (!isPlayingFlow) return;
    const timer = setInterval(() => {
      setFlowStepIdx((prev) => (prev + 1) % VALUE_FLOW_NODES.length);
    }, 2400);
    return () => clearInterval(timer);
  }, [isPlayingFlow]);

  const activeLayer = ACRE_LAYERS.find((l) => l.id === selectedLayerId) ?? ACRE_LAYERS[0];
  const activeFlowNode = VALUE_FLOW_NODES[flowStepIdx];
  const combinedAcreValue = ACRE_LAYERS.reduce((acc, item) => acc + item.revPerAcreInr, 0);

  return (
    <div className="space-y-8">
      {/* SECTION A: Interactive 4-Stack Pooled Acre Cross-Section SVG Illustration */}
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-emerald-50/40 p-5 sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200/80 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-900">
              <Layers className="h-3.5 w-3.5" />
              {isTe ? '4-స్టాక్ ఎకరా ఆర్కిటెక్చర్ ఇలస్ట్రేషన్' : 'Interactive Illustration • 4-Stack Asset Per Acre'}
            </div>
            <h3 className="mt-2 text-lg sm:text-2xl font-extrabold text-slate-900">
              {isTe
                ? 'ఒకే ఎకరా నుండి నాలుగు నిరంతర ఆదాయ ప్రవాహాలు'
                : 'How One Pooled Acre Generates 4 Compounding Cashflows Without Touching Land Title'}
            </h3>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-white px-4 py-2 text-right shadow-2xs">
            <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Blended Gross Acre Output</div>
            <div className="font-mono text-xl font-extrabold text-[#0A3B1E]">
              ₹{combinedAcreValue.toLocaleString('en-IN')}/ac/yr
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-center">
          {/* Interactive Architectural SVG Cutaway */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#071B12] p-4 shadow-md">
              <svg
                viewBox="0 0 680 390"
                role="img"
                aria-label="Interactive 4-stack single-acre agrivoltaics, crop, solar micro-cold, and embedded fintech cross-section"
                className="w-full h-auto select-none"
              >
                <defs>
                  <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#071B12" />
                    <stop offset="100%" stopColor="#0D3322" />
                  </linearGradient>
                  <linearGradient id="solarPanelGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#0284C7" />
                    <stop offset="100%" stopColor="#1E3A8A" />
                  </linearGradient>
                  <linearGradient id="soilGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3F2718" />
                    <stop offset="100%" stopColor="#1F120A" />
                  </linearGradient>
                  <marker id="arrowHead" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                    <path d="M0,0 L6,3 L0,6 Z" fill="#34D399" />
                  </marker>
                </defs>

                <rect x="0" y="0" width="680" height="390" rx="14" fill="url(#skyGrad)" />

                {/* Sun & Satellite Telemetry Node */}
                <circle cx="585" cy="56" r="24" fill="#FBBF24" fillOpacity="0.9" />
                <circle cx="585" cy="56" r="36" fill="#FBBF24" fillOpacity="0.2" />
                <path d="M555 68 L340 130" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="5 5" strokeOpacity="0.65" />
                <text x="585" y="102" textAnchor="middle" fill="#FDE68A" fontSize="10" fontFamily="monospace">
                  10 kW Solar + NASA ET₀
                </text>

                {/* Layer 1: Agrivoltaics Elevated Canopy (Clickable) */}
                <g
                  onClick={() => setSelectedLayerId('solar')}
                  className="cursor-pointer transition-opacity hover:opacity-95"
                >
                  <rect
                    x="36"
                    y="72"
                    width="390"
                    height="58"
                    rx="10"
                    fill={selectedLayerId === 'solar' ? '#F59E0B' : '#F59E0B'}
                    fillOpacity={selectedLayerId === 'solar' ? 0.18 : 0.06}
                    stroke={selectedLayerId === 'solar' ? '#FBBF24' : '#F59E0B'}
                    strokeOpacity={selectedLayerId === 'solar' ? 0.95 : 0.35}
                    strokeWidth="2"
                  />
                  {/* Solar Array Slanted Panels */}
                  <polygon points="62,106 142,84 156,96 76,118" fill="url(#solarPanelGrad)" stroke="#93C5FD" strokeWidth="1.2" />
                  <polygon points="172,106 252,84 266,96 186,118" fill="url(#solarPanelGrad)" stroke="#93C5FD" strokeWidth="1.2" />
                  <polygon points="282,106 362,84 376,96 296,118" fill="url(#solarPanelGrad)" stroke="#93C5FD" strokeWidth="1.2" />
                  {/* Stilts */}
                  <line x1="100" y1="114" x2="100" y2="178" stroke="#CBD5E1" strokeWidth="3" />
                  <line x1="215" y1="114" x2="215" y2="178" stroke="#CBD5E1" strokeWidth="3" />
                  <line x1="330" y1="114" x2="330" y2="178" stroke="#CBD5E1" strokeWidth="3" />
                  <text x="46" y="62" fill="#FCD34D" fontSize="11" fontWeight="bold" fontFamily="monospace">
                    01 · AGRIVOLTAICS CANOPY (-35% EVAPORATION)
                  </text>
                </g>

                {/* Layer 2: Precision Crops + Soil Root Zone (Clickable) */}
                <g
                  onClick={() => setSelectedLayerId('crops')}
                  className="cursor-pointer"
                >
                  <rect
                    x="36"
                    y="150"
                    width="390"
                    height="92"
                    rx="10"
                    fill={selectedLayerId === 'crops' ? '#10B981' : '#10B981'}
                    fillOpacity={selectedLayerId === 'crops' ? 0.2 : 0.08}
                    stroke={selectedLayerId === 'crops' ? '#34D399' : '#10B981'}
                    strokeOpacity={selectedLayerId === 'crops' ? 0.95 : 0.4}
                    strokeWidth="2"
                  />
                  <rect x="44" y="198" width="374" height="36" rx="6" fill="url(#soilGrad)" />
                  {/* Crop rows under panels */}
                  {[75, 130, 185, 240, 295, 355].map((cx) => (
                    <g key={cx}>
                      <path d={`M${cx} 198 Q${cx - 10} 172 ${cx} 162 Q${cx + 10} 172 ${cx} 198`} fill="#34D399" />
                      <circle cx={cx} cy="175" r="3" fill="#EF4444" />
                    </g>
                  ))}
                  {/* Drip Line */}
                  <line x1="56" y1="210" x2="404" y2="210" stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="6 4" />
                  <text x="52" y="229" fill="#A7F3D0" fontSize="10" fontWeight="bold" fontFamily="monospace">
                    02 · 30-ACRE BLOCK + DRIP + s4ag NPK/IPM
                  </text>
                </g>

                {/* Layer 3: 10 km Solar Micro-Cold Hub (Right Gate) */}
                <g
                  onClick={() => setSelectedLayerId('cold')}
                  className="cursor-pointer"
                >
                  <rect
                    x="448"
                    y="124"
                    width="196"
                    height="118"
                    rx="12"
                    fill={selectedLayerId === 'cold' ? '#0284C7' : '#0F172A'}
                    fillOpacity={selectedLayerId === 'cold' ? 0.35 : 0.85}
                    stroke={selectedLayerId === 'cold' ? '#38BDF8' : '#0284C7'}
                    strokeWidth="2"
                  />
                  {/* Power Cable from Solar to Cold Room */}
                  <path d="M362 96 C430 96, 465 110, 485 124" fill="none" stroke="#FBBF24" strokeWidth="2.5" strokeDasharray="5 4" />
                  <rect x="468" y="142" width="156" height="44" rx="6" fill="#0EA5E9" fillOpacity="0.2" stroke="#7DD3FC" strokeWidth="1" />
                  <text x="546" y="162" textAnchor="middle" fill="#E0F2FE" fontSize="11" fontWeight="bold" fontFamily="monospace">
                    12.5°C SOLAR COLD
                  </text>
                  <text x="546" y="177" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontFamily="monospace">
                    22% → 4% SPOILAGE
                  </text>
                  <text x="546" y="205" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="bold" fontFamily="monospace">
                    e-NWR + ASSAY GATE
                  </text>
                  <text x="546" y="224" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
                    03 · Click to inspect
                  </text>
                </g>

                {/* Harvest flow arrow from Crop Block to Cold Gate */}
                <path d="M412 184 L446 184" stroke="#34D399" strokeWidth="3" markerEnd="url(#arrowHead)" />

                {/* Layer 4: Embedded Fintech & Escrow Rail Bottom Bus */}
                <g
                  onClick={() => setSelectedLayerId('fintech')}
                  className="cursor-pointer"
                >
                  <rect
                    x="36"
                    y="264"
                    width="608"
                    height="96"
                    rx="12"
                    fill={selectedLayerId === 'fintech' ? '#0F766E' : '#064E3B'}
                    fillOpacity={selectedLayerId === 'fintech' ? 0.55 : 0.35}
                    stroke={selectedLayerId === 'fintech' ? '#2DD4BF' : '#14B8A6'}
                    strokeWidth="2"
                  />
                  <text x="56" y="288" fill="#5EEAD4" fontSize="11" fontWeight="bold" fontFamily="monospace">
                    04 · EMBEDDED FINTECH &amp; T+0 ESCROW RAIL (3.4x–4.2x TAKE RATE)
                  </text>
                  <rect x="56" y="302" width="132" height="42" rx="8" fill="#0F172A" stroke="#34D399" strokeOpacity="0.6" />
                  <text x="122" y="320" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold">Input BNPL</text>
                  <text x="122" y="335" textAnchor="middle" fill="#A7F3D0" fontSize="9.5" fontFamily="monospace">2.5% Bulk Spread</text>

                  <rect x="204" y="302" width="132" height="42" rx="8" fill="#0F172A" stroke="#38BDF8" strokeOpacity="0.6" />
                  <text x="270" y="320" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold">70% WHR Cash</text>
                  <text x="270" y="335" textAnchor="middle" fill="#BAE6FD" fontSize="9.5" fontFamily="monospace">11.5% vs 36% Rate</text>

                  <rect x="352" y="302" width="132" height="42" rx="8" fill="#0F172A" stroke="#FBBF24" strokeOpacity="0.6" />
                  <text x="418" y="320" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold">T+0 UPI Escrow</text>
                  <text x="418" y="335" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontFamily="monospace">1.4% Non-Disinterm.</text>

                  <rect x="500" y="302" width="126" height="42" rx="8" fill="#0F172A" stroke="#2DD4BF" strokeOpacity="0.6" />
                  <text x="563" y="320" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold">Energy + Carbon</text>
                  <text x="563" y="335" textAnchor="middle" fill="#99F6E4" fontSize="9.5" fontFamily="monospace">Verra VM0042 dMRV</text>
                </g>
              </svg>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-emerald-200/80 px-1">
                <span>Click any numbered layer inside the diagram to inspect its investor economics</span>
                <span>Zero Farmer Land-Title Transfer</span>
              </div>
            </div>
          </div>

          {/* Right Panel: Selected Layer Breakdown */}
          <div className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {ACRE_LAYERS.map((layer) => (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setSelectedLayerId(layer.id)}
                  className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${
                    selectedLayerId === layer.id
                      ? 'border-[#0A3B1E] bg-[#0A3B1E] text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="truncate">{isTe ? layer.titleTe : layer.titleEn}</div>
                  <div className={`mt-0.5 font-mono text-[10px] ${selectedLayerId === layer.id ? 'text-amber-300' : 'text-emerald-700'}`}>
                    ₹{layer.revPerAcreInr.toLocaleString('en-IN')}/ac
                  </div>
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${activeLayer.accent}`}>
                {activeLayer.badge}
              </div>
              <h4 className="mt-2.5 text-lg font-extrabold text-slate-900">
                {isTe ? activeLayer.titleTe : activeLayer.titleEn}
              </h4>
              <div className="mt-1 font-mono text-xs font-bold text-emerald-700">
                {activeLayer.metric} • Est. Value: ₹{activeLayer.revPerAcreInr.toLocaleString('en-IN')}/ac
              </div>
              <ul className="mt-3.5 space-y-2.5">
                {activeLayer.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2 text-xs sm:text-sm text-slate-600">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION B: Animated ₹1,00,000 Lot End-to-End Value & Escrow Flow Simulator */}
      <div className="rounded-3xl border border-slate-200 bg-slate-950 p-5 sm:p-7 text-white shadow-lg">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-white/10 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
              <TrendingUp className="h-3.5 w-3.5" />
              END-TO-END FLOW SIMULATION • ₹1,00,000 HARVEST LOT WATERFALL
            </div>
            <h3 className="mt-1 text-lg sm:text-xl font-extrabold text-white">
              From a 15-Second Voice Note to Automated T+0 Escrow Settlement
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setIsPlayingFlow((p) => !p)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
          >
            {isPlayingFlow ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlayingFlow ? 'Pause Flow Pulse' : 'Play Flow Pulse'}
          </button>
        </div>

        {/* 5 Connected Pipeline Nodes */}
        <div className="mt-6 grid gap-3 sm:grid-cols-5 items-stretch">
          {VALUE_FLOW_NODES.map((node, idx) => {
            const active = idx === flowStepIdx;
            const past = idx < flowStepIdx;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => {
                  setIsPlayingFlow(false);
                  setFlowStepIdx(idx);
                }}
                className={`relative flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                  active
                    ? 'border-emerald-400 bg-emerald-950/90 shadow-md ring-1 ring-emerald-400/50 scale-[1.01]'
                    : past
                    ? 'border-emerald-500/30 bg-white/5'
                    : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className={active ? 'text-amber-300 font-bold' : 'text-slate-400'}>STEP {node.step}</span>
                  <span className={active ? 'text-emerald-300 font-bold' : 'text-sky-300'}>{node.valueLabel}</span>
                </div>
                <div className="mt-3">
                  <div className="text-sm font-extrabold text-white">{node.title}</div>
                  <div className="text-[11px] text-slate-400">{node.actor}</div>
                </div>
                <div className={`mt-3 rounded-lg px-2 py-1 font-mono text-[10px] font-bold ${active ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-emerald-200'}`}>
                  {node.rupeeDelta}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Step Narrative + Quick Category Monopoly Quadrant */}
        <div className="mt-5 grid gap-4 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 rounded-2xl border border-emerald-400/25 bg-white/5 p-4">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-emerald-300">
              {flowStepIdx === 0 && <Mic className="h-4 w-4" />}
              {flowStepIdx === 1 && <Cpu className="h-4 w-4" />}
              {flowStepIdx === 2 && <ThermometerSnowflake className="h-4 w-4" />}
              {flowStepIdx === 3 && <Banknote className="h-4 w-4" />}
              {flowStepIdx === 4 && <ShieldCheck className="h-4 w-4" />}
              <span>
                Step {activeFlowNode.step}: {activeFlowNode.title} ({activeFlowNode.actor})
              </span>
            </div>
            <p className="mt-1.5 text-sm text-slate-200 leading-relaxed">{activeFlowNode.detail}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-mono text-amber-300">
              <span>Net Investor Signal:</span>
              <span className="rounded-md bg-amber-400/15 px-2 py-0.5">{activeFlowNode.rupeeDelta}</span>
              <ArrowRight className="h-3 w-3 text-slate-400" />
              <span className="text-slate-300">Next-step handoff is zero-typing &amp; logged on immutable khata</span>
            </div>
          </div>

          {/* 2x2 Category Monopoly Quadrant SVG */}
          <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-slate-900 p-4">
            <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-slate-300">
              <span>Category Monopoly Positioning Map</span>
              <Compass className="h-3.5 w-3.5 text-emerald-400" />
            </div>
            <svg viewBox="0 0 360 175" className="w-full h-auto">
              <rect x="0" y="0" width="360" height="175" rx="8" fill="#0F172A" />
              {/* Axes */}
              <line x1="36" y1="88" x2="340" y2="88" stroke="#334155" strokeWidth="1.5" strokeDasharray="4 4" />
              <line x1="188" y1="14" x2="188" y2="152" stroke="#334155" strokeWidth="1.5" strokeDasharray="4 4" />
              <text x="188" y="166" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="monospace">
                Passive Advisory ← System of Action &amp; Physical Cold →
              </text>
              <text x="42" y="24" fill="#94A3B8" fontSize="9" fontFamily="monospace">
                3x–4x Fintech Take
              </text>

              {/* Competitors in bottom quadrants */}
              <circle cx="88" cy="128" r="5" fill="#64748B" />
              <text x="98" y="131" fill="#94A3B8" fontSize="9.5">Advisory &amp; Weather Apps</text>

              <circle cx="132" cy="108" r="5" fill="#64748B" />
              <text x="142" y="111" fill="#94A3B8" fontSize="9.5">Input e-Commerce</text>

              <circle cx="240" cy="120" r="5" fill="#64748B" />
              <text x="249" y="123" fill="#94A3B8" fontSize="9.5">Mandi Brokers</text>

              {/* RICE Monopoly Top-Right */}
              <circle cx="294" cy="42" r="14" fill="#10B981" fillOpacity="0.25" />
              <circle cx="294" cy="42" r="7" fill="#10B981" stroke="#A7F3D0" strokeWidth="2" />
              <text x="278" y="45" textAnchor="end" fill="#FFFFFF" fontSize="11" fontWeight="bold">
                RICE Bharat
              </text>
              <text x="278" y="58" textAnchor="end" fill="#34D399" fontSize="9" fontFamily="monospace">
                Solar + Cold + WHR + Escrow
              </text>
            </svg>
          </div>
        </div>
      </div>

      {/* SECTION C: TAM / SAM / SOM Concentric Circles + Capital Use & Milestone Inflection */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                MARKET OPPORTUNITY • CONCENTRIC TAM / SAM / SOM
              </div>
              <h3 className="mt-1 text-lg font-extrabold text-slate-900">
                Bottoms-Up India Rural Market Capture
              </h3>
            </div>
            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-mono text-[11px] font-bold text-emerald-800">
              Click Rings
            </span>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-12 items-center">
            <div className="sm:col-span-7">
              <svg
                viewBox="0 0 340 320"
                role="img"
                aria-label="Concentric TAM SAM SOM market size circles for Indian agriculture"
                className="w-full h-auto select-none"
              >
                {/* Outer TAM Circle */}
                <g onClick={() => setActiveMarketTier('tam')} className="cursor-pointer">
                  <circle
                    cx="165"
                    cy="165"
                    r="142"
                    fill={activeMarketTier === 'tam' ? '#DCFCE7' : '#F1F5F9'}
                    stroke={activeMarketTier === 'tam' ? '#0F5132' : '#CBD5E1'}
                    strokeWidth={activeMarketTier === 'tam' ? 3 : 1.5}
                  />
                  <text x="165" y="45" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="bold" fontFamily="monospace">
                    TAM • ₹28L Cr ($335B)
                  </text>
                  <text x="165" y="59" textAnchor="middle" fill="#475569" fontSize="9.5">
                    140M Landholders • Pan-India Agri
                  </text>
                </g>

                {/* Middle SAM Circle */}
                <g onClick={() => setActiveMarketTier('sam')} className="cursor-pointer">
                  <circle
                    cx="165"
                    cy="192"
                    r="96"
                    fill={activeMarketTier === 'sam' ? '#A7F3D0' : '#E2E8F0'}
                    stroke={activeMarketTier === 'sam' ? '#047857' : '#94A3B8'}
                    strokeWidth={activeMarketTier === 'sam' ? 3 : 1.5}
                  />
                  <text x="165" y="118" textAnchor="middle" fill="#064E3B" fontSize="11" fontWeight="bold" fontFamily="monospace">
                    SAM • ₹3.2L Cr ($38B)
                  </text>
                  <text x="165" y="131" textAnchor="middle" fill="#065F46" fontSize="9.5">
                    10,000+ FPOs &amp; Cold Corridors
                  </text>
                </g>

                {/* Inner SOM Core Circle */}
                <g onClick={() => setActiveMarketTier('som')} className="cursor-pointer">
                  <circle
                    cx="165"
                    cy="226"
                    r="52"
                    fill="#0A3B1E"
                    stroke="#FBBF24"
                    strokeWidth={activeMarketTier === 'som' ? 3.5 : 2}
                  />
                  <text x="165" y="216" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontWeight="bold" fontFamily="monospace">
                    SOM (36m)
                  </text>
                  <text x="165" y="232" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold">
                    ₹1,008 Cr
                  </text>
                  <text x="165" y="246" textAnchor="middle" fill="#A7F3D0" fontSize="8.5" fontFamily="monospace">
                    100 Clusters · 60k ac
                  </text>
                </g>
              </svg>
            </div>

            <div className="sm:col-span-5 space-y-2.5">
              {[
                {
                  id: 'tam' as const,
                  title: 'TAM: ₹28L Cr GMV',
                  sub: 'All Indian crop output, input spend, cold-chain loss recovery & agri credit across 140M farms.',
                },
                {
                  id: 'sam' as const,
                  title: 'SAM: ₹3.2L Cr Corridor',
                  sub: 'Organized FPOs, horticulture, dairy belts & AgriStack-enabled grain clusters.',
                },
                {
                  id: 'som' as const,
                  title: 'SOM: ₹1,008 Cr GMV → ₹36+ Cr Net ARR',
                  sub: '100 profitable 600-acre hubs (28,000 farms) @ 3.6% blended fintech + energy capture.',
                },
              ].map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setActiveMarketTier(tier.id)}
                  className={`w-full rounded-2xl border p-3 text-left transition ${
                    activeMarketTier === tier.id
                      ? 'border-emerald-600 bg-emerald-50 shadow-2xs'
                      : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100'
                  }`}
                >
                  <div className="text-xs font-extrabold text-slate-900">{tier.title}</div>
                  <div className="mt-1 text-[11px] text-slate-600 leading-snug">{tier.sub}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Use of Funds + 4-Gate Valuation Inflection Timeline */}
        <div className="lg:col-span-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-800">
              CAPITAL EFFICIENCY • USE OF FUNDS &amp; INFLECTION GATES
            </div>
            <h3 className="mt-1 text-lg font-extrabold text-slate-900">
              How Every ₹1 Capital Compound Physical &amp; Software Lock-In
            </h3>

            {/* Use of Funds Visual Allocation Bar */}
            <div className="mt-4">
              <div className="flex h-5 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="bg-[#0A3B1E]" style={{ width: '38%' }} title="AI/MCP & Fintech 38%" />
                <div className="bg-amber-400" style={{ width: '32%' }} title="Solar Cold & IoT Co-Deploy 32%" />
                <div className="bg-sky-600" style={{ width: '20%' }} title="FPO Growth Wedge 20%" />
                <div className="bg-slate-400" style={{ width: '10%' }} title="Regulatory & Reserve 10%" />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                <div className="flex items-center gap-1.5 text-slate-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#0A3B1E]" />
                  <span><strong>38%</strong> AI/MCP, DPI &amp; Fintech Rails</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span><strong>32%</strong> Solar Cold &amp; IoT (3x Subsidy Lever)</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-sky-600" />
                  <span><strong>20%</strong> FPO &amp; Pan-India Corridor GTM</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                  <span><strong>10%</strong> Escrow Reserve &amp; Compliance</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5 border-t border-slate-100 pt-4">
            {[
              { step: 'NOW', title: 'Platform Live', sub: '41 MCP Tools · 12/12 AgriBench' },
              { step: 'MO 1–6', title: '5 Clusters', sub: '3,000 ac · WHR + Escrow Proof' },
              { step: 'MO 7–14', title: '18 Clusters', sub: '10,800 ac · Series A Inflection' },
              { step: 'MO 15–36', title: '100 Clusters', sub: '60,000 ac · ₹1,008 Cr GMV' },
            ].map((gate, i) => (
              <div
                key={gate.step}
                className={`rounded-2xl border p-3 ${
                  i === 0 ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-slate-50/70'
                }`}
              >
                <div className="font-mono text-[10px] font-bold text-emerald-800">{gate.step}</div>
                <div className="mt-1 text-xs font-extrabold text-slate-900">{gate.title}</div>
                <div className="mt-0.5 text-[10.5px] text-slate-600 leading-tight">{gate.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
