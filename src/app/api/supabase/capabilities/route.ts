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
  pilots: 0,
  farm_twins: 2,
  farm_events: 1,
  khata_entries: 4,
  workflow_runs: 3,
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
      created_at: '2026-12-25T04:00:00.000Z',
    },
  ],
};

export async function GET() {
  const cfg = getSupabaseConfig();
  const remote = await callRiceRpc<SupabaseCapabilitiesSummary>('rice_get_capabilities_summary');
  return NextResponse.json({
    region: 'ap-south-1 (Mumbai)',
    projectRef: 'wqqncnoqwoojmxdwvhai',
    connected: Boolean(remote),
    rlsEnabledTables: 8,
    realtimePublished: ['rice_workflow_runs', 'rice_operations'],
    capabilities: [
      { key: 'Postgres + RLS', status: 'Live', detail: '8 multi-tenant tables with Row-Level Security & SECURITY DEFINER RPCs' },
      { key: 'Supabase Realtime', status: 'Live', detail: 'Instant WebSocket broadcast for crate reservations & workflow steps' },
      { key: 'pgvector Embeddings', status: 'Ready', detail: '1536-dim market/agronomy semantic similarity search (market_event_embeddings)' },
      { key: 'Auth & DPDP Consent', status: 'Live', detail: 'Role-scoped farmer, FPO & buyer authentication with consent ledger' },
      { key: 'Edge / RPC Functions', status: 'Live', detail: '14 atomic SQL RPCs (WHR locks, Khata P&L, Game-Theory quota)' },
      { key: 'Storage & Audit Logs', status: 'Ready', detail: 'Soil Health Card scans, leaf pathology images & EUDR polygon archives' },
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
