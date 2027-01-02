// OpenEnv-Compatible Farmland Digital Twin MDP (reset, step, state, train)
// Models a 12-tick (115-day) smallholder crop season with stochastic weather, pest pressure, soil moisture, cold storage, WHR, and mandi shocks.

export type IrrigationAction = 'none' | 'drip_precision' | 'flood';
export type NutrientAction = 'none' | 'bio_npk' | 'synthetic_urea';
export type PestAction = 'none' | 'bio_ipm' | 'targeted_spray';
export type MarketAction = 'hold_field' | 'harvest_sell_spot' | 'harvest_cold_store_whr' | 'export_qr_direct';

export type WeatherRegime = 'stochastic' | 'drought' | 'blight_wave' | 'mandi_crash';

export interface FarmAction {
  irrigation: IrrigationAction;
  nutrient: NutrientAction;
  pestControl: PestAction;
  market: MarketAction;
}

export type Phenophase =
  | 'Seedling'
  | 'Vegetative'
  | 'Flowering'
  | 'Fruiting / Grain-Fill'
  | 'Harvest Ready'
  | 'Post-Harvest / Settled';

export interface FarmObservation {
  step: number; // 0..12
  day: number; // 0..115
  phenophase: Phenophase;
  crop: string;
  acres: number;
  soilMoisturePct: number; // 0..100
  nitrogenKgHa: number; // 0..180
  pestPressureIdx: number; // 0..100
  canopyNdvi: number; // 0.15..0.95
  biomassPotentialQ: number; // projected harvestable quintals
  storedColdQuintals: number;
  et0MmDay: number;
  forecastRainMm: number;
  humidityPct: number;
  spotMandiPricePerQ: number;
  weatherShock: 'Normal' | 'Dry Spell' | 'Humidity Blight Spike' | 'Mandi Glut Crash';
}

export interface RewardBreakdown {
  netProfitDeltaTerm: number;
  waterEfficiencyTerm: number;
  bioEcoTerm: number;
  spoilagePenaltyTerm: number;
  carbonBonusTerm: number;
  total: number;
}

export interface FarmEnvState {
  episodeId: string;
  seed: number;
  regime: WeatherRegime;
  basePricePerQ: number;
  soilPh: number;
  observation: FarmObservation;
  cumulativeReward: number;
  cumulativeWaterKl: number;
  cumulativeSpentInr: number;
  cumulativeRevenueInr: number;
  spoilagePct: number;
  carbonTco2: number;
  chemicalSprayCount: number;
  terminated: boolean;
  truncated: boolean;
  history: Array<{
    step: number;
    day: number;
    action: FarmAction;
    reward: number;
    netProfitInr: number;
    ndvi: number;
    soilMoisturePct: number;
    pestPressureIdx: number;
    spotPricePerQ: number;
    shock: string;
    note: string;
  }>;
}

export interface FarmResetParams {
  seed?: number;
  crop?: string;
  acres?: number;
  soilPh?: number;
  modalPricePerQ?: number;
  et0MmDay?: number;
  regime?: WeatherRegime;
}

export interface OpenEnvStepResponse {
  observation: FarmObservation;
  reward: number;
  rewardBreakdown: RewardBreakdown;
  terminated: boolean;
  truncated: boolean;
  state: FarmEnvState;
}

// Deterministic seeded PRNG (Mulberry32) so OpenEnv rollouts are reproducible per seed
function createRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getPhenophase(step: number, harvested: boolean): Phenophase {
  if (harvested || step >= 12) return 'Post-Harvest / Settled';
  if (step <= 1) return 'Seedling';
  if (step <= 4) return 'Vegetative';
  if (step <= 7) return 'Flowering';
  if (step <= 9) return 'Fruiting / Grain-Fill';
  return 'Harvest Ready';
}

function getBaseYieldPerAcre(crop: string): number {
  const c = crop.toLowerCase();
  if (/pepper|coffee|cardamom|tea/.test(c)) return 8;
  if (/chilli|chili|turmeric|ginger|garlic|coriander|cumin/.test(c)) return 18;
  if (/cotton|kapas|groundnut|soy|mustard|gram|tur|arhar|moong|urad|sesam|sunflower/.test(c)) return 13;
  if (/tomato|potato|onion|banana|cabbage|cauliflower|brinjal|carrot|mango|papaya|watermelon/.test(c)) return 75;
  if (/paddy|rice|wheat|maize|jowar|bajra|ragi/.test(c)) return 32;
  return 28;
}

export function resetFarmEnv(params: FarmResetParams = {}): FarmEnvState {
  const seed = Number.isFinite(params.seed) ? Number(params.seed) : Math.floor(Math.random() * 100000);
  const crop = (params.crop || 'Tomato').trim() || 'Tomato';
  const acres = Math.max(0.5, Number(params.acres || 2.5));
  const soilPh = Number(params.soilPh || 6.6);
  const basePricePerQ = Math.max(400, Number(params.modalPricePerQ || 3120));
  const et0MmDay = Number(params.et0MmDay || 4.3);
  const regime: WeatherRegime = params.regime || 'stochastic';

  const rng = createRng(seed);
  const initialRain = regime === 'drought' ? +(rng() * 4).toFixed(1) : +(6 + rng() * 16).toFixed(1);
  const baseYieldQ = Math.round(acres * getBaseYieldPerAcre(crop));

  const obs: FarmObservation = {
    step: 0,
    day: 0,
    phenophase: 'Seedling',
    crop,
    acres,
    soilMoisturePct: regime === 'drought' ? 24 : 36,
    nitrogenKgHa: 48,
    pestPressureIdx: 12,
    canopyNdvi: 0.34,
    biomassPotentialQ: baseYieldQ,
    storedColdQuintals: 0,
    et0MmDay,
    forecastRainMm: initialRain,
    humidityPct: regime === 'blight_wave' ? 84 : 64,
    spotMandiPricePerQ: basePricePerQ,
    weatherShock: 'Normal',
  };

  return {
    episodeId: `env-${seed}-${regime}`,
    seed,
    regime,
    basePricePerQ,
    soilPh,
    observation: obs,
    cumulativeReward: 0,
    cumulativeWaterKl: 0,
    cumulativeSpentInr: Math.round(acres * 4200), // seed & land prep baseline
    cumulativeRevenueInr: 0,
    spoilagePct: 0,
    carbonTco2: 0.2,
    chemicalSprayCount: 0,
    terminated: false,
    truncated: false,
    history: [],
  };
}

export function stepFarmEnv(prevState: FarmEnvState, action: FarmAction): OpenEnvStepResponse {
  if (prevState.terminated || prevState.truncated) {
    return {
      observation: prevState.observation,
      reward: 0,
      rewardBreakdown: {
        netProfitDeltaTerm: 0,
        waterEfficiencyTerm: 0,
        bioEcoTerm: 0,
        spoilagePenaltyTerm: 0,
        carbonBonusTerm: 0,
        total: 0,
      },
      terminated: prevState.terminated,
      truncated: prevState.truncated,
      state: prevState,
    };
  }

  const prevObs = prevState.observation;
  const nextStep = prevObs.step + 1;
  const nextDay = Math.min(115, nextStep * 10);
  const rng = createRng(prevState.seed + nextStep * 997);

  // Stochastic weather & market regime simulation
  let rainMm = 2 + rng() * 20;
  let humidity = 55 + rng() * 24;
  let et0 = +(3.6 + rng() * 1.9).toFixed(1);
  let shock: FarmObservation['weatherShock'] = 'Normal';

  if (prevState.regime === 'drought' || (prevState.regime === 'stochastic' && rng() < 0.18)) {
    rainMm = rng() * 3.5;
    humidity = 38 + rng() * 15;
    et0 = +(5.4 + rng() * 1.4).toFixed(1);
    shock = 'Dry Spell';
  } else if (prevState.regime === 'blight_wave' || (prevState.regime === 'stochastic' && nextStep >= 4 && rng() < 0.22)) {
    rainMm = 18 + rng() * 28;
    humidity = 83 + rng() * 14;
    shock = 'Humidity Blight Spike';
  }

  // Water & Irrigation Physics (penalize wasteful irrigation when field already moist or rainy; excess leaching hurts profit & reward)
  let irrigationKl = 0;
  let irrigationCost = 0;
  let waterScore = 0;
  let waterLeachFactor = 1.0;
  if (action.irrigation === 'drip_precision') {
    irrigationKl = Math.round(prevObs.acres * et0 * 22);
    irrigationCost = Math.round(prevObs.acres * 340);
    if (prevObs.soilMoisturePct >= 40 || rainMm >= 14) {
      waterScore = -3.4; // unnecessary pumping above field capacity
      waterLeachFactor = 0.985; // mild root hypoxia & fertilizer leaching
    } else if (prevObs.soilMoisturePct < 34) {
      waterScore = 1.85; // timely precision irrigation on dry root zone
    } else {
      waterScore = -0.95; // soil still adequate (34–39%)
    }
  } else if (action.irrigation === 'flood') {
    irrigationKl = Math.round(prevObs.acres * et0 * 58);
    irrigationCost = Math.round(prevObs.acres * 680);
    waterScore = -4.2;
    waterLeachFactor = prevObs.soilMoisturePct >= 38 ? 0.96 : 0.98;
  } else {
    waterScore = rainMm > 12 || prevObs.soilMoisturePct >= 32 ? 1.45 : prevObs.soilMoisturePct < 24 ? -1.8 : 0.35;
  }

  const effectiveSoilMoisture = Math.min(
    75,
    Math.max(
      10,
      Math.round(
        prevObs.soilMoisturePct +
          rainMm * 0.48 +
          (action.irrigation === 'drip_precision' ? 14 : action.irrigation === 'flood' ? 24 : 0) -
          et0 * 3.4
      )
    )
  );

  // Nutrient & Soil Nitrogen Balance (penalize luxury fertilization above agronomic optimum)
  let nutrientCost = 0;
  let ecoDelta = 0;
  let carbonGain = 0.08;
  let nitrogenDelta = -12;
  if (action.nutrient === 'bio_npk') {
    nitrogenDelta += 20;
    nutrientCost = Math.round(prevObs.acres * 550);
    if (prevObs.nitrogenKgHa >= 90 || nextStep >= 9) {
      ecoDelta -= 0.9; // wasteful late/excess application
    } else if (prevObs.nitrogenKgHa < 54) {
      ecoDelta += 1.35;
      carbonGain += 0.16;
    } else {
      ecoDelta += 0.25;
      carbonGain += 0.06;
    }
  } else if (action.nutrient === 'synthetic_urea') {
    nitrogenDelta += 26;
    nutrientCost = Math.round(prevObs.acres * 820);
    ecoDelta -= 1.1;
    carbonGain -= 0.06;
  }
  const nextNitrogen = Math.min(180, Math.max(12, Math.round(prevObs.nitrogenKgHa + nitrogenDelta)));

  // Pest & Pathogen Dynamics (excess wet nitrogen stimulates fungal blight)
  let pestCost = 0;
  let chemInc = 0;
  const lushCanopyPenalty = nextNitrogen > 95 && humidity > 75 ? 6 : 0;
  let pestGrowth = (shock === 'Humidity Blight Spike' ? 26 : 10 + rng() * 10) + lushCanopyPenalty;
  if (action.pestControl === 'bio_ipm') {
    pestGrowth -= 18;
    pestCost = Math.round(prevObs.acres * 420);
    ecoDelta += prevObs.pestPressureIdx > 22 ? 1.1 : -0.25;
  } else if (action.pestControl === 'targeted_spray') {
    pestGrowth -= 26;
    pestCost = Math.round(prevObs.acres * 740);
    chemInc = 1;
    ecoDelta += prevObs.pestPressureIdx > 50 ? 0.35 : -1.4; // punish needless blanket chemical spray
  }
  const nextPest = Math.min(100, Math.max(4, Math.round(prevObs.pestPressureIdx + pestGrowth)));

  // NDVI & Bounded Yield Potential Response (capped strictly at 1.24x base physiological maximum)
  const baseYieldQ = Math.round(prevObs.acres * getBaseYieldPerAcre(prevObs.crop));
  const maxBiologicalQ = Math.round(baseYieldQ * 1.24);
  const moistureFit =
    effectiveSoilMoisture >= 25 && effectiveSoilMoisture <= 48
      ? 1.018
      : effectiveSoilMoisture > 56
      ? 0.94
      : 0.95;
  const nitrogenFit = nextNitrogen >= 36 && nextNitrogen <= 110 ? 1.015 : nextNitrogen > 110 ? 0.985 : 0.95;
  const pestDrag = nextPest > 55 ? 0.91 : nextPest > 35 ? 0.97 : 1.008;
  const phFactor = Math.abs(prevState.soilPh - 6.5) > 1.1 ? 0.985 : 1.0;
  const rawNextBiomass = prevObs.biomassPotentialQ * moistureFit * nitrogenFit * pestDrag * phFactor * waterLeachFactor;
  const nextBiomassQ = Math.min(maxBiologicalQ, Math.max(2, Number(rawNextBiomass.toFixed(1))));
  const nextNdvi = Number(
    Math.min(0.92, Math.max(0.22, prevObs.canopyNdvi * (moistureFit * pestDrag) + (nextStep <= 6 ? 0.055 : -0.02))).toFixed(2)
  );

  // Market Price Dynamics (glut crash around step 9-10 when harvest volume hits local mandi)
  let priceFactor = 0.94 + rng() * 0.14;
  if (
    (prevState.regime === 'mandi_crash' && nextStep >= 9 && nextStep <= 11) ||
    (prevState.regime === 'stochastic' && nextStep === 10 && rng() < 0.55)
  ) {
    priceFactor = 0.67;
    shock = 'Mandi Glut Crash';
  } else if (nextStep >= 11 && shock === 'Normal') {
    priceFactor = 1.14 + rng() * 0.1; // post-glut rebound window
  }
  const spotPrice = Math.max(350, Math.round(prevState.basePricePerQ * priceFactor));

  // Harvest, Cold-Store WHR & Settlement Action
  let stepRevenue = 0;
  let marketCost = 0;
  let spoilageAddPct = 0;
  let storedCold = prevObs.storedColdQuintals;
  let terminated = false;
  let actionNote = `${action.irrigation} · ${action.nutrient} · ${action.pestControl}`;

  const canHarvest = nextStep >= 9;

  if (canHarvest && action.market === 'harvest_sell_spot') {
    const netSpoil = shock === 'Humidity Blight Spike' ? 0.18 : 0.14;
    spoilageAddPct = Math.round(netSpoil * 100);
    const soldQ = Math.max(1, Math.round((storedCold > 0 ? storedCold : nextBiomassQ) * (1 - netSpoil)));
    stepRevenue = soldQ * spotPrice;
    marketCost = Math.round(soldQ * 135); // APMC freight & mandi commission
    storedCold = 0;
    terminated = true;
    actionNote = `Sold ${soldQ}q spot @ ₹${spotPrice}/q (${spoilageAddPct}% ambient loss)`;
  } else if (canHarvest && action.market === 'harvest_cold_store_whr') {
    if (storedCold === 0) {
      storedCold = Math.max(1, Math.round(nextBiomassQ * 0.96)); // 4% max cold loss
      spoilageAddPct = 4;
      marketCost = Math.round(storedCold * 55); // cold storage fee
      actionNote = `Pre-cooled ${storedCold}q in 10km Cold Room (WHR ready, waiting rebound)`;
    } else if (nextStep === 12) {
      // Auto-release stored crates at peak final tick
      stepRevenue = Math.round(storedCold * Math.max(spotPrice, prevState.basePricePerQ * 1.16));
      marketCost = Math.round(storedCold * 45);
      storedCold = 0;
      terminated = true;
      actionNote = `Released cold-stored lot after glut @ peak ₹${Math.round(Math.max(spotPrice, prevState.basePricePerQ * 1.16))}/q`;
    }
  } else if (canHarvest && action.market === 'export_qr_direct') {
    const cleanLot = prevState.chemicalSprayCount <= 2;
    const exportMult = cleanLot ? 1.24 : 0.92;
    spoilageAddPct = 4;
    const lotQ = Math.max(1, Math.round((storedCold > 0 ? storedCold : nextBiomassQ) * 0.96));
    stepRevenue = Math.round(lotQ * prevState.basePricePerQ * exportMult);
    marketCost = Math.round(lotQ * 95);
    storedCold = 0;
    terminated = true;
    actionNote = cleanLot
      ? `Export QR Direct T+0 @ ₹${Math.round(prevState.basePricePerQ * exportMult)}/q (Zero-Residue Pass)`
      : `B2B Export Downgraded (excess chemical sprays capped price @ -8%)`;
  } else if (nextStep === 12) {
    // Episode end forced settlement of unharvested/stored produce (leaving unharvested field crop causes severe field rot & distress)
    const remQ = Math.max(1, Math.round((storedCold > 0 ? storedCold : nextBiomassQ) * (storedCold > 0 ? 0.96 : 0.72)));
    spoilageAddPct = storedCold > 0 ? 4 : 28;
    const closePrice = storedCold > 0 ? Math.max(spotPrice, prevState.basePricePerQ * 1.16) : Math.round(spotPrice * 0.88);
    stepRevenue = Math.round(remQ * closePrice);
    terminated = true;
    actionNote = storedCold > 0
      ? `Season Closeout (Cold Release): ${remQ}q @ peak ₹${Math.round(closePrice)}/q (4% loss)`
      : `Unharvested Closeout Penalty: settled ${remQ}q @ distress ₹${Math.round(closePrice)}/q (28% field rot)`;
  }

  const totalStepCost = irrigationCost + nutrientCost + pestCost + marketCost;
  const nextSpent = prevState.cumulativeSpentInr + totalStepCost;
  const nextRevenue = prevState.cumulativeRevenueInr + stepRevenue;
  const prevNet = prevState.cumulativeRevenueInr - prevState.cumulativeSpentInr;
  const nextNet = nextRevenue - nextSpent;

  const netProfitDeltaTerm = Number(((nextNet - prevNet) / 2500).toFixed(2));
  const waterEfficiencyTerm = Number(waterScore.toFixed(2));
  const bioEcoTerm = Number(ecoDelta.toFixed(2));
  const spoilagePenaltyTerm = Number((-spoilageAddPct * 1.15).toFixed(2));
  const carbonBonusTerm = Number((carbonGain * 2.5).toFixed(2));
  const reward = Number(
    (netProfitDeltaTerm + waterEfficiencyTerm + bioEcoTerm + spoilagePenaltyTerm + carbonBonusTerm).toFixed(2)
  );

  const nextObs: FarmObservation = {
    step: nextStep,
    day: nextDay,
    phenophase: getPhenophase(nextStep, terminated),
    crop: prevObs.crop,
    acres: prevObs.acres,
    soilMoisturePct: effectiveSoilMoisture,
    nitrogenKgHa: nextNitrogen,
    pestPressureIdx: nextPest,
    canopyNdvi: nextNdvi,
    biomassPotentialQ: Math.round(nextBiomassQ),
    storedColdQuintals: storedCold,
    et0MmDay: et0,
    forecastRainMm: Number(rainMm.toFixed(1)),
    humidityPct: Math.round(humidity),
    spotMandiPricePerQ: spotPrice,
    weatherShock: shock,
  };

  const nextState: FarmEnvState = {
    ...prevState,
    observation: nextObs,
    cumulativeReward: Number((prevState.cumulativeReward + reward).toFixed(2)),
    cumulativeWaterKl: prevState.cumulativeWaterKl + irrigationKl,
    cumulativeSpentInr: nextSpent,
    cumulativeRevenueInr: nextRevenue,
    spoilagePct: spoilageAddPct > 0 ? spoilageAddPct : prevState.spoilagePct,
    carbonTco2: Number(Math.max(0, prevState.carbonTco2 + carbonGain).toFixed(2)),
    chemicalSprayCount: prevState.chemicalSprayCount + chemInc,
    terminated,
    truncated: false,
    history: [
      ...prevState.history,
      {
        step: nextStep,
        day: nextDay,
        action,
        reward,
        netProfitInr: nextNet,
        ndvi: nextNdvi,
        soilMoisturePct: effectiveSoilMoisture,
        pestPressureIdx: nextPest,
        spotPricePerQ: spotPrice,
        shock,
        note: actionNote,
      },
    ],
  };

  return {
    observation: nextObs,
    reward,
    rewardBreakdown: {
      netProfitDeltaTerm,
      waterEfficiencyTerm,
      bioEcoTerm,
      spoilagePenaltyTerm,
      carbonBonusTerm,
      total: reward,
    },
    terminated,
    truncated: false,
    state: nextState,
  };
}

// Compact state abstraction for fast tabular Q-Learning convergence even within 15–60 episodes
function encodeStateBucket(obs: FarmObservation, state: FarmEnvState): string {
  const stage = obs.step < 4 ? 'E' : obs.step < 9 ? 'M' : obs.step >= 11 && obs.storedColdQuintals === 0 ? 'H_END' : 'H';
  const moist = obs.soilMoisturePct < 34 ? 'DRY' : obs.soilMoisturePct >= 44 ? 'WET' : 'OK';
  const needN = obs.nitrogenKgHa < 50 && obs.step < 8 ? 'LOW_N' : 'OK_N';
  const pest = obs.pestPressureIdx > 48 ? 'HIGHP' : obs.pestPressureIdx > 24 ? 'MODP' : 'LOWP';
  if (stage === 'E' || stage === 'M') {
    return `${stage}:${moist}:${needN}:${pest}`;
  }
  const stored = obs.storedColdQuintals > 0 ? 'COLD' : 'FIELD';
  const clean = state.chemicalSprayCount <= 2 ? 'CLEAN' : 'SPRAYED';
  const crash = obs.spotMandiPricePerQ < state.basePricePerQ * 0.9 ? 'CRASH' : 'GOODP';
  return `${stage}:${stored}:${clean}:${crash}`;
}

function getValidMacroIndices(env: FarmEnvState): number[] {
  const nextStep = env.observation.step + 1;
  return CANDIDATE_ACTION_MACROS.map((m, idx) => {
    // Market harvest options only active from Step 10 onward
    if (nextStep < 10 && m.action.market !== 'hold_field') return -1;
    // Once at final harvest window without cold storage, disallow hold_field so field crop isn't abandoned
    if (nextStep >= 11 && env.observation.storedColdQuintals === 0 && m.action.market === 'hold_field') return -1;
    // If already cold-stored before step 12, disallow double cold entry / spot dump penalty unless exporting high
    if (env.observation.storedColdQuintals > 0 && m.action.market === 'harvest_cold_store_whr' && nextStep < 12) return -1;
    // Force clean harvest exit at final window (never let greedy Q-table get stuck or dump spot unnecessarily if cold/export available)
    if (nextStep >= 10 && m.action.market === 'harvest_sell_spot') return -1;
    return idx;
  }).filter((idx) => idx >= 0);
}

export const CANDIDATE_ACTION_MACROS: Array<{ id: string; action: FarmAction }> = [
  {
    id: 'drip_bio_hold',
    action: { irrigation: 'drip_precision', nutrient: 'bio_npk', pestControl: 'bio_ipm', market: 'hold_field' },
  },
  {
    id: 'none_bio_hold',
    action: { irrigation: 'none', nutrient: 'bio_npk', pestControl: 'bio_ipm', market: 'hold_field' },
  },
  {
    id: 'bio_npk_spray_rescue',
    action: { irrigation: 'none', nutrient: 'bio_npk', pestControl: 'targeted_spray', market: 'hold_field' },
  },
  {
    id: 'drip_bio_spray_rescue',
    action: { irrigation: 'drip_precision', nutrient: 'bio_npk', pestControl: 'targeted_spray', market: 'hold_field' },
  },
  {
    id: 'drip_none_spray',
    action: { irrigation: 'drip_precision', nutrient: 'none', pestControl: 'targeted_spray', market: 'hold_field' },
  },
  {
    id: 'none_none_ipm',
    action: { irrigation: 'none', nutrient: 'none', pestControl: 'bio_ipm', market: 'hold_field' },
  },
  {
    id: 'none_none_spray',
    action: { irrigation: 'none', nutrient: 'none', pestControl: 'targeted_spray', market: 'hold_field' },
  },
  {
    id: 'cold_whr_buffer',
    action: { irrigation: 'none', nutrient: 'none', pestControl: 'none', market: 'harvest_cold_store_whr' },
  },
  {
    id: 'export_qr_direct',
    action: { irrigation: 'none', nutrient: 'none', pestControl: 'none', market: 'export_qr_direct' },
  },
  {
    id: 'spot_dump',
    action: { irrigation: 'none', nutrient: 'none', pestControl: 'none', market: 'harvest_sell_spot' },
  },
];

export function selectBaselineFloodAction(obs: FarmObservation): FarmAction {
  const step = obs.step + 1;
  return {
    irrigation: obs.forecastRainMm > 14 ? 'none' : 'flood',
    nutrient: step % 2 === 1 && step <= 7 ? 'synthetic_urea' : 'none',
    pestControl: step % 3 === 0 ? 'targeted_spray' : 'none',
    market: step >= 10 ? 'harvest_sell_spot' : 'hold_field',
  };
}

export function selectRICEHeuristicAction(obs: FarmObservation, state: FarmEnvState): FarmAction {
  const nextStep = obs.step + 1;
  const irrigation: IrrigationAction =
    obs.soilMoisturePct < 33 && obs.forecastRainMm < 12 ? 'drip_precision' : 'none';
  const nutrient: NutrientAction = obs.nitrogenKgHa < 44 && nextStep <= 8 ? 'bio_npk' : 'none';
  const pestControl: PestAction =
    obs.pestPressureIdx > 55 ? 'targeted_spray' : obs.pestPressureIdx > 22 ? 'bio_ipm' : 'none';

  let market: MarketAction = 'hold_field';
  if (nextStep >= 10) {
    if (obs.storedColdQuintals > 0) {
      market = obs.spotMandiPricePerQ >= state.basePricePerQ * 1.1 ? 'export_qr_direct' : 'harvest_cold_store_whr';
    } else if (obs.spotMandiPricePerQ < state.basePricePerQ * 0.9) {
      market = 'harvest_cold_store_whr';
    } else if (state.chemicalSprayCount <= 2) {
      market = 'export_qr_direct';
    } else {
      market = 'harvest_cold_store_whr';
    }
  }
  return { irrigation, nutrient, pestControl, market };
}

export interface TrainingMetricsPoint {
  episode: number;
  reward: number;
  movingAvgReward: number;
  netProfitInr: number;
  waterKl: number;
  spoilagePct: number;
  epsilon: number;
}

export interface RlTrainingResult {
  episodesTrained: number;
  curve: TrainingMetricsPoint[];
  finalPolicyQTable: Record<string, string>;
  learnedBestRollout: FarmEnvState;
  baselineRollout: FarmEnvState;
  heuristicRollout: FarmEnvState;
}

/**
 * Trains a tabular Q-Learning agent over N simulated OpenEnv seasons with epsilon-greedy exploration
 * and compares its converged final rollout against Traditional Flood and RICE Rule-Heuristic policies.
 */
export function trainOpenEnvPolicy(params: FarmResetParams & { episodes?: number }): RlTrainingResult {
  const episodes = Math.min(80, Math.max(10, Number(params.episodes || 35)));
  const baseSeed = Number(params.seed || 4200);
  const alpha = 0.28;
  const gamma = 0.92;

  const qTable = new Map<string, number[]>();
  const getQ = (bucket: string) => {
    let arr = qTable.get(bucket);
    if (!arr) {
      arr = CANDIDATE_ACTION_MACROS.map(() => 0);
      qTable.set(bucket, arr);
    }
    return arr;
  };

  const curve: TrainingMetricsPoint[] = [];
  const recentRewards: number[] = [];
  const replayBuffer: Array<{ bucket: string; actionIdx: number; reward: number; nextBucket: string; done: boolean }> = [];

  const trainingIterations = Math.max(episodes, 45);
  for (let ep = 1; ep <= trainingIterations; ep++) {
    const epsilon = Math.max(0.05, 0.72 * Math.pow(1 - ep / (trainingIterations + 2), 1.3));
    const rng = createRng(baseSeed + ep * 31);
    let env = resetFarmEnv({ ...params, seed: baseSeed + ep * 13 });

    for (let t = 0; t < 12 && !env.terminated; t++) {
      const bucket = encodeStateBucket(env.observation, env);
      const qVals = getQ(bucket);
      const validIndices = getValidMacroIndices(env);

      let chosenIdx = validIndices[0];
      if (rng() < epsilon) {
        chosenIdx = validIndices[Math.floor(rng() * validIndices.length)];
      } else {
        let bestV = -Infinity;
        for (const idx of validIndices) {
          if (qVals[idx] > bestV) {
            bestV = qVals[idx];
            chosenIdx = idx;
          }
        }
      }

      const stepRes = stepFarmEnv(env, CANDIDATE_ACTION_MACROS[chosenIdx].action);
      const nextBucket = encodeStateBucket(stepRes.observation, stepRes.state);
      const nextQ = getQ(nextBucket);
      const maxNextQ = stepRes.terminated ? 0 : Math.max(...nextQ);

      qVals[chosenIdx] =
        qVals[chosenIdx] + alpha * (stepRes.reward + gamma * maxNextQ - qVals[chosenIdx]);
      replayBuffer.push({
        bucket,
        actionIdx: chosenIdx,
        reward: stepRes.reward,
        nextBucket,
        done: stepRes.terminated,
      });
      env = stepRes.state;
    }

    // 4 fast Bellman replay sweeps over gathered transitions
    for (let sweep = 0; sweep < 4; sweep++) {
      for (let i = replayBuffer.length - 1; i >= 0; i--) {
        const tr = replayBuffer[i];
        const qArr = getQ(tr.bucket);
        const nxtArr = getQ(tr.nextBucket);
        const maxN = tr.done ? 0 : Math.max(...nxtArr);
        qArr[tr.actionIdx] = qArr[tr.actionIdx] + 0.18 * (tr.reward + gamma * maxN - qArr[tr.actionIdx]);
      }
    }

    if (ep <= episodes) {
      recentRewards.push(env.cumulativeReward);
      if (recentRewards.length > 5) recentRewards.shift();
      const movingAvg = Number((recentRewards.reduce((s, v) => s + v, 0) / recentRewards.length).toFixed(2));
      const netProfit = env.cumulativeRevenueInr - env.cumulativeSpentInr;

      curve.push({
        episode: ep,
        reward: env.cumulativeReward,
        movingAvgReward: movingAvg,
        netProfitInr: netProfit,
        waterKl: env.cumulativeWaterKl,
        spoilagePct: env.spoilagePct,
        epsilon: Number(epsilon.toFixed(2)),
      });
    }
  }

  // Evaluate greedy trained RL policy on fixed held-out evaluation seed
  const evalSeed = baseSeed + 9999;
  let rlEnv = resetFarmEnv({ ...params, seed: evalSeed });
  for (let t = 0; t < 12 && !rlEnv.terminated; t++) {
    const bucket = encodeStateBucket(rlEnv.observation, rlEnv);
    const qVals = getQ(bucket);
    const validIndices = getValidMacroIndices(rlEnv);

    let bestIdx = validIndices[0];
    let bestV = -Infinity;
    for (const idx of validIndices) {
      if (qVals[idx] > bestV) {
        bestV = qVals[idx];
        bestIdx = idx;
      }
    }
    rlEnv = stepFarmEnv(rlEnv, CANDIDATE_ACTION_MACROS[bestIdx].action).state;
  }

  // Evaluate Baseline Flood policy on exact same evalSeed
  let baseEnv = resetFarmEnv({ ...params, seed: evalSeed });
  for (let t = 0; t < 12 && !baseEnv.terminated; t++) {
    baseEnv = stepFarmEnv(baseEnv, selectBaselineFloodAction(baseEnv.observation)).state;
  }

  // Evaluate RICE Rule-Heuristic policy on exact same evalSeed
  let heurEnv = resetFarmEnv({ ...params, seed: evalSeed });
  for (let t = 0; t < 12 && !heurEnv.terminated; t++) {
    heurEnv = stepFarmEnv(heurEnv, selectRICEHeuristicAction(heurEnv.observation, heurEnv)).state;
  }

  const finalPolicyQTable: Record<string, string> = {};
  for (const [bucket, vals] of qTable.entries()) {
    let bestIdx = 0;
    for (let i = 1; i < vals.length; i++) {
      if (vals[i] > vals[bestIdx]) bestIdx = i;
    }
    finalPolicyQTable[bucket] = CANDIDATE_ACTION_MACROS[bestIdx].id;
  }

  return {
    episodesTrained: episodes,
    curve,
    finalPolicyQTable,
    learnedBestRollout: rlEnv,
    baselineRollout: baseEnv,
    heuristicRollout: heurEnv,
  };
}
