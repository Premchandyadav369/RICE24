import { NextRequest, NextResponse } from 'next/server';
import { callRiceRpc, callRiceWriteRpc, getSupabaseConfig } from '@/lib/supabase-rice';

export const dynamic = 'force-dynamic';

interface SupabaseCapabilitiesSummary {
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
  user_profiles?: number;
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
}

const FALLBACK_SUMMARY: SupabaseCapabilitiesSummary = {
  chambers: 5,
  cluster_intents: 7,
  operations: 1,
  pilots: 1,
  farm_twins: 2,
  farm_events: 1,
  khata_entries: 4,
  workflow_runs: 4,
  dpi_artifacts: 3,
  fintech_underwriting: 1,
  pathology_audits: 1,
  agronomy_embeddings: 2,
  user_profiles: 0,
  storage_buckets: 3,
  recent_workflows: [
    {
      id: 'wf-ap-farmer-01',
      state_code: 'AP',
      state_name: 'Andhra Pradesh (Chittoor)',
      user_role: 'Smallholder Farmer',
      step_title: '70% e-NWR Solar Cold Crate Deposit',
      crop: 'Tomato',
      acres: 2.4,
      projected_value_inr: 104832,
      created_at: '2026-12-25T04:57:56.179212+00:00',
    },
  ],
};

export async function GET() {
  const cfg = getSupabaseConfig();
  const projectRefFromUrl = cfg.url.match(/^https:\/\/([a-z0-9]+)\.supabase\.co/i)?.[1] || 'etubeaexgiirbszlngbo';
  const remote = await callRiceRpc<SupabaseCapabilitiesSummary>('rice_get_capabilities_summary');
  return NextResponse.json({
    projectName: 'RICE-Bharat-OS (Dedicated)',
    region: 'ap-south-1 (Mumbai)',
    projectRef: projectRefFromUrl,
    connected: Boolean(remote),
    rlsEnabledTables: 12,
    storageBuckets: ['shc-scans', 'leaf-pathology', 'eudr-polygons'],
    realtimePublished: [
      'rice_workflow_runs',
      'rice_operations',
      'rice_chambers',
      'rice_cluster_intents',
      'rice_dpi_artifacts',
    ],
    capabilities: [
      { key: 'Postgres + RLS', status: 'Live', detail: '12 dedicated RICE tables with Row-Level Security & Auth triggers' },
      { key: 'Supabase Auth (OTP)', status: 'Live', detail: 'Global Email OTP + 230+ country E.164 Phone OTP synced to rice_user_profiles' },
      { key: 'Supabase Realtime', status: 'Live', detail: '5 published WebSocket tables for crates, quotas, DPI & workflows' },
      { key: 'pgvector + PostGIS', status: 'Live', detail: '1536-dim agronomy memory embeddings + PostGIS 3.3 spatial geometry' },
      { key: '18 Atomic SQL RPCs', status: 'Live', detail: 'SECURITY DEFINER RPCs for DPI, Fintech e-NWR, Khata & Game-Theory' },
      { key: 'Storage Buckets (3)', status: 'Live', detail: 'Private shc-scans, leaf-pathology & eudr-polygons object buckets' },
    ],
    writeConfigured: cfg.writeConfigured,
    summary: remote ?? FALLBACK_SUMMARY,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      stateCode?: string;
      stateName?: string;
      userRole?: string;
      stepTitle?: string;
      crop?: string;
      acres?: number;
      projectedValueInr?: number;
    };

    const id = `wf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const stateCode = String(body.stateCode || 'AP').slice(0, 8);
    const stateName = String(body.stateName || 'Andhra Pradesh').slice(0, 80);
    const userRole = String(body.userRole || 'Smallholder Farmer').slice(0, 60);
    const stepTitle = String(body.stepTitle || 'Workflow Step Verified').slice(0, 120);
    const crop = String(body.crop || 'Tomato').slice(0, 40);
    const acres = Math.min(5000, Math.max(0.25, Number(body.acres ?? 2.4)));
    const projectedValueInr = Math.max(0, Math.round(Number(body.projectedValueInr ?? 85000)));

    const remote = await callRiceWriteRpc<SupabaseCapabilitiesSummary>('rice_log_workflow_run', {
      p_id: id,
      p_state_code: stateCode,
      p_state_name: stateName,
      p_user_role: userRole,
      p_step_title: stepTitle,
      p_crop: crop,
      p_acres: acres,
      p_projected_value_inr: projectedValueInr,
    });

    return NextResponse.json({
      ok: true,
      persistedToSupabase: Boolean(remote),
      recordId: id,
      summary: remote ?? FALLBACK_SUMMARY,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to log workflow run' },
      { status: 400 }
    );
  }
}
