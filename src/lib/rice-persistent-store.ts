import fs from 'fs';
import path from 'path';
import os from 'os';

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

function persistStore(state: StoreState) {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(state));
  } catch {
    // Non-fatal in restricted serverless environments
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const latestOp = state.operations[0];
  if (supabaseUrl && supabaseKey && latestOp) {
    fetch(`${supabaseUrl.replace(/\/+$/, '')}/rest/v1/rice_operations`, {
      method: 'POST',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(latestOp),
      signal: AbortSignal.timeout(2500),
    }).catch(() => {});
  }
}

export function getStoreSnapshot() {
  const s = loadStore();
  return {
    persistenceMode:
      process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
        ? 'supabase+runtime'
        : 'runtime-ledger (/tmp synced)',
    chambers: s.chambers.map((c) => ({
      ...c,
      vacantCrates: Math.max(0, c.capacityCrates - c.occupiedCrates),
    })),
    recentOperations: s.operations.slice(0, 12),
    recentPilotsCount: s.pilots.length,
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
