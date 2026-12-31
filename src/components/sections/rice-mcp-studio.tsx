'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Download,
  FileCode2,
  FlaskConical,
  Globe2,
  GraduationCap,
  KeyRound,
  Landmark,
  Layers,
  Play,
  Satellite,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import { FREE_COMMUNITY_TOOLS } from '@/lib/mcp-tiers';
import { useRiceOs } from '@/context/rice-os-context';
import {
  RICE_MCP_PROMPTS,
  RICE_MCP_RESOURCES,
  RICE_MCP_TOOLS,
  type McpToolDescriptor,
  type ToolEnvelope,
} from '@/lib/rice-mcp-engine';
import { McpVisualGallery } from '@/components/sections/mcp-visual-gallery';

const ApLivingLabsSuite = dynamic(
  () => import('@/components/sections/ap-living-labs-suite').then((m) => m.ApLivingLabsSuite),
  {
    loading: () => (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white font-mono text-xs text-slate-500">
        Loading AP AI Living Labs &amp; Sovereign Gateway...
      </div>
    ),
  }
);

type StudioTabId = 'playground' | 'living-labs' | 'visuals' | 'catalog' | 'agribench' | 'connect';

interface BenchCaseResult {
  id: string;
  category: string;
  name: string;
  status: 'PASS' | 'FAIL';
  evidence: string;
  ms: number;
}

interface BenchReport {
  benchmark?: string;
  passed?: number;
  total?: number;
  pass_rate_pct?: number;
  duration_ms?: number;
  cases?: BenchCaseResult[];
}

interface CopyButtonProps {
  text: string;
  label: string;
  ariaLabel: string;
}

function CopyTextButton({ text, label, ariaLabel }: CopyButtonProps) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [statusText, setStatusText] = useState('');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastMsgRef = useRef('');

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    if (!text.trim()) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = false;
    }
    setState(ok ? 'copied' : 'failed');
    let msg = ok ? 'Copied' : 'Copy failed';
    if (msg === lastMsgRef.current) msg += '\u00A0';
    lastMsgRef.current = msg;
    setStatusText(msg);

    timerRef.current = setTimeout(() => {
      setState('idle');
      setStatusText('');
    }, 2000);
  };

  return (
    <span className="relative inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        aria-label={ariaLabel}
        className="inline-flex min-h-8 min-w-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-[#0A3B1E]/40 hover:text-[#0A3B1E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A3B1E]"
      >
        {state === 'copied' ? (
          <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
        )}
        <span>{state === 'copied' ? 'Copied' : state === 'failed' ? 'Failed' : label}</span>
      </button>
      <span
        role="status"
        aria-live="polite"
        className={`pointer-events-none rounded bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-white transition-opacity duration-150 ${
          statusText ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {statusText}
      </span>
    </span>
  );
}

const PRESET_CALLS: Array<{
  id: string;
  tool: string;
  title: string;
  titleTe: string;
  subtitle: string;
  defaultArgs: Record<string, string | number | boolean>;
}> = [
  {
    id: 'advisory',
    tool: 'get_agri_advisory',
    title: 'Integrated Farm Advisory',
    titleTe: 'సమగ్ర వ్యవసాయ సలహా (Digital Twin)',
    subtitle: 'FAO-56 irrigation + SoilGrids + ICAR NPK + Best Mandi',
    defaultArgs: { crop: 'mango', location: 'Nuzvid', growth_stage: 'mid', area_acres: 2, irrigation_method: 'drip' },
  },
  {
    id: 'ndvi',
    tool: 'get_crop_health_ndvi',
    title: 'Sentinel-2 Satellite STAC',
    titleTe: 'శాటిలైట్ NDVI పంట ఆరోగ్యం',
    subtitle: 'Copernicus Sentinel-2 L2A passes & cloud cover',
    defaultArgs: { location: 'Nuzvid', days: 60 },
  },
  {
    id: 'fertilizer',
    tool: 'calculate_fertilizer',
    title: 'ICAR Fertilizer & Bags',
    titleTe: 'ఎరువుల బస్తాల లెక్కింపు',
    subtitle: 'DAP N-credit + Urea/MOP/SSP 50 kg bags & INR cost',
    defaultArgs: { crop: 'paddy', area_acres: 2, soil_n_kg_ha: 210, soil_p_kg_ha: 14, soil_k_kg_ha: 220 },
  },
  {
    id: 'irrigation',
    tool: 'get_irrigation_advice',
    title: 'FAO-56 Irrigation Liters',
    titleTe: 'నీటిపారుదల లీటర్ల సూచన',
    subtitle: 'Live Open-Meteo ET0 - effective rain = exact liters',
    defaultArgs: { crop: 'tomato', location: 'Madanapalle', growth_stage: 'mid', area_acres: 1.5, irrigation_method: 'drip' },
  },
  {
    id: 'mandi',
    tool: 'compare_markets_net_profit',
    title: 'Q10 Mandi Net Realization',
    titleTe: 'మండీ నికర లాభం & Q10 వృథా',
    subtitle: 'OSRM road km, freight, commission & Q10 thermal spoilage',
    defaultArgs: { commodity: 'Mango', origin_location: 'Nuzvid', quantity_qtl: 30, days_since_harvest: 0.5, cold_chain: false },
  },
  {
    id: 'soil',
    tool: 'analyze_soil',
    title: 'ICAR Soil Health Card',
    titleTe: 'భూసార ఆరోగ్య కార్డు విశ్లేషణ',
    subtitle: 'pH, OC, N, P, K, EC score & lime/gypsum/FYM amendments',
    defaultArgs: { ph: 5.4, organic_carbon_pct: 0.42, nitrogen_kg_ha: 220, phosphorus_kg_ha: 11, potassium_kg_ha: 190, ec_ds_m: 0.6 },
  },
  {
    id: 'spray',
    tool: 'get_spray_and_air_quality',
    title: 'Spray Window & AQI',
    titleTe: 'పిచికారీ సమయం & గాలి నాణ్యత',
    subtitle: 'Surface wind drift, humidity & safe spraying verdict',
    defaultArgs: { location: 'Guntur' },
  },
  {
    id: 'schemes',
    tool: 'find_schemes',
    title: 'AP & Central Schemes',
    titleTe: 'ప్రభుత్వ పథకాలు (DBT & రాయితీ)',
    subtitle: 'Annadata Sukhibhava, PM-KISAN, PMFBY, PMKSY drip',
    defaultArgs: { state: 'Andhra Pradesh', query: '' },
  },
  {
    id: 'agrivoltaics',
    tool: 'get_agrivoltaics_plan',
    title: 'Agrivoltaics (LER & GCR)',
    titleTe: 'అగ్రివోల్టాయిక్స్ (LER & GCR)',
    subtitle: 'Open-Meteo GHI + 30% GCR -> LER>1.5 + 36% water cut + PV cooling',
    defaultArgs: { location: 'Chittoor', crop: 'turmeric', area_acres: 2, solar_kw_per_acre: 10, gcr_pct: 30, tariff_inr_per_kwh: 3.4 },
  },
  {
    id: 'integrated_acre',
    tool: 'simulate_integrated_acre',
    title: '4-Stack 1-Acre Reset',
    titleTe: '4-లేయర్ సమగ్ర ఎకరా మోడల్',
    subtitle: 'Food forest + solar energy + cold value-add + carbon/STEM vs baseline',
    defaultArgs: { location: 'Chittoor', crop: 'mango', area_acres: 1, baseline_income_inr_per_acre: 5000, solar_kw_per_acre: 10, cold_chain: true },
  },
  {
    id: 'pooled_trust',
    tool: 'calculate_pooled_block_trust',
    title: 'Collective Block Trust Ledger',
    titleTe: 'సమిష్టి బ్లాక్ & ట్రస్ట్ ఆదాయ విభజన',
    subtitle: '100% ownership retained; fair Acre + Work-Hour dividend & scale',
    defaultArgs: { block_acres: 30, member_families: 12, crop: 'mango', solar_kw_per_acre: 10, land_share_pct: 55, labor_share_pct: 30, scale_target_acres: 600 },
  },
  {
    id: 'agristack',
    tool: 'generate_agristack_dcs_bundle',
    title: 'AgriStack DCS & DPDP Passport',
    titleTe: 'అగ్రిస్టాక్ DCS & DPDP పాస్‌పోర్ట్',
    subtitle: 'Consent-gated Farmer ID, GRVM GeoJSON polygon & Crop Sown log',
    defaultArgs: { farmer_id: 'IN-AP-FID-2026-04918', location: 'Palamaner', crop: 'Tomato', season: 'Rabi 2026-27', area_acres: 2.4, soil_ph: 6.6, consent_granted: true },
  },
  {
    id: 'dmrv',
    tool: 'audit_block_dmrv',
    title: 'Verra VM0042 dMRV Auditor',
    titleTe: 'Verra VM0042 కార్బన్ dMRV ఆడిట్',
    subtitle: 'Sentinel-2 STAC pass check + AWD/zero-till/burn VVB pre-audit score',
    defaultArgs: { location: 'Nuzvid', block_acres: 30, crop: 'paddy', awd_enabled: true, zero_till: true, no_residue_burn: true, synthetic_n_reduction_pct: 25, solar_kw_per_acre: 10, carbon_price_usd: 20 },
  },
  {
    id: 'ondc',
    tool: 'export_ondc_catalog_item',
    title: 'ONDC Beckn Collective Lot',
    titleTe: 'ONDC నెట్‌వర్క్ పంట కేటలాగ్',
    subtitle: 'ONDC:AGR10 Beckn JSON item with QR passport & cold-chain SLA',
    defaultArgs: { lot_id: 'RICE-LOT-NUZ-2026', commodity: 'Mango', origin_location: 'Nuzvid', quantity_qtl: 30, unit_price_inr_per_qtl: 4800, cold_stored: true },
  },
  {
    id: 'agristack-ufsi',
    tool: 'verify_agristack_ufsi_consent',
    title: 'India DPI · AgriStack UFSI Consent',
    titleTe: 'అగ్రిస్టాక్ UFSI / DEPA సమ్మతి',
    subtitle: 'DPDP Act 2023 consent artifact, LGD parcel hash & ULI/KCC readiness',
    defaultArgs: { farmer_id: 'AP-FMR-884210', lgd_state_code: '28', lgd_district_code: '503', survey_number: '142/2A', crop: 'Mango', season: 'Kharif 2026', area_acres: 2.4, purpose: 'CREDIT_UNDERWRITING', consent_granted: true },
  },
  {
    id: 'ondc-beckn',
    tool: 'build_ondc_beckn_agr10_payload',
    title: 'India DPI · ONDC:AGR10 Beckn v1.2',
    titleTe: 'ONDC:AGR10 బెక్న్ v1.2.0 పేలోడ్',
    subtitle: 'Schema-validated Beckn v1.2.0 search/on_search payload with escrow tags',
    defaultArgs: { action: 'on_search', commodity: 'Banganapalli Mango', origin_location: 'Nuzvid', fpo_name: 'Chittoor-Nuzvid FPO Collective', quantity_qtl: 30, unit_price_inr_per_qtl: 4800, cold_stored: true, eudr_compliant: true, grade: 'Grade-A Export' },
  },
  {
    id: 'doctor',
    tool: 'diagnose_crop_symptoms',
    title: 'Crop Doctor + CIBRC Guard',
    titleTe: 'పంట వైద్యుడు (సురక్షిత IPM)',
    subtitle: 'Microclimate-grounded symptom triage with banned-chemical guard',
    defaultArgs: { crop: 'mango', location: 'Nuzvid', symptoms: 'Black sunken spots on ripening fruits after humid mornings' },
  },
  {
    id: 'pest-vision',
    tool: 'detect_pest_and_disease',
    title: 'PlantVillage + IP102 Scanner',
    titleTe: 'ఆకు తెగులు & పురుగు స్కానర్',
    subtitle: '28 PlantVillage & IP102 crop pathology classes with CV lesion severity & PHI',
    defaultArgs: { crop: 'Wheat', symptom_or_pest: 'yellow orange stripes leaf rust', acres: 3, visual_lesion_pct: 24, rust_pct: 12 },
  },
  {
    id: 'ipm-schedule',
    tool: 'get_cibrc_ipm_schedule',
    title: '3-Step CIBRC IPM & Tank Schedule',
    titleTe: '3-దశల IPM & స్ప్రే షెడ్యూల్',
    subtitle: 'Plot-scaled bio/organic spray calendar with Open-Meteo drift & PHI gate',
    defaultArgs: { crop: 'Cotton', pathogen_or_pest: 'cotton-pink-bollworm', location: 'Indore', acres: 4, days_to_harvest: 25 },
  },
  {
    id: 'plot-soil-radar',
    tool: 'plot_soil_health_radar',
    title: 'SVG Chart · Soil Health Radar',
    titleTe: 'SVG చార్ట్ · భూసార రాడార్',
    subtitle: '6-axis ICAR Soil Health Radar vector SVG + Vega-Lite v5 spec',
    defaultArgs: { ph: 6.6, organic_carbon_pct: 0.72, nitrogen_kg_ha: 280, phosphorus_kg_ha: 24, potassium_kg_ha: 210, moisture_pct: 28, location: 'Palamaner Cluster' },
  },
  {
    id: 'plot-vra-bars',
    tool: 'plot_vra_prescription_chart',
    title: 'SVG Chart · VPD & 3-Zone VRA',
    titleTe: 'SVG చార్ట్ · VPD & 3-జోన్ VRA',
    subtitle: 'Blanket vs Variable-Rate NPK bars + Tetens VPD & water saved',
    defaultArgs: { crop: 'Tomato', acres: 2.4, canopy_temp_c: 27.5, relative_humidity_pct: 82, leaf_wetness_hours: 8, soil_moisture_15cm_pct: 26 },
  },
  {
    id: 'plot-cashflow-stack',
    tool: 'plot_cluster_cashflow_stack',
    title: 'SVG Chart · 4-Cashflow Pooled Stack',
    titleTe: 'SVG చార్ట్ · 4-ఆదాయ వనరులు',
    subtitle: 'Agrivoltaics + Crops + Micro-Cold + WHR/Carbon split vector chart',
    defaultArgs: { scale_acres: 30 },
  },
  {
    id: 'quantum-qubo',
    tool: 'optimize_cluster_qubo_quantum',
    title: 'Quantum QPU · 12-Qubit QUBO Optimizer',
    titleTe: 'క్వాంటం QPU · పంట & కోల్డ్-చైన్ ఆప్టిమైజర్',
    subtitle: 'Solves Anti-Glut Crop / Cold-VRP Hamiltonian & emits OpenQASM 3.0 QAOA',
    defaultArgs: { problem_type: 'crop_antiglut_qubo', qpu_target: 'ibm_kingston_heron_r2', scale_acres: 30, lambda_glut_penalty: 1.4, annealing_sweeps: 180 },
  },
  {
    id: 'baseline-pnl',
    tool: 'audit_farmer_baseline_pnl',
    title: 'Field Audit · 12-Month Farmer P&L',
    titleTe: 'రైతు 12-నెలల ఖర్చు & నికర ఆదాయ ఆడిట్',
    subtitle: 'Audits pumping, NPK, sprays, spoilage & 36% loan leaks + LOI readiness',
    defaultArgs: { acres: 2.0, crop: 'Tomato', pumping_spend_inr: 18000, fertilizer_spend_inr: 14500, pesticide_spend_inr: 11500, gross_revenue_inr: 82000, spoilage_loss_pct: 22, loan_principal_inr: 45000, loan_interest_apr_pct: 36, district: 'Chittoor' },
  },
  {
    id: 'fao-global',
    tool: 'get_fao_global_crop_benchmark',
    title: 'Global · FAO-56 & FAO-33 Yield-Water',
    titleTe: 'గ్లోబల్ FAO-56 & FAO-33 నీటి-దిగుబడి సూచిక',
    subtitle: 'Any world lat/lon: thermal GDD, 7d irrigation gap & Ky yield risk',
    defaultArgs: { crop: 'tomato', location: 'Madanapalle', latitude: 13.5503, longitude: 78.5029, area_acres: 2.5 },
  },
  {
    id: 'ogc-eudr',
    tool: 'export_ogc_geojson_eudr',
    title: 'World Std · OGC GeoJSON & EU EUDR',
    titleTe: 'OGC GeoJSON & EUDR ఎగుమతి పాలిగాన్',
    subtitle: 'RFC 7946 parcel polygon + Dec-31-2020 EU EUDR TRACES export',
    defaultArgs: { hub_name: 'Chittoor, AP', state: 'Andhra Pradesh', crop: 'Mango', latitude: 13.2172, longitude: 79.1003, acres: 5.2, soil_ph: 6.6, et0_mm_day: 5.1 },
  },
  {
    id: 'isobus-vra',
    tool: 'generate_isobus_vra_prescription',
    title: 'Precision · ISOBUS 11783 VRA CSV',
    titleTe: 'ISOBUS 3-జోన్ VRA ఎరువుల ప్రిస్క్రిప్షన్',
    subtitle: '3-Zone Variable-Rate NPK & drip controller CSV export',
    defaultArgs: { crop: 'Tomato', location: 'Palamaner, AP', acres: 3.0, soil_ph: 6.6, et0_mm_day: 4.4, target_yield_qtl_ac: 85 },
  },
  {
    id: 'ap-aware',
    tool: 'get_ap_mandal_aware_microclimate',
    title: 'RTGS AP · AWARE Mandal Fusion (18 APIs)',
    titleTe: 'AP RTGS · AWARE మండల వాతావరణం',
    subtitle: 'Mandal rain/wind/VPD/solar/UV/fog/PM2.5/aerosol microclimate',
    defaultArgs: { district: 'Chittoor', mandal: 'Palamaner', location: 'Palamaner' },
  },
  {
    id: 'ap-rwsone',
    tool: 'get_ap_groundwater_and_rws_quality',
    title: 'RTGS AP · Groundwater + RWSOne (87f)',
    titleTe: 'AP భూగర్భ జలాలు & RWSOne ల్యాబ్',
    subtitle: '12f groundwater stress + 87f water pH/TDS drip & spray tank safety',
    defaultArgs: { district: 'Chittoor', mandal: 'Palamaner', crop: 'Tomato', water_ph: 7.4, tds_ppm: 680, hardness_mg_l: 280, groundwater_depth_m: 28.5 },
  },
  {
    id: 'ap-pgrs',
    tool: 'get_ap_pgrs_secretariat_signals',
    title: 'RTGS AP · PGRS Secretariat Signals (13f)',
    titleTe: 'AP RTGS · PGRS సచివాలయ ఫిర్యాదులు',
    subtitle: 'SGSW Village Secretariat irrigation, power & PMFBY grievances',
    defaultArgs: { district: 'Chittoor', mandal: 'Palamaner', secretariat_name: 'Palamaner SGSW-01' },
  },
  {
    id: 'ap-clean-room',
    tool: 'run_ap_clean_room_job',
    title: 'RTGS AP · Data Clean Room (3 Restricted)',
    titleTe: 'AP క్లీన్ రూమ్ · సురక్షిత భూగర్భ జల పరిమితి',
    subtitle: 'Zero-egress mandal groundwater cap across 3 restricted RTGS tables',
    defaultArgs: { district: 'Chittoor', mandal: 'Palamaner', crop: 'Tomato', requested_acres: 60, extraction_stress_index: 0.68 },
  },
];

const STEM_LAB_MISSIONS: Array<{
  id: string;
  badge: string;
  title: string;
  presetId: string;
}> = [
  { id: 'm1', badge: 'Mission 1', title: 'Agrivoltaics & LER Audit', presetId: 'agrivoltaics' },
  { id: 'm2', badge: 'Mission 2', title: 'Satellite NDVI & Soil Card', presetId: 'ndvi' },
  { id: 'm3', badge: 'Mission 3', title: 'VM0042 Carbon dMRV Audit', presetId: 'dmrv' },
  { id: 'm4', badge: 'Mission 4', title: 'AgriStack DCS + ONDC Export', presetId: 'agristack' },
  { id: 'm5', badge: 'Mission 5', title: 'AP Living Labs (AWARE + Water)', presetId: 'ap-aware' },
];

export default function RiceMcpStudio() {
  const { lang } = useRiceOs();
  const isTe = lang === 'te';

  const [activeTab, setActiveTab] = useState<StudioTabId>('playground');
  const tabRefs = useRef<Record<StudioTabId, HTMLButtonElement | null>>({
    playground: null,
    'living-labs': null,
    visuals: null,
    catalog: null,
    agribench: null,
    connect: null,
  });

  const [gatewayInfo, setGatewayInfo] = useState<{
    engine: string;
    upstream_configured: boolean;
    upstream_healthy: boolean;
    tools_count: number;
    free_tools_count?: number;
    pro_tools_count?: number;
    resources_count: number;
  } | null>(null);
  const [clientSdkTab, setClientSdkTab] = useState<'claude' | 'vscode' | 'aisdk' | 'python'>('claude');
  const [testBearerKey, setTestBearerKey] = useState('');
  const [bearerTestResult, setBearerTestResult] = useState<string | null>(null);

  // Playground state
  const [selectedPresetId, setSelectedPresetId] = useState<string>('advisory');
  const [customToolName, setCustomToolName] = useState<string | null>(null);
  const [argsState, setArgsState] = useState<Record<string, string | number | boolean>>(PRESET_CALLS[0].defaultArgs);
  const [runningTool, setRunningTool] = useState(false);
  const [toolError, setToolError] = useState<string | null>(null);
  const [toolResult, setToolResult] = useState<{ engine: string; envelope: ToolEnvelope } | null>(null);
  const requestSeqRef = useRef(0);

  // Catalog state
  const [catalogSearch, setCatalogSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeResourceUri, setActiveResourceUri] = useState<string | null>(null);
  const [resourceData, setResourceData] = useState<unknown>(null);
  const [activePromptName, setActivePromptName] = useState<string | null>(null);
  const [promptData, setPromptData] = useState<unknown>(null);

  // STEM Missions & Voice Readout state
  const [completedMissions, setCompletedMissions] = useState<string[]>([]);
  const [speaking, setSpeaking] = useState(false);

  // AgriBench & Live RPC Tester state
  const [benchLoading, setBenchLoading] = useState(false);
  const [benchEngine, setBenchEngine] = useState<string>('');
  const [benchReport, setBenchReport] = useState<BenchReport | null>(null);
  const [rpcTesting, setRpcTesting] = useState(false);
  const [rpcLog, setRpcLog] = useState<Array<{ method: string; ms: number; summary: string; ok: boolean }>>([]);
  const [siteOrigin, setSiteOrigin] = useState('https://rice-24.vercel.app');

  useEffect(() => {
    setSiteOrigin(window.location.origin);
    const paramTab = new URLSearchParams(window.location.search).get('tab') as StudioTabId | null;
    if (
      paramTab &&
      ['playground', 'living-labs', 'visuals', 'catalog', 'agribench', 'connect'].includes(paramTab)
    ) {
      setActiveTab(paramTab);
    }
  }, []);

  const selectedPreset = useMemo(
    () => PRESET_CALLS.find((p) => p.id === selectedPresetId) || PRESET_CALLS[0],
    [selectedPresetId]
  );
  const activeToolName = customToolName || selectedPreset.tool;

  useEffect(() => {
    fetch('/api/rice-mcp')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setGatewayInfo(d);
      })
      .catch(() => null);
  }, []);

  const handleSelectPreset = (presetId: string) => {
    const p = PRESET_CALLS.find((x) => x.id === presetId);
    if (!p) return;
    setCustomToolName(null);
    setSelectedPresetId(presetId);
    setArgsState({ ...p.defaultArgs });
    setToolError(null);
  };

  const handleSelectCatalogTool = (tool: McpToolDescriptor) => {
    const preset = PRESET_CALLS.find((p) => p.tool === tool.name);
    if (preset) {
      handleSelectPreset(preset.id);
      selectTab('playground');
      return;
    }
    const defaults: Record<string, string | number | boolean> = {};
    for (const param of tool.parameters) {
      if (param === 'location' || param === 'origin' || param === 'origin_location') defaults[param] = 'Nuzvid';
      else if (param === 'destination' || param === 'destination_market') defaults[param] = 'Hyderabad';
      else if (param === 'crop' || param === 'commodity') defaults[param] = 'mango';
      else if (param === 'state') defaults[param] = 'Andhra Pradesh';
      else if (param === 'area_acres') defaults[param] = 2;
      else if (param === 'quantity_qtl') defaults[param] = 25;
      else if (param === 'question') defaults[param] = 'Should I irrigate my paddy plot tomorrow?';
      else if (param === 'farm_id') defaults[param] = 'nuzvid-demo-01';
      else if (param === 'event_type') defaults[param] = 'irrigation';
      else if (param === 'solar_kw_per_acre') defaults[param] = 10;
      else if (param === 'tariff_inr_per_kwh') defaults[param] = 4.8;
      else if (param === 'baseline_income_inr_per_acre') defaults[param] = 5000;
      else if (param === 'block_acres') defaults[param] = 30;
      else if (param === 'member_families') defaults[param] = 12;
      else if (param === 'land_share_pct') defaults[param] = 55;
      else if (param === 'labor_share_pct') defaults[param] = 30;
      else if (param === 'scale_target_acres') defaults[param] = 600;
      else if (param === 'cold_chain') defaults[param] = true;
      else if (param.includes('days')) defaults[param] = 7;
      else if (param.includes('latitude') || param.includes('longitude')) continue;
      else defaults[param] = '';
    }
    setCustomToolName(tool.name);
    setArgsState(defaults);
    setToolError(null);
    selectTab('playground');
  };

  const executeTool = useCallback(
    async (toolName: string, args: Record<string, unknown>) => {
      const reqId = ++requestSeqRef.current;
      setRunningTool(true);
      setToolError(null);
      try {
        const res = await fetch('/api/rice-mcp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tool: toolName, args }),
        });
        const json = await res.json();
        if (reqId !== requestSeqRef.current) return;
        if (!res.ok) {
          setToolError(json?.error || `HTTP ${res.status}`);
        } else {
          setToolResult(json);
          const m = STEM_LAB_MISSIONS.find((x) => PRESET_CALLS.find((p) => p.id === x.presetId)?.tool === toolName);
          if (m) {
            setCompletedMissions((prev) => (prev.includes(m.id) ? prev : [...prev, m.id]));
          }
        }
      } catch (err) {
        if (reqId !== requestSeqRef.current) return;
        setToolError(err instanceof Error ? err.message : 'Network error calling /api/rice-mcp');
      } finally {
        if (reqId === requestSeqRef.current) {
          setRunningTool(false);
        }
      }
    },
    []
  );

  // Run default tool once on mount so the studio opens with real data
  useEffect(() => {
    executeTool(PRESET_CALLS[0].tool, PRESET_CALLS[0].defaultArgs);
  }, [executeTool]);

  const runBench = async () => {
    setBenchLoading(true);
    try {
      const res = await fetch('/api/rice-mcp?action=agribench');
      const json = await res.json();
      setBenchEngine(json.engine || 'nextjs-serverless-mirror');
      setBenchReport(json.report || null);
    } finally {
      setBenchLoading(false);
    }
  };

  const runLiveRpcSelfTest = async () => {
    setRpcTesting(true);
    const checks = [
      { method: 'initialize', params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'studio-selftest', version: '1.3' } } },
      { method: 'tools/list', params: {} },
      { method: 'resources/list', params: {} },
      { method: 'resources/templates/list', params: {} },
      { method: 'prompts/list', params: {} },
      { method: 'prompts/get', params: { name: 'plan_agrivoltaics_block', arguments: { location: 'Chittoor', crop: 'turmeric', block_acres: '30' } } },
      { method: 'tools/call', params: { name: 'get_fao_global_crop_benchmark', arguments: { crop: 'tomato', location: 'Madanapalle', area_acres: 2 } } },
    ];
    const nextLog: Array<{ method: string; ms: number; summary: string; ok: boolean }> = [];
    for (const c of checks) {
      const t0 = performance.now();
      try {
        const res = await fetch('/api/rice-mcp/rpc', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jsonrpc: '2.0', id: c.method, method: c.method, params: c.params }),
        });
        const j = await res.json();
        let summary = 'OK';
        if (c.method === 'initialize') summary = `protocol=${j.result?.protocolVersion}`;
        else if (c.method === 'tools/list') summary = `${j.result?.tools?.length ?? 0} tools (annotations + tier)`;
        else if (c.method === 'resources/list') summary = `${j.result?.resources?.length ?? 0} resources`;
        else if (c.method === 'resources/templates/list') summary = `${j.result?.resourceTemplates?.length ?? 0} URI templates`;
        else if (c.method === 'prompts/list') summary = `${j.result?.prompts?.length ?? 0} prompts`;
        else if (c.method === 'prompts/get') summary = `messages=${j.result?.messages?.length ?? 0}`;
        else if (c.method === 'tools/call') summary = `isError=${Boolean(j.result?.isError)} (FAO global envelope)`;
        nextLog.push({ method: c.method, ms: Math.round(performance.now() - t0), summary, ok: res.ok && !j.error && !j.result?.isError });
      } catch (e) {
        nextLog.push({ method: c.method, ms: Math.round(performance.now() - t0), summary: String(e), ok: false });
      }
    }
    setRpcLog(nextLog);
    setRpcTesting(false);
  };

  const runBearerVerify = async () => {
    setBearerTestResult('Testing Pro Bearer verification...');
    try {
      const res = await fetch('/api/rice-mcp/rpc', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(testBearerKey.trim() ? { Authorization: `Bearer ${testBearerKey.trim()}` } : {}),
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 'auth-probe',
          method: 'tools/call',
          params: { name: 'export_ogc_geojson_eudr', arguments: { crop: 'Mango', acres: 2.5 } },
        }),
      });
      const tierHdr = res.headers.get('x-rice-license-tier') || 'unknown';
      const msHdr = res.headers.get('x-execution-ms') || '?';
      const j = await res.json();
      setBearerTestResult(`HTTP ${res.status} · X-RICE-License-Tier: ${tierHdr} · X-Execution-Ms: ${msHdr}ms · isError=${Boolean(j.result?.isError)}`);
    } catch (e) {
      setBearerTestResult(`Probe failed: ${String(e)}`);
    }
  };

  const loadResource = async (uri: string) => {
    setActiveResourceUri(uri);
    const res = await fetch(`/api/rice-mcp?resource=${encodeURIComponent(uri)}`);
    const json = await res.json();
    setResourceData(json.data ?? json);
  };

  const loadPrompt = async (name: string) => {
    setActivePromptName(name);
    const res = await fetch(`/api/rice-mcp?prompt=${encodeURIComponent(name)}`);
    const json = await res.json();
    setPromptData(json.prompt ?? json);
  };

  const toggleVoiceReadout = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    if (!toolResult?.envelope) return;
    const e = toolResult.envelope;
    const entries = Object.entries(e.data)
      .filter(([, v]) => typeof v === 'string' || typeof v === 'number')
      .slice(0, 5)
      .map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`)
      .join('. ');
    const text = `RICE MCP result for ${e.tool.replace(/_/g, ' ')}. Source: ${e.provenance.source}. Confidence ${e.confidence.level}. ${entries}`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = isTe ? 'te-IN' : 'en-IN';
    utter.rate = 1.0;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const selectTab = (tabId: StudioTabId) => {
    setActiveTab(tabId);
    tabRefs.current[tabId]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  const tabs: Array<{ id: StudioTabId; label: string; labelTe: string; icon: typeof Wrench }> = [
    { id: 'playground', label: 'Live Tool Playground', labelTe: 'లైవ్ టూల్ ప్లేగ్రౌండ్', icon: Terminal },
    { id: 'living-labs', label: 'AP Living Labs (28 RTGS)', labelTe: 'AP లివింగ్ ల్యాబ్స్ (28)', icon: Landmark },
    { id: 'visuals', label: 'SVG & Visuals Lab', labelTe: 'విజువలైజేషన్స్ & SVG ల్యాబ్', icon: BarChart3 },
    { id: 'catalog', label: `${RICE_MCP_TOOLS.length} Tools & ${RICE_MCP_RESOURCES.length} Resources`, labelTe: `${RICE_MCP_TOOLS.length} టూల్స్ & ${RICE_MCP_RESOURCES.length} రిసోర్సులు`, icon: Layers },
    { id: 'agribench', label: 'AgriBench Verification', labelTe: 'AgriBench పరీక్షలు', icon: FlaskConical },
    { id: 'connect', label: 'Connect & Live RPC', labelTe: 'క్లయింట్ & లైవ్ RPC', icon: FileCode2 },
  ];

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const order = tabs.map((t) => t.id);
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % order.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + order.length) % order.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = order.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      const target = order[nextIdx];
      selectTab(target);
      tabRefs.current[target]?.focus();
    }
  };

  const filteredTools = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return RICE_MCP_TOOLS.filter((t: McpToolDescriptor) => {
      const catOk =
        selectedCategory === 'All' ||
        (selectedCategory === 'AP Living Labs (RTGS)' ? t.name.includes('_ap_') : t.category === selectedCategory);
      const qOk = !q || t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [catalogSearch, selectedCategory]);

  const categories = ['All', 'AP Living Labs (RTGS)', ...Array.from(new Set(RICE_MCP_TOOLS.map((t) => t.category)))];

  const jsonOutputString = useMemo(() => {
    return toolResult ? JSON.stringify(toolResult.envelope, null, 2) : '';
  }, [toolResult]);

  const claudeConfigSnippet = useMemo(
    () =>
      JSON.stringify(
        {
          mcpServers: {
            'rice-agriculture': {
              command: 'uv',
              args: ['--directory', '/PATH/TO/rice-mcp', 'run', 'rice-mcp', '--transport', 'stdio'],
              env: { DATA_GOV_IN_API_KEY: '', OPENWEATHER_API_KEY: '', GROQ_API_KEY: '' },
            },
          },
        },
        null,
        2
      ),
    []
  );

  const httpRpcCurlSnippet = `curl -X POST ${siteOrigin}/api/rice-mcp/rpc \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_irrigation_advice","arguments":{"crop":"mango","location":"Nuzvid","area_acres":2}}}'`;

  const env = toolResult?.envelope;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Top Breadcrumb & Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-[#0A3B1E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isTe ? 'ప్రధాన RICE వెబ్‌సైట్‌కు తిరిగి వెళ్ళండి' : 'Back to RICE Platform'}</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              {isTe ? 'RICE MCP — ఓపెన్ అగ్రికల్చర్ ఇంటెలిజెన్స్ స్టూడియో' : 'RICE MCP — Open Agricultural Intelligence Studio'}
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#0A3B1E]">
              <Server className="h-3 w-3" aria-hidden="true" />
              {RICE_MCP_TOOLS.length} Tools ({FREE_COMMUNITY_TOOLS.size} Free / {RICE_MCP_TOOLS.length - FREE_COMMUNITY_TOOLS.size} Pro) · {RICE_MCP_RESOURCES.length} Resources · {RICE_MCP_PROMPTS.length} Prompts
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1 font-mono text-[10px] text-slate-700">
            <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-semibold text-[#0A3B1E]">MCP 2025-11-25 &amp; 2025-03-26</span>
            <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5">CORS + OAuth 2.1 Discovery</span>
            <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5">15/15 AgriBench Verified</span>
            <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5">OGC GeoJSON · EUDR · ISOBUS VRA · ONDC</span>
          </div>
          <p className="max-w-3xl text-sm text-slate-600">
            {isTe
              ? 'ప్రతి సలహాకు లైవ్ మూలం (Provenance), విశ్వసనీయత (Confidence), పరిమితులతో కూడిన స్వతంత్ర RICE-MCP మరియు క్లీన్ ఎనర్జీ & గ్రామీణ STEM వర్క్‌బెంచ్.'
              : 'Evidence-first Open Agriculture & Clean Energy MCP Server: Sentinel-2 STAC, FAO-56 irrigation, Agrivoltaics solar shading, ICAR stoichiometry, Q10 mandi net profit, Pooled-Block Trust accounting, and JSON-RPC 2.0.'}
          </p>
        </div>

        <div className="flex flex-col items-start gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:items-end">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <span
              className={`h-2 w-2 rounded-full ${
                gatewayInfo?.upstream_healthy ? 'bg-emerald-600' : 'bg-sky-600'
              }`}
              aria-hidden="true"
            />
            <span>
              {gatewayInfo?.upstream_healthy
                ? 'Connected: Python rice-mcp Upstream'
                : 'Active: Next.js Live Connector Engine'}
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-500">/api/rice-mcp/rpc (JSON-RPC 2.0)</span>
        </div>
      </div>

      {/* Responsive Single/Wrap Accessible Tablist */}
      <div
        role="tablist"
        aria-label={isTe ? 'RICE MCP విభాగాలు' : 'RICE MCP Studio sections'}
        className="mb-6 flex flex-wrap items-center gap-1 border-b border-slate-200 pb-0"
      >
        {tabs.map((tab, idx) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => selectTab(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`relative inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A3B1E] sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm ${
                isSelected
                  ? 'text-[#0A3B1E] after:absolute after:inset-x-0 after:bottom-0 after:border-b-2 after:border-[#0A3B1E]'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{isTe ? tab.labelTe : tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: PLAYGROUND + STEM FIELD LAB MISSIONS */}
      <div role="tabpanel" aria-labelledby="tab-playground" hidden={activeTab !== 'playground'}>
        {/* Rural STEM Fellow Guided Missions Bar */}
        <div className="mb-5 rounded-2xl border border-amber-200/80 bg-[#FAF8F2] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
              <GraduationCap className="h-4 w-4 text-[#0A3B1E]" aria-hidden="true" />
              <span>{isTe ? 'గ్రామీణ STEM ఫీల్డ్ ల్యాబ్ మిషన్లు' : 'Village STEM Field Lab Missions'}</span>
              <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] text-[#0A3B1E]">
                {completedMissions.length}/{STEM_LAB_MISSIONS.length} Verified
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STEM_LAB_MISSIONS.map((m) => {
                const done = completedMissions.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      const preset = PRESET_CALLS.find((p) => p.id === m.presetId);
                      if (preset) {
                        handleSelectPreset(preset.id);
                        executeTool(preset.tool, preset.defaultArgs);
                      }
                    }}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      done
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-[#0A3B1E]'
                    }`}
                  >
                    <span className="font-mono font-bold text-[#0A3B1E]">{done ? '✓' : m.badge}</span>
                    <span>{m.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Control Column */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <h2 className="text-sm font-semibold text-slate-900">
                {isTe ? '1. MCP టూల్ ఎంచుకోండి' : '1. Select MCP Tool'}
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                {PRESET_CALLS.map((p) => {
                  const active = !customToolName && selectedPresetId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPreset(p.id)}
                      className={`flex cursor-pointer items-start justify-between rounded-xl border px-3 py-2 text-left transition-colors ${
                        active
                          ? 'border-[#0A3B1E] bg-[#0A3B1E]/5 text-slate-950'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2 text-xs font-semibold">
                          <span>{isTe ? p.titleTe : p.title}</span>
                          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
                            {p.tool}
                          </code>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500">{p.subtitle}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                executeTool(activeToolName, argsState);
              }}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">
                  {isTe ? '2. పారామీటర్లు' : '2. Arguments'}
                </h2>
                <code className="font-mono text-[11px] text-[#0A3B1E]">{activeToolName}</code>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {Object.entries(argsState).map(([key, val]) => (
                  <div key={key} className={typeof val === 'string' && val.length > 35 ? 'sm:col-span-2' : ''}>
                    <label
                      htmlFor={`arg-${key}`}
                      className="mb-1 block font-mono text-[11px] font-medium text-slate-600"
                    >
                      {key}
                    </label>
                    {typeof val === 'boolean' ? (
                      <select
                        id={`arg-${key}`}
                        value={val ? 'true' : 'false'}
                        onChange={(e) => setArgsState((prev) => ({ ...prev, [key]: e.target.value === 'true' }))}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                      >
                        <option value="false">false</option>
                        <option value="true">true</option>
                      </select>
                    ) : (
                      <input
                        id={`arg-${key}`}
                        type={typeof val === 'number' ? 'number' : 'text'}
                        step="any"
                        value={String(val)}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setArgsState((prev) => ({
                            ...prev,
                            [key]: typeof val === 'number' ? (raw === '' ? 0 : Number(raw)) : raw,
                          }));
                        }}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-[#0A3B1E] focus:outline-none"
                      />
                    )}
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={runningTool}
                className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0A3B1E] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#082d17] disabled:opacity-60"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{runningTool ? 'Executing MCP Tool...' : `Execute ${activeToolName}`}</span>
              </button>
            </form>
          </div>

          {/* Right Result Column */}
          <div className="space-y-4 lg:col-span-7">
            {toolError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-800">
                {toolError}
              </div>
            )}

            {env ? (
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                {/* Provenance + Confidence Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        env.confidence.level === 'high'
                          ? 'bg-[#0A3B1E] text-white'
                          : env.confidence.level === 'medium'
                          ? 'bg-amber-600 text-white'
                          : 'bg-rose-700 text-white'
                      }`}
                    >
                      {env.confidence.level} ({env.confidence.score})
                    </span>
                    <span className="font-semibold text-slate-900">{env.provenance.source}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[11px] text-slate-600">
                    <span>mode: {env.provenance.data_mode}</span>
                    <span>·</span>
                    <span>{toolResult?.engine}</span>
                  </div>
                </div>

                {/* Highlighted Structured Summary */}
                {env.warnings.length > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                    {env.warnings.join(' | ')}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {(() => {
                    const flatEntries = Object.entries(env.data).filter(
                      ([k, v]) =>
                        (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') &&
                        !['svg', 'title', 'subtitle', 'openQasm3', 'qiskitPythonSnippet'].includes(k)
                    );
                    const metricObj =
                      env.data.metrics && typeof env.data.metrics === 'object' && !Array.isArray(env.data.metrics)
                        ? Object.entries(env.data.metrics as Record<string, unknown>).filter(
                            ([, v]) => typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean'
                          )
                        : [];
                    return (metricObj.length > 0 ? metricObj : flatEntries).slice(0, 6).map(([k, v]) => (
                      <div key={k} className="rounded-xl border border-slate-200 bg-[#FAF8F2] p-3">
                        <div className="truncate font-mono text-[10px] uppercase text-slate-500">{k.replace(/_/g, ' ')}</div>
                        <div className="mt-1 truncate text-sm font-bold tabular-nums text-slate-950">{String(v)}</div>
                      </div>
                    ));
                  })()}
                </div>

                {typeof env.data.openQasm3 === 'string' && (
                  <div className="rounded-2xl border border-indigo-200 bg-slate-950 p-4 text-xs text-indigo-100">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold uppercase text-indigo-300">
                        OpenQASM 3.0 QAOA Circuit ({String(env.data.qubitsRequired ?? 12)} Qubits · p={String(env.data.qaoaDepthP ?? 2)})
                      </span>
                      <CopyTextButton
                        text={String(env.data.openQasm3)}
                        label="Copy QASM"
                        ariaLabel="Copy OpenQASM 3.0 quantum circuit"
                      />
                    </div>
                    <pre className="max-h-48 overflow-auto font-mono text-[10.5px] leading-relaxed">{String(env.data.openQasm3)}</pre>
                  </div>
                )}

                {/* Live Vector SVG Visual Plot Card when returned by agridatakit.plotting tools */}
                {typeof env.data.svg === 'string' && env.data.svg.startsWith('<svg') && (
                  <div className="rounded-2xl border border-emerald-200 bg-[#FAF8F2] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                          Publication Vector SVG Render (`agridatakit.plotting`)
                        </div>
                        <div className="text-xs font-bold text-slate-900">{String(env.data.title || env.tool)}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const blob = new Blob([String(env.data.svg)], { type: 'image/svg+xml;charset=utf-8' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `${env.tool}.svg`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="cursor-pointer rounded-lg border border-emerald-300 bg-white px-3 py-1 font-mono text-[11px] font-bold text-[#0A3B1E] hover:bg-emerald-50"
                      >
                        Download SVG
                      </button>
                    </div>
                    <img
                      src={`data:image/svg+xml;utf8,${encodeURIComponent(env.data.svg)}`}
                      alt={String(env.data.title || env.tool)}
                      className="w-full h-auto rounded-xl border border-slate-200 bg-white"
                    />
                  </div>
                )}

                {/* Raw ToolEnvelope JSON with Accessible Copy & Bharat-VISTAAR Voice Readout */}
                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700">
                      ToolEnvelope JSON Output (<code className="font-mono">{env.tool}</code>)
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={toggleVoiceReadout}
                        className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-[#0A3B1E] hover:text-[#0A3B1E]"
                      >
                        {speaking ? <VolumeX className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" /> : <Volume2 className="h-3.5 w-3.5 text-[#0A3B1E]" aria-hidden="true" />}
                        <span>{speaking ? 'Stop Voice' : isTe ? 'వినండి' : 'Listen Summary'}</span>
                      </button>
                      {Array.isArray((env.data as { features?: unknown[] }).features) && (
                        <button
                          type="button"
                          onClick={() => {
                            const blob = new Blob([JSON.stringify(env.data, null, 2)], { type: 'application/geo+json;charset=utf-8' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `${env.tool}.geojson`;
                            a.click();
                            URL.revokeObjectURL(url);
                          }}
                          className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#0A3B1E] hover:bg-emerald-100"
                        >
                          <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>.geojson</span>
                        </button>
                      )}
                      {typeof (env.data as { csv?: unknown }).csv === 'string' && (
                        <button
                          type="button"
                          onClick={() => {
                            const blob = new Blob([String((env.data as { csv: string }).csv)], { type: 'text/csv;charset=utf-8' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `${env.tool}.csv`;
                            a.click();
                            URL.revokeObjectURL(url);
                          }}
                          className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-sky-900 hover:bg-sky-100"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>.csv</span>
                        </button>
                      )}
                      <CopyTextButton
                        text={jsonOutputString}
                        label="Copy JSON"
                        ariaLabel={`Copy JSON response for ${env.tool}`}
                      />
                    </div>
                  </div>
                  <pre className="max-h-96 overflow-auto rounded-xl bg-slate-950 p-4 font-mono text-[11px] leading-relaxed text-emerald-100">
                    {jsonOutputString}
                  </pre>
                </div>

                {env.limitations.length > 0 && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">Limitations: </span>
                    {env.limitations.join(' ')}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white text-sm text-slate-500">
                <Activity className="mr-2 h-4 w-4 animate-pulse" aria-hidden="true" />
                Running initial MCP tool call...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* TAB 2: AP AI LIVING LABS (28 RTGS APIs + SOVEREIGN GATEWAY) */}
      <div role="tabpanel" aria-labelledby="tab-living-labs" hidden={activeTab !== 'living-labs'}>
        {activeTab === 'living-labs' && (
          <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-xs">
            <ApLivingLabsSuite />
          </div>
        )}
      </div>

      {/* TAB 3: VISUALIZATIONS & INTERACTIVE SVG LAB */}
      <div role="tabpanel" aria-labelledby="tab-visuals" hidden={activeTab !== 'visuals'}>
        <McpVisualGallery
          onOpenTool={(toolName, args) => {
            const preset = PRESET_CALLS.find((p) => p.tool === toolName);
            if (preset) {
              handleSelectPreset(preset.id);
              if (args) {
                setArgsState(args as Record<string, string | number | boolean>);
              }
              selectTab('playground');
              executeTool(toolName, args ?? preset.defaultArgs);
            } else {
              setCustomToolName(toolName);
              setArgsState((args as Record<string, string | number | boolean>) || {});
              selectTab('playground');
              executeTool(toolName, args || {});
            }
          }}
        />
      </div>

      {/* TAB 3: TOOL & RESOURCE CATALOG */}
      <div role="tabpanel" aria-labelledby="tab-catalog" hidden={activeTab !== 'catalog'}>
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">Complete RICE MCP Tool Registry ({RICE_MCP_TOOLS.length} Tools)</h2>
                <p className="text-xs text-slate-500">
                  Every tool available via stdio (<code className="font-mono">rice-mcp</code>), FastAPI (<code className="font-mono">rice-web</code>), and HTTP JSON-RPC (<code className="font-mono">/api/rice-mcp/rpc</code>). Double-duty STEM &amp; village agronomist training sandbox.
                </p>
              </div>
              <input
                type="search"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Filter tools (e.g., ndvi, soil, mandi, twin)..."
                aria-label="Filter MCP tools"
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs sm:w-72"
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    selectedCategory === cat
                      ? 'border-[#0A3B1E] bg-[#0A3B1E] text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {filteredTools.map((t) => (
                <div key={t.name} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-[#FAF8F2] p-3.5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <code className="font-mono text-xs font-bold text-[#0A3B1E]">{t.name}</code>
                      <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                        {t.category}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600">{t.description}</p>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-2">
                    <span className="min-w-0 truncate font-mono text-[10px] text-slate-500">
                      ({t.parameters.slice(0, 3).join(', ')}{t.parameters.length > 3 ? ', …' : ''})
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSelectCatalogTool(t)}
                      className="ml-auto shrink-0 cursor-pointer whitespace-nowrap text-[11px] font-semibold text-[#0A3B1E] hover:underline"
                    >
                      Try Live →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-bold text-slate-900">{RICE_MCP_RESOURCES.length} MCP Resources</h2>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              {RICE_MCP_RESOURCES.map((res) => (
                <div key={res.uri} className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 p-3.5">
                  <div>
                    <code className="font-mono text-xs font-bold text-[#0A3B1E]">{res.uri}</code>
                    <p className="mt-1 text-xs text-slate-600">{res.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => loadResource(res.uri)}
                    className="shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-[#FAF8F2] px-2.5 py-1 text-xs font-semibold text-slate-800 hover:border-[#0A3B1E]"
                  >
                    Read
                  </button>
                </div>
              ))}
            </div>
            {activeResourceUri && (
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Resource: {activeResourceUri}</span>
                  <CopyTextButton
                    text={JSON.stringify(resourceData, null, 2)}
                    label="Copy Resource JSON"
                    ariaLabel={`Copy JSON for ${activeResourceUri}`}
                  />
                </div>
                <pre className="max-h-72 overflow-auto rounded-xl bg-slate-950 p-4 font-mono text-[11px] text-emerald-100">
                  {JSON.stringify(resourceData, null, 2)}
                </pre>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-bold text-slate-900">{RICE_MCP_PROMPTS.length} MCP Workflow Prompts</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Served via JSON-RPC <code className="font-mono">prompts/list</code> &amp; <code className="font-mono">prompts/get</code>.
            </p>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              {RICE_MCP_PROMPTS.map((pr) => (
                <div key={pr.name} className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 p-3.5">
                  <div>
                    <code className="font-mono text-xs font-bold text-[#0A3B1E]">{pr.name}</code>
                    <p className="mt-1 text-xs text-slate-600">{pr.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => loadPrompt(pr.name)}
                    className="shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-[#FAF8F2] px-2.5 py-1 text-xs font-semibold text-slate-800 hover:border-[#0A3B1E]"
                  >
                    Inspect
                  </button>
                </div>
              ))}
            </div>
            {activePromptName && (
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Prompt: {activePromptName}</span>
                  <CopyTextButton
                    text={JSON.stringify(promptData, null, 2)}
                    label="Copy Prompt JSON"
                    ariaLabel={`Copy JSON for prompt ${activePromptName}`}
                  />
                </div>
                <pre className="max-h-64 overflow-auto rounded-xl bg-slate-950 p-4 font-mono text-[11px] text-emerald-100">
                  {JSON.stringify(promptData, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* TAB 3: AGRIBENCH EVALUATION RUNNER & PUBLIC LEADERBOARD */}
      <div role="tabpanel" aria-labelledby="tab-agribench" hidden={activeTab !== 'agribench'}>
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">AgriBench Scientific Verification Runner</h2>
                <p className="text-xs text-slate-600">
                  Verifies ICAR Soil Health math, DAP N-credit stoichiometry, USDA texture, Provenance contracts & CIBRC pesticide safety live.
                </p>
              </div>
              <button
                type="button"
                onClick={runBench}
                disabled={benchLoading}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0A3B1E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#082d17] disabled:opacity-60"
              >
                <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{benchLoading ? 'Running Suite...' : 'Run AgriBench Checks'}</span>
              </button>
            </div>

            {benchReport && (
              <div className="mt-5 space-y-4">
                <div className="flex flex-wrap items-center gap-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#0A3B1E]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    {benchReport.passed}/{benchReport.total} Passed ({benchReport.pass_rate_pct}%)
                  </span>
                  <span className="font-mono text-slate-600">{benchReport.duration_ms} ms</span>
                  <span className="font-mono text-slate-600">engine: {benchEngine}</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2 pr-3 font-semibold">ID</th>
                        <th className="py-2 pr-3 font-semibold">Category</th>
                        <th className="py-2 pr-3 font-semibold">Case</th>
                        <th className="py-2 pr-3 font-semibold">Status</th>
                        <th className="py-2 pr-3 font-semibold">Evidence</th>
                        <th className="py-2 text-right font-semibold">ms</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(benchReport.cases || []).map((c) => (
                        <tr key={c.id} className="border-b border-slate-100">
                          <td className="py-2 pr-3 font-mono font-semibold text-slate-900">{c.id}</td>
                          <td className="py-2 pr-3 text-slate-600">{c.category}</td>
                          <td className="py-2 pr-3 font-medium text-slate-900">{c.name}</td>
                          <td className="py-2 pr-3">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                c.status === 'PASS' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {c.status}
                            </span>
                          </td>
                          <td className="py-2 pr-3 font-mono text-[11px] text-slate-600">{c.evidence}</td>
                          <td className="py-2 text-right font-mono tabular-nums text-slate-500">{c.ms}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Public AgriBench v1.0 Leaderboard & Open-Data Submission Protocol */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A3B1E]">
                  OPEN BENCHMARK STANDARD · BENCHMARKS/LEADERBOARD.JSON
                </div>
                <h3 className="mt-0.5 text-base font-bold text-slate-900">
                  Public AgriBench v1.0 Leaderboard &amp; Community Crop PR Protocol
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  Standardized safety &amp; stoichiometry evaluation harness across Soil Science, DAP N-Credits, FAO-56 Irrigation, Cold-Chain Routing, CIB&amp;RC Safety, and India DPI.
                </p>
              </div>
              <CopyTextButton
                text="uv run rice-bench && uv run python examples/agribench_eval_notebook.py"
                label="Copy Eval CLI"
                ariaLabel="Copy AgriBench CLI and notebook command"
              />
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-semibold">System / Harness Track</th>
                    <th className="py-2 pr-3 font-semibold">Execution Mode</th>
                    <th className="py-2 pr-3 font-semibold">Verification Status</th>
                    <th className="py-2 text-right font-semibold">Score (35 Cases)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-100 bg-emerald-50/50">
                    <td className="py-2.5 pr-3 font-semibold text-slate-950">RICE MCP + AgriDataKit Deterministic Core (v1.1)</td>
                    <td className="py-2.5 pr-3 text-slate-600">MCP Tool-Grounded Solver</td>
                    <td className="py-2.5 pr-3">
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-900">
                        MEASURED_CI_LOCAL
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-mono font-bold text-[#0A3B1E]">35 / 35 (100.0%)</td>
                  </tr>
                  <tr className="border-b border-slate-100">
                    <td className="py-2.5 pr-3 font-medium text-slate-900">Any Frontier LLM (Claude / GPT / Gemini / Llama) + rice-mcp</td>
                    <td className="py-2.5 pr-3 text-slate-600">LLM + stdio / JSON-RPC</td>
                    <td className="py-2.5 pr-3">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
                        OPEN_EVAL_HARNESS
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-mono text-slate-500">Bring API Key via Notebook</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-medium text-slate-900">Ungrounded Zero-Shot LLM Baseline (No Tools / No CIB&amp;RC Guard)</td>
                    <td className="py-2.5 pr-3 text-slate-600">Raw Completion Only</td>
                    <td className="py-2.5 pr-3">
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-900">
                        FAILURE_AUDIT_SLOT
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-mono text-slate-500">Flags DAP double-count &amp; banned sprays</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F2] p-3.5 text-xs">
                <div className="font-mono text-[10px] font-bold uppercase text-[#0A3B1E]">Colab / Jupyter Walkthrough</div>
                <p className="mt-1 text-slate-700">
                  Run <code className="font-mono font-semibold">examples/agribench_eval_notebook.py</code> to benchmark 35 deterministic cases, verify AgriStack UFSI hashes, and emit ONDC:AGR10 + vector SVG plots.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F2] p-3.5 text-xs">
                <div className="font-mono text-[10px] font-bold uppercase text-[#0A3B1E]">SAU &amp; CACP Open-Data PRs</div>
                <p className="mt-1 text-slate-700">
                  Contribute cited regional crop NPK &amp; CACP cost sheets validated by <code className="font-mono font-semibold">benchmarks/crop_sheet_schema.json</code> (requires verified official citation URL).
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TAB 4: CONNECT, DISTRIBUTION PACK & OPEN-CORE BOUNDARY */}
      <div role="tabpanel" aria-labelledby="tab-connect" hidden={activeTab !== 'connect'}>
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-[#0A3B1E]" aria-hidden="true" />
                  <h2 className="text-sm font-bold text-slate-900">
                    PyPI / MCP Registry &amp; Claude (<code className="font-mono text-xs">uvx</code> / <code className="font-mono text-xs">stdio</code>)
                  </h2>
                </div>
                <CopyTextButton
                  text={claudeConfigSnippet}
                  label="Copy Config"
                  ariaLabel="Copy Claude Desktop and Cursor MCP config JSON"
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-600">
                Packaged with <code className="font-mono text-[11px]">server.json</code> (MCP Registry / Smithery manifest) &amp; automated PyPI Trusted Publishing in{' '}
                <code className="font-mono text-[11px]">Premchandyadav369/rice-mcp</code>.
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 font-mono text-[11px] text-[#0A3B1E]">
                <span>uvx rice-mcp</span>
                <span className="text-slate-400">·</span>
                <span>pip install rice-mcp</span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-600">io.github.premchandyadav369/rice-mcp</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {([
                  ['claude', 'Claude / Cursor'],
                  ['vscode', 'VS Code MCP'],
                  ['aisdk', 'Vercel AI SDK (@ai-sdk/mcp)'],
                  ['python', 'Python FastMCP'],
                ] as const).map(([sdkKey, sdkLabel]) => (
                  <button
                    key={sdkKey}
                    type="button"
                    aria-pressed={clientSdkTab === sdkKey}
                    onClick={() => setClientSdkTab(sdkKey)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                      clientSdkTab === sdkKey
                        ? 'border-[#0A3B1E] bg-[#0A3B1E] text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {sdkLabel}
                  </button>
                ))}
              </div>
              <pre className="mt-3 overflow-auto rounded-xl bg-slate-950 p-3.5 font-mono text-[11px] text-emerald-100">
                {clientSdkTab === 'claude'
                  ? claudeConfigSnippet
                  : clientSdkTab === 'vscode'
                  ? JSON.stringify(
                      {
                        servers: {
                          'rice-agriculture': {
                            type: 'http',
                            url: `${siteOrigin}/api/rice-mcp/rpc`,
                            headers: { Authorization: 'Bearer ${input:rice_pro_key}' },
                          },
                        },
                      },
                      null,
                      2
                    )
                  : clientSdkTab === 'aisdk'
                  ? `import { createMCPClient } from '@ai-sdk/mcp';\nconst client = await createMCPClient({\n  transport: { type: 'http', url: '${siteOrigin}/api/rice-mcp/rpc' }\n});\nconst tools = await client.tools();`
                  : `from mcp.client.streamable_http import streamablehttp_client\n# Streamable HTTP to ${siteOrigin}/api/rice-mcp/rpc\n# Or run locally: uvx rice-mcp`}
              </pre>
              <div className="mt-3 rounded-xl border border-slate-200 bg-[#FAF8F2] p-3 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                  <KeyRound className="h-3.5 w-3.5 text-[#0A3B1E]" aria-hidden="true" />
                  <span>Live Pro Bearer Token Probe</span>
                </div>
                <div className="mt-2 flex gap-2">
                  <input
                    type="password"
                    aria-label="Optional Pro Bearer license key"
                    value={testBearerKey}
                    onChange={(e) => setTestBearerKey(e.target.value)}
                    placeholder="Optional rice_pro_v1... token"
                    className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-[11px] text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={runBearerVerify}
                    className="cursor-pointer rounded-lg bg-[#0A3B1E] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#082d17]"
                  >
                    Verify Header
                  </button>
                </div>
                {bearerTestResult && (
                  <div className="mt-2 font-mono text-[10.5px] text-slate-700">{bearerTestResult}</div>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Satellite className="h-4 w-4 text-[#0A3B1E]" aria-hidden="true" />
                  <h2 className="text-sm font-bold text-slate-900">Hosted HTTP JSON-RPC 2.0 + India DPI</h2>
                </div>
                <CopyTextButton
                  text={httpRpcCurlSnippet}
                  label="Copy cURL"
                  ariaLabel="Copy cURL command for RICE MCP JSON-RPC endpoint"
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-600">
                Supports <code className="font-mono">initialize</code>, <code className="font-mono">tools/*</code>,{' '}
                <code className="font-mono">resources/*</code>, <code className="font-mono">prompts/*</code>, plus auto-discovery at{' '}
                <a href="/.well-known/mcp.json" target="_blank" rel="noreferrer" className="font-mono text-[#0A3B1E] underline">
                  /.well-known/mcp.json
                </a>
                .
              </p>
              <pre className="mt-3 overflow-auto rounded-xl bg-slate-950 p-3.5 font-mono text-[11px] text-emerald-100">
                {httpRpcCurlSnippet}
              </pre>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-[#FAF8F2] p-2.5 text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#0A3B1E]" aria-hidden="true" />
                  <span>
                    Set <code className="font-mono">RICE_MCP_URL</code> to proxy to a Python{' '}
                    <code className="font-mono">rice-web</code> node.
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      selectTab('playground');
                      setCustomToolName('verify_agristack_ufsi_consent');
                      setArgsState({
                        farmer_id: 'AP-FMR-884210',
                        lgd_state_code: '28',
                        lgd_district_code: '503',
                        survey_number: '142/2A',
                        crop: 'Mango',
                        purpose: 'CREDIT_UNDERWRITING',
                        consent_granted: true,
                      });
                      executeTool('verify_agristack_ufsi_consent', {
                        farmer_id: 'AP-FMR-884210',
                        lgd_state_code: '28',
                        lgd_district_code: '503',
                        survey_number: '142/2A',
                        crop: 'Mango',
                        purpose: 'CREDIT_UNDERWRITING',
                        consent_granted: true,
                      });
                    }}
                    className="cursor-pointer rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#0A3B1E] hover:bg-emerald-50"
                  >
                    Test AgriStack UFSI
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      selectTab('playground');
                      setCustomToolName('build_ondc_beckn_agr10_payload');
                      setArgsState({
                        action: 'on_search',
                        commodity: 'Banganapalli Mango',
                        origin_location: 'Nuzvid',
                        quantity_qtl: 30,
                        unit_price_inr_per_qtl: 4800,
                        cold_stored: true,
                      });
                      executeTool('build_ondc_beckn_agr10_payload', {
                        action: 'on_search',
                        commodity: 'Banganapalli Mango',
                        origin_location: 'Nuzvid',
                        quantity_qtl: 30,
                        unit_price_inr_per_qtl: 4800,
                        cold_stored: true,
                      });
                    }}
                    className="cursor-pointer rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#0A3B1E] hover:bg-emerald-50"
                  >
                    Test ONDC Beckn v1.2
                  </button>
                  <button
                    type="button"
                    onClick={runLiveRpcSelfTest}
                    disabled={rpcTesting}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0A3B1E] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#082d17] disabled:opacity-60"
                  >
                    <Play className="h-3 w-3" aria-hidden="true" />
                    <span>{rpcTesting ? 'Testing JSON-RPC...' : 'Test Live JSON-RPC'}</span>
                  </button>
                </div>
              </div>
              {rpcLog.length > 0 && (
                <div className="mt-3 space-y-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs">
                  {rpcLog.map((item) => (
                    <div key={item.method} className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="font-semibold text-slate-900">
                        {item.ok ? '✓' : '✕'} {item.method}
                      </span>
                      <span className="text-slate-600">{item.summary}</span>
                      <span className="text-emerald-800">{item.ms} ms</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Commercial Pricing & MCPMarketHUB Distribution Kit */}
          <div className="rounded-2xl border border-amber-300 bg-gradient-to-br from-[#071D12] via-[#0B2E1E] to-slate-950 p-5 text-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  MCPMARKETHUB COMMERCIAL PACK · OPEN-CORE HOSTED LICENSING
                </div>
                <h3 className="mt-0.5 text-base font-extrabold">
                  Sell RICE MCP Toolkits &amp; Skills ({FREE_COMMUNITY_TOOLS.size} Free Core + {RICE_MCP_TOOLS.length - FREE_COMMUNITY_TOOLS.size} Pro Commercial Tools)
                </h3>
              </div>
              <CopyTextButton
                text={JSON.stringify(
                  {
                    mcpServers: {
                      'rice-agriculture-pro': {
                        transport: 'streamable-http',
                        url: 'https://rice-24.vercel.app/api/rice-mcp/rpc',
                        headers: { Authorization: 'Bearer ${RICE_PRO_KEY}' },
                      },
                    },
                  },
                  null,
                  2
                )}
                label="Copy Pro Config"
                ariaLabel="Copy Pro MCP client configuration JSON"
              />
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
              {[
                {
                  tier: 'Community Open',
                  price: '$0 / Free',
                  sub: `${FREE_COMMUNITY_TOOLS.size} Core Global & India Tools`,
                  desc: 'uvx rice-mcp & free HTTP RPC for FAO-56 global benchmarks, weather, soil, NPK bags, drip, CIB&RC IPM & P&L audit.',
                  accent: 'border-white/15 bg-white/5 text-white',
                },
                {
                  tier: 'Agent Skills Pack',
                  price: '$19 once',
                  sub: '2 Verified SKILL.md Workflows',
                  desc: 'Ready for app.mcpmarket.com Skills: Export/EUDR/Carbon audit & Anti-Glut QUBO FPO orchestration.',
                  accent: 'border-sky-400/40 bg-sky-950/50 text-sky-100',
                },
                {
                  tier: 'Pro Hosted Toolkit',
                  price: '$29/mo · $149 once',
                  sub: `All ${RICE_MCP_TOOLS.length} Tools Unlocked via Bearer Key`,
                  desc: 'Gates OGC GeoJSON/EUDR, ISOBUS VRA, Verra VM0042, Sentinel-2 NDVI, Parametric Strikes, ONDC, IoT VPD & QUBO.',
                  accent: 'border-amber-400/50 bg-amber-950/40 text-amber-100',
                },
                {
                  tier: 'Enterprise District',
                  price: '$199 / mo',
                  sub: 'Custom FPO + Quantum Batching',
                  desc: 'Dedicated Supabase isolation, regional calibration, WhatsApp bot & Heron r2 QPU batch schedules.',
                  accent: 'border-emerald-400/40 bg-emerald-950/50 text-emerald-100',
                },
              ].map((t) => (
                <div key={t.tier} className={`rounded-xl border p-3.5 ${t.accent}`}>
                  <div className="font-mono text-[10px] font-bold uppercase opacity-80">{t.tier}</div>
                  <div className="mt-1 font-mono text-lg font-extrabold">{t.price}</div>
                  <div className="mt-0.5 text-[11px] font-bold text-amber-300">{t.sub}</div>
                  <p className="mt-1.5 text-[11px] leading-relaxed opacity-90">{t.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-3 rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 font-mono text-[11px] text-emerald-200">
              Issue customer keys locally: <span className="text-white">node scripts/mint-mcp-license.mjs --buyer &quot;buyer@org&quot; --tier pro --days 365</span>
            </div>
          </div>

          {/* Open-Core vs Proprietary Advantage Boundary */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A3B1E]">
              DOCS/OPEN_CORE_STRATEGY.MD · PROTOCOL DISTRIBUTION VS. COMMERCIAL MOAT
            </div>
            <h3 className="mt-0.5 text-base font-bold text-slate-900">
              Open-Source Distribution Layer vs. Proprietary RICE Commercial Advantage
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 text-xs">
                <div className="font-bold text-[#0A3B1E]">MIT Open Source (`rice-mcp` + `agridatakit` + `AgriBench`)</div>
                <ul className="mt-2 space-y-1.5 text-slate-700">
                  <li>• FAO-56 water balance, ICAR NPK stoichiometry &amp; CIB&amp;RC pesticide safety guardrails</li>
                  <li>• India DPI adapters: AgriStack UFSI / DEPA consent &amp; ONDC:AGR10 Beckn v1.2 schemas</li>
                  <li>• Zero-dependency vector SVG &amp; Vega-Lite charting (<code className="font-mono">agridatakit.plotting</code>)</li>
                  <li>• Reproducible 35-case <code className="font-mono">AgriBench</code> verification &amp; community SAU crop schema</li>
                </ul>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 text-xs">
                <div className="font-bold text-amber-950">Proprietary Commercial Moat (`RICE24` Cloud &amp; Trust Infra)</div>
                <ul className="mt-2 space-y-1.5 text-slate-700">
                  <li>• Live cluster anti-glut game-theory allocator (prevents regional crop oversupply)</li>
                  <li>• 7-year zero-alienation Community Development Trust &amp; 70% e-NWR UPI split escrow</li>
                  <li>• 10 km solar micro-cold chamber dispatch &amp; PM-KUSUM power arbitrage telemetry</li>
                  <li>• Ground-truth block-level yield, spoilage &amp; buyer repayment data flywheel</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer note */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-[#0A3B1E]" aria-hidden="true" />
          Independent RICE MCP Studio module — zero impact on the core RICE platform workflows.
        </span>
        <a
          href="https://github.com/Premchandyadav369/rice-mcp"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-[#0A3B1E] hover:underline"
        >
          github.com/Premchandyadav369/rice-mcp ↗
        </a>
      </div>
    </div>
  );
}
