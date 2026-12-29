'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import {
  Globe,
  Beaker,
  TrendingUp,
  Sprout,
  CloudRain,
  Languages,
  Play,
  ArrowRight,
  X,
  MapPin,
  Radar,
  Network,
  Sparkles,
  ShieldCheck,
  BookOpen,
  Handshake,
  Wifi,
  Layers,
  Satellite,
  FlaskConical,
  Cpu,
  Sun,
  Compass as CompassIcon,
  Landmark,
} from 'lucide-react';
import FarmerDecisionCentre from './farmer-decision-centre';
import { WorkspaceErrorBoundary } from '../layout/workspace-error-boundary';
import InterconnectCommandBar from './interconnect-command-bar';
import { useRiceOs, ALL_PLOT_HUBS } from '@/context/rice-os-context';
import type { SharedPlotContext } from '@/types/rice-context';

const WorkspaceSkeleton = () => (
  <div className="flex h-[320px] items-center justify-center bg-slate-50 font-mono text-xs text-slate-500">
    Loading RICE Workspace Module...
  </div>
);

const AgronomyWorkbench = dynamic(() => import('./agronomy-workbench'), { loading: WorkspaceSkeleton });
const EmbeddedFintechEngine = dynamic(
  () => import('./embedded-fintech-engine').then((m) => m.EmbeddedFintechEngine),
  { loading: WorkspaceSkeleton }
);
const CustomerOperationsSuite = dynamic(
  () => import('./customer-operations-suite').then((m) => m.CustomerOperationsSuite),
  { loading: WorkspaceSkeleton }
);
const MarketplaceDashboardSection = dynamic(() => import('./marketplace-dashboard-section'), { loading: WorkspaceSkeleton });
const CropPlannerSection = dynamic(() => import('./crop-planner-section'), { loading: WorkspaceSkeleton });
const FieldOpsSuite = dynamic(() => import('./field-ops-suite'), { loading: WorkspaceSkeleton });
const VernacularPassportSuite = dynamic(() => import('./vernacular-passport-suite'), { loading: WorkspaceSkeleton });
const RegionalIntelSuite = dynamic(() => import('./regional-intel-suite'), { loading: WorkspaceSkeleton });
const PalantirOntologySuite = dynamic(() => import('./palantir-ontology-suite'), { loading: WorkspaceSkeleton });
const ModernFarmingSuite = dynamic(() => import('./modern-farming-suite'), { loading: WorkspaceSkeleton });
const SchemesInsuranceSuite = dynamic(() => import('./schemes-insurance-suite'), { loading: WorkspaceSkeleton });
const SuperAppOpsSuite = dynamic(() => import('./super-app-ops-suite'), { loading: WorkspaceSkeleton });
const B2bMachineryCreditSuite = dynamic(() => import('./b2b-machinery-credit-suite'), { loading: WorkspaceSkeleton });
const EnterpriseAgriOsSuite = dynamic(() => import('./enterprise-agrios-suite'), { loading: WorkspaceSkeleton });
const SatelliteIrrigationSuite = dynamic(() => import('./satellite-irrigation-suite'), { loading: WorkspaceSkeleton });
const SoilMandiArbitrageSuite = dynamic(() => import('./soil-mandi-arbitrage-suite'), { loading: WorkspaceSkeleton });
const PalantirYcWarRoom = dynamic(() => import('./palantir-yc-warroom'), { loading: WorkspaceSkeleton });
const TopFarmingSuite = dynamic(() => import('./top-farming-suite'), { loading: WorkspaceSkeleton });
const PesticidesOrganicPlottingSuite = dynamic(() => import('./pesticides-organic-plotting-suite'), { loading: WorkspaceSkeleton });
const AgriReferencesSuite = dynamic(() => import('./agri-references-suite'), { loading: WorkspaceSkeleton });
const RuralUtilitiesSuite = dynamic(() => import('./rural-utilities-suite'), { loading: WorkspaceSkeleton });
const GoogleMapsAgriSuite = dynamic(() => import('./google-maps-agri-suite'), { ssr: false, loading: WorkspaceSkeleton });
const CompetitorAbsorberSuite = dynamic(
  () => import('./competitor-absorber-suite').then((m) => m.CompetitorAbsorberSuite),
  { loading: WorkspaceSkeleton }
);

const IndiaPalantirMap = dynamic(() => import('./india-palantir-map'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[580px] items-center justify-center bg-[#07130E] font-mono text-xs text-zinc-400">
      Loading All-India Leaflet Geospatial Engine...
    </div>
  ),
});

type TabKey =
  | 'decision'
  | 'gis'
  | 'ontology'
  | 'intel'
  | 'agronomy'
  | 'modern'
  | 'ops'
  | 'mandi'
  | 'voice'
  | 'planner'
  | 'schemes'
  | 'khata'
  | 'b2b'
  | 'enterprise'
  | 'telemetry'
  | 'soil-arbitrage'
  | 'warroom'
  | 'farming'
  | 'inputs-plotter'
  | 'references'
  | 'rural-utils'
  | 'gmaps'
  | 'fintech'
  | 'customer-ops'
  | 'competitor-os';

type DomainKey = 'field' | 'agronomy-hub' | 'markets' | 'finance-ops' | 'intelligence';

const GUIDED_DEMO_STEPS: { tab: TabKey; title: string; summary: string }[] = [
  {
    tab: 'gis',
    title: 'Step 1/5 · Locate Plot & Check Live Telemetry',
    summary: 'Select any of the 16 Indian agro-hubs or click "Sample Plot" / "Route" to compute OSRM haulage.',
  },
  {
    tab: 'ops',
    title: 'Step 2/5 · Inspect 24h Spray Window & Reserve Cold Room',
    summary: 'Open-Meteo hourly drift/rain safety updates automatically for your selected hub.',
  },
  {
    tab: 'agronomy',
    title: 'Step 3/5 · Run s4ag Soil, Water & Margin Prescriptions',
    summary: 'Use a regional soil preset or adjust sliders to generate bio-amendment & storage margins.',
  },
  {
    tab: 'mandi',
    title: 'Step 4/5 · Compare Haulage-Adjusted Mandi Net Realization',
    summary: 'Deduct transport cost from gross APMC modal prices to find the highest net-in-hand market.',
  },
  {
    tab: 'voice',
    title: 'Step 5/5 · Listen in Local Language & Export Farm Passport',
    summary: 'Play regional voice advisory, test the WhatsApp bot, and download the NBFC-ready Farm Passport.',
  },
];

export default function PlatformShowcase() {
  const [activeTab, setActiveTab] = useState<TabKey>('decision');
  const { lang, activePlot: sharedPlot, setActivePlot: setSharedPlot, selectHubById } = useRiceOs();
  const isTe = lang === 'te';
  const [demoStep, setDemoStep] = useState<number | null>(null);

  const domains: { id: DomainKey; label: string; icon: any; items: TabKey[] }[] = [
    {
      id: 'field',
      label: isTe ? '1. నిర్ణయ కేంద్రం & GIS' : '1. Decision Centre & GIS',
      icon: CompassIcon,
      items: ['decision', 'gis', 'gmaps', 'inputs-plotter', 'ops', 'telemetry'],
    },
    {
      id: 'agronomy-hub',
      label: isTe ? '2. వ్యవసాయ శాస్త్రం' : '2. Precision Agronomy',
      icon: Sprout,
      items: ['agronomy', 'farming', 'soil-arbitrage', 'modern', 'planner', 'competitor-os'],
    },
    {
      id: 'markets',
      label: isTe ? '3. మార్కెట్ & B2B' : '3. Markets & Cold-Chain',
      icon: TrendingUp,
      items: ['customer-ops', 'mandi', 'b2b', 'enterprise'],
    },
    {
      id: 'finance-ops',
      label: isTe ? '4. ఫిన్‌టెక్ & సోలార్' : '4. Fintech & Solar',
      icon: ShieldCheck,
      items: ['fintech', 'schemes', 'khata', 'rural-utils', 'voice'],
    },
    {
      id: 'intelligence',
      label: isTe ? '5. వాతావరణం, MSP & ICAR' : '5. Climate, MSP & Guides',
      icon: Cpu,
      items: ['ontology', 'warroom', 'intel', 'references'],
    },
  ];

  const tabs: { id: TabKey; domain: DomainKey; label: string; icon: any; url: string }[] = [
    { id: 'decision', domain: 'field', label: isTe ? 'నిర్ణయ కేంద్రం' : 'Decision Centre', icon: CompassIcon, url: 'decision-centre' },
    { id: 'gis', domain: 'field', label: isTe ? 'ఇండియా GIS మ్యాప్' : 'India GIS Map', icon: Globe, url: 'india-command' },
    { id: 'gmaps', domain: 'field', label: isTe ? 'గూగుల్ మ్యాప్స్' : 'Google Maps', icon: MapPin, url: 'google-maps-logistics' },
    { id: 'inputs-plotter', domain: 'field', label: isTe ? 'ఫీల్డ్ ప్లాటర్' : 'Field Plotter & IPM', icon: Beaker, url: 'inputs-plotter' },
    { id: 'ops', domain: 'field', label: isTe ? 'స్ప్రే & కోల్డ్ AI' : 'Spray, Leaf & Cold AI', icon: CloudRain, url: 'field-ops' },
    { id: 'telemetry', domain: 'field', label: isTe ? 'NDVI & డ్రిప్' : 'NDVI, Drip & e-NAM', icon: Satellite, url: 'ndvi-drip-assay' },

    { id: 'agronomy', domain: 'agronomy-hub', label: isTe ? 's4ag భూసార వర్క్‌బెంచ్' : 's4ag Soil Workbench', icon: Beaker, url: 's4ag-workbench' },
    { id: 'farming', domain: 'agronomy-hub', label: isTe ? 'నర్సరీ, పంట మార్పిడి & డ్రిప్' : 'Rotation, Nursery & Fertigation', icon: Sprout, url: 'precision-farming' },
    { id: 'soil-arbitrage', domain: 'agronomy-hub', label: isTe ? 'మట్టి NPK & మండి ఆర్బిట్రేజ్' : 'Soil NPK & Arbitrage', icon: FlaskConical, url: 'soil-arbitrage' },
    { id: 'modern', domain: 'agronomy-hub', label: isTe ? 'ఆధునిక సాగు & ఖర్చు' : 'Polyhouse, Hydroponics & ROI', icon: Sparkles, url: 'modern-farming' },
    { id: 'planner', domain: 'agronomy-hub', label: isTe ? 'AI పంట సలహాదారు' : 'AI Crop Advisor', icon: Sprout, url: 'crop-advisor' },
    { id: 'competitor-os', domain: 'agronomy-hub', label: isTe ? 'Fasal IoT, EUDR & పారామెట్రిక్' : 'IoT VPD/VRA, EUDR & Parametric', icon: Cpu, url: 'competitor-absorber' },

    { id: 'customer-ops', domain: 'markets', label: isTe ? 'రైతు, FPO & E-Way ఆపరేషన్స్' : 'Customer Ops: Cold, CHC & E-Way', icon: Handshake, url: 'customer-ops' },
    { id: 'mandi', domain: 'markets', label: isTe ? 'మండి నికర ధర' : 'Mandi Realization', icon: TrendingUp, url: 'mandi-index' },
    { id: 'b2b', domain: 'markets', label: isTe ? 'B2B, యంత్రాలు & రుణం' : 'B2B RFQs, CHC & Credit', icon: Handshake, url: 'b2b-credit' },
    { id: 'enterprise', domain: 'markets', label: isTe ? 'FPO, QR ట్రేసింగ్ & కార్బన్' : 'FPO, QR Export & Carbon', icon: Layers, url: 'enterprise-agrios' },

    { id: 'fintech', domain: 'finance-ops', label: isTe ? '70% WHR & క్యాష్‌ఫ్లో' : 'WHR Credit & Cashflow', icon: Landmark, url: 'embedded-fintech' },
    { id: 'schemes', domain: 'finance-ops', label: isTe ? 'పథకాలు & పంట బీమా' : 'Schemes & PMFBY Insurance', icon: ShieldCheck, url: 'schemes-pmfby' },
    { id: 'khata', domain: 'finance-ops', label: isTe ? 'ఖాతా, ట్యాంక్-మిక్స్ & డెయిరీ' : 'Khata, Tank-Mix & Dairy', icon: BookOpen, url: 'khata-ops' },
    { id: 'rural-utils', domain: 'finance-ops', label: isTe ? 'సోలార్ పంప్, జీవామృతం & క్రేట్లు' : 'PM-KUSUM Solar, Bio-Prep & Crates', icon: Sun, url: 'rural-utilities' },
    { id: 'voice', domain: 'finance-ops', label: isTe ? 'తెలుగు వాయిస్ & పాస్‌పోర్ట్' : 'Voice, WhatsApp & Passport', icon: Languages, url: 'vernacular-passport' },

    { id: 'ontology', domain: 'intelligence', label: isTe ? 'పంట టైమ్‌లైన్ & NASA' : 'Farm Timeline & NASA', icon: Network, url: 'ontology-nasa' },
    { id: 'warroom', domain: 'intelligence', label: isTe ? 'క్లస్టర్ పంట ప్రణాళిక' : 'Cluster Crop Planning', icon: Cpu, url: 'foundry-yc-warroom' },
    { id: 'intel', domain: 'intelligence', label: isTe ? 'GDD & MSP ధరలు' : 'All-India GDD & MSP', icon: Radar, url: 'regional-intel' },
    { id: 'references', domain: 'intelligence', label: isTe ? 'ICAR & వ్యవసాయ ప్రమాణాలు' : 'Agri References & ICAR', icon: BookOpen, url: 'agri-references' },
  ];

  const activeDomain: DomainKey = tabs.find((t) => t.id === activeTab)?.domain ?? 'field';
  const domainSubTabs = tabs.filter((t) => t.domain === activeDomain);

  const handleContextChange = useCallback(
    (ctx: SharedPlotContext) => {
      setSharedPlot(ctx);
    },
    [setSharedPlot]
  );

  // Keyboard shortcuts 1-5 switch between the 5 clean Domain Hubs
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < domains.length) {
        setActiveTab(domains[idx].items[0]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Listen to Command Palette / AI Navigator quick-jump tab event & ?tab= query param
  useEffect(() => {
    try {
      const pendingTab = sessionStorage.getItem('rice_pending_workspace_tab') as TabKey | null;
      if (pendingTab && tabs.some((t) => t.id === pendingTab)) {
        sessionStorage.removeItem('rice_pending_workspace_tab');
        setActiveTab(pendingTab);
      }
      const paramTab = new URLSearchParams(window.location.search).get('tab') as TabKey | null;
      if (paramTab && tabs.some((t) => t.id === paramTab)) {
        setActiveTab(paramTab);
      }
    } catch {
      // ignore URL/sessionStorage parse errors
    }
    const onSwitchTab = (e: Event) => {
      const tabId = (e as CustomEvent<TabKey>).detail;
      if (tabId) setActiveTab(tabId);
    };
    window.addEventListener('rice:switch-tab', onSwitchTab);
    return () => window.removeEventListener('rice:switch-tab', onSwitchTab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startDemo = () => {
    setDemoStep(0);
    setActiveTab(GUIDED_DEMO_STEPS[0].tab);
  };

  const nextDemoStep = () => {
    if (demoStep === null) return;
    if (demoStep >= GUIDED_DEMO_STEPS.length - 1) {
      setDemoStep(null);
      return;
    }
    const next = demoStep + 1;
    setDemoStep(next);
    setActiveTab(GUIDED_DEMO_STEPS[next].tab);
  };

  const currentUrl = tabs.find((t) => t.id === activeTab)?.url ?? 'india-command';

  return (
    <section
      id="platform"
      className="border-b border-amber-200/60 bg-gradient-to-b from-[#FAF8F2] via-white to-emerald-50/40 py-16 sm:py-24"
    >
      <div key={lang} className="rice-lang-fade mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#0A3B1E]">
              {isTe ? 'సమగ్ర వ్యవసాయ ఆపరేటింగ్ ప్లాట్‌ఫామ్' : 'Live End-to-End Agriculture Platform'}
            </div>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              {isTe
                ? 'పొలం టెలిమెట్రీ నుండి మండి చెల్లింపు వరకు ఒకే వేదిక.'
                : 'One workspace from field telemetry to mandi payout.'}
            </h2>
          </div>

          {/* Flagship Shortcuts + Guided Demo Trigger */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'decision', label: isTe ? 'నిర్ణయం' : 'Decision' },
                { id: 'inputs-plotter', label: isTe ? 'ప్లాటర్' : 'Plotter' },
                { id: 'ops', label: isTe ? 'ఆకు AI' : 'Leaf AI' },
                { id: 'mandi', label: isTe ? 'మండి' : 'Mandi' },
                { id: 'planner', label: isTe ? 'వాయిస్ AI' : 'Voice AI' },
              ] as const
            ).map((shortcut) => (
              <button
                key={shortcut.id}
                type="button"
                onClick={() => setActiveTab(shortcut.id)}
                className={`cursor-pointer whitespace-nowrap rounded-lg border px-2.5 py-2 font-mono text-[11px] font-medium transition-colors ${
                  activeTab === shortcut.id
                    ? 'border-emerald-600 bg-emerald-50 text-[#0A3B1E]'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/40'
                }`}
              >
                {shortcut.label}
              </button>
            ))}

            <button
              type="button"
              onClick={demoStep === null ? startDemo : () => setDemoStep(null)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                demoStep === null
                  ? 'bg-[#0A3B1E] text-white shadow-sm hover:bg-[#082d17]'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {demoStep === null ? (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>{isTe ? 'గైడెడ్ డెమో చూడండి' : 'Run Guided Demo'}</span>
                </>
              ) : (
                <>
                  <X className="h-3.5 w-3.5" />
                  <span>{isTe ? 'డెమో ముగించండి' : 'Exit Guided Demo'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Guided Demo Banner */}
        {demoStep !== null && (
          <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-sky-200 bg-gradient-to-r from-emerald-50 to-sky-50 p-4 sm:flex-row sm:items-center">
            <div>
              <div className="font-mono text-xs font-semibold text-sky-800">
                {GUIDED_DEMO_STEPS[demoStep].title}
              </div>
              <p className="mt-0.5 text-xs text-slate-700">{GUIDED_DEMO_STEPS[demoStep].summary}</p>
            </div>
            <button
              type="button"
              onClick={nextDemoStep}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#0F5132] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0B3D26]"
            >
              <span>{demoStep === GUIDED_DEMO_STEPS.length - 1 ? 'Finish Demo' : 'Next Step'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Uncrowded 5-Domain Navigation Bar */}
        <div
          role="tablist"
          aria-label="RICE Platform Domains"
          className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-5"
        >
          {domains.map((dom) => {
            const Icon = dom.icon;
            const isDomainActive = activeDomain === dom.id;
            return (
              <button
                key={dom.id}
                type="button"
                role="tab"
                aria-selected={isDomainActive}
                onClick={() => setActiveTab(dom.items[0])}
                className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                  isDomainActive
                    ? 'border-[#0A3B1E] bg-[#0A3B1E] text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-300 hover:bg-emerald-50/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon className={`h-4 w-4 shrink-0 ${isDomainActive ? 'text-amber-300' : 'text-[#0A3B1E]'}`} />
                  <span className={`truncate text-xs font-semibold ${isDomainActive ? 'text-white' : 'text-slate-800'}`}>
                    {dom.label}
                  </span>
                </div>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                    isDomainActive ? 'bg-white/15 text-amber-200' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {dom.items.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Clean Contextual Sub-Module Bar (Only 3-5 Tools Shown at Once) */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xs">
          {domainSubTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-100 text-[#0A3B1E] font-semibold ring-1 ring-emerald-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Unified Cross-Module Live Data Mesh */}
        <InterconnectCommandBar />

        {/* Crisp Workspace Window */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-xl shadow-sky-900/5">
          {/* Window Chrome + Shared Plot Context */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-gradient-to-r from-emerald-50/60 via-white to-sky-50/70 px-4 py-2.5">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-sky-500/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
              </div>
              <div className="hidden rounded-md border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-[11px] text-slate-500 sm:block">
                app.ricebharat.in/{currentUrl}
              </div>
            </div>

            {/* Multi-Plot Quick Switcher + Active Shared Plot Pill + Offline-First Ready */}
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <select
                aria-label="Multi-Plot Quick Switcher"
                value={sharedPlot.hubId}
                onChange={(e) => selectHubById(e.target.value)}
                className="rounded-md border border-emerald-200 bg-white px-2 py-0.5 font-medium text-emerald-950 shadow-xs focus:border-emerald-500 focus:outline-none"
              >
                {ALL_PLOT_HUBS.map((p) => (
                  <option key={p.hubId} value={p.hubId}>
                    {p.hubName} · {p.crop} ({p.acres} ac)
                  </option>
                ))}
                {!ALL_PLOT_HUBS.some((p) => p.hubId === sharedPlot.hubId) && (
                  <option value={sharedPlot.hubId}>
                    {sharedPlot.hubName} · {sharedPlot.crop} ({sharedPlot.acres} ac)
                  </option>
                )}
              </select>
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-medium text-emerald-900">
                <MapPin className="h-3 w-3 text-emerald-700" />
                {sharedPlot.hubName} · {sharedPlot.acres} ac
              </span>
              <span className="hidden rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 font-mono text-sky-900 md:inline">
                {sharedPlot.soilType} (pH {sharedPlot.soilPh}) · ₹{sharedPlot.modalPricePerQ}/q
              </span>
              <span className="hidden items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50/70 px-2 py-0.5 font-mono text-emerald-800 lg:inline-flex">
                <Wifi className="h-3 w-3 text-emerald-700" />
                Offline-First PWA
              </span>
            </div>
          </div>

          {/* Active Workspace Content */}
          <WorkspaceErrorBoundary key={activeTab} label={`Workspace (${activeTab.toUpperCase()})`}>
            <div className="rice-panel-enter">
              {activeTab === 'decision' && <FarmerDecisionCentre onNavigateTab={(t) => setActiveTab(t as TabKey)} />}
              {activeTab === 'customer-ops' && <CustomerOperationsSuite />}
              {activeTab === 'fintech' && <EmbeddedFintechEngine />}
              {activeTab === 'gis' && <IndiaPalantirMap onContextChange={handleContextChange} />}
              {activeTab === 'ontology' && <PalantirOntologySuite sharedPlot={sharedPlot} />}
              {activeTab === 'intel' && <RegionalIntelSuite sharedPlot={sharedPlot} />}
              {activeTab === 'agronomy' && <AgronomyWorkbench sharedPlot={sharedPlot} />}
              {activeTab === 'modern' && <ModernFarmingSuite sharedPlot={sharedPlot} />}
              {activeTab === 'ops' && <FieldOpsSuite sharedPlot={sharedPlot} />}
              {activeTab === 'mandi' && <MarketplaceDashboardSection />}
              {activeTab === 'voice' && <VernacularPassportSuite sharedPlot={sharedPlot} />}
              {activeTab === 'planner' && <CropPlannerSection />}
              {activeTab === 'schemes' && <SchemesInsuranceSuite sharedPlot={sharedPlot} />}
              {activeTab === 'khata' && <SuperAppOpsSuite sharedPlot={sharedPlot} />}
              {activeTab === 'b2b' && <B2bMachineryCreditSuite sharedPlot={sharedPlot} />}
              {activeTab === 'enterprise' && <EnterpriseAgriOsSuite sharedPlot={sharedPlot} />}
              {activeTab === 'telemetry' && <SatelliteIrrigationSuite sharedPlot={sharedPlot} />}
              {activeTab === 'soil-arbitrage' && <SoilMandiArbitrageSuite sharedPlot={sharedPlot} />}
              {activeTab === 'warroom' && <PalantirYcWarRoom sharedPlot={sharedPlot} />}
              {activeTab === 'farming' && <TopFarmingSuite />}
              {activeTab === 'inputs-plotter' && <PesticidesOrganicPlottingSuite />}
              {activeTab === 'references' && <AgriReferencesSuite />}
              {activeTab === 'rural-utils' && <RuralUtilitiesSuite />}
              {activeTab === 'gmaps' && <GoogleMapsAgriSuite />}
              {activeTab === 'competitor-os' && (
                <div className="p-5 sm:p-6">
                  <CompetitorAbsorberSuite variant="workspace" />
                </div>
              )}
            </div>
          </WorkspaceErrorBoundary>

          {/* Live Telemetry & Provenance Status Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/90 px-4 py-2 font-mono text-[11px] text-slate-600">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                OpenWeather, NASA POWER &amp; Open-Meteo: Live
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-600" />
                Google Maps, OSRM &amp; SoilGrids: Connected
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                data.gov.in AGMARKNET &amp; CACP MSP: Live
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                Groq LPU &amp; Whisper: Active
              </span>
            </div>
            <div className="hidden text-slate-400 sm:block">Press keys 1–5 for domains or Cmd+K for all 25 workspaces</div>
          </div>
        </div>
      </div>
    </section>
  );
}
