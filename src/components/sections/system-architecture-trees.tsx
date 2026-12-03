'use client';

import { useState } from 'react';
import {
  GitFork,
  GitBranch,
  TrendingUp,
  ArrowUpRight,
  Cpu,
  Droplets,
  Warehouse,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';

type DiagramTab = 'architecture' | 'decision' | 'valueflow';

interface TreeNode {
  id: string;
  col: number; // 0..3
  x: number;
  y: number;
  title: string;
  subtitle: string;
  color: string;
  targetTab?: string;
  detail: string;
}

const ARCH_EDGES: [string, string][] = [
  ['n-weather', 'n-ontology'],
  ['n-soil', 'n-ontology'],
  ['n-mandi', 'n-ai'],
  ['n-weather', 'n-twin'],
  ['n-soil', 'n-s4ag'],
  ['n-ontology', 'n-drip'],
  ['n-s4ag', 'n-drip'],
  ['n-ai', 'n-cold'],
  ['n-twin', 'n-cold'],
  ['n-twin', 'n-whr'],
  ['n-drip', 'n-payout'],
  ['n-cold', 'n-payout'],
  ['n-whr', 'n-payout'],
];

export default function SystemArchitectureTreesSection() {
  const { lang, activePlot, derived } = useRiceOs();
  const isTe = lang === 'te';

  const [diagramTab, setDiagramTab] = useState<DiagramTab>('architecture');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('n-twin');
  const [selectedLeaf, setSelectedLeaf] = useState<'drought' | 'optimal' | 'blight' | 'crash'>('crash');

  const nodes: TreeNode[] = [
    {
      id: 'n-weather',
      col: 0,
      x: 110,
      y: 52,
      title: 'Google Weather + NASA',
      subtitle: `ET₀ ${activePlot.et0MmDay} mm/d · ${activePlot.rain5dMm}mm`,
      color: '#0284C7',
      targetTab: 'ops',
      detail: `Live microclimate telemetry for ${activePlot.hubName}: VPD, Dew-Point blight risk, and 5-day rain probability.`,
    },
    {
      id: 'n-soil',
      col: 0,
      x: 110,
      y: 150,
      title: 'ISRIC SoilGrids & Plotter',
      subtitle: `${activePlot.soilType} · pH ${activePlot.soilPh}`,
      color: '#10B981',
      targetTab: 'inputs-plotter',
      detail: `250m Soil Horizon + custom GeoJSON polygon area (${activePlot.acres} ac) calibrated for basal bio-dosing.`,
    },
    {
      id: 'n-mandi',
      col: 0,
      x: 110,
      y: 248,
      title: 'e-NAM & data.gov.in',
      subtitle: `₹${activePlot.modalPricePerQ.toLocaleString('en-IN')}/q`,
      color: '#DF9F26',
      targetTab: 'mandi',
      detail: `Real-time APMC modal arrivals & transport-adjusted realization at ${activePlot.mandiName}.`,
    },
    {
      id: 'n-ontology',
      col: 1,
      x: 345,
      y: 66,
      title: 'Palantir Ontology Graph',
      subtitle: 'Plot → Sensor → Lot Objects',
      color: '#34D399',
      targetTab: 'ontology',
      detail: 'Unifies farm plots, soil horizons, spray PHI logs, and storage chambers into one queryable graph.',
    },
    {
      id: 'n-s4ag',
      col: 1,
      x: 345,
      y: 150,
      title: 's4ag 49-Rule + ICAR Engine',
      subtitle: 'Zero-Residue Bio Protocols',
      color: '#10B981',
      targetTab: 'agronomy',
      detail: 'Applies ANGRAU/TNAU/PubMed-verified bio-consortia & fertigation splits based on Soil pH.',
    },
    {
      id: 'n-ai',
      col: 1,
      x: 345,
      y: 234,
      title: 'Groq 120B + 6-Twin Engine',
      subtitle: 'Multi-Reality Stress Sims',
      color: '#F59E0B',
      targetTab: 'warroom',
      detail: 'Simulates Monsoon Drought, Blight Shock, and Mandi Crash across all 6 branches in under 1 second.',
    },
    {
      id: 'n-twin',
      col: 2,
      x: 580,
      y: 58,
      title: 'Smart Drip & Solar Irrigation',
      subtitle: `${derived.dailyDripLiters.toLocaleString('en-IN')} L/day`,
      color: '#38BDF8',
      targetTab: 'telemetry',
      detail: `Exact Penman-Monteith drip volume & borewell runtime calibrated to ${activePlot.acres} acres.`,
    },
    {
      id: 'n-drip',
      col: 2,
      x: 580,
      y: 145,
      title: 'Micro-Cold & Carbon MRV',
      subtitle: `${derived.coldBufferQuintals} q Cold · +₹${derived.carbonAnnualInr.toLocaleString('en-IN')}`,
      color: '#10B981',
      targetTab: 'enterprise',
      detail: 'Diverts peak-glut produce into modular 12°C micro-cold rooms and verifies Verra carbon credits.',
    },
    {
      id: 'n-cold',
      col: 2,
      x: 580,
      y: 235,
      title: '70% WHR + PMFBY Shield',
      subtitle: `₹${derived.whrUnlockedInr.toLocaleString('en-IN')} Instant`,
      color: '#FBBF24',
      targetTab: 'b2b',
      detail: 'Unlocks 70% warehouse receipt liquidity on T+0 while waiting out mandi gluts.',
    },
    {
      id: 'n-whr',
      col: 2,
      x: 580,
      y: 300,
      title: 'QR Export & e-NAM Assay',
      subtitle: 'APEDA + GlobalG.A.P.',
      color: '#34D399',
      targetTab: 'enterprise',
      detail: 'Mints traceable lot QR passports for premium retail and Gulf/EU export corridors.',
    },
    {
      id: 'n-payout',
      col: 3,
      x: 805,
      y: 155,
      title: 'Direct T+0 UPI Settlement',
      subtitle: '+40% to +81% Farmer Net',
      color: '#DF9F26',
      targetTab: 'khata',
      detail: 'Auto-reconciles offline Farm Khata P&L, repays WHR working capital, and settles farmer net margin instantly.',
    },
  ];

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? nodes[6];
  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));

  const jumpToWorkspace = (tabId?: string) => {
    if (!tabId) return;
    window.dispatchEvent(new CustomEvent('rice:switch-tab', { detail: tabId }));
    document.getElementById('platform')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="system-trees" className="border-t border-amber-200/60 bg-white py-16 sm:py-24">
      <div key={lang} className="rice-lang-fade mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-900">
              <GitFork className="h-3.5 w-3.5 text-emerald-700" />
              {isTe ? 'సిస్టమ్ ఆర్కిటెక్చర్ & నిర్ణయ వృక్షాలు' : 'Interactive System Trees & Value Flows'}
            </div>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              {isTe
                ? 'ఉపగ్రహ డేటా నుండి రైతు ఖాతా వరకు పూర్తి వ్యవస్థా నిర్మాణం.'
                : 'From raw telemetry to direct farmer wealth—mapped end to end.'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {isTe
                ? 'ప్రతి నోడ్‌పై క్లిక్ చేసి డేటా ప్రవాహం, విపత్తు నిర్ణయ వృక్షం మరియు ప్రతి రూపాయి విలువ పంపిణీని చూడండి.'
                : 'Explore our interactive system lineage tree, mid-season climate/price escalation branches, and per-rupee APMC vs. RICE OS realization flow.'}
            </p>
          </div>

          <div className="inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
            {(
              [
                { id: 'architecture', label: isTe ? '1. OS ఆర్కిటెక్చర్ ట్రీ' : '1. OS Lineage Tree', icon: GitFork },
                { id: 'decision', label: isTe ? '2. పంట నిర్ణయ వృక్షం' : '2. Agronomic Decision Tree', icon: GitBranch },
                { id: 'valueflow', label: isTe ? '3. రూపాయి విలువ ప్రవాహం' : '3. Rupee Value-Chain Flow', icon: TrendingUp },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = diagramTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDiagramTab(t.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#0A3B1E] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-white hover:text-slate-950'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* DIAGRAM 1: INTERACTIVE 4-TIER OS SYSTEM ARCHITECTURE TREE */}
        {diagramTab === 'architecture' && (
          <div className="rice-panel-enter mt-8 overflow-hidden rounded-2xl border border-slate-800 bg-[#07130E] p-4 text-white shadow-xl sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-300">
                CLICK ANY NODE IN THE TREE TO INSPECT LIVE DATA &amp; JUMP TO ITS TOOL
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                Active Plot: {activePlot.hubName} ({activePlot.crop})
              </span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <svg
                viewBox="0 0 920 335"
                className="min-w-[780px] w-full"
                role="img"
                aria-label="RICE OS End-to-End Architecture Tree"
              >
                {/* Column Stage Headers */}
                <text x="110" y="18" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
                  1 · TELEMETRY &amp; PARCEL
                </text>
                <text x="345" y="18" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
                  2 · PALANTIR &amp; AI BRAIN
                </text>
                <text x="580" y="18" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
                  3 · FIELD &amp; CREDIT EXECUTION
                </text>
                <text x="805" y="18" textAnchor="middle" fill="#DF9F26" fontSize="10" fontFamily="monospace">
                  4 · OUTCOME
                </text>

                {/* Cubic Bezier Connections */}
                {ARCH_EDGES.map(([fromId, toId]) => {
                  const a = nodeMap[fromId];
                  const b = nodeMap[toId];
                  if (!a || !b) return null;
                  const x1 = a.x + 82;
                  const y1 = a.y;
                  const x2 = b.x - 82;
                  const y2 = b.y;
                  const mx = (x1 + x2) / 2;
                  const d = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
                  const isConnected = fromId === selectedNodeId || toId === selectedNodeId;
                  return (
                    <g key={`${fromId}-${toId}`}>
                      <path
                        d={d}
                        fill="none"
                        stroke={isConnected ? '#34D399' : '#1E3A2F'}
                        strokeWidth={isConnected ? 2.4 : 1.3}
                        strokeOpacity={isConnected ? 0.9 : 0.65}
                      />
                      {isConnected && (
                        <path
                          d={d}
                          fill="none"
                          stroke="#DF9F26"
                          strokeWidth="2"
                          className="rice-branch-active"
                        />
                      )}
                    </g>
                  );
                })}

                {/* Interactive SVG Tree Nodes */}
                {nodes.map((node) => {
                  const isSelected = node.id === selectedNodeId;
                  return (
                    <g
                      key={node.id}
                      onClick={() => setSelectedNodeId(node.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={node.x - 82}
                        y={node.y - 24}
                        width="164"
                        height="48"
                        rx="10"
                        fill={isSelected ? '#0F3824' : '#0B1F16'}
                        stroke={isSelected ? '#DF9F26' : node.color}
                        strokeWidth={isSelected ? 2 : 1.1}
                        strokeOpacity={isSelected ? 1 : 0.6}
                      />
                      <circle cx={node.x - 68} cy={node.y - 8} r="3.5" fill={node.color} />
                      <text
                        x={node.x - 58}
                        y={node.y - 4}
                        fill="#FFFFFF"
                        fontSize="10.5"
                        fontWeight="600"
                        fontFamily="Inter, system-ui, sans-serif"
                      >
                        {node.title}
                      </text>
                      <text
                        x={node.x - 68}
                        y={node.y + 13}
                        fill="#CBD5E1"
                        fontSize="9.5"
                        fontFamily="monospace"
                      >
                        {node.subtitle}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Selected Node Live Inspector */}
            <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-white/5 p-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                  <Cpu className="h-3.5 w-3.5" />
                  <span>SELECTED NODE · {selectedNode.title}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">{selectedNode.detail}</p>
              </div>
              {selectedNode.targetTab && (
                <button
                  type="button"
                  onClick={() => jumpToWorkspace(selectedNode.targetTab)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#DF9F26] px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400"
                >
                  <span>Open Tool in Live OS</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* DIAGRAM 2: AGRONOMIC & MARKET ESCALATION DECISION TREE */}
        {diagramTab === 'decision' && (
          <div className="rice-panel-enter mt-8 rounded-2xl border border-slate-200 bg-[#FAF8F2] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/70 pb-3">
              <div className="text-xs font-semibold text-[#0A3B1E]">
                Interactive Decision Tree · Root Plot: {activePlot.hubName} ({activePlot.crop}, {activePlot.acres} ac)
              </div>
              <span className="font-mono text-[11px] text-slate-500">Click any scenario branch below</span>
            </div>

            {/* Tree Hierarchy Layout */}
            <div className="mt-5 grid items-center gap-5 lg:grid-cols-12">
              {/* Level 0 Root */}
              <div className="rounded-xl border-2 border-[#0A3B1E] bg-[#0A3B1E] p-4 text-white lg:col-span-3">
                <div className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                  ROOT CHECKPOINT
                </div>
                <div className="mt-1 text-sm font-semibold">Daily Sensor &amp; Market Trigger</div>
                <div className="mt-2 font-mono text-[11px] text-emerald-200">
                  ET₀ {activePlot.et0MmDay} mm/d · ₹{activePlot.modalPricePerQ}/q
                </div>
              </div>

              {/* Level 1 Condition Gate + Branches */}
              <div className="grid gap-3 sm:grid-cols-2 lg:col-span-9">
                {[
                  {
                    id: 'drought' as const,
                    condition: 'IF 5-Day Rain < 10 mm & VPD > 1.8 kPa',
                    branch: 'Drought / Moisture Deficit Branch',
                    action: `Trigger ET₀ Smart Drip (${derived.dailyDripLiters.toLocaleString('en-IN')} L/day) + Mulch + File PMFBY Weather Log`,
                    outcome: 'Saves 92% yield vs rainfed losses',
                    icon: Droplets,
                  },
                  {
                    id: 'blight' as const,
                    condition: 'IF RH > 82% & Dew Spread < 3°C',
                    branch: 'Pathogen / Fungal Blight Branch',
                    action: 'Switch to Trichoderma viride (5 g/L) / Copper Oxychloride (2.5 g/L) inside low-wind spray slot',
                    outcome: 'Zero MRL rejection · Grade-A intact',
                    icon: Sprout,
                  },
                  {
                    id: 'optimal' as const,
                    condition: 'IF Moisture <= 14% & Grade A Pass',
                    branch: 'Premium Export / Modern Retail Branch',
                    action: 'Mint APEDA QR Lot Passport + Carbon MRV credit (+₹4,200/ac) → Direct B2B RFQ',
                    outcome: '+14.5% to +28% price realization',
                    icon: ShieldCheck,
                  },
                  {
                    id: 'crash' as const,
                    condition: 'IF Spot Mandi Price Drops >= 25%',
                    branch: 'Anti-Distress Cold-Hold Branch',
                    action: `Route ${derived.coldBufferQuintals} q into Micro-Cold (12°C) + Disburse ₹${derived.whrUnlockedInr.toLocaleString('en-IN')} (70% WHR)`,
                    outcome: 'Captures +43% price rebound in 14d',
                    icon: Warehouse,
                  },
                ].map((b) => {
                  const Icon = b.icon;
                  const active = selectedLeaf === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedLeaf(b.id)}
                      className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                        active
                          ? 'border-[#0A3B1E] bg-white ring-2 ring-[#0A3B1E]/20 shadow-xs'
                          : 'border-slate-200 bg-white/80 hover:border-emerald-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-semibold text-amber-800">
                          {b.condition}
                        </span>
                        <Icon className="h-4 w-4 shrink-0 text-[#0A3B1E]" />
                      </div>
                      <div className="mt-1.5 text-sm font-semibold text-slate-950">{b.branch}</div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{b.action}</p>
                      <div className="mt-2.5 inline-block rounded bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-900">
                        {b.outcome}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* DIAGRAM 3: RUPEE VALUE-CHAIN FLOW (PER ₹100 RETAIL SPEND) */}
        {diagramTab === 'valueflow' && (
          <div className="rice-panel-enter mt-8 space-y-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                VALUE CAPTURE PER ₹100 OF END-CONSUMER PRODUCE PRICE
              </div>
              <h3 className="mt-1 text-base font-semibold text-slate-950">
                Why Indian smallholders lose 58% of value today—and how RICE restores it
              </h3>
            </div>

            {/* Traditional Waterfall Bar */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <span>Traditional Spot Mandi Chain (Status Quo)</span>
                <span className="font-mono text-rose-700 tabular-nums">Farmer Keeps ₹42 / ₹100</span>
              </div>
              <div className="mt-2.5 flex h-9 w-full overflow-hidden rounded-lg font-mono text-[11px] font-semibold text-white">
                <div className="flex items-center justify-center bg-slate-600" style={{ width: '42%' }}>
                  Farmer ₹42
                </div>
                <div className="flex items-center justify-center bg-rose-500" style={{ width: '18%' }}>
                  18% Rot Loss
                </div>
                <div className="flex items-center justify-center bg-amber-600" style={{ width: '26%' }}>
                  3 Middlemen ₹26
                </div>
                <div className="flex items-center justify-center bg-slate-400" style={{ width: '14%' }}>
                  Freight ₹14
                </div>
              </div>
            </div>

            {/* RICE Agri-OS Waterfall Bar */}
            <div className="rounded-xl border-2 border-[#0A3B1E] bg-white p-4 shadow-xs">
              <div className="flex justify-between text-xs font-semibold text-[#0A3B1E]">
                <span>RICE Agri-OS End-to-End Stack (Micro-Cold + Direct B2B + T+0 UPI)</span>
                <span className="font-mono text-emerald-700 tabular-nums">
                  Farmer Keeps ₹76 / ₹100 (+81% Take-Home)
                </span>
              </div>
              <div className="mt-2.5 flex h-9 w-full overflow-hidden rounded-lg font-mono text-[11px] font-semibold text-white">
                <div className="flex items-center justify-center bg-[#0A3B1E]" style={{ width: '76%' }}>
                  Direct Farmer Realization ₹76 (T+0 UPI + WHR)
                </div>
                <div className="flex items-center justify-center bg-rose-400" style={{ width: '4%' }}>
                  4%
                </div>
                <div className="flex items-center justify-center bg-[#DF9F26] text-slate-950" style={{ width: '9%' }}>
                  Cold ₹9
                </div>
                <div className="flex items-center justify-center bg-sky-600" style={{ width: '11%' }}>
                  OSRM ₹11
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
