/**
 * RICE Bharat — Game-Theoretic Cluster Crop Allocation & Anti-Glut Engine
 *
 * Models a multi-farmer regional catchment as a Congestion Game (Rosenthal Potential Game)
 * with inverse-elasticity mandi demand curves, cold-chain capacity expansion, staggered
 * harvest windows, and Stackelberg mechanism-design incentive compatibility.
 */

export interface ClusterCropIntent {
  hubId: string;
  cropId: string;
  season: string;
  harvestWindow: 'W0_Early' | 'W1_Mid' | 'W2_Late';
  committedAcres: number;
  b2bContractAcres: number;
  updatedAt: string;
}

const DEFAULT_CLUSTER_INTENTS: ClusterCropIntent[] = [
  { hubId: 'Palamaner / Madanapalle', cropId: 'tomato', season: 'kharif', harvestWindow: 'W0_Early', committedAcres: 185, b2bContractAcres: 60, updatedAt: '2026-12-20T09:00:00.000Z' },
  { hubId: 'Palamaner / Madanapalle', cropId: 'tomato', season: 'kharif', harvestWindow: 'W1_Mid', committedAcres: 140, b2bContractAcres: 45, updatedAt: '2026-12-20T09:00:00.000Z' },
  { hubId: 'Palamaner / Madanapalle', cropId: 'groundnut', season: 'kharif', harvestWindow: 'W1_Mid', committedAcres: 110, b2bContractAcres: 50, updatedAt: '2026-12-20T09:00:00.000Z' },
  { hubId: 'Palamaner / Madanapalle', cropId: 'chilli', season: 'kharif', harvestWindow: 'W2_Late', committedAcres: 65, b2bContractAcres: 40, updatedAt: '2026-12-20T09:00:00.000Z' },
  { hubId: 'Palamaner / Madanapalle', cropId: 'mango', season: 'kharif', harvestWindow: 'W0_Early', committedAcres: 90, b2bContractAcres: 35, updatedAt: '2026-12-20T09:00:00.000Z' },
  { hubId: 'Guntur', cropId: 'chilli', season: 'kharif', harvestWindow: 'W1_Mid', committedAcres: 240, b2bContractAcres: 120, updatedAt: '2026-12-20T09:00:00.000Z' },
  { hubId: 'Guntur', cropId: 'cotton', season: 'kharif', harvestWindow: 'W2_Late', committedAcres: 190, b2bContractAcres: 90, updatedAt: '2026-12-20T09:00:00.000Z' },
];

function readRuntimeClusterIntents(hubQuery: string, season: string): {
  intents: ClusterCropIntent[];
  activeChambers: number;
} {
  const g = globalThis as {
    __riceRuntimeStore?: { clusterIntents?: ClusterCropIntent[]; chambers?: unknown[] };
  };
  const allIntents =
    g.__riceRuntimeStore?.clusterIntents && g.__riceRuntimeStore.clusterIntents.length > 0
      ? g.__riceRuntimeStore.clusterIntents
      : DEFAULT_CLUSTER_INTENTS;
  const hq = hubQuery.toLowerCase();
  const sz = season.toLowerCase();
  const filtered = allIntents.filter((item) => {
    const hubMatch = !hq || item.hubId.toLowerCase().includes(hq) || hq.includes(item.hubId.toLowerCase().split(' ')[0]);
    const seasonMatch = !sz || item.season.toLowerCase() === sz;
    return hubMatch && seasonMatch;
  });
  return {
    intents: filtered,
    activeChambers: g.__riceRuntimeStore?.chambers?.length || 5,
  };
}

export interface CropGameSpec {
  cropId: string;
  name: string;
  category: 'Perishable' | 'Spice' | 'Oilseed/Pulse' | 'Staple/Cereal' | 'Orchard';
  seasons: string[];
  /** Midpoint yield in quintals per acre */
  yieldQtlPerAcre: number;
  /** Baseline farmgate input cost per acre (INR) */
  costInrPerAcre: number;
  /** Equilibrium spot modal price when supply == safe local absorption capacity (INR/qtl) */
  basePriceInrPerQtl: number;
  /** MSP or B2B forward price floor (INR/qtl), 0 if unbacked perishable */
  floorPriceInrPerQtl: number;
  /** Price-flexibility / inverse-demand elasticity (>1 = steep crash on oversupply) */
  priceElasticity: number;
  /** Local baseline mandi safe absorption per harvest window (acres equivalent) */
  localSafeAcres: number;
  /** Cold-storage life extension factor when solar micro-cold is active */
  coldBufferMultiplier: number;
  /** Agronomic baseline suitability score (0-1) */
  agronomicFit: number;
  /** Optimal pH range */
  optimalPh: [number, number];
}

export const GAME_CROP_CATALOG: CropGameSpec[] = [
  {
    cropId: 'tomato',
    name: 'Tomato (Fresh + Processing)',
    category: 'Perishable',
    seasons: ['kharif', 'rabi', 'zaid'],
    yieldQtlPerAcre: 160,
    costInrPerAcre: 55000,
    basePriceInrPerQtl: 1850,
    floorPriceInrPerQtl: 950, // Processing Brix contract floor
    priceElasticity: 1.75,
    localSafeAcres: 160,
    coldBufferMultiplier: 1.55,
    agronomicFit: 0.92,
    optimalPh: [6.0, 7.0],
  },
  {
    cropId: 'chilli',
    name: 'Chilli (Teja / Byadgi Dry)',
    category: 'Spice',
    seasons: ['kharif', 'rabi'],
    yieldQtlPerAcre: 20,
    costInrPerAcre: 78000,
    basePriceInrPerQtl: 15500,
    floorPriceInrPerQtl: 12800,
    priceElasticity: 0.72,
    localSafeAcres: 240,
    coldBufferMultiplier: 1.65,
    agronomicFit: 0.87,
    optimalPh: [6.0, 7.5],
  },
  {
    cropId: 'groundnut',
    name: 'Groundnut (Kadiri-6 + Red Gram)',
    category: 'Oilseed/Pulse',
    seasons: ['kharif', 'rabi'],
    yieldQtlPerAcre: 10.5,
    costInrPerAcre: 22000,
    basePriceInrPerQtl: 7517,
    floorPriceInrPerQtl: 6783,
    priceElasticity: 0.34,
    localSafeAcres: 380,
    coldBufferMultiplier: 1.2,
    agronomicFit: 0.9,
    optimalPh: [6.0, 7.2],
  },
  {
    cropId: 'mango',
    name: 'Mango (Totapuri / Banganapalli)',
    category: 'Orchard',
    seasons: ['perennial', 'zaid', 'kharif'],
    yieldQtlPerAcre: 46,
    costInrPerAcre: 42000,
    basePriceInrPerQtl: 4800,
    floorPriceInrPerQtl: 3100,
    priceElasticity: 1.15,
    localSafeAcres: 210,
    coldBufferMultiplier: 1.5,
    agronomicFit: 0.88,
    optimalPh: [5.5, 7.5],
  },
  {
    cropId: 'maize',
    name: 'Maize (Corn + Silage)',
    category: 'Staple/Cereal',
    seasons: ['kharif', 'rabi'],
    yieldQtlPerAcre: 27,
    costInrPerAcre: 21000,
    basePriceInrPerQtl: 2410,
    floorPriceInrPerQtl: 2225,
    priceElasticity: 0.28,
    localSafeAcres: 450,
    coldBufferMultiplier: 1.1,
    agronomicFit: 0.84,
    optimalPh: [6.5, 7.5],
  },
  {
    cropId: 'paddy',
    name: 'Paddy (AWD Low-Methane)',
    category: 'Staple/Cereal',
    seasons: ['kharif', 'rabi'],
    yieldQtlPerAcre: 26,
    costInrPerAcre: 26500,
    basePriceInrPerQtl: 2441,
    floorPriceInrPerQtl: 2320,
    priceElasticity: 0.22,
    localSafeAcres: 600,
    coldBufferMultiplier: 1.05,
    agronomicFit: 0.82,
    optimalPh: [5.5, 7.2],
  },
];

export interface EquilibriumInput {
  hubName: string;
  season: string;
  totalClusterAcres: number;
  farmerCount: number;
  coldChambersActive: number; // each chamber shifts +45 acres effective perishable capacity across staggered weeks
  staggeredWeeks: 1 | 2 | 3; // 1 = synchronous dump, 3 = staggered nursery windows W0/W+2/W+4
  b2bForwardLockPct: number; // 0..60% pre-contracted RFQ floor
  processingDiversionPct: number; // 0..35% diverted to paste/dehydration
  soilPh?: number;
}

export interface CropEquilibriumRow {
  cropId: string;
  name: string;
  category: string;
  naiveSharePct: number;
  nashSharePct: number;
  stackelbergSharePct: number;
  naiveAcres: number;
  nashAcres: number;
  stackelbergAcres: number;
  effectiveCapacityAcres: number;
  naiveExpectedPriceInrQtl: number;
  nashExpectedPriceInrQtl: number;
  stackelbergExpectedPriceInrQtl: number;
  naiveNetProfitPerAcreInr: number;
  nashNetProfitPerAcreInr: number;
  stackelbergNetProfitPerAcreInr: number;
  staggerSplit: { W0_Early: number; W1_Mid: number; W2_Late: number };
  incentiveCompatibleTransferInrAcre: number;
  defectIncentiveInrAcre: number;
  isNashStable: boolean;
}

export interface CobwebSeasonPoint {
  seasonIndex: number;
  label: string;
  naiveTomatoSupplyRatio: number;
  naiveTomatoPriceInrQtl: number;
  riceSupplyRatio: number;
  ricePriceInrQtl: number;
}

export interface TwoByTwoPayoffCell {
  rowLabel: string;
  colLabel: string;
  farmerAPayoffInr: number;
  clusterNeighborsPayoffInr: number;
  pricePerQtl: number;
  equilibriumTag?: 'Herd Trap (Bad)' | 'Symmetric Mixed Nash' | 'RICE Stackelberg Pareto';
}

export interface GameTheoryEquilibriumResult {
  input: EquilibriumInput;
  cobwebCropName: string;
  crops: CropEquilibriumRow[];
  summary: {
    naiveClusterProfitInrCr: number;
    nashClusterProfitInrCr: number;
    stackelbergClusterProfitInrCr: number;
    naiveAvgFarmerIncomeInr: number;
    nashAvgFarmerIncomeInr: number;
    stackelbergAvgFarmerIncomeInr: number;
    /** Price of Anarchy = Stackelberg Social Welfare / Pure Selfish Nash Welfare */
    priceOfAnarchy: number;
    /** Glut Protection Gain vs Naive AI Herding (%) */
    antiGlutUpliftPct: number;
    herfindahlNaive: number; // 0..10000 concentration index
    herfindahlStackelberg: number;
    incentiveCompatiblePct: number;
    solverIterations: number;
  };
  cobwebTrajectory: CobwebSeasonPoint[];
  payoffMatrix2x2: TwoByTwoPayoffCell[][];
  liveStoreSaturation: Array<{
    cropId: string;
    committedAcres: number;
    b2bContractAcres: number;
    safeCapAcres: number;
    saturationPct: number;
    congestionPenaltyFactor: number;
  }>;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function computeClearedPrice(
  crop: CropGameSpec,
  allocatedAcres: number,
  effectiveCapacityAcres: number,
  b2bForwardLockPct: number
): number {
  const cap = Math.max(25, effectiveCapacityAcres);
  const ratio = Math.max(0.15, allocatedAcres / cap);
  // Smooth kinked inverse demand: mild premium when under-supplied, sharp Cobweb drop above 0.90 cap
  let marketPrice: number;
  if (ratio <= 1.0) {
    const scarcityPremium = Math.min(0.24, (1.0 - ratio) * 0.25 * crop.priceElasticity);
    marketPrice = crop.basePriceInrPerQtl * (1 + scarcityPremium);
  } else {
    const oversupply = ratio - 1.0;
    const damp = Math.pow(1 + oversupply, -crop.priceElasticity * 1.15);
    marketPrice = crop.basePriceInrPerQtl * damp;
  }

  // Blend contracted forward floor share with open mandi clearing price
  const lockFrac = clamp(b2bForwardLockPct / 100, 0, 0.7);
  const contractPrice = Math.max(crop.floorPriceInrPerQtl, crop.basePriceInrPerQtl * 0.94);
  const blended = lockFrac * contractPrice + (1 - lockFrac) * Math.max(crop.floorPriceInrPerQtl * 0.65, marketPrice);
  return Math.round(blended);
}

function profitPerAcre(crop: CropGameSpec, clearedPrice: number, soilPh = 6.7): number {
  const phMatch = soilPh >= crop.optimalPh[0] && soilPh <= crop.optimalPh[1] ? 1.0 : 0.92;
  const effectiveYield = crop.yieldQtlPerAcre * crop.agronomicFit * phMatch;
  return Math.round(effectiveYield * clearedPrice - crop.costInrPerAcre);
}

function projectToSimplex(weights: number[]): number[] {
  const sorted = [...weights].sort((a, b) => b - a);
  let tmpsum = 0;
  let tmax = 0;
  for (let i = 0; i < sorted.length - 1; i++) {
    tmpsum += sorted[i];
    const t = (tmpsum - 1) / (i + 1);
    if (t >= sorted[i + 1]) {
      tmax = t;
      break;
    }
    if (i === sorted.length - 2) {
      tmax = (tmpsum + sorted[sorted.length - 1] - 1) / sorted.length;
    }
  }
  if (sorted.length === 1) return [1];
  const res = weights.map((w) => Math.max(0, w - tmax));
  const sum = res.reduce((a, b) => a + b, 0);
  return sum > 0 ? res.map((r) => r / sum) : weights.map(() => 1 / weights.length);
}

/**
 * Solves Wardrop / Congestion Game Nash Equilibrium (each grower ignores externality on neighbors)
 * AND Stackelberg Social-Welfare Optimum (platform internalizes marginal price-drop externality dP/dA).
 */
export function solveClusterGameEquilibrium(rawInput: Partial<EquilibriumInput>): GameTheoryEquilibriumResult {
  const input: EquilibriumInput = {
    hubName: rawInput.hubName || 'Palamaner / Madanapalle',
    season: (rawInput.season || 'kharif').toLowerCase(),
    totalClusterAcres: clamp(Number(rawInput.totalClusterAcres || 600), 100, 10000),
    farmerCount: clamp(Number(rawInput.farmerCount || 280), 20, 5000),
    coldChambersActive: clamp(Number(rawInput.coldChambersActive ?? 2), 0, 15),
    staggeredWeeks: (rawInput.staggeredWeeks === 1 || rawInput.staggeredWeeks === 2 ? rawInput.staggeredWeeks : 3),
    b2bForwardLockPct: clamp(Number(rawInput.b2bForwardLockPct ?? 30), 0, 65),
    processingDiversionPct: clamp(Number(rawInput.processingDiversionPct ?? 18), 0, 35),
    soilPh: clamp(Number(rawInput.soilPh ?? 6.7), 4.5, 8.8),
  };

  const seasonCrops = GAME_CROP_CATALOG.filter(
    (c) => c.seasons.includes(input.season) || c.seasons.includes('perennial')
  );
  const rawPool = seasonCrops.length >= 3 ? seasonCrops : GAME_CROP_CATALOG;
  const hq = input.hubName.toLowerCase();
  // Hub-specific agronomic fit multiplier so different Indian agri-belts shift optimal equilibrium mix
  const pool = rawPool.map((c) => {
    let hubBoost = 1.0;
    if (hq.includes('guntur') && ['chilli', 'cotton', 'maize'].includes(c.cropId)) hubBoost = 1.12;
    else if ((hq.includes('karnal') || hq.includes('punjab')) && ['paddy', 'maize'].includes(c.cropId)) hubBoost = 1.16;
    else if ((hq.includes('nashik') || hq.includes('lasalgaon')) && ['tomato', 'mango'].includes(c.cropId)) hubBoost = 1.1;
    else if ((hq.includes('jorhat') || hq.includes('assam')) && ['chilli', 'paddy', 'banana'].includes(c.cropId)) hubBoost = 1.1;
    else if ((hq.includes('palamaner') || hq.includes('madanapalle')) && ['tomato', 'mango', 'groundnut'].includes(c.cropId)) hubBoost = 1.06;
    return {
      ...c,
      agronomicFit: clamp(Number((c.agronomicFit * hubBoost).toFixed(3)), 0.7, 1.05),
    };
  });
  const k = pool.length;

  // Baseline Naive capacity (no cold chain boost, 1 synchronous harvest dump, 0 forward contracts)
  const naiveCaps = pool.map((c) => c.localSafeAcres);
  // RICE Stackelberg effective capacity: staggering * cold buffer * processing diversion
  const staggerFactor = input.staggeredWeeks === 3 ? 1.72 : input.staggeredWeeks === 2 ? 1.35 : 1.0;
  const procFactor = 1 + (input.processingDiversionPct / 100) * 0.9;
  const riceCaps = pool.map((c) => {
    const coldBoost =
      c.category === 'Perishable' || c.category === 'Orchard'
        ? 1 + Math.min(1.1, input.coldChambersActive * 0.14 * (c.coldBufferMultiplier - 1 + 0.35))
        : 1 + Math.min(0.25, input.coldChambersActive * 0.03);
    return Math.round(c.localSafeAcres * staggerFactor * coldBoost * procFactor);
  });

  // 1. Naive AI Herding: ranks crops on single-plot standalone margin (ignores regional acres!) -> 78% jump to #1, 14% #2, 8% #3
  const standaloneMargins = pool
    .map((c, idx) => ({
      idx,
      margin: profitPerAcre(c, c.basePriceInrPerQtl, input.soilPh),
    }))
    .sort((a, b) => b.margin - a.margin);

  const naiveShares = new Array(k).fill(0.01);
  if (standaloneMargins[0]) naiveShares[standaloneMargins[0].idx] = 0.78;
  if (standaloneMargins[1]) naiveShares[standaloneMargins[1].idx] = 0.13;
  if (standaloneMargins[2]) naiveShares[standaloneMargins[2].idx] = 0.06;
  const naiveSum = naiveShares.reduce((a, b) => a + b, 0);
  const normNaive = naiveShares.map((s) => s / naiveSum);

  // 2. Pure Selfish Wardrop-Nash Equilibrium (Projected Replicator / Best-Response against naive local caps + half stagger)
  // Growers switch crops until marginal private profits equalize across active crops: pi_i(x) == lambda
  let xNash = new Array(k).fill(1 / k);
  const nashCaps = pool.map((c, i) => Math.round((naiveCaps[i] + riceCaps[i]) * 0.55));
  const iterations = 320;
  for (let iter = 0; iter < iterations; iter++) {
    const step = 0.22 / Math.sqrt(iter * 0.2 + 1);
    const payoffs = pool.map((c, i) => {
      const acres = xNash[i] * input.totalClusterAcres;
      const p = computeClearedPrice(c, acres, nashCaps[i], Math.min(10, input.b2bForwardLockPct * 0.25));
      return profitPerAcre(c, p, input.soilPh) / 100000; // normalize to lakhs
    });
    const avgPayoff = payoffs.reduce((acc, p, i) => acc + p * xNash[i], 0);
    const next = xNash.map((xi, i) => Math.max(0.01, xi + step * (payoffs[i] - avgPayoff)));
    xNash = projectToSimplex(next);
  }

  // 3. RICE Stackelberg Cooperative Optimum (Social Welfare Maximization: max sum A_i * pi_i(A_i))
  // Uses finite-difference marginal social return d(A_i * pi_i(A_i)) / dA_i (internalizing neighbor price-crash externality)
  let xStack = new Array(k).fill(1 / k);
  for (let iter = 0; iter < iterations; iter++) {
    const step = 0.24 / Math.sqrt(iter * 0.2 + 1);
    const marginalWelfare = pool.map((c, i) => {
      const acres = xStack[i] * input.totalClusterAcres;
      const eps = Math.max(2, input.totalClusterAcres * 0.005);
      const p0 = computeClearedPrice(c, acres, riceCaps[i], input.b2bForwardLockPct);
      const p1 = computeClearedPrice(c, acres + eps, riceCaps[i], input.b2bForwardLockPct);
      const w0 = acres * profitPerAcre(c, p0, input.soilPh);
      const w1 = (acres + eps) * profitPerAcre(c, p1, input.soilPh);
      // Concave portfolio diversification + soil-nitrogen legume & staple hedge value
      const diversityBonus = c.category === 'Oilseed/Pulse' ? 14000 : c.category === 'Staple/Cereal' ? 6000 : 0;
      return ((w1 - w0) / eps + diversityBonus) / 100000;
    });
    const avgW = marginalWelfare.reduce((acc, w, i) => acc + w * xStack[i], 0);
    const next = xStack.map((xi, i) => Math.max(0.02, xi + step * (marginalWelfare[i] - avgW)));
    xStack = projectToSimplex(next);
  }

  // Best Nash outside option if a grower deviates outside RICE cooperative B2B + cold priority
  const bestOutsideNashProf = Math.max(
    ...pool.map((c, j) => {
      const wa = Math.round(xNash[j] * input.totalClusterAcres);
      const wp = computeClearedPrice(c, wa + 5, nashCaps[j], 0);
      return profitPerAcre(c, wp, input.soilPh);
    })
  );

  // Build rows with Incentive Compatibility check (does a farmer gain by breaking quota to open-mandi Nash?)
  const rows: CropEquilibriumRow[] = pool.map((c, i) => {
    const nAcres = Math.round(normNaive[i] * input.totalClusterAcres);
    const wAcres = Math.round(xNash[i] * input.totalClusterAcres);
    const sAcres = Math.round(xStack[i] * input.totalClusterAcres);

    const nPrice = computeClearedPrice(c, nAcres, naiveCaps[i], 0);
    const wPrice = computeClearedPrice(c, wAcres, nashCaps[i], Math.min(10, input.b2bForwardLockPct * 0.25));
    const sPrice = computeClearedPrice(c, sAcres, riceCaps[i], input.b2bForwardLockPct);

    const nProf = profitPerAcre(c, nPrice, input.soilPh);
    const wProf = profitPerAcre(c, wPrice, input.soilPh);
    const sProf = profitPerAcre(c, sPrice, input.soilPh);

    // Deviating forfeits FPO B2B floor + cold-chamber slot -> faces crowded open-mandi Nash benchmark
    const defectGap = Math.max(0, bestOutsideNashProf - sProf);
    // Shapley / FPO Cooperative Surplus Dividend scales with B2B forward lock & cold chambers
    const mechanismCoverage = clamp(0.45 + input.b2bForwardLockPct / 45 + input.coldChambersActive * 0.08, 0.45, 1.05);
    const transfer = defectGap > 0 ? Math.round(defectGap * mechanismCoverage) : 0;

    const w0Share = input.staggeredWeeks === 1 ? 100 : input.staggeredWeeks === 2 ? 52 : 34;
    const w1Share = input.staggeredWeeks === 1 ? 0 : input.staggeredWeeks === 2 ? 48 : 34;
    const w2Share = input.staggeredWeeks === 1 ? 0 : input.staggeredWeeks === 2 ? 0 : 32;

    return {
      cropId: c.cropId,
      name: c.name,
      category: c.category,
      naiveSharePct: Number((normNaive[i] * 100).toFixed(1)),
      nashSharePct: Number((xNash[i] * 100).toFixed(1)),
      stackelbergSharePct: Number((xStack[i] * 100).toFixed(1)),
      naiveAcres: nAcres,
      nashAcres: wAcres,
      stackelbergAcres: sAcres,
      effectiveCapacityAcres: riceCaps[i],
      naiveExpectedPriceInrQtl: nPrice,
      nashExpectedPriceInrQtl: wPrice,
      stackelbergExpectedPriceInrQtl: sPrice,
      naiveNetProfitPerAcreInr: nProf,
      nashNetProfitPerAcreInr: wProf,
      stackelbergNetProfitPerAcreInr: sProf,
      staggerSplit: {
        W0_Early: Math.round((sAcres * w0Share) / 100),
        W1_Mid: Math.round((sAcres * w1Share) / 100),
        W2_Late: Math.max(0, sAcres - Math.round((sAcres * w0Share) / 100) - Math.round((sAcres * w1Share) / 100)),
      },
      incentiveCompatibleTransferInrAcre: transfer,
      defectIncentiveInrAcre: defectGap,
      isNashStable: sProf + transfer >= bestOutsideNashProf,
    };
  });

  const naiveTotalInr = rows.reduce((s, r) => s + r.naiveAcres * r.naiveNetProfitPerAcreInr, 0);
  const nashTotalInr = rows.reduce((s, r) => s + r.nashAcres * r.nashNetProfitPerAcreInr, 0);
  const stackTotalInr = rows.reduce((s, r) => s + r.stackelbergAcres * r.stackelbergNetProfitPerAcreInr, 0);

  const herfindahlNaive = Math.round(rows.reduce((s, r) => s + r.naiveSharePct * r.naiveSharePct, 0));
  const herfindahlStackelberg = Math.round(rows.reduce((s, r) => s + r.stackelbergSharePct * r.stackelbergSharePct, 0));
  const icCount = rows.filter((r) => r.isNashStable).length;

  // Cobweb 8-Season Oscillation Trajectory (Highest price-elasticity crop vs RICE Damped Equilibrium)
  const hero = [...pool].sort((a, b) => b.priceElasticity - a.priceElasticity)[0] || pool[0];
  const cobwebTrajectory: CobwebSeasonPoint[] = [];
  let prevNaivePrice = hero.basePriceInrPerQtl * 1.18;
  let prevRicePrice = hero.basePriceInrPerQtl * 1.02;
  for (let t = 1; t <= 8; t++) {
    // Naive farmers over-plant proportionally to last season's price
    const naiveRatio = clamp(Math.pow(prevNaivePrice / hero.basePriceInrPerQtl, 1.38), 0.45, 2.35);
    const naiveP = computeClearedPrice(hero, hero.localSafeAcres * naiveRatio, hero.localSafeAcres, 0);

    // RICE limits acreage via cluster intent cap + staggered cold buffer
    const riceRow = rows.find((r) => r.cropId === hero.cropId) || rows[0];
    const targetRatio = clamp(riceRow.stackelbergAcres / Math.max(1, riceRow.effectiveCapacityAcres), 0.65, 1.05);
    const riceRatio = Number((targetRatio + (prevRicePrice / hero.basePriceInrPerQtl - 1) * 0.08).toFixed(2));
    const riceP = computeClearedPrice(
      hero,
      riceRow.effectiveCapacityAcres * riceRatio,
      riceRow.effectiveCapacityAcres,
      input.b2bForwardLockPct
    );

    cobwebTrajectory.push({
      seasonIndex: t,
      label: `S${t}`,
      naiveTomatoSupplyRatio: Number((naiveRatio * 100).toFixed(0)),
      naiveTomatoPriceInrQtl: naiveP,
      riceSupplyRatio: Number((riceRatio * 100).toFixed(0)),
      ricePriceInrQtl: riceP,
    });
    prevNaivePrice = naiveP;
    prevRicePrice = riceP;
  }

  // 2x2 Strategic Payoff Matrix (Representative Grower vs Cluster Rest-of-Block)
  const tomatoRow = rows.find((r) => r.cropId === 'tomato') || rows[0];
  const altRow = rows.find((r) => r.cropId === 'groundnut') || rows[1] || rows[0];
  const soloTomatoProf = profitPerAcre(
    hero,
    computeClearedPrice(hero, tomatoRow.effectiveCapacityAcres * 0.55, tomatoRow.effectiveCapacityAcres, input.b2bForwardLockPct),
    input.soilPh
  );
  const glutTomatoProf = tomatoRow.naiveNetProfitPerAcreInr;
  const coopMixProf = Math.round((tomatoRow.stackelbergNetProfitPerAcreInr + altRow.stackelbergNetProfitPerAcreInr) * 0.52);

  const payoffMatrix2x2: TwoByTwoPayoffCell[][] = [
    [
      {
        rowLabel: 'Farmer: Herd High-Margin (100% Tomato)',
        colLabel: 'Block: Herd High-Margin',
        farmerAPayoffInr: glutTomatoProf,
        clusterNeighborsPayoffInr: glutTomatoProf,
        pricePerQtl: tomatoRow.naiveExpectedPriceInrQtl,
        equilibriumTag: 'Herd Trap (Bad)',
      },
      {
        rowLabel: 'Farmer: Herd High-Margin (100% Tomato)',
        colLabel: 'Block: RICE Mixed Portfolio',
        farmerAPayoffInr: soloTomatoProf,
        clusterNeighborsPayoffInr: altRow.stackelbergNetProfitPerAcreInr,
        pricePerQtl: hero.basePriceInrPerQtl,
      },
    ],
    [
      {
        rowLabel: 'Farmer: RICE Quota Mix (Diversify + Cold)',
        colLabel: 'Block: Herd High-Margin',
        farmerAPayoffInr: altRow.stackelbergNetProfitPerAcreInr,
        clusterNeighborsPayoffInr: glutTomatoProf,
        pricePerQtl: altRow.stackelbergExpectedPriceInrQtl,
        equilibriumTag: 'Symmetric Mixed Nash',
      },
      {
        rowLabel: 'Farmer: RICE Quota Mix (Diversify + Cold)',
        colLabel: 'Block: RICE Mixed Portfolio',
        farmerAPayoffInr: coopMixProf,
        clusterNeighborsPayoffInr: coopMixProf,
        pricePerQtl: tomatoRow.stackelbergExpectedPriceInrQtl,
        equilibriumTag: 'RICE Stackelberg Pareto',
      },
    ],
  ];

  // Snapshot live cluster ledger saturation from hydrated runtime store
  const { intents, activeChambers } = readRuntimeClusterIntents(input.hubName, input.season);
  const liveStoreSaturation = pool.map((c, idx) => {
    const matched = intents.filter((it) => it.cropId === c.cropId);
    const committedAcres = matched.reduce((s, x) => s + x.committedAcres, 0);
    const b2bContractAcres = matched.reduce((s, x) => s + x.b2bContractAcres, 0);
    const cap = riceCaps[idx];
    const satPct = Math.round((committedAcres / Math.max(1, cap)) * 100);
    const excess = Math.max(0, (committedAcres - b2bContractAcres * 0.8) / Math.max(1, cap) - 0.78);
    const penaltyFactor = Number(clamp(1 - excess * c.priceElasticity * 0.42, 0.35, 1.05).toFixed(3));
    return {
      cropId: c.cropId,
      committedAcres,
      b2bContractAcres,
      safeCapAcres: cap + activeChambers * 0,
      saturationPct: satPct,
      congestionPenaltyFactor: penaltyFactor,
    };
  });

  const poa = nashTotalInr > 0 ? Number((stackTotalInr / nashTotalInr).toFixed(2)) : 1.18;
  const upliftPct =
    naiveTotalInr > 0
      ? Number((((stackTotalInr - naiveTotalInr) / Math.abs(naiveTotalInr)) * 100).toFixed(1))
      : stackTotalInr > naiveTotalInr
      ? 145.0
      : 0;

  return {
    input,
    cobwebCropName: hero.name,
    crops: rows,
    summary: {
      naiveClusterProfitInrCr: Number((naiveTotalInr / 1e7).toFixed(2)),
      nashClusterProfitInrCr: Number((nashTotalInr / 1e7).toFixed(2)),
      stackelbergClusterProfitInrCr: Number((stackTotalInr / 1e7).toFixed(2)),
      naiveAvgFarmerIncomeInr: Math.round(naiveTotalInr / input.farmerCount),
      nashAvgFarmerIncomeInr: Math.round(nashTotalInr / input.farmerCount),
      stackelbergAvgFarmerIncomeInr: Math.round(stackTotalInr / input.farmerCount),
      priceOfAnarchy: poa,
      antiGlutUpliftPct: upliftPct,
      herfindahlNaive,
      herfindahlStackelberg,
      incentiveCompatiblePct: Math.round((icCount / rows.length) * 100),
      solverIterations: iterations,
    },
    cobwebTrajectory,
    payoffMatrix2x2,
    liveStoreSaturation,
  };
}

/**
 * Lightweight live congestion multiplier consumed quietly by `toolRecommendCrop`
 * so farmers receive anti-glut diversified scores without exposing internal war-room telemetry.
 */
export function getClusterCongestionAdjustments(location: string, season: string) {
  const { intents, activeChambers } = readRuntimeClusterIntents(location, season);
  const coldCapacityBonus = 1 + Math.min(0.6, activeChambers * 0.08);
  const map: Record<string, { committedAcres: number; safeCapAcres: number; congestionMultiplier: number; recommendedWindow: string }> = {};

  for (const crop of GAME_CROP_CATALOG) {
    const matched = intents.filter((i) => i.cropId === crop.cropId);
    const committed = matched.reduce((s, x) => s + x.committedAcres, 0);
    const contracted = matched.reduce((s, x) => s + x.b2bContractAcres, 0);
    const safeCap = Math.round(crop.localSafeAcres * coldCapacityBonus);
    const uncoveredCommitted = Math.max(0, committed - contracted * 0.85);
    const loadRatio = uncoveredCommitted / Math.max(1, safeCap);
    // Above 75% regional load, smoothly penalize score so farmer #121+ pivots cleanly
    const penalty = loadRatio > 0.75 ? (loadRatio - 0.75) * crop.priceElasticity * 18 : 0;
    const congestionMultiplier = Number(clamp(1 - penalty / 100, 0.55, 1.04).toFixed(3));

    // Pick least-crowded stagger window
    const byWin = { W0_Early: 0, W1_Mid: 0, W2_Late: 0 };
    for (const m of matched) {
      byWin[m.harvestWindow] = (byWin[m.harvestWindow] || 0) + m.committedAcres;
    }
    const bestWin = Object.entries(byWin).sort((a, b) => a[1] - b[1])[0]?.[0] || 'W2_Late';
    map[crop.cropId] = {
      committedAcres: committed,
      safeCapAcres: safeCap,
      congestionMultiplier,
      recommendedWindow: bestWin,
    };
  }
  return map;
}
