import type { AppLang } from '@/lib/i18n';

export interface GeoHubCandidate {
  hubId: string;
  hubName: string;
  state: string;
  lat: number;
  lon: number;
  mandiName: string;
  crop: string;
  modalPricePerQ: number;
}

export interface RegionalScheme {
  id: string;
  title: string;
  benefit: string;
  eligibility: string;
  scope: 'State' | 'Central';
}

const EARTH_RADIUS_KM = 6371;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c * 10) / 10;
}

export function findNearestHub<T extends GeoHubCandidate>(
  lat: number,
  lon: number,
  hubs: readonly T[]
): { hub: T; distanceKm: number } {
  let bestHub = hubs[0];
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const candidate of hubs) {
    const dist = haversineKm(lat, lon, candidate.lat, candidate.lon);
    if (dist < bestDistance) {
      bestDistance = dist;
      bestHub = candidate;
    }
  }
  return {
    hub: bestHub,
    distanceKm: Number.isFinite(bestDistance) ? bestDistance : 0,
  };
}

export function getRecommendedLangForState(state: string): AppLang {
  const s = state.toLowerCase();
  if (s.includes('andhra') || s.includes('telangana')) return 'te';
  if (s.includes('tamil') || s.includes('puducherry')) return 'ta';
  if (s.includes('karnataka')) return 'kn';
  if (
    s.includes('punjab') ||
    s.includes('haryana') ||
    s.includes('madhya') ||
    s.includes('uttar') ||
    s.includes('bihar') ||
    s.includes('rajasthan') ||
    s.includes('maharashtra') ||
    s.includes('gujarat') ||
    s.includes('delhi') ||
    s.includes('chhattisgarh') ||
    s.includes('jharkhand')
  ) {
    return 'hi';
  }
  return 'en';
}

const STATE_SCHEMES: Record<string, RegionalScheme[]> = {
  'Andhra Pradesh': [
    {
      id: 'ap-annadata',
      title: 'Annadata Sukhibhava + PM-KISAN',
      benefit: '₹20,000/yr direct farmer support',
      eligibility: 'Registered landowner & tenant cultivators in AP',
      scope: 'State',
    },
    {
      id: 'ap-drip',
      title: 'APMIP Micro-Irrigation Subsidy',
      benefit: 'Up to 90% drip/sprinkler subsidy',
      eligibility: 'Small & marginal Rayalaseema/Coastal plots',
      scope: 'State',
    },
  ],
  Telangana: [
    {
      id: 'tg-rythu',
      title: 'Rythu Bharosa Crop Investment',
      benefit: '₹12,000/acre/year crop support',
      eligibility: 'Cultivable patta acreage in Telangana',
      scope: 'State',
    },
    {
      id: 'tg-solar',
      title: 'TSREDCO Solar Pump & Feeder Pack',
      benefit: '60% subsidy on 3HP–7.5HP solar irrigation',
      eligibility: 'FPO blocks & borewell plots',
      scope: 'State',
    },
  ],
  'Tamil Nadu': [
    {
      id: 'tn-kavingar',
      title: 'TN Micro-Irrigation & Kalaignar Integrated Agri',
      benefit: '75%–100% drip irrigation & desilting grant',
      eligibility: 'Small & marginal TN farmers via Uzhavan',
      scope: 'State',
    },
    {
      id: 'tn-uzhavar',
      title: 'TN Cold-Room & FPO Value-Addition Grant',
      benefit: '35%–50% capex subsidy on pack-house & cold unit',
      eligibility: 'Registered TN FPOs in horticulture clusters',
      scope: 'State',
    },
  ],
  Karnataka: [
    {
      id: 'ka-krishi',
      title: 'Krishi Bhagya & Farm Pond Assistance',
      benefit: 'Up to 80% subsidy on poly-lined ponds + diesel/solar lift',
      eligibility: 'Dryland & Kolar/Belagavi/Chikmagalur horticulture belts',
      scope: 'State',
    },
    {
      id: 'ka-fruts',
      title: 'FRUITS ID Direct Credit & Input Bridge',
      benefit: 'Zero-paperwork land-linked KCC + PMFBY sync',
      eligibility: 'Karnataka FRUITS-registered growers',
      scope: 'State',
    },
  ],
  Maharashtra: [
    {
      id: 'mh-namo',
      title: 'Namo Shetkari Mahasanman Nidhi',
      benefit: '₹6,000/yr top-up over PM-KISAN (₹12,000 total)',
      eligibility: 'Mahabhumi / Agristack farmer ID holders',
      scope: 'State',
    },
    {
      id: 'mh-magel',
      title: 'Magel Tyala Solar Pump Scheme',
      benefit: '90%–95% subsidized off-grid solar water pump',
      eligibility: 'Nashik/Vidarbha/Marathwada plots',
      scope: 'State',
    },
  ],
  Punjab: [
    {
      id: 'pb-dsr',
      title: 'Punjab DSR Paddy & Crop Diversification Bonus',
      benefit: '₹1,500/acre incentive for Direct Seeded Rice & maize/pulses switch',
      eligibility: 'Meri Fasal / e-Anaj registered growers',
      scope: 'State',
    },
  ],
};

const CENTRAL_BASELINE_SCHEMES: RegionalScheme[] = [
  {
    id: 'central-kusum',
    title: 'PM-KUSUM Component-A/B Solar',
    benefit: '60% subsidy + feed-in agrivoltaic tariff',
    eligibility: 'FPO clusters & individual irrigated plots',
    scope: 'Central',
  },
  {
    id: 'central-enwr',
    title: 'e-NWR / WDRA Warehouse Credit (4% Interest Subvention)',
    benefit: '70%–75% instant liquidity against stored cold crates',
    eligibility: 'KCC + WDRA accredited FPO cold vaults',
    scope: 'Central',
  },
];

export function getRegionalSchemesForState(state: string): RegionalScheme[] {
  const matched = Object.entries(STATE_SCHEMES).find(([key]) =>
    state.toLowerCase().includes(key.toLowerCase())
  )?.[1];
  return [...(matched ?? []), ...CENTRAL_BASELINE_SCHEMES];
}
