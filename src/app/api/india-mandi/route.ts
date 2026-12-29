import { NextRequest, NextResponse } from 'next/server';

export interface MandiFeedItem {
  id: string;
  market: string;
  district: string;
  state: string;
  commodity: string;
  variety: string;
  grade: string;
  arrivalDate: string;
  minPerQ: number;
  modalPerQ: number;
  maxPerQ: number;
  mspPerQ: number | null;
  transportPerQ: number;
  netInHandPerQ: number;
  spreadPct: number;
  signal: 'Sell Today' | 'Hold Cold-Store' | 'Direct B2B' | 'Above MSP' | 'MSP Floor Alert';
  recommendationReason: string;
}

export interface ArbitragePair {
  commodity: string;
  buyMarket: string;
  buyState: string;
  buyModalPerQ: number;
  sellMarket: string;
  sellState: string;
  sellModalPerQ: number;
  grossSpreadPerQ: number;
}

interface RawOgdRecord {
  state?: string;
  district?: string;
  market?: string;
  commodity?: string;
  variety?: string;
  grade?: string;
  arrival_date?: string;
  min_price?: string | number;
  max_price?: string | number;
  modal_price?: string | number;
}

// 2025-26 / latest notified CACP MSP benchmarks (Rs per Quintal) matched case-insensitively
const CACP_MSP_RULES: Array<{ keywords: string[]; msp: number }> = [
  { keywords: ['paddy', 'rice'], msp: 2300 },
  { keywords: ['wheat'], msp: 2425 },
  { keywords: ['maize', 'corn'], msp: 2225 },
  { keywords: ['jowar', 'sorghum'], msp: 3371 },
  { keywords: ['bajra', 'pearl millet', 'cumbu'], msp: 2625 },
  { keywords: ['ragi', 'finger millet'], msp: 4290 },
  { keywords: ['arhar', 'tur', 'pigeon pea', 'red gram'], msp: 7550 },
  { keywords: ['moong', 'green gram'], msp: 8682 },
  { keywords: ['urad', 'black gram'], msp: 7400 },
  { keywords: ['bengal gram', 'gram', 'chana', 'chickpea'], msp: 5650 },
  { keywords: ['masoor', 'lentil'], msp: 6700 },
  { keywords: ['groundnut', 'peanut'], msp: 6783 },
  { keywords: ['soyabean', 'soybean'], msp: 4892 },
  { keywords: ['sunflower'], msp: 7280 },
  { keywords: ['sesamum', 'sesame', 'gingelly', 'til'], msp: 9267 },
  { keywords: ['mustard', 'rapeseed'], msp: 5950 },
  { keywords: ['safflower'], msp: 5940 },
  { keywords: ['nigerseed'], msp: 8717 },
  { keywords: ['cotton', 'kapas'], msp: 7121 },
  { keywords: ['jute'], msp: 5335 },
  { keywords: ['copra', 'coconut'], msp: 11160 },
  { keywords: ['sugarcane'], msp: 340 },
];

const PERISHABLE_KEYWORDS = [
  'tomato',
  'onion',
  'potato',
  'brinjal',
  'bhindi',
  'lady finger',
  'cabbage',
  'cauliflower',
  'carrot',
  'chilli',
  'chili',
  'banana',
  'mango',
  'grapes',
  'bitter gourd',
  'bottle gourd',
  'snakeguard',
  'cucumber',
  'peas',
  'coriander',
  'spinach',
  'garlic',
  'ginger',
  'apple',
  'papaya',
  'watermelon',
  'pomegranate',
];

function lookupMsp(commodity: string, variety: string): number | null {
  const hay = `${commodity} ${variety}`.toLowerCase();
  if (hay.includes('paddy') && (hay.includes('grade a') || hay.includes('fine') || hay.includes('superfine') || hay.includes('sona'))) {
    return 2320;
  }
  for (const rule of CACP_MSP_RULES) {
    if (rule.keywords.some((k) => hay.includes(k))) {
      return rule.msp;
    }
  }
  return null;
}

function isPerishable(commodity: string): boolean {
  const lower = commodity.toLowerCase();
  return PERISHABLE_KEYWORDS.some((k) => lower.includes(k));
}

function estimateTransport(state: string, perishable: boolean): number {
  const base = perishable ? 135 : 95;
  const s = state.toLowerCase();
  if (s.includes('andhra') || s.includes('telangana') || s.includes('karnataka')) return base;
  if (s.includes('maharashtra') || s.includes('tamil') || s.includes('odisha')) return base + 25;
  return base + 45;
}

function enrichRecord(r: RawOgdRecord, idx: number): MandiFeedItem | null {
  const commodity = (r.commodity || '').trim();
  const market = (r.market || '').trim();
  const state = (r.state || 'India').trim();
  const district = (r.district || market || 'District').trim();
  const variety = (r.variety || 'Standard').trim();
  const grade = (r.grade || 'FAQ').trim();
  const arrivalDate = (r.arrival_date || new Date().toISOString().slice(0, 10)).trim();

  const modal = Number(r.modal_price || 0);
  if (!commodity || !market || !Number.isFinite(modal) || modal <= 0) return null;

  const min = Number(r.min_price || Math.round(modal * 0.92));
  const max = Number(r.max_price || Math.round(modal * 1.08));
  const msp = lookupMsp(commodity, variety);
  const perishable = isPerishable(commodity);
  const transportPerQ = estimateTransport(state, perishable);
  const netInHandPerQ = Math.max(0, Math.round(modal - transportPerQ));
  const spreadPct = min > 0 ? Number((((max - min) / min) * 100).toFixed(1)) : 0;

  let signal: MandiFeedItem['signal'] = 'Sell Today';
  let recommendationReason = '';

  if (msp !== null) {
    const mspDiff = modal - msp;
    if (mspDiff < -40) {
      signal = 'MSP Floor Alert';
      recommendationReason = `Modal ₹${modal}/Q is ₹${Math.abs(mspDiff)} below CACP MSP (₹${msp}/Q). Prefer e-NWR pledge or state procurement center.`;
    } else if (mspDiff > 280) {
      signal = 'Above MSP';
      recommendationReason = `Trading ₹${mspDiff}/Q above MSP (₹${msp}/Q). Strong immediate realization at ₹${netInHandPerQ}/Q net.`;
    } else if (!perishable && spreadPct >= 14) {
      signal = 'Hold Cold-Store';
      recommendationReason = `Wide intra-day price band (${spreadPct}%). Clean/grade & hold via WHR credit to target ₹${max}/Q upper band.`;
    } else {
      signal = 'Direct B2B';
      recommendationReason = `Near MSP parity (₹${msp}/Q); direct FPO/mill gate sale avoids commission & lifts net margin.`;
    }
  } else if (perishable) {
    if (spreadPct >= 22) {
      signal = 'Direct B2B';
      recommendationReason = `High perishable spread (${spreadPct}%). Lock direct B2B/cold-truck dispatch at ₹${max}/Q top grade.`;
    } else if (modal >= max * 0.95) {
      signal = 'Sell Today';
      recommendationReason = `Modal sits near peak ₹${max}/Q with perishable shelf risk — clear today for ₹${netInHandPerQ}/Q net.`;
    } else {
      signal = 'Hold Cold-Store';
      recommendationReason = `Pre-cool 48h to bridge ₹${Math.max(0, max - modal)}/Q grade gap while preventing post-harvest loss.`;
    }
  } else {
    signal = spreadPct >= 18 ? 'Hold Cold-Store' : 'Sell Today';
    recommendationReason =
      spreadPct >= 18
        ? `${spreadPct}% grade upside toward ₹${max}/Q. Sort & store 7–14 days if moisture <12%.`
        : `Tight price discovery around ₹${modal}/Q; steady net realization of ₹${netInHandPerQ}/Q after logistics.`;
  }

  return {
    id: `ogd-${idx}-${market.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${commodity.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    market,
    district,
    state,
    commodity,
    variety,
    grade,
    arrivalDate,
    minPerQ: Number.isFinite(min) && min > 0 ? min : modal,
    modalPerQ: modal,
    maxPerQ: Number.isFinite(max) && max > 0 ? max : modal,
    mspPerQ: msp,
    transportPerQ,
    netInHandPerQ,
    spreadPct,
    signal,
    recommendationReason,
  };
}

const REFERENCE_RAW_FEED: RawOgdRecord[] = [
  { market: 'Chittoor APMC', district: 'Chittoor', state: 'Andhra Pradesh', commodity: 'Paddy(Dhan)(Common)', variety: 'Sona Masuri', grade: 'FAQ', min_price: 2380, modal_price: 2540, max_price: 2680 },
  { market: 'Kurnool APMC', district: 'Kurnool', state: 'Andhra Pradesh', commodity: 'Groundnut', variety: 'TMV-2', grade: 'FAQ', min_price: 6420, modal_price: 6890, max_price: 7210 },
  { market: 'Guntur Mirchi Yard', district: 'Guntur', state: 'Andhra Pradesh', commodity: 'Chili Red', variety: 'Teja / Sannam', grade: 'A-Grade', min_price: 16400, modal_price: 18600, max_price: 20400 },
  { market: 'Warangal Enumamula', district: 'Warangal', state: 'Telangana', commodity: 'Cotton', variety: 'Bunny Bt', grade: 'FAQ', min_price: 7100, modal_price: 7450, max_price: 7780 },
  { market: 'Nizamabad APMC', district: 'Nizamabad', state: 'Telangana', commodity: 'Maize', variety: 'Yellow Hybrid', grade: 'FAQ', min_price: 2140, modal_price: 2310, max_price: 2450 },
  { market: 'Davanagere APMC', district: 'Davanagere', state: 'Karnataka', commodity: 'Maize', variety: 'Desi', grade: 'FAQ', min_price: 2210, modal_price: 2390, max_price: 2520 },
  { market: 'Lasalgaon APMC', district: 'Nashik', state: 'Maharashtra', commodity: 'Onion', variety: 'Red Nasik', grade: 'Medium', min_price: 1850, modal_price: 2450, max_price: 2980 },
  { market: 'Latur APMC', district: 'Latur', state: 'Maharashtra', commodity: 'Soyabean', variety: 'Yellow', grade: 'FAQ', min_price: 4520, modal_price: 4840, max_price: 5110 },
  { market: 'Indore APMC', district: 'Indore', state: 'Madhya Pradesh', commodity: 'Wheat', variety: 'Lokwan', grade: 'Super', min_price: 2560, modal_price: 2790, max_price: 3040 },
  { market: 'Khanna Mandi', district: 'Ludhiana', state: 'Punjab', commodity: 'Paddy(Dhan)(Common)', variety: 'PR-126', grade: 'FAQ', min_price: 2300, modal_price: 2360, max_price: 2440 },
  { market: 'Kolar APMC', district: 'Kolar', state: 'Karnataka', commodity: 'Tomato', variety: 'Hybrid', grade: 'A-Grade', min_price: 1600, modal_price: 2250, max_price: 2800 },
  { market: 'Unjha APMC', district: 'Mehsana', state: 'Gujarat', commodity: 'Mustard', variety: 'Bold', grade: 'FAQ', min_price: 5720, modal_price: 6040, max_price: 6320 },
  { market: 'Agra Mandi', district: 'Agra', state: 'Uttar Pradesh', commodity: 'Potato', variety: 'Kufri Bahar', grade: 'FAQ', min_price: 1280, modal_price: 1620, max_price: 1890 },
  { market: 'Erode Market', district: 'Erode', state: 'Tamil Nadu', commodity: 'Banana', variety: 'Robusta', grade: 'FAQ', min_price: 1950, modal_price: 2420, max_price: 2850 },
];

function computeTopRecommendations(items: MandiFeedItem[]) {
  if (items.length === 0) {
    return {
      bestNetMandi: null,
      bestHoldOpportunity: null,
      mspAlertCount: 0,
      arbitragePairs: [] as ArbitragePair[],
    };
  }

  const bestNetMandi = [...items].sort((a, b) => b.netInHandPerQ - a.netInHandPerQ)[0] || null;
  const bestHoldOpportunity =
    [...items]
      .filter((m) => m.signal === 'Hold Cold-Store' || m.spreadPct >= 14)
      .sort((a, b) => b.spreadPct - a.spreadPct)[0] ||
    [...items].sort((a, b) => b.spreadPct - a.spreadPct)[0] ||
    null;

  const mspAlertCount = items.filter((m) => m.signal === 'MSP Floor Alert').length;

  // Compute cross-mandi arbitrage spreads for commodities present in 2+ markets
  const byCommodity = new Map<string, MandiFeedItem[]>();
  for (const row of items) {
    const key = row.commodity.trim();
    const list = byCommodity.get(key) || [];
    list.push(row);
    byCommodity.set(key, list);
  }

  const arbitragePairs: ArbitragePair[] = [];
  for (const [commodity, rows] of byCommodity.entries()) {
    if (rows.length < 2) continue;
    const sorted = [...rows].sort((a, b) => a.modalPerQ - b.modalPerQ);
    const low = sorted[0];
    const high = sorted[sorted.length - 1];
    const spread = high.modalPerQ - low.modalPerQ;
    if (spread > 50 && low.market !== high.market) {
      arbitragePairs.push({
        commodity,
        buyMarket: low.market,
        buyState: low.state,
        buyModalPerQ: low.modalPerQ,
        sellMarket: high.market,
        sellState: high.state,
        sellModalPerQ: high.modalPerQ,
        grossSpreadPerQ: spread,
      });
    }
  }

  arbitragePairs.sort((a, b) => b.grossSpreadPerQ - a.grossSpreadPerQ);

  return {
    bestNetMandi,
    bestHoldOpportunity,
    mspAlertCount,
    arbitragePairs: arbitragePairs.slice(0, 6),
  };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const stateFilter = (searchParams.get('state') || '').trim();
  const commodityFilter = (searchParams.get('commodity') || '').trim();
  const query = (searchParams.get('q') || '').trim().toLowerCase();
  const requestedLimit = Number(searchParams.get('limit') || 150);
  const limit = Number.isFinite(requestedLimit) ? Math.min(Math.max(requestedLimit, 10), 300) : 150;

  const ogdKey = process.env.DATA_GOV_IN_API_KEY || process.env.DATA_GOV_API_KEY;
  let allMandis: MandiFeedItem[] = [];
  let status: 'live' | 'reference_fallback' = 'reference_fallback';
  let source = 'AGMARKNET / CACP National Reference Benchmark';

  if (ogdKey) {
    try {
      const params = new URLSearchParams({
        'api-key': ogdKey,
        format: 'json',
        limit: String(limit),
      });
      if (stateFilter && stateFilter.toLowerCase() !== 'all') {
        params.set('filters[state]', stateFilter);
      }
      if (commodityFilter && commodityFilter.toLowerCase() !== 'all') {
        params.set('filters[commodity]', commodityFilter);
      }

      const url = `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?${params.toString()}`;
      const res = await fetch(url, { next: { revalidate: 1800 } });
      if (res.ok) {
        const json = await res.json();
        const records = Array.isArray(json?.records) ? (json.records as RawOgdRecord[]) : [];
        const mapped = records
          .map((r, idx) => enrichRecord(r, idx))
          .filter((x): x is MandiFeedItem => x !== null);

        if (mapped.length > 0) {
          allMandis = mapped;
          status = 'live';
          source = 'data.gov.in (Ministry of Agriculture / AGMARKNET All-India Live)';
        }
      }
    } catch {
      // Fallback safely to pan-India reference set below
    }
  }

  if (allMandis.length === 0) {
    allMandis = REFERENCE_RAW_FEED.map((r, idx) => enrichRecord(r, idx)).filter(
      (x): x is MandiFeedItem => x !== null
    );
  }

  // Facets before applying client-side query text filter
  const availableStates = Array.from(new Set(allMandis.map((m) => m.state))).sort();
  const availableCommodities = Array.from(new Set(allMandis.map((m) => m.commodity))).sort();

  const filtered = allMandis.filter((item) => {
    if (stateFilter && stateFilter.toLowerCase() !== 'all') {
      if (item.state.toLowerCase() !== stateFilter.toLowerCase()) return false;
    }
    if (commodityFilter && commodityFilter.toLowerCase() !== 'all') {
      if (!item.commodity.toLowerCase().includes(commodityFilter.toLowerCase())) return false;
    }
    if (query) {
      const hay = `${item.commodity} ${item.variety} ${item.market} ${item.district} ${item.state}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const topRecommendations = computeTopRecommendations(filtered.length > 0 ? filtered : allMandis);

  return NextResponse.json(
    {
      status,
      source,
      updatedAt: new Date().toISOString(),
      count: filtered.length,
      totalFetched: allMandis.length,
      availableStates,
      availableCommodities,
      topRecommendations,
      mandis: filtered,
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    }
  );
}
