/**
 * Deterministic Multi-Physics & Stochastic Farm Engineering Simulators
 * Wired end-to-end into RICE MCP (68 tools) and /api/simulations/run + /digital-twin + #platform.
 * Every engine uses reproducible seeded Mulberry32 PRNGs and standard physical constants (ASTM/ASABE/IPCC/Verra).
 */

function seededRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussianPair(rng: () => number): number {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));
}

export interface ColdChainThermalResult {
  crop: string;
  massKg: number;
  fieldTempC: number;
  targetTempC: number;
  ambientTempC: number;
  solarArrayKwp: number;
  pcmHoldoverHours: number;
  pulldownHours: number;
  totalThermalLoadKwh: number;
  compressorElectricalKwhDay: number;
  ambientSpoilagePct: number;
  coldRoomSpoilagePct: number;
  shelfLifeMultiplier: number;
  hourlyCurve: Array<{
    hour: number;
    coreTempC: number;
    ambientTempC: number;
    solarGenKw: number;
    pcmSocPct: number;
  }>;
}

export function simulateColdChainThermal(params: {
  crop?: string;
  lotQuintals?: number;
  fieldTempC?: number;
  targetTempC?: number;
  solarArrayKwp?: number;
  pcmBankKwh?: number;
}): ColdChainThermalResult {
  const crop = String(params.crop || 'Tomato (Hybrid)').trim();
  const qtl = clamp(Number(params.lotQuintals ?? 80), 5, 1000);
  const massKg = Math.round(qtl * 100);
  const fieldTempC = clamp(Number(params.fieldTempC ?? 36), 18, 48);
  const lc = crop.toLowerCase();
  const defaultTarget = /onion|garlic/.test(lc) ? 2.0 : /mango|banana/.test(lc) ? 13.0 : /paddy|chilli|turmeric|grain/.test(lc) ? 15.0 : 12.0;
  const targetTempC = clamp(Number(params.targetTempC ?? defaultTarget), 1.0, 20.0);
  const solarArrayKwp = clamp(Number(params.solarArrayKwp ?? 12), 3, 60);
  const pcmBankKwh = clamp(Number(params.pcmBankKwh ?? 28), 8, 150);

  // Crop specific heat (~3.85 kJ/kg-K high moisture produce, 1.8 kJ/kg-K dry grains) & respiration W/tonne
  const isDry = /paddy|rice|wheat|chilli|turmeric|groundnut|soy/.test(lc);
  const cpKjKgK = isDry ? 1.85 : 3.92;
  const respirationWattsPerTonne = isDry ? 18 : 115;

  const deltaT = Math.max(2, fieldTempC - targetTempC);
  // Q = m * Cp * deltaT (kJ -> kWh = / 3600) + chamber wall conduction + door infiltration (~18%)
  const sensiblePulldownKwh = (massKg * cpKjKgK * deltaT) / 3600;
  const respDailyKwh = ((massKg / 1000) * respirationWattsPerTonne * 24) / 1000;
  const totalThermalLoadKwh = Number(((sensiblePulldownKwh + respDailyKwh) * 1.18).toFixed(2));
  const cop = 2.65; // DC inverter solar cold room COP
  const compressorElectricalKwhDay = Number((totalThermalLoadKwh / cop).toFixed(2));

  // Holdover hours on PCM ice-bank without grid/sun
  const steadyMaintenanceKwTh = (respDailyKwh * 1.18) / 24 + 0.42;
  const pcmHoldoverHours = Number((pcmBankKwh / Math.max(0.4, steadyMaintenanceKwTh)).toFixed(1));
  const coolingRateCPerHr = Math.min(4.2, Math.max(0.9, (solarArrayKwp * cop * 0.72) / Math.max(1.2, (massKg * cpKjKgK) / 3600)));
  const pulldownHours = Number((deltaT / coolingRateCPerHr).toFixed(1));

  // Arrhenius Q10 (~2.2x per 10°C drop) shelf-life extension & spoilage mitigation
  const shelfLifeMultiplier = Number(Math.pow(2.15, deltaT / 10).toFixed(1));
  const ambientSpoilagePct = isDry ? 8 : 22;
  const coldRoomSpoilagePct = isDry ? 2 : 4;

  const hourlyCurve: ColdChainThermalResult['hourlyCurve'] = [];
  let currentCore = fieldTempC;
  let pcmSoc = 88;
  for (let hr = 0; hr <= 24; hr++) {
    const sunBell = Math.max(0, Math.sin(((hr - 6) / 12) * Math.PI));
    const solarGenKw = hr >= 6 && hr <= 18 ? Number((solarArrayKwp * 0.84 * sunBell).toFixed(2)) : 0;
    const ambientT = Number((fieldTempC - 6 + 6 * Math.sin(((hr - 8) / 14) * Math.PI)).toFixed(1));
    if (hr > 0) {
      const pull = (currentCore - targetTempC) * (1 - Math.exp(-0.28 * (solarArrayKwp / 10)));
      currentCore = Math.max(targetTempC, currentCore - Math.max(0.25, pull));
      const drawKw = compressorElectricalKwhDay / 24 + (hr <= pulldownHours ? 1.1 : 0);
      pcmSoc = clamp(pcmSoc + (solarGenKw - drawKw) * 2.8, 18, 100);
    }
    hourlyCurve.push({
      hour: hr,
      coreTempC: Number(currentCore.toFixed(1)),
      ambientTempC: ambientT,
      solarGenKw,
      pcmSocPct: Math.round(pcmSoc),
    });
  }

  return {
    crop,
    massKg,
    fieldTempC,
    targetTempC,
    ambientTempC: fieldTempC,
    solarArrayKwp,
    pcmHoldoverHours,
    pulldownHours,
    totalThermalLoadKwh,
    compressorElectricalKwhDay,
    ambientSpoilagePct,
    coldRoomSpoilagePct,
    shelfLifeMultiplier,
    hourlyCurve,
  };
}

export interface DripHydraulicsSolarResult {
  acres: number;
  borewellDepthM: number;
  lateralLengthM: number;
  waterTdsPpm: number;
  flowRateLph: number;
  frictionLossM: number;
  totalDynamicHeadM: number;
  pumpShaftKw: number;
  recommendedSolarPumpHp: number;
  recommendedPvKwp: number;
  emissionUniformityPct: number;
  cloggingRisk: 'LOW' | 'MODERATE' | 'HIGH';
  acidFlushScheduleDays: number;
  dieselSavedPerSeasonInr: number;
  lateralPressureProfile: Array<{
    distancePct: number;
    distanceM: number;
    pressureBar: number;
    emitterFlowLph: number;
  }>;
}

export function simulateDripHydraulicsSolar(params: {
  acres?: number;
  borewellDepthM?: number;
  lateralLengthM?: number;
  waterTdsPpm?: number;
  emitterLph?: number;
}): DripHydraulicsSolarResult {
  const acres = clamp(Number(params.acres ?? 2.4), 0.5, 50);
  const borewellDepthM = clamp(Number(params.borewellDepthM ?? 32), 5, 160);
  const lateralLengthM = clamp(Number(params.lateralLengthM ?? 95), 25, 220);
  const waterTdsPpm = clamp(Number(params.waterTdsPpm ?? 680), 120, 3200);
  const emitterLph = clamp(Number(params.emitterLph ?? 2.0), 1.0, 8.0);

  // Typical row spacing 1.2m, emitter spacing 0.4m -> ~8,400 emitters / hectare (~3,400 / acre)
  const emittersTotal = Math.round(acres * 3400);
  const flowRateLph = Math.round(emittersTotal * emitterLph);
  const flowM3Sec = flowRateLph / 3_600_000;

  // Hazen-Williams approximation across 16mm PE laterals (C=145) + submain manifold loss
  const lateralVelocityFactor = Math.pow(lateralLengthM / 80, 1.85) * Math.pow(emitterLph / 2, 1.85);
  const frictionLossM = Number((4.8 * lateralVelocityFactor + 3.2).toFixed(2));
  const emitterOperatingHeadM = 12.0; // ~1.2 bar nominal drip operating head
  const totalDynamicHeadM = Number((borewellDepthM + emitterOperatingHeadM + frictionLossM).toFixed(1));

  // Hydraulic power P = rho * g * Q * H / eta (pump eff ~0.58)
  const pumpEff = 0.58;
  const pumpShaftKw = Number(((9.81 * flowM3Sec * 1000 * totalDynamicHeadM) / (1000 * pumpEff)).toFixed(2));
  const recommendedSolarPumpHp = Math.max(2, Math.ceil((pumpShaftKw * 1.341) / 1.5) * 1.5);
  const recommendedPvKwp = Number((recommendedSolarPumpHp * 0.95).toFixed(1));

  const cloggingRisk: 'LOW' | 'MODERATE' | 'HIGH' =
    waterTdsPpm >= 1400 ? 'HIGH' : waterTdsPpm >= 750 ? 'MODERATE' : 'LOW';
  const acidFlushScheduleDays = cloggingRisk === 'HIGH' ? 14 : cloggingRisk === 'MODERATE' ? 30 : 60;
  const baseEu = 95.5 - frictionLossM * 0.65 - (cloggingRisk === 'HIGH' ? 6.5 : cloggingRisk === 'MODERATE' ? 2.5 : 0);
  const emissionUniformityPct = Number(clamp(baseEu, 68, 96).toFixed(1));

  // Diesel equivalent (~45 irrigation hrs/acre/season * 1.4L/hr * ₹94/L) avoided via solar DC pump
  const dieselSavedPerSeasonInr = Math.round(acres * 45 * 1.4 * 94);

  const lateralPressureProfile: DripHydraulicsSolarResult['lateralPressureProfile'] = [];
  for (let pct = 0; pct <= 100; pct += 20) {
    const frac = pct / 100;
    const dropBar = (frictionLossM / 10.2) * Math.pow(frac, 1.85) * 0.62;
    const pressureBar = Number(Math.max(0.55, 1.35 - dropBar).toFixed(2));
    const emitterFlowLph = Number((emitterLph * Math.sqrt(pressureBar / 1.2)).toFixed(2));
    lateralPressureProfile.push({
      distancePct: pct,
      distanceM: Math.round(lateralLengthM * frac),
      pressureBar,
      emitterFlowLph,
    });
  }

  return {
    acres,
    borewellDepthM,
    lateralLengthM,
    waterTdsPpm,
    flowRateLph,
    frictionLossM,
    totalDynamicHeadM,
    pumpShaftKw,
    recommendedSolarPumpHp,
    recommendedPvKwp,
    emissionUniformityPct,
    cloggingRisk,
    acidFlushScheduleDays,
    dieselSavedPerSeasonInr,
    lateralPressureProfile,
  };
}

export interface CarbonMonteCarloResult {
  acres: number;
  iterations: number;
  baselineSocPct: number;
  carbonPriceUsdPerTonne: number;
  verraBufferPct: number;
  p10NetTco2Yr: number;
  p50NetTco2Yr: number;
  p90NetTco2Yr: number;
  expectedAnnualPayoutInr: number;
  fiveYearCumulativeTco2P50: number;
  fiveYearNetPayoutInr: number;
  yearlyTrajectory: Array<{
    year: string;
    p10: number;
    p50: number;
    p90: number;
    revenueP50Inr: number;
  }>;
}

export function simulateSoilCarbonMonteCarlo(params: {
  acres?: number;
  baselineSocPct?: number;
  practiceTier?: 'bio_npk_mulch' | 'agrivoltaics_zero_till';
  carbonPriceUsd?: number;
  seed?: number;
}): CarbonMonteCarloResult {
  const acres = clamp(Number(params.acres ?? 10), 0.5, 5000);
  const hectares = acres * 0.4047;
  const baselineSocPct = clamp(Number(params.baselineSocPct ?? 0.42), 0.15, 1.8);
  const tier = params.practiceTier || 'agrivoltaics_zero_till';
  const carbonPriceUsdPerTonne = clamp(Number(params.carbonPriceUsd ?? 22), 8, 80);
  const inrPerUsd = 85.5;
  const verraBufferPct = 15; // Verra VM0042 pooled permanence risk buffer
  const iterations = 120;
  const rng = seededRng(Number(params.seed ?? 4201));

  // Mean annual SOC accrual (tCO2e/ha/yr) + avoided synthetic-urea N2O (IPCC Tier-1 EF1=0.01 * GWP273)
  const baseSocRateHa = tier === 'agrivoltaics_zero_till' ? 2.45 : 1.75;
  const socSaturationBonus = baselineSocPct < 0.55 ? 1.18 : 0.96; // depleted red/loam soils sequester faster initially
  const n2oAvoidedTco2Ha = tier === 'agrivoltaics_zero_till' ? 0.72 : 0.54;

  const yearSamples: number[][] = [[], [], [], [], []];
  const annualTotals: number[] = [];

  for (let i = 0; i < iterations; i++) {
    let cum5 = 0;
    const climateNoise = 1 + gaussianPair(rng) * 0.12;
    const bioVariance = 1 + gaussianPair(rng) * 0.09;
    for (let y = 0; y < 5; y++) {
      const decay = 1 - y * 0.04; // mild saturation gradient over 5 yrs
      const rawTco2Yr =
        hectares *
        ((baseSocRateHa * socSaturationBonus * decay * climateNoise * bioVariance) + n2oAvoidedTco2Ha);
      const netVerraYr = Math.max(0.1, rawTco2Yr * (1 - verraBufferPct / 100));
      cum5 += netVerraYr;
      yearSamples[y].push(cum5);
      if (y === 0) annualTotals.push(netVerraYr);
    }
  }

  const quantile = (arr: number[], q: number) => {
    const sorted = [...arr].sort((a, b) => a - b);
    const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor(q * (sorted.length - 1))));
    return Number(sorted[idx].toFixed(2));
  };

  const p10NetTco2Yr = quantile(annualTotals, 0.1);
  const p50NetTco2Yr = quantile(annualTotals, 0.5);
  const p90NetTco2Yr = quantile(annualTotals, 0.9);
  const expectedAnnualPayoutInr = Math.round(p50NetTco2Yr * carbonPriceUsdPerTonne * inrPerUsd);

  const yearlyTrajectory = yearSamples.map((arr, idx) => {
    const p50 = quantile(arr, 0.5);
    return {
      year: `Year ${idx + 1}`,
      p10: quantile(arr, 0.1),
      p50,
      p90: quantile(arr, 0.9),
      revenueP50Inr: Math.round(p50 * carbonPriceUsdPerTonne * inrPerUsd),
    };
  });

  return {
    acres,
    iterations,
    baselineSocPct,
    carbonPriceUsdPerTonne,
    verraBufferPct,
    p10NetTco2Yr,
    p50NetTco2Yr,
    p90NetTco2Yr,
    expectedAnnualPayoutInr,
    fiveYearCumulativeTco2P50: yearlyTrajectory[4].p50,
    fiveYearNetPayoutInr: yearlyTrajectory[4].revenueP50Inr,
    yearlyTrajectory,
  };
}

export interface MandiArbitrageMonteCarloResult {
  crop: string;
  lotQuintals: number;
  spotPricePerQ: number;
  volatilityPct: number;
  pathsSimulated: number;
  optimalHoldDay: number;
  spotNetDay0Inr: number;
  expectedBestColdHoldNetInr: number;
  collarProtectedNetInr: number;
  var95DownsideColdNetInr: number;
  recommendedAction: string;
  horizonCurve: Array<{
    day: number;
    meanPricePerQ: number;
    p10PricePerQ: number;
    p90PricePerQ: number;
    coldHoldNetInr: number;
    spotDecliningNetInr: number;
  }>;
}

export function simulateMandiArbitrageMonteCarlo(params: {
  crop?: string;
  lotQuintals?: number;
  spotPricePerQ?: number;
  volatilityPct?: number;
  seed?: number;
}): MandiArbitrageMonteCarloResult {
  const crop = String(params.crop || 'Tomato (Hybrid)').trim();
  const qtl = clamp(Number(params.lotQuintals ?? 120), 10, 5000);
  const spotPricePerQ = clamp(Number(params.spotPricePerQ ?? 2450), 400, 35000);
  const volatilityPct = clamp(Number(params.volatilityPct ?? 24), 5, 65);
  const pathsSimulated = 200;
  const rng = seededRng(Number(params.seed ?? 9012));

  // Mean-reverting Ornstein-Uhlenbeck harvest rebound (+18% seasonal rebound target above glut harvest trough)
  const targetEquilibrium = spotPricePerQ * 1.18;
  const kappa = 0.095;
  const dailySigma = (volatilityPct / 100) / Math.sqrt(30);

  const dayPrices: number[][] = Array.from({ length: 31 }, () => []);
  for (let p = 0; p < pathsSimulated; p++) {
    let price = spotPricePerQ;
    dayPrices[0].push(price);
    for (let d = 1; d <= 30; d++) {
      const shock = gaussianPair(rng) * dailySigma * price;
      price = Math.max(spotPricePerQ * 0.52, price + kappa * (targetEquilibrium - price) + shock);
      dayPrices[d].push(price);
    }
  }

  const quantile = (arr: number[], q: number) => {
    const s = [...arr].sort((a, b) => a - b);
    return s[Math.min(s.length - 1, Math.max(0, Math.floor(q * (s.length - 1))))];
  };

  let bestDay = 0;
  let bestMeanNet = -Infinity;
  let var95AtBest = 0;

  const horizonCurve: MandiArbitrageMonteCarloResult['horizonCurve'] = [];
  for (let d = 0; d <= 30; d += 2) {
    const prices = dayPrices[d];
    const meanP = prices.reduce((a, b) => a + b, 0) / prices.length;
    const p10P = quantile(prices, 0.1);
    const p90P = quantile(prices, 0.9);
    const p05P = quantile(prices, 0.05);

    const coldStorageFee = qtl * 3.1 * d; // ₹3.1/q/day solar cold opex
    const coldWeightFactor = Math.max(0.95, 1 - (d / 30) * 0.04); // <=4% cold shrinkage
    const ambientWeightFactor = Math.max(0.68, 1 - (d / 30) * 0.28); // heavy ambient rot if not cold-stored

    const coldHoldNetInr = Math.round(qtl * coldWeightFactor * meanP - coldStorageFee);
    const spotDecliningNetInr = Math.round(qtl * ambientWeightFactor * meanP);

    if (coldHoldNetInr > bestMeanNet) {
      bestMeanNet = coldHoldNetInr;
      bestDay = d;
      var95AtBest = Math.round(qtl * coldWeightFactor * p05P - coldStorageFee);
    }

    horizonCurve.push({
      day: d,
      meanPricePerQ: Math.round(meanP),
      p10PricePerQ: Math.round(p10P),
      p90PricePerQ: Math.round(p90P),
      coldHoldNetInr,
      spotDecliningNetInr,
    });
  }

  const spotNetDay0Inr = Math.round(qtl * spotPricePerQ * 0.96);
  const floorPerQ = Math.round(spotPricePerQ * 1.04);
  const bestMeanPrice = horizonCurve.find((h) => h.day === bestDay)?.meanPricePerQ ?? spotPricePerQ;
  const collarPrice = Math.max(floorPerQ, Math.round(floorPerQ + (bestMeanPrice - floorPerQ) * 0.65));
  const collarProtectedNetInr = Math.round(qtl * 0.96 * collarPrice - qtl * 3.1 * bestDay);

  return {
    crop,
    lotQuintals: qtl,
    spotPricePerQ,
    volatilityPct,
    pathsSimulated,
    optimalHoldDay: bestDay,
    spotNetDay0Inr,
    expectedBestColdHoldNetInr: bestMeanNet,
    collarProtectedNetInr,
    var95DownsideColdNetInr: var95AtBest,
    recommendedAction:
      bestDay >= 8
        ? `Store in 10km Solar Cold Hub for ~${bestDay} days (+70% TReDS/e-NWR Day-1 Cash); release via B2B Collar at target ₹${bestMeanPrice}/q.`
        : `Dispatch immediate B2B Direct QR / Collar floor (spread favors Day 0 exit).`,
    horizonCurve,
  };
}

export interface RegenerativeTransitionResult {
  hubName: string;
  state: string;
  crop: string;
  soilPh: number;
  initialSocPct: number;
  targetSocYr4Pct: number;
  bioNpkPct: number;
  dripAdoptionPct: number;
  year4ProfitIndex: number;
  year4ChemicalPct: number;
  organicCostAllocation: Array<{ name: string; value: number; color: string }>;
  conventionalCostAllocation: Array<{ name: string; value: number; color: string }>;
  transitionCurve: Array<{
    year: string;
    soilOcPct: number;
    chemicalPct: number;
    profitIndex: number;
  }>;
  soilBiologyRadar: Array<{
    metric: string;
    conventional: number;
    riceBio: number;
  }>;
}

export function simulateRegenerativeTransition(params: {
  hubName?: string;
  state?: string;
  crop?: string;
  soilPh?: number;
  initialSocPct?: number;
  bioNpkPct?: number;
  dripAdoptionPct?: number;
}): RegenerativeTransitionResult {
  const hubName = String(params.hubName || 'Palamaner (HQ Proving Ground)').trim();
  const state = String(params.state || 'Andhra Pradesh').trim();
  const crop = String(params.crop || 'Tomato (Hybrid)').trim();
  const soilPh = clamp(Number(params.soilPh ?? 6.6), 4.5, 9.2);
  const initialSocPct = clamp(Number(params.initialSocPct ?? 0.42), 0.18, 1.5);
  const bioNpkPct = clamp(Number(params.bioNpkPct ?? 85), 20, 100);
  const dripAdoptionPct = clamp(Number(params.dripAdoptionPct ?? 90), 20, 100);

  const phPenaltyFactor = Math.abs(soilPh - 6.6) > 1.2 ? 0.88 : 1.0;
  const bioBoost = (bioNpkPct / 100) * 0.68 + (dripAdoptionPct / 100) * 0.32;

  const transitionCurve = [0, 1, 2, 3, 4].map((yr) => {
    const progress = yr === 0 ? 0 : Math.pow(yr / 4, 0.82);
    const soc = Number((initialSocPct + progress * 0.52 * bioBoost * phPenaltyFactor).toFixed(2));
    const chem = Math.max(4, Math.round(100 - progress * (bioNpkPct * 0.94)));
    const profit = Math.round(100 + progress * (38 * bioBoost + 18 * (dripAdoptionPct / 100)));
    return {
      year: yr === 0 ? 'Baseline' : `Year ${yr}`,
      soilOcPct: soc,
      chemicalPct: chem,
      profitIndex: profit,
    };
  });

  const phBalanceScore = Math.round(Math.max(45, 94 - Math.abs(soilPh - 6.5) * 14));
  const soilBiologyRadar = [
    { metric: 'Organic Carbon', conventional: Math.round(initialSocPct * 92), riceBio: Math.min(96, Math.round(transitionCurve[4].soilOcPct * 95)) },
    { metric: 'Mycorrhizae', conventional: 28, riceBio: Math.round(48 + bioNpkPct * 0.42) },
    { metric: 'Water Holding', conventional: 44, riceBio: Math.round(52 + dripAdoptionPct * 0.36) },
    { metric: 'N-Fixation', conventional: 34, riceBio: Math.round(45 + bioNpkPct * 0.41) },
    { metric: 'pH Stability', conventional: Math.max(38, phBalanceScore - 26), riceBio: phBalanceScore },
    { metric: 'Earthworm Bio', conventional: 22, riceBio: Math.round(44 + bioNpkPct * 0.48) },
  ];

  const jeevPct = Math.round(20 + (bioNpkPct / 100) * 10);
  const dripPct = Math.round(16 + (dripAdoptionPct / 100) * 8);
  const seedPct = 20;
  const gradPct = 16;
  const ipmPct = Math.max(8, 100 - jeevPct - dripPct - seedPct - gradPct);

  return {
    hubName,
    state,
    crop,
    soilPh,
    initialSocPct,
    targetSocYr4Pct: transitionCurve[4].soilOcPct,
    bioNpkPct,
    dripAdoptionPct,
    year4ProfitIndex: transitionCurve[4].profitIndex,
    year4ChemicalPct: transitionCurve[4].chemicalPct,
    organicCostAllocation: [
      { name: 'Vermicompost & Jeevamrutham', value: jeevPct, color: '#0F5132' },
      { name: 'Drip & Mulch', value: dripPct, color: '#0284C7' },
      { name: 'Certified Heirloom Seeds', value: seedPct, color: '#10B981' },
      { name: 'Harvesting & Grading', value: gradPct, color: '#38BDF8' },
      { name: 'Bio-IPM & Traps', value: ipmPct, color: '#D97706' },
    ],
    conventionalCostAllocation: [
      { name: 'Synthetic Urea & DAP', value: 42, color: '#DC2626' },
      { name: 'Chemical Pesticides', value: 31, color: '#EA580C' },
      { name: 'Flood Water & Power', value: 15, color: '#64748B' },
      { name: 'Hybrid Seeds', value: 12, color: '#94A3B8' },
    ],
    transitionCurve,
    soilBiologyRadar,
  };
}

export interface RegionalValueChainRupeeResult {
  hubName: string;
  crop: string;
  categoryLabel: 'Horticulture Perishable' | 'Spice / Cash Crop' | 'MSP Cereal / Oilseed';
  modalPricePerQ: number;
  farmgateBeforePerQ: number;
  riceDirectNetPerQ: number;
  traditionalFarmerSharePct: number;
  riceFarmerSharePct: number;
  spoilageBenchmarkRows: Array<{
    crop: string;
    traditionalLoss: number;
    riceColdStore: number;
  }>;
  valueChainSplit: Array<{
    channel: string;
    farmerShare: number;
    spoilageLoss: number;
    middlemen: number;
    logistics: number;
  }>;
}

export function simulateRegionalValueChainRupee(params: {
  hubName?: string;
  crop?: string;
  modalPricePerQ?: number;
  coldAccessPct?: number;
}): RegionalValueChainRupeeResult {
  const hubName = String(params.hubName || 'Palamaner (HQ Proving Ground)').trim();
  const crop = String(params.crop || 'Tomato (Hybrid)').trim();
  const modalPricePerQ = clamp(Number(params.modalPricePerQ ?? 3120), 600, 250000);
  const coldAccessPct = clamp(Number(params.coldAccessPct ?? 92), 20, 100);
  const lc = crop.toLowerCase();

  const isGrainOrOilseed = /paddy|rice|wheat|soy|groundnut|maize|mustard|sugarcane/.test(lc);
  const isSpiceOrPlantation = /chilli|turmeric|cardamom|pepper|coffee|ginger|cotton|coconut|tea/.test(lc);
  const categoryLabel: RegionalValueChainRupeeResult['categoryLabel'] = isGrainOrOilseed
    ? 'MSP Cereal / Oilseed'
    : isSpiceOrPlantation
    ? 'Spice / Cash Crop'
    : 'Horticulture Perishable';

  const tradFarmerShare = isGrainOrOilseed ? 61 : isSpiceOrPlantation ? 52 : 38;
  const tradSpoil = isGrainOrOilseed ? 6 : isSpiceOrPlantation ? 10 : 20;
  const tradLogistics = 16;
  const tradMiddlemen = Math.max(8, 100 - tradFarmerShare - tradSpoil - tradLogistics);

  const riceSpoil = Math.max(2, Math.round(tradSpoil * (1 - 0.78 * (coldAccessPct / 100))));
  const riceMiddlemen = 9;
  const riceLogistics = isGrainOrOilseed ? 10 : 18;
  const riceFarmerShare = Math.min(82, 100 - riceSpoil - riceMiddlemen - riceLogistics);

  const farmgateBeforePerQ = Math.round(modalPricePerQ * (isGrainOrOilseed ? 0.89 : isSpiceOrOilseed(lc) ? 0.85 : 0.79));
  const riceDirectNetPerQ = Math.round(modalPricePerQ * (isGrainOrOilseed ? 1.04 : 1.09 * (0.94 + 0.06 * (coldAccessPct / 100))));

  const activeLossRow = {
    crop: crop.split(' ')[0].slice(0, 14),
    traditionalLoss: isGrainOrOilseed ? 7 : isSpiceOrPlantation ? 13 : 24,
    riceColdStore: isGrainOrOilseed ? 2 : riceSpoil,
  };

  const spoilageBenchmarkRows = [
    activeLossRow,
    { crop: 'Tomato', traditionalLoss: 24, riceColdStore: 4 },
    { crop: 'Mango', traditionalLoss: 21, riceColdStore: 5 },
    { crop: 'Onion', traditionalLoss: 19, riceColdStore: 4 },
    { crop: 'Chilli', traditionalLoss: 14, riceColdStore: 3 },
  ].filter((row, idx, arr) => arr.findIndex((r) => r.crop.toLowerCase() === row.crop.toLowerCase()) === idx).slice(0, 5);

  return {
    hubName,
    crop,
    categoryLabel,
    modalPricePerQ,
    farmgateBeforePerQ,
    riceDirectNetPerQ,
    traditionalFarmerSharePct: tradFarmerShare,
    riceFarmerSharePct: riceFarmerShare,
    spoilageBenchmarkRows,
    valueChainSplit: [
      {
        channel: 'Traditional Chain',
        farmerShare: tradFarmerShare,
        spoilageLoss: tradSpoil,
        middlemen: tradMiddlemen,
        logistics: tradLogistics,
      },
      {
        channel: 'RICE Direct Loop',
        farmerShare: riceFarmerShare,
        spoilageLoss: riceSpoil,
        middlemen: riceMiddlemen,
        logistics: riceLogistics,
      },
    ],
  };
}

function isSpiceOrOilseed(lc: string): boolean {
  return /chilli|turmeric|cardamom|pepper|coffee|ginger|cotton|groundnut|soy/.test(lc);
}

export interface RegionalAnalyticsBundle {
  hubName: string;
  state: string;
  zoneLabel: string;
  cropMixPie: Array<{ name: string; value: number; color: string }>;
  annualHydrology: Array<{ month: string; rainMm: number; etcMm: number }>;
  pricePairLabels: { primaryLabel: string; secondaryLabel: string };
  priceSeasonality: Array<{ month: string; primary: number; secondary: number }>;
  mandiReferenceBars: Array<{ district: string; farmgate: number; riceNet: number }>;
}

export function buildRegionalAnalyticsBundle(params: {
  hubName?: string;
  state?: string;
  crop?: string;
  modalPricePerQ?: number;
  rain5dMm?: number;
  et0MmDay?: number;
}): RegionalAnalyticsBundle {
  const hubName = String(params.hubName || 'Palamaner (HQ Proving Ground)').trim();
  const state = String(params.state || 'Andhra Pradesh').trim();
  const crop = String(params.crop || 'Tomato (Hybrid)').trim();
  const modal = clamp(Number(params.modalPricePerQ ?? 3120), 600, 250000);
  const et0Base = clamp(Number(params.et0MmDay ?? 4.3), 2.5, 6.8);

  const stLower = state.toLowerCase();
  const hubLower = hubName.toLowerCase();

  let zoneLabel = 'Southern Plateau & Hills (NE + SW Monsoon)';
  let monthlyRainShape = [12, 8, 14, 28, 64, 78, 104, 122, 148, 168, 112, 34];
  let cropMixPie = [
    { name: crop, value: 34, color: '#0F5132' },
    { name: 'Mango Orchards', value: 24, color: '#10B981' },
    { name: 'Groundnut', value: 18, color: '#0284C7' },
    { name: 'Paddy', value: 14, color: '#38BDF8' },
    { name: 'Ragi & Pulses', value: 10, color: '#D97706' },
  ];
  let secondaryLabel = 'Groundnut (₹/q)';
  let secondaryBase = 6450;

  if (/tamil nadu/.test(stLower)) {
    zoneLabel = 'East Coast Plains (NE Monsoon Oct–Dec Peak)';
    monthlyRainShape = [18, 12, 16, 32, 54, 48, 64, 88, 112, 198, 224, 96];
    cropMixPie = [
      { name: crop, value: 36, color: '#0F5132' },
      { name: 'Samba Paddy', value: 24, color: '#10B981' },
      { name: 'Banana & Coconut', value: 18, color: '#0284C7' },
      { name: 'Turmeric / Pulses', value: 12, color: '#38BDF8' },
      { name: 'Groundnut', value: 10, color: '#D97706' },
    ];
    secondaryLabel = 'Paddy MSP (₹/q)';
    secondaryBase = 2369;
  } else if (/kerala|wayanad|idukki|chikmagalur|assam|west bengal|jorhat|siliguri/.test(stLower + ' ' + hubLower)) {
    zoneLabel = 'Humid High-Rainfall Western Ghats / Eastern Himalayan';
    monthlyRainShape = [16, 22, 46, 98, 184, 420, 560, 440, 290, 210, 92, 28];
    cropMixPie = [
      { name: crop, value: 38, color: '#0F5132' },
      { name: 'Pepper & Cardamom', value: 23, color: '#10B981' },
      { name: 'Coffee / Tea', value: 18, color: '#0284C7' },
      { name: 'Ginger & Turmeric', value: 12, color: '#38BDF8' },
      { name: 'Areca / Banana', value: 9, color: '#D97706' },
    ];
    secondaryLabel = 'Ginger / Spice (₹/q)';
    secondaryBase = 6800;
  } else if (/punjab|haryana/.test(stLower)) {
    zoneLabel = 'Trans-Gangetic Alluvial Belt (Wheat–Basmati Rotation)';
    monthlyRainShape = [28, 32, 24, 14, 22, 68, 195, 182, 96, 18, 8, 16];
    cropMixPie = [
      { name: crop, value: 42, color: '#0F5132' },
      { name: 'Basmati / Wheat', value: 28, color: '#10B981' },
      { name: 'Maize & Cotton', value: 14, color: '#0284C7' },
      { name: 'Mustard Oilseed', value: 10, color: '#38BDF8' },
      { name: 'Fodder / Pulses', value: 6, color: '#D97706' },
    ];
    secondaryLabel = 'Wheat MSP (₹/q)';
    secondaryBase = 2425;
  } else if (/maharashtra|madhya pradesh|gujarat|telangana/.test(stLower)) {
    zoneLabel = 'Western / Central Vertisol & SW Monsoon Corridor';
    monthlyRainShape = [6, 5, 8, 12, 24, 148, 245, 228, 164, 58, 18, 8];
    cropMixPie = [
      { name: crop, value: 35, color: '#0F5132' },
      { name: 'Cotton / Soybean', value: 25, color: '#10B981' },
      { name: 'Turmeric / Onion', value: 18, color: '#0284C7' },
      { name: 'Chana / Pulses', value: 13, color: '#38BDF8' },
      { name: 'Horticulture', value: 9, color: '#D97706' },
    ];
    secondaryLabel = /maharashtra/.test(stLower) ? 'Soybean (₹/q)' : 'Cotton MSP (₹/q)';
    secondaryBase = /maharashtra/.test(stLower) ? 4892 : 7521;
  } else if (/anantapur|karnataka/.test(stLower + ' ' + hubLower)) {
    zoneLabel = 'Scarce-Rainfall / Deccan Laterite Dryland';
    monthlyRainShape = [5, 4, 9, 24, 58, 66, 74, 88, 134, 118, 42, 12];
    cropMixPie = [
      { name: crop, value: 33, color: '#0F5132' },
      { name: 'Groundnut / Millets', value: 26, color: '#10B981' },
      { name: 'Tomato / Potato', value: 19, color: '#0284C7' },
      { name: 'Redgram / Pulses', value: 13, color: '#38BDF8' },
      { name: 'Mango / Silk', value: 9, color: '#D97706' },
    ];
    secondaryLabel = 'Groundnut (₹/q)';
    secondaryBase = 6450;
  } else if (/guntur/.test(hubLower)) {
    zoneLabel = 'Krishna–Godavari Delta & Black Soil Corridor';
    cropMixPie = [
      { name: crop, value: 38, color: '#0F5132' },
      { name: 'Paddy', value: 26, color: '#10B981' },
      { name: 'Cotton', value: 16, color: '#0284C7' },
      { name: 'Blackgram & Maize', value: 12, color: '#38BDF8' },
      { name: 'Turmeric / Banana', value: 8, color: '#D97706' },
    ];
    secondaryLabel = 'Cotton (₹/q)';
    secondaryBase = 7521;
  }

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const annualHydrology = months.map((m, idx) => {
    const seasonalScalar = 0.72 + 0.45 * Math.sin(((idx - 1) / 11) * Math.PI);
    return {
      month: m,
      rainMm: monthlyRainShape[idx],
      etcMm: Math.round(et0Base * 30 * seasonalScalar),
    };
  });

  const priceSeasonality = months.map((m, idx) => {
    const seasonalWave = 1 + 0.24 * Math.sin(((idx - 3) / 12) * 2 * Math.PI);
    const secWave = 1 + 0.08 * Math.cos(((idx - 1) / 12) * 2 * Math.PI);
    return {
      month: m,
      primary: Math.round(modal * seasonalWave),
      secondary: Math.round(secondaryBase * secWave),
    };
  });

  const shortHub = hubName.split(',')[0].trim();
  const mandiReferenceBars = [
    { district: shortHub, farmgate: Math.round(modal * 0.82), riceNet: Math.round(modal * 1.04) },
    { district: `${state.slice(0, 2).toUpperCase()} Hub-2`, farmgate: Math.round(modal * 0.85), riceNet: Math.round(modal * 1.07) },
    { district: 'State APMC Avg', farmgate: Math.round(modal * 0.8), riceNet: Math.round(modal) },
    { district: 'B2B Direct', farmgate: Math.round(modal * 0.94), riceNet: Math.round(modal * 1.15) },
  ];

  return {
    hubName,
    state,
    zoneLabel,
    cropMixPie,
    annualHydrology,
    pricePairLabels: { primaryLabel: `${crop} (₹/q)`, secondaryLabel },
    priceSeasonality,
    mandiReferenceBars,
  };
}
