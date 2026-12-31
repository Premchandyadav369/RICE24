import fs from 'fs';
import path from 'path';
import os from 'os';
import { callRiceRpc, callRiceWriteRpc, getSupabaseConfig } from '@/lib/supabase-rice';

export interface PersistentChamber {
  id: string;
  name: string;
  capacityCrates: number;
  occupiedCrates: number;
  solarBackupPct: number;
  ratePerCrateDay: number;
}

export interface PersistentOperationRecord {
  id: string;
  action: string;
  actorRole: string;
  hubName: string;
  crop: string;
  summary: string;
  amountInr: number;
  createdAt: string;
}

export interface PersistentPilotRecord {
  referenceId: string;
  receivedAt: string;
  type: string;
  name: string;
  organization?: string;
  phone: string;
  district?: string;
  details?: string;
}

export interface ClusterCropIntent {
  hubId: string;
  cropId: string;
  season: string;
  harvestWindow: 'W0_Early' | 'W1_Mid' | 'W2_Late';
  committedAcres: number;
  b2bContractAcres: number;
  updatedAt: string;
}

interface StoreState {
  chambers: PersistentChamber[];
  operations: PersistentOperationRecord[];
  pilots: PersistentPilotRecord[];
  clusterIntents: ClusterCropIntent[];
}

const INITIAL_CHAMBERS: PersistentChamber[] = [
  { id: 'chamber-palamaner-1', name: 'Palamaner Solar Micro-Cold A1 (AP)', capacityCrates: 1200, occupiedCrates: 740, solarBackupPct: 94, ratePerCrateDay: 3.2 },
  { id: 'chamber-nashik-2', name: 'Lasalgaon–Nashik CA Onion & Grape Cold (MH)', capacityCrates: 2600, occupiedCrates: 1640, solarBackupPct: 91, ratePerCrateDay: 3.4 },
  { id: 'chamber-karnal-3', name: 'Karnal WDRA Silo & Solar Cold Grid (HR/PB)', capacityCrates: 3000, occupiedCrates: 1720, solarBackupPct: 89, ratePerCrateDay: 2.9 },
  { id: 'chamber-indore-4', name: 'Malwa Soy & Potato Pre-Cooler Unit (MP)', capacityCrates: 2200, occupiedCrates: 1280, solarBackupPct: 90, ratePerCrateDay: 3.1 },
  { id: 'chamber-jorhat-5', name: 'Jorhat Organic Spice Solar Dryer & Cold (AS)', capacityCrates: 1400, occupiedCrates: 680, solarBackupPct: 93, ratePerCrateDay: 3.5 },
];

const INITIAL_CLUSTER_INTENTS: ClusterCropIntent[] = [
  { hubId: 'Palamaner / Madanapalle', cropId: 'tomato', season: 'kharif', harvestWindow: 'W0_Early', committedAcres: 185, b2bContractAcres: 60, updatedAt: '2026-12-20T09:00:00.000Z' },
  { hubId: 'Palamaner / Madanapalle', cropId: 'tomato', season: 'kharif', harvestWindow: 'W1_Mid', committedAcres: 140, b2bContractAcres: 45, updatedAt: '2026-12-20T09:00:00.000Z' },
  { hubId: 'Palamaner / Madanapalle', cropId: 'groundnut', season: 'kharif', harvestWindow: 'W1_Mid', committedAcres: 110, b2bContractAcres: 50, updatedAt: '2026-12-20T09:00:00.000Z' },
  { hubId: 'Palamaner / Madanapalle', cropId: 'chilli', season: 'kharif', harvestWindow: 'W2_Late', committedAcres: 65, b2bContractAcres: 40, updatedAt: '2026-12-20T09:00:00.000Z' },
  { hubId: 'Palamaner / Madanapalle', cropId: 'mango', season: 'kharif', harvestWindow: 'W0_Early', committedAcres: 90, b2bContractAcres: 35, updatedAt: '2026-12-20T09:00:00.000Z' },
  { hubId: 'Guntur', cropId: 'chilli', season: 'kharif', harvestWindow: 'W1_Mid', committedAcres: 240, b2bContractAcres: 120, updatedAt: '2026-12-20T09:00:00.000Z' },
  { hubId: 'Guntur', cropId: 'cotton', season: 'kharif', harvestWindow: 'W2_Late', committedAcres: 190, b2bContractAcres: 90, updatedAt: '2026-12-20T09:00:00.000Z' },
];

const STORE_FILE = path.join(os.tmpdir(), 'rice-bharat-runtime-store.json');

declare global {
  // eslint-disable-next-line no-var
  var __riceRuntimeStore: StoreState | undefined;
}

function loadStore(): StoreState {
  if (globalThis.__riceRuntimeStore) return globalThis.__riceRuntimeStore;
  try {
    if (fs.existsSync(STORE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_FILE, 'utf8')) as Partial<StoreState>;
      if (Array.isArray(parsed.chambers) && Array.isArray(parsed.operations)) {
        globalThis.__riceRuntimeStore = {
          chambers: parsed.chambers,
          operations: parsed.operations,
          pilots: Array.isArray(parsed.pilots) ? parsed.pilots : [],
          clusterIntents:
            Array.isArray(parsed.clusterIntents) && parsed.clusterIntents.length > 0
              ? parsed.clusterIntents
              : INITIAL_CLUSTER_INTENTS.map((x) => ({ ...x })),
        };
        return globalThis.__riceRuntimeStore;
      }
    }
  } catch {
    // fallback to fresh state
  }
  globalThis.__riceRuntimeStore = {
    chambers: INITIAL_CHAMBERS.map((c) => ({ ...c })),
    operations: [],
    pilots: [],
    clusterIntents: INITIAL_CLUSTER_INTENTS.map((x) => ({ ...x })),
  };
  return globalThis.__riceRuntimeStore;
}

function persistStoreLocalOnly(state: StoreState) {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(state));
  } catch {
    // Non-fatal in restricted serverless environments
  }
}

function persistStore(state: StoreState) {
  persistStoreLocalOnly(state);
}

/**
 * Hydrates the in-memory runtime store from Mumbai (ap-south-1) Supabase Postgres so every
 * serverless cold start shares one source of truth for chambers, cluster intents, and ops logs.
 */
export async function hydrateStoreFromSupabase(force = false): Promise<boolean> {
  const cfg = getSupabaseConfig();
  if (!cfg.configured) return false;
  const g = globalThis as { __riceLastSupabaseHydrateMs?: number };
  const now = Date.now();
  if (!force && g.__riceLastSupabaseHydrateMs && now - g.__riceLastSupabaseHydrateMs < 4000) {
    return true;
  }

  const remote = await callRiceRpc<{
    chambers?: PersistentChamber[];
    clusterIntents?: ClusterCropIntent[];
    operations?: PersistentOperationRecord[];
    pilotsCount?: number;
  }>('rice_get_state', { p_secret: cfg.appSecret || null });

  if (!remote) return false;
  const s = loadStore();
  if (Array.isArray(remote.chambers) && remote.chambers.length > 0) {
    s.chambers = remote.chambers.map((c) => ({
      ...c,
      capacityCrates: Number(c.capacityCrates),
      occupiedCrates: Number(c.occupiedCrates),
      solarBackupPct: Number(c.solarBackupPct),
      ratePerCrateDay: Number(c.ratePerCrateDay),
    }));
  }
  if (Array.isArray(remote.clusterIntents) && remote.clusterIntents.length > 0) {
    s.clusterIntents = remote.clusterIntents.map((x) => ({
      ...x,
      committedAcres: Number(x.committedAcres),
      b2bContractAcres: Number(x.b2bContractAcres),
    }));
  }
  if (Array.isArray(remote.operations)) {
    s.operations = remote.operations.map((op) => ({
      ...op,
      amountInr: Number(op.amountInr),
    }));
  }
  g.__riceLastSupabaseHydrateMs = now;
  persistStoreLocalOnly(s);
  return true;
}

export function getStoreSnapshot() {
  const s = loadStore();
  const cfg = getSupabaseConfig();
  return {
    persistenceMode: cfg.writeConfigured
      ? 'supabase (ap-south-1 live Postgres)'
      : cfg.configured
      ? 'supabase-read + runtime-ledger'
      : 'runtime-ledger (/tmp synced)',
    chambers: s.chambers.map((c) => ({
      ...c,
      vacantCrates: Math.max(0, c.capacityCrates - c.occupiedCrates),
    })),
    recentOperations: s.operations.slice(0, 12),
    recentPilotsCount: s.pilots.length,
    recentDiscoveryAudits: s.pilots.slice(0, 12).map((p) => ({
      referenceId: p.referenceId,
      type: p.type,
      organization: p.organization || p.name,
      district: p.district || 'India',
      receivedAt: p.receivedAt,
      details: p.details ? String(p.details).slice(0, 140) : undefined,
    })),
  };
}

export function reserveChamberCrates(chamberId: string, crates: number): PersistentChamber {
  const s = loadStore();
  const idx = s.chambers.findIndex((c) => c.id === chamberId);
  const target = idx >= 0 ? s.chambers[idx] : s.chambers[0];
  const vacant = Math.max(0, target.capacityCrates - target.occupiedCrates);
  const allocated = Math.min(crates, vacant);
  target.occupiedCrates += allocated;
  persistStore(s);
  return { ...target };
}

export function appendOperationRecord(rec: Omit<PersistentOperationRecord, 'createdAt'>) {
  const s = loadStore();
  s.operations.unshift({ ...rec, createdAt: new Date().toISOString() });
  if (s.operations.length > 50) s.operations.length = 50;
  persistStore(s);
}

export function getClusterIntents(hubQuery?: string, season?: string): ClusterCropIntent[] {
  const s = loadStore();
  const hq = (hubQuery || '').toLowerCase();
  const sz = (season || '').toLowerCase();
  return s.clusterIntents.filter((item) => {
    const hubMatch = !hq || item.hubId.toLowerCase().includes(hq) || hq.includes(item.hubId.toLowerCase().split(' ')[0]);
    const seasonMatch = !sz || item.season.toLowerCase() === sz;
    return hubMatch && seasonMatch;
  });
}

export function commitClusterIntent(input: {
  hubId: string;
  cropId: string;
  season?: string;
  harvestWindow?: 'W0_Early' | 'W1_Mid' | 'W2_Late';
  deltaAcres: number;
  b2bContractAcresDelta?: number;
}): ClusterCropIntent[] {
  const s = loadStore();
  const season = (input.season || 'kharif').toLowerCase();
  const windowSlot = input.harvestWindow || 'W1_Mid';
  const existing = s.clusterIntents.find(
    (x) =>
      x.hubId.toLowerCase() === input.hubId.toLowerCase() &&
      x.cropId.toLowerCase() === input.cropId.toLowerCase() &&
      x.season === season &&
      x.harvestWindow === windowSlot
  );
  if (existing) {
    existing.committedAcres = Math.max(0, existing.committedAcres + input.deltaAcres);
    existing.b2bContractAcres = Math.max(0, existing.b2bContractAcres + (input.b2bContractAcresDelta || 0));
    existing.updatedAt = new Date().toISOString();
  } else {
    s.clusterIntents.push({
      hubId: input.hubId,
      cropId: input.cropId.toLowerCase(),
      season,
      harvestWindow: windowSlot,
      committedAcres: Math.max(0, input.deltaAcres),
      b2bContractAcres: Math.max(0, input.b2bContractAcresDelta || 0),
      updatedAt: new Date().toISOString(),
    });
  }
  persistStore(s);
  return getClusterIntents(input.hubId, season);
}

export function resetClusterIntents(): ClusterCropIntent[] {
  const s = loadStore();
  s.clusterIntents = INITIAL_CLUSTER_INTENTS.map((x) => ({ ...x }));
  persistStore(s);
  return s.clusterIntents;
}

export function appendPilotRecord(rec: PersistentPilotRecord) {
  const s = loadStore();
  s.pilots.unshift(rec);
  if (s.pilots.length > 50) s.pilots.length = 50;
  persistStore(s);
}

// --- Async Supabase Atomic Mutators (fallback cleanly to local runtime store) ---

export async function reserveChamberCratesAsync(chamberId: string, crates: number): Promise<PersistentChamber> {
  const remote = await callRiceWriteRpc<PersistentChamber>('rice_reserve_crates', {
    p_chamber_id: chamberId,
    p_crates: Math.round(crates),
  });
  if (remote && remote.id) {
    const s = loadStore();
    const idx = s.chambers.findIndex((c) => c.id === remote.id);
    if (idx >= 0) {
      s.chambers[idx] = {
        ...remote,
        capacityCrates: Number(remote.capacityCrates),
        occupiedCrates: Number(remote.occupiedCrates),
        solarBackupPct: Number(remote.solarBackupPct),
        ratePerCrateDay: Number(remote.ratePerCrateDay),
      };
      persistStoreLocalOnly(s);
      return { ...s.chambers[idx] };
    }
    return remote;
  }
  return reserveChamberCrates(chamberId, crates);
}

export async function appendOperationRecordAsync(rec: Omit<PersistentOperationRecord, 'createdAt'>): Promise<void> {
  appendOperationRecord(rec);
  await callRiceWriteRpc('rice_append_operation', {
    p_id: rec.id,
    p_action: rec.action,
    p_actor_role: rec.actorRole,
    p_hub_name: rec.hubName,
    p_crop: rec.crop,
    p_summary: rec.summary,
    p_amount_inr: rec.amountInr,
  });
}

export async function commitClusterIntentAsync(input: {
  hubId: string;
  cropId: string;
  season?: string;
  harvestWindow?: 'W0_Early' | 'W1_Mid' | 'W2_Late';
  deltaAcres: number;
  b2bContractAcresDelta?: number;
}): Promise<ClusterCropIntent[]> {
  const local = commitClusterIntent(input);
  const remoteAll = await callRiceWriteRpc<ClusterCropIntent[]>('rice_commit_intent', {
    p_hub_id: input.hubId,
    p_crop_id: input.cropId.toLowerCase(),
    p_season: (input.season || 'kharif').toLowerCase(),
    p_harvest_window: input.harvestWindow || 'W1_Mid',
    p_delta_acres: input.deltaAcres,
    p_b2b_delta: input.b2bContractAcresDelta || 0,
  });
  if (Array.isArray(remoteAll) && remoteAll.length > 0) {
    const s = loadStore();
    s.clusterIntents = remoteAll.map((x) => ({
      ...x,
      committedAcres: Number(x.committedAcres),
      b2bContractAcres: Number(x.b2bContractAcres),
    }));
    persistStoreLocalOnly(s);
    return getClusterIntents(input.hubId, input.season);
  }
  return local;
}

export async function resetClusterIntentsAsync(): Promise<ClusterCropIntent[]> {
  const local = resetClusterIntents();
  const remoteAll = await callRiceWriteRpc<ClusterCropIntent[]>('rice_reset_intents', {});
  if (Array.isArray(remoteAll) && remoteAll.length > 0) {
    const s = loadStore();
    s.clusterIntents = remoteAll.map((x) => ({
      ...x,
      committedAcres: Number(x.committedAcres),
      b2bContractAcres: Number(x.b2bContractAcres),
    }));
    persistStoreLocalOnly(s);
    return s.clusterIntents;
  }
  return local;
}

export async function appendPilotRecordAsync(rec: PersistentPilotRecord): Promise<boolean> {
  appendPilotRecord(rec);
  const cfg = getSupabaseConfig();
  if (!cfg.writeConfigured) return false;
  await callRiceWriteRpc('rice_append_pilot', {
    p_reference_id: rec.referenceId,
    p_type: rec.type,
    p_name: rec.name,
    p_organization: rec.organization || null,
    p_phone: rec.phone,
    p_district: rec.district || null,
    p_details: rec.details || null,
  });
  return true;
}

export interface KhataCloudEntry {
  id: string;
  hubId: string;
  type: 'expense' | 'income';
  label: string;
  amount: number;
  date: string;
}

export async function listKhataCloudAsync(hubId = 'palamaner'): Promise<KhataCloudEntry[] | null> {
  const rows = await callRiceRpc<KhataCloudEntry[]>('rice_list_khata', { p_hub_id: hubId });
  if (!Array.isArray(rows)) return null;
  return rows.map((r) => ({ ...r, amount: Number(r.amount) }));
}

export async function upsertKhataCloudAsync(entry: KhataCloudEntry): Promise<boolean> {
  const cfg = getSupabaseConfig();
  if (!cfg.writeConfigured) return false;
  await callRiceWriteRpc('rice_upsert_khata', {
    p_id: entry.id,
    p_hub_id: entry.hubId,
    p_type: entry.type,
    p_label: entry.label,
    p_amount: entry.amount,
    p_date: entry.date,
  });
  return true;
}

export async function deleteKhataCloudAsync(id: string): Promise<boolean> {
  const cfg = getSupabaseConfig();
  if (!cfg.writeConfigured) return false;
  await callRiceWriteRpc('rice_delete_khata', { p_id: id });
  return true;
}

export async function logDpiArtifactAsync(input: {
  id: string;
  protocol: 'AgriStack-UFSI' | 'ONDC-AGR10' | 'EU-2023-1115-EUDR' | 'Verra-VM0042';
  subjectRef: string;
  stateCode?: string;
  payload?: Record<string, unknown>;
  status?: string;
}): Promise<boolean> {
  const cfg = getSupabaseConfig();
  if (!cfg.writeConfigured) return false;
  const res = await callRiceWriteRpc('rice_log_dpi_artifact', {
    p_id: input.id,
    p_protocol: input.protocol,
    p_subject_ref: input.subjectRef,
    p_state_code: input.stateCode || 'AP',
    p_payload: input.payload || {},
    p_status: input.status || 'VERIFIED',
  });
  return Boolean(res);
}

export async function logFintechUnderwriteAsync(input: {
  id: string;
  farmOrHubRef: string;
  instrumentType: 'ENWR_WHR_70' | 'COLD_CRATE_TREDS_70' | 'PARAMETRIC_CLAIM' | 'UPI_SPLIT_ESCROW' | 'KCC_SCORE';
  amountInr: number;
  collateralRatio?: number;
  status?: string;
  metadata?: Record<string, unknown>;
}): Promise<boolean> {
  const cfg = getSupabaseConfig();
  if (!cfg.writeConfigured) return false;
  const res = await callRiceWriteRpc('rice_log_fintech_underwrite', {
    p_id: input.id,
    p_farm_or_hub_ref: input.farmOrHubRef,
    p_instrument_type: input.instrumentType,
    p_amount_inr: input.amountInr,
    p_collateral_ratio: input.collateralRatio ?? null,
    p_status: input.status || 'APPROVED',
    p_metadata: input.metadata || {},
  });
  return Boolean(res);
}

export async function logPathologyAuditAsync(input: {
  id: string;
  crop: string;
  pathogenOrPest: string;
  lesionPct?: number;
  severity?: string;
  cibrcCleared?: boolean;
  phiDaysRemaining?: number;
}): Promise<boolean> {
  const cfg = getSupabaseConfig();
  if (!cfg.writeConfigured) return false;
  const res = await callRiceWriteRpc('rice_log_pathology_audit', {
    p_id: input.id,
    p_crop: input.crop,
    p_pathogen_or_pest: input.pathogenOrPest,
    p_lesion_pct: input.lesionPct ?? 0,
    p_severity: input.severity || 'Low',
    p_cibrc_cleared: input.cibrcCleared ?? true,
    p_phi_days_remaining: input.phiDaysRemaining ?? 0,
    p_storage_object_path: null,
  });
  return Boolean(res);
}
