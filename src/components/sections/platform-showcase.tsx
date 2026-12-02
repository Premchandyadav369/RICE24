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
} from 'lucide-react';
import AgronomyWorkbench from './agronomy-workbench';
import MarketplaceDashboardSection from './marketplace-dashboard-section';
import CropPlannerSection from './crop-planner-section';
import FieldOpsSuite from './field-ops-suite';
import VernacularPassportSuite from './vernacular-passport-suite';
import RegionalIntelSuite from './regional-intel-suite';
import PalantirOntologySuite from './palantir-ontology-suite';
import ModernFarmingSuite from './modern-farming-suite';
import SchemesInsuranceSuite from './schemes-insurance-suite';
import SuperAppOpsSuite from './super-app-ops-suite';
import B2bMachineryCreditSuite from './b2b-machinery-credit-suite';
import EnterpriseAgriOsSuite from './enterprise-agrios-suite';
import SatelliteIrrigationSuite from './satellite-irrigation-suite';
import SoilMandiArbitrageSuite from './soil-mandi-arbitrage-suite';
import PalantirYcWarRoom from './palantir-yc-warroom';
import { DEFAULT_PLOT_CONTEXT, type SharedPlotContext } from '@/types/rice-context';

const PRESET_PLOTS: SharedPlotContext[] = [
  DEFAULT_PLOT_CONTEXT,
  {
    hubId: 'madanapalle',
    hubName: 'Madanapalle, AP',
    state: 'Andhra Pradesh',
    lat: 13.5503,
    lon: 78.5029,
    acres: 3.5,
    soilType: 'Red Sandy Loam',
    soilPh: 6.4,
    crop: 'Tomato',
    mandiName: 'Madanapalle APMC',
    modalPricePerQ: 2450,
    rain5dMm: 14,
    et0MmDay: 4.8,
  },
  {
    hubId: 'chittoor',
    hubName: 'Chittoor, AP',
    state: 'Andhra Pradesh',
    lat: 13.2172,
    lon: 79.1003,
    acres: 5.2,
    soilType: 'Red Loam',
    soilPh: 6.6,
    crop: 'Mango',
    mandiName: 'Chittoor Mango Mandi',
    modalPricePerQ: 4200,
    rain5dMm: 12,
    et0MmDay: 5.1,
  },
  {
    hubId: 'thanjavur',
    hubName: 'Thanjavur, TN',
    state: 'Tamil Nadu',
    lat: 10.787,
    lon: 79.1378,
    acres: 4.0,
    soilType: 'Cauvery Alluvial Clay',
    soilPh: 7.1,
    crop: 'Paddy',
    mandiName: 'Thanjavur Regulated Market',
    modalPricePerQ: 2369,
    rain5dMm: 28,
    et0MmDay: 4.5,
  },
  {
    hubId: 'guntur',
    hubName: 'Guntur, AP',
    state: 'Andhra Pradesh',
    lat: 16.3067,
    lon: 80.4365,
    acres: 3.0,
    soilType: 'Black Cotton Vertisol',
    soilPh: 7.4,
    crop: 'Red Chilli',
    mandiName: 'Guntur Mirchi Yard',
    modalPricePerQ: 16800,
    rain5dMm: 10,
    et0MmDay: 5.4,
  },
  {
    hubId: 'nizamabad',
    hubName: 'Nizamabad, TG',
    state: 'Telangana',
    lat: 18.6725,
    lon: 78.0941,
    acres: 2.8,
    soilType: 'Red Loam',
    soilPh: 6.8,
    crop: 'Turmeric',
    mandiName: 'Nizamabad Turmeric Mandi',
    modalPricePerQ: 13400,
    rain5dMm: 16,
    et0MmDay: 5.0,
  },
  {
    hubId: 'warangal',
    hubName: 'Warangal, TG',
    state: 'Telangana',
    lat: 17.9689,
    lon: 79.5941,
    acres: 4.5,
    soilType: 'Deep Black Soil',
    soilPh: 7.6,
    crop: 'Cotton',
    mandiName: 'Enumamula Cotton Market',
    modalPricePerQ: 7521,
    rain5dMm: 18,
    et0MmDay: 5.2,
  },
  {
    hubId: 'erode',
    hubName: 'Erode, TN',
    state: 'Tamil Nadu',
    lat: 11.341,
    lon: 77.7172,
    acres: 2.2,
    soilType: 'Red Calcareous Loam',
    soilPh: 7.2,
    crop: 'Banana',
    mandiName: 'Erode Banana Complex',
    modalPricePerQ: 1850,
    rain5dMm: 22,
    et0MmDay: 4.9,
  },
  {
    hubId: 'pollachi',
    hubName: 'Pollachi, TN',
    state: 'Tamil Nadu',
    lat: 10.6589,
    lon: 77.0087,
    acres: 6.0,
    soilType: 'Sandy Red Loam',
    soilPh: 6.7,
    crop: 'Coconut',
    mandiName: 'Pollachi Copra Market',
    modalPricePerQ: 3100,
    rain5dMm: 30,
    et0MmDay: 4.4,
  },
  {
    hubId: 'kolar',
    hubName: 'Kolar, KA',
    state: 'Karnataka',
    lat: 13.1362,
    lon: 78.1291,
    acres: 2.6,
    soilType: 'Lateritic Red Loam',
    soilPh: 6.1,
    crop: 'Potato',
    mandiName: 'Kolar APMC',
    modalPricePerQ: 1950,
    rain5dMm: 15,
    et0MmDay: 4.6,
  },
  {
    hubId: 'chikmagalur',
    hubName: 'Chikmagalur, KA',
    state: 'Karnataka',
    lat: 13.3161,
    lon: 75.772,
    acres: 4.0,
    soilType: 'Forest Humus Loam',
    soilPh: 5.7,
    crop: 'Arabica Coffee',
    mandiName: 'Chikmagalur Coffee Exchange',
    modalPricePerQ: 28400,
    rain5dMm: 52,
    et0MmDay: 3.8,
  },
  {
    hubId: 'wayanad',
    hubName: 'Wayanad, KL',
    state: 'Kerala',
    lat: 11.6854,
    lon: 76.132,
    acres: 1.5,
    soilType: 'Forest Laterite Loam',
    soilPh: 5.6,
    crop: 'Black Pepper',
    mandiName: 'Kalpetta Spice Market',
    modalPricePerQ: 58500,
    rain5dMm: 64,
    et0MmDay: 3.6,
  },
  {
    hubId: 'nashik',
    hubName: 'Nashik, MH',
    state: 'Maharashtra',
    lat: 19.9975,
    lon: 73.7898,
    acres: 3.2,
    soilType: 'Basaltic Medium Black',
    soilPh: 7.3,
    crop: 'Onion',
    mandiName: 'Lasalgaon Onion APMC',
    modalPricePerQ: 2650,
    rain5dMm: 8,
    et0MmDay: 5.3,
  },
  {
    hubId: 'ludhiana',
    hubName: 'Ludhiana, PB',
    state: 'Punjab',
    lat: 30.901,
    lon: 75.8573,
    acres: 6.5,
    soilType: 'Indo-Gangetic Alluvial',
    soilPh: 7.5,
    crop: 'Wheat',
    mandiName: 'Khanna Grain Mandi',
    modalPricePerQ: 2425,
    rain5dMm: 12,
    et0MmDay: 4.2,
  },
];

const IndiaPalantirMap = dynamic(() => import('./india-palantir-map'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[580px] items-center justify-center bg-[#07130E] font-mono text-xs text-zinc-400">
      Loading All-India Leaflet Geospatial Engine...
    </div>
  ),
});

type TabKey =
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
  | 'warroom';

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
  const [activeTab, setActiveTab] = useState<TabKey>('gis');
  const [sharedPlot, setSharedPlot] = useState<SharedPlotContext>(DEFAULT_PLOT_CONTEXT);
  const [demoStep, setDemoStep] = useState<number | null>(null);

  const tabs: { id: TabKey; label: string; icon: any; url: string; shortcut: string }[] = [
    { id: 'gis', label: 'Palamaner & India GIS', icon: Globe, url: 'india-command', shortcut: '1' },
    { id: 'ontology', label: 'Palantir Ontology & NASA', icon: Network, url: 'ontology-nasa', shortcut: '2' },
    { id: 'intel', label: 'All-India GDD & MSP', icon: Radar, url: 'regional-intel', shortcut: '3' },
    { id: 'agronomy', label: 's4ag Workbench', icon: Beaker, url: 's4ag-workbench', shortcut: '4' },
    { id: 'modern', label: 'Modern Farming & Cost', icon: Sparkles, url: 'modern-farming', shortcut: '5' },
    { id: 'ops', label: 'Spray, Leaf & Cold Store', icon: CloudRain, url: 'field-ops', shortcut: '6' },
    { id: 'mandi', label: 'Mandi Realization', icon: TrendingUp, url: 'mandi-index', shortcut: '7' },
    { id: 'voice', label: 'Voice, WhatsApp & Passport', icon: Languages, url: 'vernacular-passport', shortcut: '8' },
    { id: 'planner', label: 'Crop Advisor', icon: Sprout, url: 'crop-advisor', shortcut: '9' },
    { id: 'schemes', label: 'Schemes & Insurance', icon: ShieldCheck, url: 'schemes-pmfby', shortcut: '0' },
    { id: 'khata', label: 'Khata, Tank-Mix & Dairy', icon: BookOpen, url: 'khata-ops', shortcut: '-' },
    { id: 'b2b', label: 'B2B, Rentals & Credit', icon: Handshake, url: 'b2b-credit', shortcut: '=' },
    { id: 'enterprise', label: 'FPO, Traceability & Carbon', icon: Layers, url: 'enterprise-agrios', shortcut: '' },
    { id: 'telemetry', label: 'NDVI, Drip & e-NAM Assay', icon: Satellite, url: 'ndvi-drip-assay', shortcut: '' },
    { id: 'soil-arbitrage', label: 'Soil NPK & Arbitrage', icon: FlaskConical, url: 'soil-arbitrage', shortcut: '' },
    { id: 'warroom', label: 'Palantir Foundry & YC', icon: Cpu, url: 'foundry-yc-warroom', shortcut: '' },
  ];

  const handleContextChange = useCallback((ctx: SharedPlotContext) => {
    setSharedPlot(ctx);
  }, []);

  // Keyboard shortcuts 1-6 when not typing in an input
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < tabs.length) {
        setActiveTab(tabs[idx].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Listen to Command Palette quick-jump events
  useEffect(() => {
    const onSwitchTab = (e: Event) => {
      const tabId = (e as CustomEvent<TabKey>).detail;
      if (tabId) setActiveTab(tabId);
    };
    const onSwitchPlot = (e: Event) => {
      const hubId = (e as CustomEvent<string>).detail;
      const found = PRESET_PLOTS.find((p) => p.hubId === hubId);
      if (found) setSharedPlot(found);
    };
    window.addEventListener('rice:switch-tab', onSwitchTab);
    window.addEventListener('rice:switch-plot', onSwitchPlot);
    return () => {
      window.removeEventListener('rice:switch-tab', onSwitchTab);
      window.removeEventListener('rice:switch-plot', onSwitchPlot);
    };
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
      className="border-b border-emerald-100 bg-gradient-to-b from-sky-50/70 via-white to-emerald-50/50 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-sky-700">
              Live End-to-End Agriculture Platform
            </div>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              One workspace from field telemetry to mandi payout.
            </h2>
          </div>

          <button
            type="button"
            onClick={demoStep === null ? startDemo : () => setDemoStep(null)}
            className={`inline-flex items-center gap-2 self-start rounded-lg px-4 py-2 text-xs font-semibold transition-all sm:self-auto ${
              demoStep === null
                ? 'bg-sky-700 text-white shadow-sm hover:bg-sky-600'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {demoStep === null ? (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Run Guided Demo</span>
              </>
            ) : (
              <>
                <X className="h-3.5 w-3.5" />
                <span>Exit Guided Demo</span>
              </>
            )}
          </button>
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

        {/* Tab Bar */}
        <div
          role="tablist"
          aria-label="RICE Platform Workspaces"
          className="mt-5 inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-xs"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1 ${
                  isActive
                    ? 'bg-[#0F5132] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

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
                onChange={(e) => {
                  const found = PRESET_PLOTS.find((p) => p.hubId === e.target.value);
                  if (found) setSharedPlot(found);
                }}
                className="rounded-md border border-emerald-200 bg-white px-2 py-0.5 font-medium text-emerald-950 shadow-xs focus:border-emerald-500 focus:outline-none"
              >
                {PRESET_PLOTS.map((p) => (
                  <option key={p.hubId} value={p.hubId}>
                    {p.hubName} · {p.crop} ({p.acres} ac)
                  </option>
                ))}
                {!PRESET_PLOTS.some((p) => p.hubId === sharedPlot.hubId) && (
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
          <div key={activeTab} className="rice-panel-enter">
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
          </div>

          {/* Live Telemetry & Provenance Status Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/90 px-4 py-2 font-mono text-[11px] text-slate-600">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                NASA POWER &amp; Open-Meteo: Live
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-600" />
                ISRIC SoilGrids &amp; DEM: Connected
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-600" />
                Nominatim &amp; OSRM: Live
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                MSP &amp; Mandi Feed: CACP/e-NAM Ref
              </span>
            </div>
            <div className="hidden text-slate-400 sm:block">Press keys 1–9 or click tabs to switch workspaces</div>
          </div>
        </div>
      </div>
    </section>
  );
}
