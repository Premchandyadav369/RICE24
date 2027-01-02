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
import { ModuleExplainStrip, type ModuleExplainStripProps } from '../ui/explain-popover';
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
const ApLivingLabsSuite = dynamic(
  () => import('./ap-living-labs-suite').then((m) => m.ApLivingLabsSuite),
  { loading: WorkspaceSkeleton }
);
const MultiPhysicsSimulators = dynamic(
  () => import('./multi-physics-simulators').then((m) => m.MultiPhysicsSimulators),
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
  | 'competitor-os'
  | 'living-labs'
  | 'physics-sims';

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

const WORKSPACE_EXPLAINERS: Record<TabKey, ModuleExplainStripProps> = {
  decision: {
    title: 'Farmer Decision Centre',
    decisionSolved: 'Synthesizes irrigation volume, spray safety, soil correction, cold hold vs. mandi dispatch, and RL policy into one daily queue.',
    howItWorks: 'Combines live SoilGrids/DEM, Open-Meteo ET0 & rain/wind thresholds, AGMARKNET prices, and OpenEnv daily heuristic controls.',
    formula: 'Net Irrigation = max(0.5, ET0 × 0.95 - Rain5d/5 × 0.75) mm/day | Readiness Score = 78 ± stress/policy deltas',
    dataSource: 'Open-Meteo + SoilGrids + AGMARKNET + /api/openenv/farm',
    dataMode: 'Live API',
  },
  gis: {
    title: 'All-India Geospatial Map',
    decisionSolved: 'Maps plot coordinates, cold hubs, soil zones, and OSRM transport corridors across all 16 regional clusters.',
    howItWorks: 'Clicking any hub updates the global RiceOsContext plot state and triggers live OSRM route distance and soil/weather refresh.',
    formula: 'OSRM Driving Distance (km) & ETA -> Haulage Cost = distance_km × freight_rate_per_q_km',
    dataSource: 'Leaflet + OpenStreetMap + OSRM Routing + ALL_PLOT_HUBS',
    dataMode: 'Live API',
  },
  gmaps: {
    title: 'Google Maps Cold & Logistics Routing',
    decisionSolved: 'Finds nearest markets, cold rooms, input dealers, and truck ETAs using Google Maps APIs.',
    howItWorks: 'Queries /api/google-maps/places, routes, and weather around active plot latitude/longitude with safe offline fallback.',
    formula: 'Google Routes API ETA + Road-distance haulage deduction per quintal',
    dataSource: 'Google Maps Platform Places, Routes & Weather APIs',
    dataMode: 'Live API',
  },
  'inputs-plotter': {
    title: 'Field Plotter & Bio-IPM',
    decisionSolved: 'Draws custom land parcels in acres/guntas and sizes bio-pesticide & organic spray dilution ratios cleanly.',
    howItWorks: 'Polygon shoelace area converted to acres/hectares, multiplied by CIB&RC label dosages per acre.',
    formula: 'Acres = Geodesic Polygon Area (m²) / 4046.86 | Spray Dilution = rate_per_acre × acres',
    dataSource: 'ICAR CIB&RC Dosage Rules + Client Geodesic Area Math',
    dataMode: 'ICAR / Govt Formula',
  },
  ops: {
    title: 'Spray Window, Leaf AI & Cold Vault',
    decisionSolved: 'Detects leaf diseases/pests, flags unsafe spray hours (wind/rain), and reserves nearby micro-cold storage.',
    howItWorks: 'Groq LPU pathology triage paired with PlantVillage/IP102 references and Open-Meteo hourly drift checks.',
    formula: 'Spray Optimal if Wind <= 15 km/h AND Rain Prob <= 20% AND 16°C <= Temp <= 34°C',
    dataSource: '/api/leaf-diagnose + /api/spray-window (Open-Meteo) + PlantVillage/IP102',
    dataMode: 'Live API',
  },
  telemetry: {
    title: 'NDVI Stress, Drip & e-NAM Assay',
    decisionSolved: 'Monitors vegetation vigor, drip emitter runtime, and grading moisture thresholds prior to e-NAM sale.',
    howItWorks: 'Links Copernicus/Sentinel NDVI indices with FAO-56 drip discharge runtime and Agmark grading moisture cutoffs.',
    formula: 'Drip Runtime (hr) = Daily Water Budget (L) / Emitter Flow (L/hr)',
    dataSource: 'Copernicus / NASA POWER + FAO-56 Equations',
    dataMode: 'Live API',
  },
  agronomy: {
    title: 's4ag Soil & Bio Workbench',
    decisionSolved: 'Corrects soil pH acidity/alkalinity, organic carbon deficits, and transition economics without excess urea.',
    howItWorks: 'Compares plot pH & SOC against crop optima and prescribes agricultural lime, gypsum, and bio-consortia tonnage.',
    formula: 'Lime Req = clamp((6.5 - pH) × 450, 0, 1200) kg/ac | Gypsum Req if pH > 7.8',
    dataSource: 'ISRIC SoilGrids + ICAR Soil Health Card Guidelines',
    dataMode: 'ICAR / Govt Formula',
  },
  farming: {
    title: 'Crop Rotation, Nursery & Fertigation',
    decisionSolved: 'Plans multi-season nitrogen-fixing rotations, nursery pro-tray scheduling, and soluble fertigation pulses.',
    howItWorks: 'Matches crop family (Solanaceae/Cucurbits/Legumes) to break soil-borne pathogen cycles and schedule NPK stages.',
    formula: 'Water-Soluble NPK split across Vegetative, Flowering & Fruit-Fill GDD stages',
    dataSource: 'ICAR Package of Practices + Regional GDD Calendars',
    dataMode: 'ICAR / Govt Formula',
  },
  'soil-arbitrage': {
    title: 'Soil Health Card NPK & Mandi Arbitrage',
    decisionSolved: 'Parses SHC N/P/K readings into exact subsidized 50 kg bag counts and ranks nearby APMCs by net realization.',
    howItWorks: 'Computes stoichiometric nutrient gap using ICAR target doses and subtracts round-trip mandi transport per quintal.',
    formula: 'Urea Bags = max(0, Target_N - Available_N) / (0.46 × 50) | Arbitrage Net = Modal - Freight - APMC Fee',
    dataSource: 'CACP MSP + AGMARKNET + Govt Fertilizer MRP Schedule',
    dataMode: 'ICAR / Govt Formula',
  },
  modern: {
    title: 'Polyhouse, Hydroponics & Precision ROI',
    decisionSolved: 'Models CAPEX, payback, and protected-cultivation yield uplift for climate-controlled tunnels and polyhouses.',
    howItWorks: 'Applies MIDH/NHB subsidy tiers (up to 50%) against protected bell pepper / tomato / cucumber yield multipliers.',
    formula: 'Payback (mo) = Net Capex After NHB Subsidy / Monthly Net Protected Margin',
    dataSource: 'MIDH / National Horticulture Board (NHB) Cost Norms',
    dataMode: 'Simulation Model',
  },
  planner: {
    title: 'AI Crop Advisor',
    decisionSolved: 'Generates tailored seasonal crop, input, and market guidance grounded in your plot location and selected language.',
    howItWorks: 'Injects active plot soil/weather/mandi context and regional Indian language rules into Groq LPU / Genkit flows.',
    formula: 'Context-Injected LLM Advisory + Guardrail Check against Zero-MRL & Soil pH bounds',
    dataSource: 'Groq LPU (/api/ai/advise) + RiceOsContext Telemetry',
    dataMode: 'Live API',
  },
  'competitor-os': {
    title: 'IoT VPD, EUDR & Parametric Insurance',
    decisionSolved: 'Provides micro-climate VPD fungal alerts, EU Deforestation compliance checks, and weather-index insurance payouts.',
    howItWorks: 'Computes Vapor Pressure Deficit from Temp/RH, validates EUDR polygon cutoff, and evaluates heat/drought triggers.',
    formula: 'VPD = es(T) × (1 - RH/100) kPa; Blight Zone if VPD < 0.45 kPa',
    dataSource: 'Tetens Saturation Vapor Equations + EU TRACES EUDR Spec',
    dataMode: 'ICAR / Govt Formula',
  },
  'customer-ops': {
    title: 'Customer Ops: Cold, CHC & E-Way',
    decisionSolved: 'Lets FPOs reserve solar cold crates, dispatch drones/sprayers, match B2B buyer indents, and generate weighbridge E-Way bills.',
    howItWorks: 'Executes persistent actions through /api/operations/execute backed by Supabase cluster state.',
    formula: 'Net Dispatch Qty = Gross Weight - Tare Weight | E-Way generated per consignment',
    dataSource: 'Supabase Postgres (/api/operations/execute)',
    dataMode: 'Offline-First + Sync',
  },
  mandi: {
    title: 'Mandi Realization Explorer',
    decisionSolved: 'Ranks live Indian APMCs by true take-home rupees per quintal after deducting haulage, commission, and loading.',
    howItWorks: 'Pulls live daily quotes from AGMARKNET /data.gov.in across commodities and computes net farmgate realization.',
    formula: 'Net Realization = AGMARKNET Modal - (Distance_km × Truck_Rate) - (Modal × Commission_Pct)',
    dataSource: 'data.gov.in AGMARKNET API (/api/india-mandi)',
    dataMode: 'Live API',
  },
  b2b: {
    title: 'B2B RFQs, CHC & Credit Desk',
    decisionSolved: 'Connects wholesale buyers directly to graded FPO lots alongside custom hiring machinery scheduling and credit estimation.',
    howItWorks: 'Posts/reads buyer RFQs in Supabase and prices CHC tractor/drone passes per acre vs market rentals.',
    formula: 'FPO Escrow Margin = B2B Contract Value - Logistics - Platform Fee',
    dataSource: 'Supabase Postgres + National Farm Machinery Benchmarks',
    dataMode: 'Live API',
  },
  enterprise: {
    title: 'FPO Scale, QR Traceability & Carbon MRV',
    decisionSolved: 'Audits block aggregation health, generates consumer-scannable lot QR passports, and tracks soil carbon credits.',
    howItWorks: 'Tracks 30-acre block compliance and Verra/Gold Standard SOC delta conversion (tCO2e = ΔSOC × bulk density × depth × 3.67).',
    formula: 'Carbon Credits (tCO2e/ac) = ΔSOC% × Soil Mass × 3.67',
    dataSource: 'Verra VM0042 Logic + Plot Compliance Logs',
    dataMode: 'Simulation Model',
  },
  fintech: {
    title: '70% WHR Credit & Cashflow Engine',
    decisionSolved: 'Sizes Day-1 working capital against cold-stored produce without exposing farmers to 36% informal debt.',
    howItWorks: 'Applies 70% Loan-to-Value (LTV) on cold-grade stored value via digital e-NWR / buyer PO underwriting at 11.5% APR.',
    formula: 'WHR Limit = Stored_Quintals × Grade_Price × 0.70 | Interest Saved = (36% - 11.5%) × Principal × Term',
    dataSource: 'WDRA e-NWR Norms + /api/fintech/underwrite',
    dataMode: 'ICAR / Govt Formula',
  },
  schemes: {
    title: 'Schemes & PMFBY Insurance',
    decisionSolved: 'Matches active Central & State subsidies (PM-KISAN, PM-KUSUM, MIDH, YSR Rythu) and audits PMFBY readiness.',
    howItWorks: 'Filters verified eligibility rules by selected state and computes Plot Data Completeness across 4 required KYC/telemetry fields.',
    formula: 'PMFBY Readiness % = Verified Fields (Coordinates, Acres, Crop, Soil/Land ID) / 4 × 100',
    dataSource: 'AgriStack / PMFBY / State Agri Portal Rules',
    dataMode: 'ICAR / Govt Formula',
  },
  khata: {
    title: 'Digital Khata, Tank-Mix & Dairy',
    decisionSolved: 'Logs daily input costs/sales offline in local storage/Supabase, checks pesticide compatibility, and tracks dairy feed.',
    howItWorks: 'Maintains net P&L ledger per crop cycle alongside safe jar-test/EC tank-mix compatibility warnings.',
    formula: 'Net Khata Surplus = Total Harvest Credits - Input/Labor/Transport Debits',
    dataSource: 'IndexedDB Offline Queue + Supabase Khata Table',
    dataMode: 'Offline-First + Sync',
  },
  'rural-utils': {
    title: 'PM-KUSUM Solar, Bio-Prep & Crates',
    decisionSolved: 'Sizes solar pump wattage (HP), bio-input batch recipes (Jeevamrutham/Panchagavya), and plastic harvest crate counts.',
    howItWorks: 'Calculates Total Dynamic Head pump HP and 20-kg ventilated plastic crate demand for spoilage-free harvest.',
    formula: 'Pump HP ≈ (Flow_Lps × Head_m) / (75 × Eff) | Crates = Harvest_Kg / 20',
    dataSource: 'MNRE PM-KUSUM Solar Sizing + ZBNF Recipes',
    dataMode: 'ICAR / Govt Formula',
  },
  voice: {
    title: 'Vernacular Voice & Farm Passport',
    decisionSolved: 'Provides spoken crop advisories in Indian languages and packages a printable NBFC/exporter-ready Farm Passport.',
    howItWorks: 'Uses Web Speech / Whisper pipelines plus consolidated plot KYC, spray logs, and yield verification.',
    formula: 'Unified Dossier = Plot Geometry + Soil Card + Spray/Cold Audit + WHR Eligibility',
    dataSource: 'Web Speech Synthesis + Plot Context Snapshot',
    dataMode: 'Live API',
  },
  ontology: {
    title: 'Farm Ontology Timeline & NASA POWER',
    decisionSolved: 'Audits multi-year 10-day solar irradiance, precipitation anomalies, and plot lifecycle events in one timeline.',
    howItWorks: 'Calls NASA POWER satellite climatology API over plot coordinates alongside causal object links.',
    formula: 'Climatology Anomaly = Live Window Precipitation / 10-Year Historical Mean',
    dataSource: 'NASA POWER API (/api/nasa-power)',
    dataMode: 'Live API',
  },
  warroom: {
    title: 'Cluster Crop Planning (Game Theory)',
    decisionSolved: 'Prevents regional price crashes by capping single-crop village saturation and staggering planting windows.',
    howItWorks: 'Applies Nash/Stackelberg capacity caps, 3 staggered GDD harvest cohorts, and 30–50% B2B forward price floors.',
    formula: 'Equilibrium Share <= Mandi Absorption Cap; Surplus -> Cold Hold (14–45d) + Processing',
    dataSource: 'RICE Game-Theoretic Equilibrium Engine (/api/game-theory/equilibrium)',
    dataMode: 'Simulation Model',
  },
  intel: {
    title: 'All-India GDD & CACP MSP Tracker',
    decisionSolved: 'Computes Growing Degree Days (harvest ETA) and benchmarks live market rates against official 22-crop CACP MSP.',
    howItWorks: 'Accumulates daily heat units above crop base temperature and tracks % spread above/below government MSP.',
    formula: 'GDD = Σ max(0, (Tmax + Tmin)/2 - Tbase) | MSP Spread % = (Modal - MSP) / MSP × 100',
    dataSource: 'CACP Minimum Support Price Tables + Open-Meteo Temperatures',
    dataMode: 'Live API',
  },
  references: {
    title: 'Agri References & ICAR Standards',
    decisionSolved: 'Provides auditable source citations for FAO-56, ICAR Soil Health, CIB&RC PHI windows, and APEDA/EUDR rules.',
    howItWorks: 'Cross-references every platform constant directly against published Indian and UN agricultural standards.',
    formula: 'Zero fabricated constants — all agronomic constants map to cited standards',
    dataSource: 'ICAR, FAO-56, CIB&RC, APEDA, WDRA Documentation',
    dataMode: 'ICAR / Govt Formula',
  },
  'living-labs': {
    title: 'AP AI Living Labs (28 RTGS APIs)',
    decisionSolved: 'Unifies all 25 Open-Access (AWARE mandal weather, RWSOne 87-field water lab, PGRS) + 3 Restricted Clean Room APIs.',
    howItWorks: 'Wires mandal spray wind/VPD/fog/solar/UV + Open Groundwater + 87-field water scaling/hydrolysis + zero-egress Clean Room caps.',
    formula: '343 documented fields: 10 AWARE weather + 4 groundwater + RWSOne (102f) + PGRS (13f) + 3 Clean Room',
    dataSource: 'RTGS AWARE + RWSOne + PGRS Catalogue + Open-Meteo Hybrid Proxy',
    dataMode: 'Live API',
  },
  'physics-sims': {
    title: 'Multi-Physics & Stochastic Simulators',
    decisionSolved: 'Models Cold-Room heat pulldown & PCM blackout hold, Drip Solar TDH sizing, VM0042 Carbon Monte Carlo, and 200-path Mandi price frontiers.',
    howItWorks: 'Runs deterministic thermodynamic, Hazen-Williams hydraulic, IPCC/Verra Monte Carlo, and Ornstein-Uhlenbeck simulations via /api/simulations/run and RICE MCP.',
    formula: 'Q = m·Cp·ΔT + Resp | TDH = Depth + H_op + hf | 120-run P10/P50/P90 | 200-path VaR95',
    dataSource: 'RICE Multi-Physics Engines (/api/simulations/run & RICE MCP 70 Tools)',
    dataMode: 'Simulation Model',
  },
};

export default function PlatformShowcase() {
  const [activeTab, setActiveTab] = useState<TabKey>('decision');
  const [workspaceMode, setWorkspaceMode] = useState<'full' | 'simple'>('full');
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
      label: isTe ? '5. వాతావరణం, RTGS & ICAR' : '5. Climate, RTGS & Guides',
      icon: Cpu,
      items: ['living-labs', 'physics-sims', 'ontology', 'warroom', 'intel', 'references'],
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

    { id: 'living-labs', domain: 'intelligence', label: isTe ? 'AP లివింగ్ ల్యాబ్స్ (28)' : 'AP Living Labs (28)', icon: Landmark, url: 'ap-living-labs' },
    { id: 'physics-sims', domain: 'intelligence', label: isTe ? 'ఫిజిక్స్ & మాంటె కార్లో (6)' : 'Physics & Bio Sims (6)', icon: FlaskConical, url: 'physics-simulators' },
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
    const simpleSet = new Set<TabKey>(['decision', 'inputs-plotter', 'ops', 'mandi']);
    const activateTargetTab = (target: TabKey) => {
      setActiveTab(target);
      if (!simpleSet.has(target)) setWorkspaceMode('full');
    };
    try {
      const pendingTab = sessionStorage.getItem('rice_pending_workspace_tab') as TabKey | null;
      if (pendingTab && tabs.some((t) => t.id === pendingTab)) {
        sessionStorage.removeItem('rice_pending_workspace_tab');
        activateTargetTab(pendingTab);
      }
      const paramTab = new URLSearchParams(window.location.search).get('tab') as TabKey | null;
      if (paramTab && tabs.some((t) => t.id === paramTab)) {
        activateTargetTab(paramTab);
      } else if (window.location.hash === '#ap-living-labs') {
        activateTargetTab('living-labs');
      }
    } catch {
      // ignore URL/sessionStorage parse errors
    }
    const onSwitchTab = (e: Event) => {
      const tabId = (e as CustomEvent<TabKey>).detail;
      if (tabId) activateTargetTab(tabId);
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

          {/* Flagship Shortcuts + Simple/Full Mode + Guided Demo Trigger */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div
              role="group"
              aria-label="Workspace Complexity Mode"
              className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs"
            >
              <button
                type="button"
                onClick={() => {
                  setWorkspaceMode('simple');
                  if (!['decision', 'inputs-plotter', 'ops', 'mandi'].includes(activeTab)) {
                    setActiveTab('decision');
                  }
                }}
                className={`cursor-pointer whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  workspaceMode === 'simple' ? 'bg-[#0A3B1E] text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {isTe ? 'రైతు 4 దశలు' : 'Farmer Simple (4)'}
              </button>
              <button
                type="button"
                onClick={() => setWorkspaceMode('full')}
                className={`cursor-pointer whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  workspaceMode === 'full' ? 'bg-[#0A3B1E] text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {isTe ? 'పూర్తి OS (27)' : 'Full Agri-OS (27)'}
              </button>
            </div>
            {(
              [
                { id: 'decision', label: isTe ? 'నిర్ణయం' : 'Decision' },
                { id: 'inputs-plotter', label: isTe ? 'ప్లాటర్' : 'Plotter' },
                { id: 'ops', label: isTe ? 'ఆకు AI' : 'Leaf AI' },
                { id: 'mandi', label: isTe ? 'మండి' : 'Mandi' },
                { id: 'physics-sims', label: isTe ? 'సిమ్యులేటర్లు (6)' : 'Simulators (6)' },
                { id: 'living-labs', label: isTe ? 'AP లివింగ్ ల్యాబ్స్' : 'AP Living Labs' },
                { id: 'planner', label: isTe ? 'వాయిస్ AI' : 'Voice AI' },
              ] as const
            ).map((shortcut) => (
              <button
                key={shortcut.id}
                type="button"
                aria-pressed={activeTab === shortcut.id}
                onClick={() => {
                  setActiveTab(shortcut.id);
                  if (!['decision', 'inputs-plotter', 'ops', 'mandi'].includes(shortcut.id)) {
                    setWorkspaceMode('full');
                  }
                }}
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

        {workspaceMode === 'simple' ? (
          <div
            role="tablist"
            aria-label="Farmer Essentials 4-Step Flow"
            className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4"
          >
            {(
              [
                { id: 'decision' as TabKey, step: 'STEP 01', title: isTe ? 'నేటి సాగు నిర్ణయం' : "Today's Farm Plan", icon: CompassIcon },
                { id: 'inputs-plotter' as TabKey, step: 'STEP 02', title: isTe ? 'భూమి & మట్టి కార్డు OCR' : 'Plot & Soil Card OCR', icon: Beaker },
                { id: 'ops' as TabKey, step: 'STEP 03', title: isTe ? 'స్ప్రే & ఆకు వైద్యం' : 'Spray Window & Leaf AI', icon: CloudRain },
                { id: 'mandi' as TabKey, step: 'STEP 04', title: isTe ? 'కోల్డ్ & మండి ధర' : 'Cold Hub & Mandi Price', icon: TrendingUp },
              ] as const
            ).map((s) => {
              const Icon = s.icon;
              const active = activeTab === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(s.id)}
                  className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-3 text-left transition ${
                    active
                      ? 'border-[#0A3B1E] bg-[#0A3B1E] text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-900 hover:border-emerald-400 hover:bg-emerald-50/40'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-amber-300' : 'text-[#0A3B1E]'}`} />
                    <div>
                      <div className={`font-mono text-[9.5px] font-bold ${active ? 'text-amber-200' : 'text-emerald-800'}`}>
                        {s.step}
                      </div>
                      <div className="text-xs font-bold">{s.title}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <>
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
                    aria-controls="rice-workspace-panel"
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
                        isDomainActive ? 'bg-white/15 text-amber-200' : 'bg-slate-100 text-slate-600'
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
                    aria-pressed={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                      isActive
                        ? 'bg-emerald-100 text-[#0A3B1E] font-semibold ring-1 ring-emerald-300'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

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

          {/* Built-in Module Explainability Bar */}
          <ModuleExplainStrip {...WORKSPACE_EXPLAINERS[activeTab]} />

          {/* Active Workspace Content */}
          <div id="rice-workspace-panel" role="tabpanel" aria-label={WORKSPACE_EXPLAINERS[activeTab].title}>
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
              {activeTab === 'living-labs' && <ApLivingLabsSuite />}
              {activeTab === 'physics-sims' && (
                <div className="p-4 sm:p-6">
                  <MultiPhysicsSimulators />
                </div>
              )}
              {activeTab === 'competitor-os' && (
                <div className="p-5 sm:p-6">
                  <CompetitorAbsorberSuite variant="workspace" />
                </div>
              )}
            </div>
          </WorkspaceErrorBoundary>
          </div>

          {/* Live Telemetry & Provenance Status Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-2.5 font-mono text-[11px] text-slate-700">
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
                <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
                AP Living Labs (28) &amp; AGMARKNET: Live
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                Sarvam-30B, Gemma-4 &amp; Groq: Active
              </span>
            </div>
            <div className="hidden font-medium text-slate-600 sm:block">Press keys 1–5 for domains or Cmd+K for all 27 workspaces</div>
          </div>
        </div>
      </div>
    </section>
  );
}
