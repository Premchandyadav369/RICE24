'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  CloudLightning,
  Cpu,
  Database,
  Globe2,
  Landmark,
  Layers,
  Lock,
  MapPin,
  Play,
  Radio,
  ShieldCheck,
  Sprout,
  Terminal,
  Users,
  Warehouse,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';

type StateKey = 'AP' | 'PB' | 'MH' | 'KA' | 'AS' | 'MP';
type UserRoleKey = 'farmer' | 'fpo' | 'buyer' | 'lender' | 'architect';

interface StateCorridor {
  code: StateKey;
  hubMatchId: string;
  label: string;
  focusCrops: string;
  defaultCrop: string;
  defaultAcres: number;
  subsidyEdge: string;
  coldPlaybook: string;
  projectedLiftInr: number;
}

const STATE_CORRIDORS: Record<StateKey, StateCorridor> = {
  AP: {
    code: 'AP',
    hubMatchId: 'palamaner',
    label: 'Andhra Pradesh & Telangana',
    focusCrops: 'Tomato, Mango, Red Chilli, Groundnut',
    defaultCrop: 'Tomato',
    defaultAcres: 2.4,
    subsidyEdge: 'APMIP 90% Micro-Irrigation + Annadata ₹20,000 + PM-KUSUM 60%',
    coldPlaybook: '12.5°C solar pre-cooling breaks 48h Palamaner/Madanapalle tomato gluts',
    projectedLiftInr: 104832,
  },
  PB: {
    code: 'PB',
    hubMatchId: 'karnal',
    label: 'Punjab & Haryana',
    focusCrops: 'Paddy (AWD), Wheat, Maize',
    defaultCrop: 'Paddy',
    defaultAcres: 6.5,
    subsidyEdge: 'CRM Happy Seeder subsidy + Verra VM0042 AWD Methane Credits',
    coldPlaybook: 'WDRA grain silos + solar drying drop storage moisture loss below 1.2%',
    projectedLiftInr: 196500,
  },
  MH: {
    code: 'MH',
    hubMatchId: 'nashik',
    label: 'Maharashtra & Gujarat',
    focusCrops: 'Onion, Grapes, Cotton, Banana',
    defaultCrop: 'Onion',
    defaultAcres: 3.5,
    subsidyEdge: 'MahaDBT Drip + APEDA Grape/Onion Export MRL Compliance',
    coldPlaybook: 'Lasalgaon CA cold curing saves 24% monsoon onion sprouting loss',
    projectedLiftInr: 142000,
  },
  KA: {
    code: 'KA',
    hubMatchId: 'kolar',
    label: 'Karnataka & Kerala',
    focusCrops: 'Arabica Coffee, Black Pepper, Tomato, Coconut',
    defaultCrop: 'Arabica Coffee',
    defaultAcres: 4.0,
    subsidyEdge: 'EUDR Polygon Deforestation DDS + Spice Board Solar Dryers',
    coldPlaybook: 'Closed GeoJSON EU 2023/1115 compliance unlocks +₹46,000/ac export premium',
    projectedLiftInr: 184000,
  },
  AS: {
    code: 'AS',
    hubMatchId: 'jorhat',
    label: 'Assam & North-East',
    focusCrops: 'Black Pepper, Ginger, Turmeric, Assam Tea',
    defaultCrop: 'Turmeric',
    defaultAcres: 2.5,
    subsidyEdge: 'MOVCD-NER Organic Premium + PM-KUSUM Off-Grid Biomass Solar',
    coldPlaybook: 'Solar curing + GI QR passport skips Kolkata broker discounting',
    projectedLiftInr: 118000,
  },
  MP: {
    code: 'MP',
    hubMatchId: 'indore',
    label: 'Madhya Pradesh & Rajasthan',
    focusCrops: 'Soybean, Potato, Garlic, Cumin',
    defaultCrop: 'Potato',
    defaultAcres: 5.0,
    subsidyEdge: 'Parametric Heatwave Index Cover (<48h UPI) + Bhavantar Hedging',
    coldPlaybook: '4.0°C solar cold vaults hold Malwa chip-grade potato 90 days into peak demand',
    projectedLiftInr: 165000,
  },
};

interface WorkflowStepDef {
  step: string;
  title: string;
  detail: (st: StateCorridor) => string;
  metric: string;
  targetTab: string;
  targetUrl?: string;
}

const USER_WORKFLOWS: Record<
  UserRoleKey,
  {
    roleLabel: string;
    icon: typeof Sprout;
    tagline: string;
    steps: WorkflowStepDef[];
  }
> = {
  farmer: {
    roleLabel: 'Smallholder Farmer',
    icon: Sprout,
    tagline: 'Zero-typing EN/తెలుగు voice entry from seed verification to T+0 UPI bank payout.',
    steps: [
      {
        step: '01',
        title: '60s Voice + Geo-Plot Lock',
        detail: (st) => `Record plot size (${st.defaultAcres} ac) & ${st.defaultCrop} in local voice; fetch SoilGrids + AgriStack UFSI.`,
        metric: '< 60 sec setup',
        targetTab: 'voice',
      },
      {
        step: '02',
        title: 'Seed QR & Bio-Bulk Basket',
        detail: (st) => `Scan CIBRC seed QR against counterfeits & unlock 22% FPO bulk rebate + ${st.subsidyEdge.split('+')[0].trim()}.`,
        metric: '-₹7,400/ac cost',
        targetTab: 'competitor-os',
      },
      {
        step: '03',
        title: 'VPD Spray & ET₀ Drip Schedule',
        detail: () => 'Check Tetens VPD fungal clock, 3-zone VRA fertilizer split & safe wind-drift spray window.',
        metric: '-35% water used',
        targetTab: 'ops',
      },
      {
        step: '04',
        title: '10 km Solar Micro-Cold + 70% WHR',
        detail: (st) => `${st.coldPlaybook}; unlock Day-1 70% e-NWR working capital at 11.5% instead of 36% debt.`,
        metric: '22% → 4% loss',
        targetTab: 'customer-ops',
      },
      {
        step: '05',
        title: 'OSRM Net-Mandi + T+0 UPI Split',
        detail: () => 'Compare haulage-deducted AGMARKNET vs ONDC buyer bids and receive instant UPI bank credit.',
        metric: '+42% net income',
        targetTab: 'mandi',
      },
    ],
  },
  fpo: {
    roleLabel: 'FPO Block Director',
    icon: Users,
    tagline: 'Coordinate 250–300 growers across contiguous 30–600 acre Trust blocks without land alienation.',
    steps: [
      {
        step: '01',
        title: '30-Ac Trust Pooling (Zero Title Loss)',
        detail: (st) => `Aggregate fragmented ${st.label.split('&')[0].trim()} plots into shared solar & drip service blocks.`,
        metric: 'CAC < ₹3,400',
        targetTab: 'enterprise',
      },
      {
        step: '02',
        title: 'Game-Theory Anti-Glut Stagger',
        detail: () => 'Enforce Nash/Stackelberg crop quotas & 3-window GDD staggering so local supply never crashes.',
        metric: '2.1x cluster welfare',
        targetTab: 'decision',
      },
      {
        step: '03',
        title: 'Collective BNPL & CHC Dispatch',
        detail: () => 'Bundle 160+ farmer seed/fertilizer indents at wholesale rates & schedule shared tractor/drone fleets.',
        metric: '18%–24% bulk cut',
        targetTab: 'customer-ops',
      },
      {
        step: '04',
        title: 'Chamber Utilization & Carbon dMRV',
        detail: () => 'Balance cold crate turnover across crops + verify Verra VM0042 AWD/solar additionality.',
        metric: '>75% utilization',
        targetTab: 'enterprise',
      },
      {
        step: '05',
        title: 'Transparent DBT Dividend Audit',
        detail: () => 'Distribute net energy, carbon, and cold-pool surplus directly to Aadhaar-linked member accounts.',
        metric: '100% auditable',
        targetTab: 'khata',
      },
    ],
  },
  buyer: {
    roleLabel: 'B2B / Export Buyer',
    icon: Building2,
    tagline: 'Source pre-cooled, EUDR-verified, zero-residue Grade-A harvest lots over ONDC:AGR10.',
    steps: [
      {
        step: '01',
        title: 'Browse Traced Collective Lots',
        detail: (st) => `Query standardized ${st.focusCrops} inventory across ${st.label} micro-cold hubs.`,
        metric: 'ONDC:AGR10 JSON',
        targetTab: 'b2b',
      },
      {
        step: '02',
        title: 'EUDR Polygon & MRL Gate',
        detail: () => 'Download closed GeoJSON EU 2023/1115 due diligence & confirm Pre-Harvest Interval (PHI) = 0 days.',
        metric: 'EU TRACES ready',
        targetTab: 'competitor-os',
      },
      {
        step: '03',
        title: 'Digital Assay & Weighbridge Lock',
        detail: () => 'Verify moisture, Brix/defect % and net crate weight directly at the village chamber before dispatch.',
        metric: '<4% transit defect',
        targetTab: 'customer-ops',
      },
      {
        step: '04',
        title: 'Forward Collar & Reefer Routing',
        detail: () => 'Lock minimum price floors + upside sharing and route trucks with live OpenWeather cold telemetry.',
        metric: 'OSRM live SLA',
        targetTab: 'gmaps',
      },
      {
        step: '05',
        title: 'GST E-Way & T+0 Split Settlement',
        detail: () => 'Single invoice automatically clears farmer payout (84%+), WHR lien repayment & RICE 3.6% take-rate.',
        metric: 'Zero side-selling',
        targetTab: 'fintech',
      },
    ],
  },
  lender: {
    roleLabel: 'NBFC / Climate Insurer',
    icon: Landmark,
    tagline: 'Underwrite live Sentinel-2 plots & cold-stored crates at <1.5% NPA with automated parametric triggers.',
    steps: [
      {
        step: '01',
        title: 'AgriStack UFSI + SHC Passport',
        detail: () => 'Pull consent-gated Farmer ID, Digital Crop Survey (DCS), Soil Health Card & 5-yr yield baseline.',
        metric: 'DPDP compliant',
        targetTab: 'voice',
      },
      {
        step: '02',
        title: 'KCC + Input BNPL Pre-Score',
        detail: (st) => `Verify bio-input cost cut on ${st.defaultCrop} & score block trust membership before releasing credit.`,
        metric: 'Risk-adjusted APR',
        targetTab: 'fintech',
      },
      {
        step: '03',
        title: 'Physical 70% e-NWR Crate Lien',
        detail: () => 'Attach digital lien to QR-tagged crates physically stored inside 24/7 solar-monitored cold chambers.',
        metric: '1.4x collateral',
        targetTab: 'customer-ops',
      },
      {
        step: '04',
        title: 'Parametric Satellite Auto-Claim',
        detail: () => 'Open-Meteo + Sentinel-2 NDVI strikes auto-settle drought/heat losses in <48h instead of 180d CCE.',
        metric: '<48h auto-claim',
        targetTab: 'competitor-os',
      },
      {
        step: '05',
        title: 'Automated Escrow Repayment',
        detail: () => 'Buyer UPI settlement automatically retires principal + interest prior to releasing farmer surplus.',
        metric: '<1.5% target NPA',
        targetTab: 'fintech',
      },
    ],
  },
  architect: {
    roleLabel: 'Supabase & Infra Stack',
    icon: Database,
    tagline: 'Mumbai (ap-south-1) Supabase Postgres, RLS, Realtime, pgvector & 14 Atomic SQL RPCs.',
    steps: [
  {
    step: '01',
    title: 'Multi-Tenant Postgres + RLS',
    detail: () => '11 dedicated RICE tables (chambers, intents, twins, khata, DPI, fintech, pathology, workflows) protected by Row-Level Security.',
    metric: '11 RLS Tables',
    targetTab: 'competitor-os',
  },
  {
    step: '02',
    title: 'Supabase Realtime Broadcasts',
    detail: () => '5 WebSocket streams broadcast live cold crate locks, quotas, DPI artifacts & state/user workflows.',
    metric: '5 Live Streams',
    targetTab: 'customer-ops',
  },
  {
    step: '03',
    title: 'Atomic SECURITY DEFINER RPCs',
    detail: () => 'Serverless writes (Khata, WHR locks, DPI consent, fintech, quotas) validate private_rice secret inside Postgres.',
    metric: '18 SQL RPCs',
    targetTab: 'khata',
  },
  {
    step: '04',
    title: 'pgvector + PostGIS Spatial',
    detail: () => '1536-dim rice_agronomy_embeddings cosine search + PostGIS 3.3 spatial polygon validation for EUDR.',
    metric: 'vector + GIS',
    targetTab: 'ontology',
  },
  {
    step: '05',
    title: 'Auth, Offline Sync & 3 Buckets',
    detail: () => 'Role-based sessions + private Storage buckets (shc-scans, leaf-pathology, eudr-polygons) + offline 2G sync.',
    metric: '3 Buckets Live',
    targetTab: 'decision',
  },
    ],
  },
};

interface SupabaseCapPayload {
  projectName?: string;
  region: string;
  projectRef: string;
  connected: boolean;
  rlsEnabledTables: number;
  storageBuckets?: string[];
  realtimePublished: string[];
  capabilities: Array<{ key: string; status: string; detail: string }>;
  summary: {
    chambers: number;
    cluster_intents: number;
    operations: number;
    pilots: number;
    farm_twins: number;
    farm_events: number;
    khata_entries: number;
    workflow_runs: number;
    dpi_artifacts?: number;
    fintech_underwriting?: number;
    pathology_audits?: number;
    agronomy_embeddings?: number;
    storage_buckets?: number;
    recent_workflows: Array<{
      id: string;
      state_code: string;
      state_name: string;
      user_role: string;
      step_title: string;
      crop: string;
      acres: number;
      projected_value_inr: number;
      created_at: string;
    }>;
  };
}

export function StateUserWorkflowsSupabase({
  embeddedInInvestor = false,
}: {
  embeddedInInvestor?: boolean;
}) {
  const { selectHubById } = useRiceOs();
  const [stateKey, setStateKey] = useState<StateKey>('AP');
  const [roleKey, setRoleKey] = useState<UserRoleKey>('farmer');
  const [supa, setSupa] = useState<SupabaseCapPayload | null>(null);
  const [loggingStep, setLoggingStep] = useState<string | null>(null);
  const [lastLoggedId, setLastLoggedId] = useState<string | null>(null);

  const corridor = STATE_CORRIDORS[stateKey];
  const workflow = USER_WORKFLOWS[roleKey];

  const loadSupabaseTelemetry = useCallback(async () => {
    try {
      const r = await fetch('/api/supabase/capabilities', { cache: 'no-store' });
      if (r.ok) {
        const j = (await r.json()) as SupabaseCapPayload;
        setSupa(j);
      }
    } catch {
      // keep existing state
    }
  }, []);

  useEffect(() => {
    void loadSupabaseTelemetry();
  }, [loadSupabaseTelemetry]);

  const handleSelectState = (key: StateKey) => {
    setStateKey(key);
    selectHubById(STATE_CORRIDORS[key].hubMatchId);
  };

  const executeWorkflowStepToSupabase = async (step: WorkflowStepDef) => {
    setLoggingStep(step.step);
    try {
      const res = await fetch('/api/supabase/capabilities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stateCode: corridor.code,
          stateName: corridor.label,
          userRole: workflow.roleLabel,
          stepTitle: step.title,
          crop: corridor.defaultCrop,
          acres: corridor.defaultAcres,
          projectedValueInr: corridor.projectedLiftInr,
        }),
      });
      if (res.ok) {
        const j = await res.json();
        setLastLoggedId(j.recordId ?? 'synced');
        if (j.summary && supa) {
          setSupa({ ...supa, connected: true, summary: j.summary });
        } else {
          void loadSupabaseTelemetry();
        }
      }
    } finally {
      setLoggingStep(null);
    }
  };

  const jumpToWorkspace = (tabId: string) => {
    if (embeddedInInvestor) {
      window.location.href = `/?tab=${encodeURIComponent(tabId)}#platform`;
      return;
    }
    window.dispatchEvent(new CustomEvent('rice:switch-tab', { detail: tabId }));
    document.getElementById('platform')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id={embeddedInInvestor ? undefined : 'workflows-supabase'}
      className={
        embeddedInInvestor
          ? 'space-y-6'
          : 'border-b border-slate-200 bg-[#FAF8F2] py-16 sm:py-20'
      }
    >
      <div className={embeddedInInvestor ? 'space-y-6' : 'mx-auto max-w-6xl px-4 sm:px-6 space-y-6'}>
        {/* Header & Dual Switcher */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#0A3B1E]">
                <Globe2 className="h-3.5 w-3.5" />
                State-Wise &amp; User-Wise Workflows • Backed by Live Supabase Postgres (Mumbai)
              </div>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                Choose Any Indian Region &amp; Stakeholder Role — Execute Real Workflows End-to-End
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-600">
                Switch states below to sync regional crops, subsidies, and cold-chain playbooks across the OS, pick a user persona, and persist real workflow executions straight into Supabase Postgres (`ap-south-1`).
              </p>
            </div>
            <div className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 font-mono text-[11px] font-bold text-[#0A3B1E]">
              <span className={`h-2 w-2 rounded-full ${supa?.connected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              {supa?.connected ? `Supabase Connected · ${supa.summary.workflow_runs} Runs Logged` : 'Connecting Supabase ap-south-1...'}
            </div>
          </div>

          {/* Axis 1: State Corridor Selector */}
          <div className="mt-6">
            <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
              1. Select State / Agro-Corridor (Syncs Active OS Hub)
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {(Object.keys(STATE_CORRIDORS) as StateKey[]).map((key) => {
                const item = STATE_CORRIDORS[key];
                const active = stateKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectState(key)}
                    className={`flex flex-col items-start rounded-xl border p-3 text-left ${
                      active
                        ? 'border-[#0A3B1E] bg-[#0A3B1E] text-white shadow-xs'
                        : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-emerald-300 hover:bg-emerald-50/40'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1 font-mono text-[10px] font-bold">
                      <span className={active ? 'text-amber-300' : 'text-emerald-700'}>{item.code} CORRIDOR</span>
                      <MapPin className="h-3 w-3 shrink-0" />
                    </div>
                    <div className="mt-1 text-xs font-bold leading-snug">{item.label}</div>
                    <div className={`mt-1 text-[10px] line-clamp-1 ${active ? 'text-emerald-100' : 'text-slate-500'}`}>
                      {item.focusCrops}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Axis 2: User Persona Selector */}
          <div className="mt-5">
            <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
              2. Select User Role Workflow
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {(Object.keys(USER_WORKFLOWS) as UserRoleKey[]).map((key) => {
                const wf = USER_WORKFLOWS[key];
                const Icon = wf.icon;
                const active = roleKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setRoleKey(key)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold ${
                      active
                        ? 'border-emerald-600 bg-emerald-50 text-[#0A3B1E] ring-1 ring-emerald-500'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#0A3B1E]' : 'text-slate-500'}`} />
                    <span className="truncate">{wf.roleLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active State + Persona 5-Step Flow Strip */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
              <div>
                <div className="font-mono text-[11px] font-bold uppercase text-emerald-800">
                  {corridor.label} • {workflow.roleLabel} Playbook
                </div>
                <div className="mt-0.5 text-xs text-slate-600">{workflow.tagline}</div>
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1 font-mono text-[11px] font-bold text-amber-900">
                State Edge: {corridor.subsidyEdge}
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {workflow.steps.map((s) => (
                <div key={s.step} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                  <div>
                    <div className="flex items-center justify-between gap-1 font-mono text-[10px] font-bold">
                      <span className="text-emerald-700 whitespace-nowrap shrink-0">STEP {s.step}</span>
                      <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-emerald-900 whitespace-nowrap truncate">{s.metric}</span>
                    </div>
                    <h4 className="mt-1.5 text-xs font-extrabold text-slate-900">{s.title}</h4>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{s.detail(corridor)}</p>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-1.5 border-t border-slate-100 pt-2.5">
                    <button
                      type="button"
                      disabled={loggingStep === s.step}
                      onClick={() => void executeWorkflowStepToSupabase(s)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0A3B1E] px-2 py-1 font-mono text-[10px] font-bold text-white hover:bg-[#082d17] disabled:opacity-60 whitespace-nowrap"
                    >
                      <Play className="h-2.5 w-2.5" />
                      {loggingStep === s.step ? 'Saving...' : 'Run & Save'}
                    </button>
                    <button
                      type="button"
                      onClick={() => jumpToWorkspace(s.targetTab)}
                      className="inline-flex items-center gap-0.5 font-mono text-[10px] font-bold text-emerald-800 hover:underline whitespace-nowrap"
                    >
                      Open Tool
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Supabase Capabilities & Live Database Telemetry Panel */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-3xl border border-slate-800 bg-slate-950 p-5 sm:p-6 text-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  <Database className="h-3.5 w-3.5" />
                  What Supabase Powers Inside RICE Bharat ({supa?.region ?? 'ap-south-1'})
                </div>
                <h3 className="mt-1 text-lg font-extrabold text-white">
                  Full-Stack Postgres, RLS Multi-Tenancy, Realtime &amp; pgvector Memory
                </h3>
              </div>
              <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-200">
                RICE-Bharat-OS · {supa?.projectRef ?? 'etubeaexgiirbszlngbo'}
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(supa?.capabilities ?? [
                { key: 'Postgres + RLS', status: 'Live', detail: '11 dedicated RICE tables with Row-Level Security & private_rice config' },
                { key: 'Supabase Realtime', status: 'Live', detail: '5 published WebSocket tables for crates, quotas, DPI & workflows' },
                { key: 'pgvector + PostGIS', status: 'Live', detail: '1536-dim agronomy memory embeddings + PostGIS 3.3 spatial geometry' },
                { key: 'DPI & Fintech Ledger', status: 'Live', detail: 'AgriStack UFSI, ONDC:AGR10, EUDR & 70% e-NWR underwriting persistence' },
                { key: '18 Atomic SQL RPCs', status: 'Live', detail: 'SECURITY DEFINER fixed search_path RPCs for Khata, WHR & Quotas' },
                { key: 'Storage Buckets (3)', status: 'Live', detail: 'Private shc-scans, leaf-pathology & eudr-polygons object buckets' },
              ]).map((cap) => (
                <div key={cap.key} className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white">{cap.key}</span>
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                      {cap.status}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-300">{cap.detail}</p>
                </div>
              ))}
            </div>

            {/* Live Table Counters */}
            <div className="mt-4 grid grid-cols-5 gap-2 border-t border-white/10 pt-4 font-mono text-center">
              {[
                { label: 'Chambers', val: supa?.summary.chambers ?? 5 },
                { label: 'Quotas', val: supa?.summary.cluster_intents ?? 7 },
                { label: 'DPI / Fin', val: (supa?.summary.dpi_artifacts ?? 3) + (supa?.summary.fintech_underwriting ?? 1) },
                { label: 'Buckets', val: supa?.summary.storage_buckets ?? 3 },
                { label: 'Workflows', val: supa?.summary.workflow_runs ?? 4 },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl bg-white/[0.04] p-2.5">
                  <div className="text-base font-extrabold text-amber-300">{stat.val}</div>
                  <div className="text-[10px] text-slate-400">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Database Audit Stream */}
          <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-[#0A3B1E]">
                  <Radio className="h-3.5 w-3.5 text-emerald-600" />
                  Live Supabase Audit Stream (`rice_workflow_runs`)
                </div>
                {lastLoggedId && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-900">
                    Saved ✓
                  </span>
                )}
              </div>

              <div className="mt-3 space-y-2 max-h-64 overflow-y-auto pr-1">
                {(supa?.summary.recent_workflows ?? []).map((w) => (
                  <div key={w.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                      <span className="font-bold text-[#0A3B1E]">{w.state_code} · {w.user_role}</span>
                      <span className="text-slate-500">₹{Number(w.projected_value_inr).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="mt-1 font-bold text-slate-900">{w.step_title}</div>
                    <div className="text-[11px] text-slate-600">
                      {w.state_name} · {w.crop} ({w.acres} ac)
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-[11px] text-emerald-950">
              Click <strong>Run &amp; Save</strong> on any step above to execute an atomic Postgres RPC write (`rice_log_workflow_run`) and verify live database durability.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
