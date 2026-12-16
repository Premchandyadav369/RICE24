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

interface StoreState {
  chambers: PersistentChamber[];
  operations: PersistentOperationRecord[];
  pilots: PersistentPilotRecord[];
}

const INITIAL_CHAMBERS: PersistentChamber[] = [
  { id: 'chamber-palamaner-1', name: 'Palamaner Solar Micro-Cold A1 (AP)', capacityCrates: 1200, occupiedCrates: 740, solarBackupPct: 94, ratePerCrateDay: 3.2 },
  { id: 'chamber-nashik-2', name: 'Lasalgaon–Nashik CA Onion & Grape Cold (MH)', capacityCrates: 2600, occupiedCrates: 1640, solarBackupPct: 91, ratePerCrateDay: 3.4 },
  { id: 'chamber-karnal-3', name: 'Karnal WDRA Silo & Solar Cold Grid (HR/PB)', capacityCrates: 3000, occupiedCrates: 1720, solarBackupPct: 89, ratePerCrateDay: 2.9 },
  { id: 'chamber-indore-4', name: 'Malwa Soy & Potato Pre-Cooler Unit (MP)', capacityCrates: 2200, occupiedCrates: 1280, solarBackupPct: 90, ratePerCrateDay: 3.1 },
  { id: 'chamber-jorhat-5', name: 'Jorhat Organic Spice Solar Dryer & Cold (AS)', capacityCrates: 1400, occupiedCrates: 680, solarBackupPct: 93, ratePerCrateDay: 3.5 },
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

export function appendPilotRecord(rec: PersistentPilotRecord) {
  const s = loadStore();
  s.pilots.unshift(rec);
  if (s.pilots.length > 50) s.pilots.length = 50;
  persistStore(s);
}
