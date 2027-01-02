'use client';

import { useState, useEffect, useMemo } from 'react';
import { Search, Command, ArrowRight, MapPin, Layers } from 'lucide-react';
import { ALL_PLOT_HUBS } from '@/context/rice-os-context';

interface CommandItem {
  id: string;
  label: string;
  category: 'Workspace' | 'Plot Hub' | 'Section';
  detail: string;
  action: () => void;
}

const WORKSPACE_ITEMS: { id: string; label: string; detail: string }[] = [
  { id: 'gis', label: 'Palamaner & India GIS', detail: 'Live geospatial hub & OSRM haulage' },
  { id: 'ontology', label: 'Palantir Ontology & NASA', detail: 'Entity graph & NASA POWER telemetry' },
  { id: 'intel', label: 'All-India GDD & MSP', detail: 'Growing degree days & CACP MSP' },
  { id: 'agronomy', label: 's4ag Workbench', detail: '49 agronomy rules & bio-amendments' },
  { id: 'modern', label: 'Modern Farming & Cost', detail: 'Hydroponics, polyhouse & drip ROI' },
  { id: 'ops', label: 'Spray, Leaf & Cold Store', detail: '24h drift window & leaf diagnostics' },
  { id: 'mandi', label: 'Mandi Realization', detail: 'Haulage-adjusted net APMC price' },
  { id: 'voice', label: 'Voice, WhatsApp & Passport', detail: 'Regional voice & Farm Passport' },
  { id: 'planner', label: 'Crop Advisor', detail: 'AI crop planning engine' },
  { id: 'schemes', label: 'Schemes & Insurance', detail: 'Central + AP/TG/TN/KA/KL schemes & PMFBY' },
  { id: 'khata', label: 'Khata, Tank-Mix & Dairy', detail: 'Offline P&L ledger, 15L/200L tank-mix & dairy' },
  { id: 'b2b', label: 'B2B, Rentals & Credit', detail: 'Buyer RFQs, CHC machinery & WHR credit' },
  { id: 'enterprise', label: 'FPO, Traceability & Carbon', detail: 'QR APEDA lots, FPO bulk & carbon MRV' },
  { id: 'telemetry', label: 'NDVI, Drip & e-NAM Assay', detail: 'Satellite vigor, ET₀ drip & quality assay' },
  { id: 'soil-arbitrage', label: 'Soil NPK & Arbitrage', detail: 'Soil Health Card dosing & cross-mandi net price' },
  { id: 'warroom', label: 'Palantir Foundry & YC', detail: 'Digital Twin scenario simulator & YC unit economics' },
  { id: 'farming', label: 'Nursery, Rotation & Fertigation', detail: 'Crop calendar, EC/pH tank doser, pro-tray spacing & symptom triage' },
  { id: 'inputs-plotter', label: 'Soil Health Card (Indic-OCR), Plotter & Bio-Inputs', detail: 'Indic-OCR Soil Card photo scanner, BhuNaksha KML, CIBRC & NPOP directory' },
  { id: 'living-labs', label: 'AP AI Living Labs, Sarvam-30B & Gemma-4', detail: '28 RTGS AWARE/RWSOne/PGRS APIs + AP Sovereign Inference & Indic-OCR' },
  { id: 'references', label: 'Agri References & ICAR (వ్యవసాయ ప్రమాణాలు)', detail: 'ICAR, ANGRAU, TNAU, FAO-56 ET₀, ISRIC & APEDA citations' },
  { id: 'customer-ops', label: 'Customer Ops Desk (Farmer Cold/CHC, FPO Indent & Buyer E-Way)', detail: 'Reserve micro-cold crates, CHC tractors, bulk input pools, dividends & weighbridge E-Way bills' },
  { id: 'fintech', label: 'Embedded Fintech, 70% WHR & Take-Rate Studio', detail: 'System of Action underwriting, e-NWR 70% credit, T+0 escrow & 3x+ a16z fintech multiplier' },
  { id: 'rural-utils', label: 'PM-KUSUM Solar, Bio-Prep & Crates', detail: 'Solar HP & 60% subsidy, ZBNF recipes, price calendar & crate sizer' },
  { id: 'gmaps', label: 'Google Maps Satellite, Places & Routes', detail: 'Interactive @vis.gl/react-google-maps, Cold Storage search & Routes v2' },
];

const PLOT_ITEMS = ALL_PLOT_HUBS.map((h) => ({
  hubId: h.hubId,
  label: `${h.hubName} · ${h.crop} (${h.acres} ac)`,
  detail: `${h.mandiName} · ₹${h.modalPricePerQ.toLocaleString('en-IN')}/q`,
}));

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const items: CommandItem[] = useMemo(() => {
    const jumpToPlatform = (tabId: string) => {
      window.dispatchEvent(new CustomEvent('rice:switch-tab', { detail: tabId }));
      document.getElementById('platform')?.scrollIntoView({ behavior: 'smooth' });
      setOpen(false);
    };
    const switchPlot = (hubId: string) => {
      window.dispatchEvent(new CustomEvent('rice:switch-plot', { detail: hubId }));
      document.getElementById('platform')?.scrollIntoView({ behavior: 'smooth' });
      setOpen(false);
    };

    return [
      {
        id: 'page-india-atlas',
        label: 'Pan-India 15-Zone Agricultural Revolution Atlas',
        category: 'Section' as const,
        detail: 'Switch live across Indo-Gangetic, Malwa, Nashik, Gujarat, Assam & South corridors (#india-revolution)',
        action: () => {
          document.getElementById('india-revolution')?.scrollIntoView({ behavior: 'smooth' });
          setOpen(false);
        },
      },
      {
        id: 'page-mobile-superapp',
        label: 'Pocket SuperApp & B2B Enterprise Mobile Demo (/app)',
        category: 'Section' as const,
        detail: 'Dual-mode Farmer App <-> B2B FPO & Buyer Terminal synced live with APIs (/app)',
        action: () => {
          window.location.href = '/app';
          setOpen(false);
        },
      },
      {
        id: 'page-investors',
        label: 'Institutional Investor Data Room & Pitch Deck',
        category: 'Section' as const,
        detail: 'TAM/SAM/SOM, 4-year cluster ARR modeler, take-rate waterfall & live diligence (/investors)',
        action: () => {
          window.location.href = '/investors';
          setOpen(false);
        },
      },
      {
        id: 'page-digital-twin',
        label: 'Farm Land Digital Twin (6 Parallel Realities)',
        category: 'Section' as const,
        detail: 'One-page all-branch multiverse simulator (/digital-twin)',
        action: () => {
          window.location.href = '/digital-twin';
          setOpen(false);
        },
      },
      {
        id: 'page-rice-mcp',
        label: 'RICE MCP Studio & JSON-RPC Gateway',
        category: 'Section' as const,
        detail: '70 MCP tools (30 Free Community + 40 Pro incl. 6 Multi-Physics & Bio Simulators, PlantVillage + IP102, IoT VPD/VRA, EUDR, Parametric & SVG Plotters), AgriBench 15/15 (/mcp)',
        action: () => {
          window.location.href = '/mcp';
          setOpen(false);
        },
      },
      {
        id: 'page-system-trees',
        label: 'System Lineage Tree & Value-Chain Flow',
        category: 'Section' as const,
        detail: 'Interactive 4-tier OS architecture tree, decision tree & rupee waterfall',
        action: () => {
          document.getElementById('system-trees')?.scrollIntoView({ behavior: 'smooth' });
          setOpen(false);
        },
      },
      {
        id: 'page-weather-dashboard',
        label: 'Live Animated OpenWeather & ET₀ Station',
        category: 'Section' as const,
        detail: '24h temperature pulse, spray wind drift verdict & 5-day forecast',
        action: () => {
          document.getElementById('weather-dashboard')?.scrollIntoView({ behavior: 'smooth' });
          setOpen(false);
        },
      },
      {
        id: 'page-marketplace',
        label: 'All-Crop India AGMARKNET Mandi Engine',
        category: 'Section' as const,
        detail: 'Live pan-India crop arrivals, CACP MSP spread & Groq strategy',
        action: () => {
          jumpToPlatform('mandi');
        },
      },
      {
        id: 'page-positioning',
        label: 'Competitive Battle Cards & Category Matrix',
        category: 'Section' as const,
        detail: 'Empty-column comparison vs. Advisory, Inputs, Aggregators & Sat SaaS',
        action: () => {
          document.getElementById('positioning')?.scrollIntoView({ behavior: 'smooth' });
          setOpen(false);
        },
      },
      {
        id: 'page-team',
        label: 'Founding Team & Leadership',
        category: 'Section' as const,
        detail: 'V C Premchand Yadav, P R Kiran Kumar Reddy, Kurapati SriHarshaVardhan',
        action: () => {
          document.getElementById('team')?.scrollIntoView({ behavior: 'smooth' });
          setOpen(false);
        },
      },
      ...WORKSPACE_ITEMS.map((w) => ({
        id: `tab-${w.id}`,
        label: w.label,
        category: 'Workspace' as const,
        detail: w.detail,
        action: () => jumpToPlatform(w.id),
      })),
      ...PLOT_ITEMS.map((p) => ({
        id: `plot-${p.hubId}`,
        label: p.label,
        category: 'Plot Hub' as const,
        detail: p.detail,
        action: () => switchPlot(p.hubId),
      })),
    ];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 10);
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.detail.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
    );
  }, [items, query]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs text-slate-600 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-900 sm:px-2.5"
        aria-label="Open quick command palette"
      >
        <Search className="h-3.5 w-3.5 shrink-0 text-slate-500" />
        <span className="hidden xl:inline">Search</span>
        <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
          <Command className="h-2.5 w-2.5" />K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 p-4 pt-20 backdrop-blur-xs"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="RICE Command Palette"
          >
            <div className="flex items-center gap-2.5 border-b border-slate-200 px-3.5 py-2.5">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to workspace, South India plot, PMFBY, Carbon, e-NAM..."
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="cursor-pointer rounded border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 hover:bg-slate-100"
              >
                ESC
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-1.5">
              {filtered.length === 0 ? (
                <div className="px-3 py-6 text-center text-xs text-slate-500">
                  No matching workspace or hub found.
                </div>
              ) : (
                filtered.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.action}
                    className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left transition-colors hover:bg-emerald-50"
                  >
                    <div className="flex items-center gap-2.5">
                      {item.category === 'Plot Hub' ? (
                        <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                      ) : (
                        <Layers className="h-3.5 w-3.5 text-sky-700" />
                      )}
                      <div>
                        <div className="text-xs font-semibold text-slate-900">{item.label}</div>
                        <div className="text-[11px] text-slate-500">{item.detail}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
                        {item.category}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
