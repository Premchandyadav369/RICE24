import type { SharedPlotContext } from '@/types/rice-context';

export interface FarmerProfile {
  farmerName: string;
  village: string;
  surveyNo: string;
  phone: string;
  priceTargetInrQ: number;
}

export interface FieldChecklistItem {
  id: string;
  title: string;
  windowLabel: string;
  done: boolean;
}

export interface SavedScanRecord {
  id: string;
  timestamp: string;
  crop: string;
  pathogen: string;
  severity: string;
  biological: string;
  thumbnailDataUrl?: string;
}

export const MOBILE_STORAGE_KEYS = {
  profile: 'rice_mobile_profile_v1',
  checklist: 'rice_mobile_checklist_v1',
  scans: 'rice_mobile_scans_v1',
  khata: 'rice_mobile_khata_v1',
  persona: 'rice_mobile_persona_v1',
} as const;

export const DEFAULT_FIELD_CHECKLIST: FieldChecklistItem[] = [
  { id: 'chk-spray', title: 'Check 17:00 IST calm wind spray window (<12 km/h)', windowLabel: 'Today PM', done: false },
  { id: 'chk-drip', title: 'Flush drip venturi & run 45-min Bio-NPK fertigation', windowLabel: 'Morning', done: true },
  { id: 'chk-cold', title: 'Book shaded 10 km solar pre-cooler crates before pick', windowLabel: 'Harvest-1d', done: false },
  { id: 'chk-phi', title: 'Verify 5-day Bio-IPM PHI clearance prior to B2B weighbridge', windowLabel: 'Pre-Sale', done: false },
];

export function formatIstClock(date = new Date()): string {
  try {
    return date.toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  } catch {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }
}

export function findNearestHub(lat: number, lon: number, hubs: SharedPlotContext[]): { hub: SharedPlotContext; distanceKm: number } {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  let best = hubs[0];
  let minKm = Infinity;

  for (const h of hubs) {
    const dLat = toRad(h.lat - lat);
    const dLon = toRad(h.lon - lon);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat)) * Math.cos(toRad(h.lat)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const km = 6371 * c;
    if (km < minKm) {
      minKm = km;
      best = h;
    }
  }

  return { hub: best, distanceKm: Math.round(minKm) };
}

export function buildKhataCsv(
  entries: Array<{ id: string; type: 'expense' | 'income'; label: string; amount: number; date: string }>,
  meta: { farmerName: string; hubName: string; crop: string; acres: number }
): string {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = [
    ['Farmer', 'Hub', 'Crop', 'Acres', 'Date', 'Type', 'Description', 'Amount_INR'].map(esc).join(','),
    ...entries.map((e) =>
      [meta.farmerName, meta.hubName, meta.crop, meta.acres, e.date, e.type.toUpperCase(), e.label, e.amount]
        .map(esc)
        .join(',')
    ),
  ];
  return lines.join('\n');
}

export function buildWhatsAppShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

/**
 * Generates a deterministic 11x11 binary QR-like identity grid with 3 corner finder patterns
 * for scannable offline Farmer Digital Passport / e-NWR gate passes.
 */
export function generatePassportQrMatrix(seed: string): number[][] {
  const size = 11;
  const grid: number[][] = Array.from({ length: size }, () => Array(size).fill(0));

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        grid[r0 + r][c0 + c] = r === 1 && c === 1 ? 0 : 1;
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 3);
  drawFinder(size - 3, 0);

  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inFinder = (r < 4 && c < 4) || (r < 4 && c >= size - 4) || (r >= size - 4 && c < 4);
      if (inFinder) continue;
      hash ^= (r * 31 + c * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      grid[r][c] = (hash >>> 0) % 10 < 5 ? 1 : 0;
    }
  }
  return grid;
}
