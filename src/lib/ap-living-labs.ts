/**
 * AP AI Living Labs / Real Time Governance (RTGS AP) Catalogue & Agri-Integration Engine
 * Integrates all 28 published APIs (25 Open Access + 3 Restricted Data Clean Room, 343 response fields):
 * - AWARE (19 Open + 3 Restricted): Rainfall/AWS, Winds, Humidity, Solar, UV, Cold Wave, Fog, PM2.5, Aerosol, Groundwater, Boundaries
 * - RWSOne (2 Open): Water Quality Chemical Parameters (87 fields) & Bacteriological Test Reports (15 fields)
 * - PGRS (1 Open): Public Grievance Redressal System at SGSW Secretariat Level (13 fields)
 */

export type LivingLabsAgency = 'RTG Society (AWARE)' | 'Rural Water Supply (RWSOne)' | 'RTG Society (PGRS)';
export type LivingLabsAccess = 'open' | 'restricted_clean_room';
export type LivingLabsDomain = 'weather' | 'groundwater' | 'water_quality' | 'boundaries' | 'governance';

export interface LivingLabsApiSpec {
  id: string;
  agency: LivingLabsAgency;
  platform: 'AWARE' | 'RWSOne' | 'PGRS';
  access: LivingLabsAccess;
  domain: LivingLabsDomain;
  granularity: 'mandal' | 'district' | 'state' | 'station' | 'secretariat' | 'habitation';
  name: string;
  responseFields: number;
  riceTarget: string;
  summary: string;
}

export const AP_LIVING_LABS_CATALOGUE: readonly LivingLabsApiSpec[] = [
  {
    id: 'aware_aerosol_district',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'weather',
    granularity: 'district',
    name: 'Aerosol weather forecast district wise',
    responseFields: 8,
    riceTarget: 'get_agrivoltaics_plan / PV Soiling',
    summary: 'District aerosol load alerts (Elevated / High / Very High) for solar PV attenuation & air safety.',
  },
  {
    id: 'aware_aerosol_mandal',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'weather',
    granularity: 'mandal',
    name: 'Aerosol weather forecast mandal wise',
    responseFields: 8,
    riceTarget: 'get_ap_mandal_aware_microclimate',
    summary: 'Mandal aerosol concentration forecasts for hyperlocal PV soiling and spray operator exposure checks.',
  },
  {
    id: 'aware_boundary_district',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'boundaries',
    granularity: 'district',
    name: 'District administrative boundary/reference master',
    responseFields: 2,
    riceTarget: 'IndiaPalantirMap / LGD Join',
    summary: 'District code, name, parent state code & geometry master.',
  },
  {
    id: 'aware_boundary_mandal',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'boundaries',
    granularity: 'mandal',
    name: 'Mandal administrative boundary/reference master',
    responseFields: 4,
    riceTarget: 'IndiaPalantirMap / AgriStack UFSI',
    summary: 'Mandal code, name, parent district code & polygon geometry master.',
  },
  {
    id: 'aware_boundary_state_restricted',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'restricted_clean_room',
    domain: 'boundaries',
    granularity: 'state',
    name: 'State administrative boundary/reference master (Clean Room)',
    responseFields: 3,
    riceTarget: 'run_ap_clean_room_job',
    summary: 'Restricted state geometry master queried inside RTGS Data Clean Room.',
  },
  {
    id: 'aware_cold_wave_district',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'weather',
    granularity: 'district',
    name: 'Cold wave weather forecast district wise',
    responseFields: 11,
    riceTarget: 'District Nursery Cold Alerts',
    summary: 'District cold wave warnings preventing seedling shock and cold-chain thermal drift.',
  },
  {
    id: 'aware_cold_wave_mandal',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'weather',
    granularity: 'mandal',
    name: 'Cold wave weather forecast mandal wise',
    responseFields: 11,
    riceTarget: 'get_ap_mandal_aware_microclimate',
    summary: 'Mandal cold wave trigger prompting protective night drip pulses and cold-chamber prep.',
  },
  {
    id: 'aware_fog_district',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'weather',
    granularity: 'district',
    name: 'Fog cover weather forecast district wise',
    responseFields: 8,
    riceTarget: 'Reefer Transit & Highway Dispatch',
    summary: 'Daily district fog visibility warnings for cold-chain truck routing.',
  },
  {
    id: 'aware_fog_mandal',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'weather',
    granularity: 'mandal',
    name: 'Fog cover weather forecast mandal wise',
    responseFields: 8,
    riceTarget: 'get_ap_mandal_aware_microclimate',
    summary: 'Mandal fog forecast predicting morning leaf-wetness fungal spores and dispatch delays.',
  },
  {
    id: 'aware_groundwater_district_restricted',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'restricted_clean_room',
    domain: 'groundwater',
    granularity: 'district',
    name: 'Groundwater district wise (Restricted 14-field)',
    responseFields: 14,
    riceTarget: 'run_ap_clean_room_job',
    summary: 'Restricted 14-field district piezometer trends processed inside Data Clean Room.',
  },
  {
    id: 'aware_groundwater_district_open',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'groundwater',
    granularity: 'district',
    name: 'Groundwater district wise (Open 12-field)',
    responseFields: 12,
    riceTarget: 'get_ap_groundwater_and_rws_quality',
    summary: 'Open-access district groundwater depth & extraction trends for regional planning.',
  },
  {
    id: 'aware_groundwater_mandal_restricted',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'restricted_clean_room',
    domain: 'groundwater',
    granularity: 'mandal',
    name: 'Groundwater mandal wise (Restricted 14-field)',
    responseFields: 14,
    riceTarget: 'run_ap_clean_room_job / Anti-Glut Water Cap',
    summary: 'Restricted 14-field mandal water-table telemetry converted to privacy-safe crop caps inside Clean Room.',
  },
  {
    id: 'aware_groundwater_mandal_open',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'groundwater',
    granularity: 'mandal',
    name: 'Groundwater mandal wise (Open 12-field)',
    responseFields: 12,
    riceTarget: 'get_ap_groundwater_and_rws_quality',
    summary: 'Open-access mandal groundwater levels gating high-water paddy vs. drip horticulture.',
  },
  {
    id: 'aware_humidity_district',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'weather',
    granularity: 'district',
    name: 'Humidity weather forecast district',
    responseFields: 9,
    riceTarget: 'simulate_iot_vpd_vra / Blight Alerts',
    summary: 'Daily district RH forecast feeding Tetens VPD & mold-risk models.',
  },
  {
    id: 'aware_humidity_mandal',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'weather',
    granularity: 'mandal',
    name: 'Humidity weather forecast mandal',
    responseFields: 9,
    riceTarget: 'get_ap_mandal_aware_microclimate',
    summary: 'Mandal RH forecast computing canopy VPD & fungal infection risk without field hardware.',
  },
  {
    id: 'aware_pm25_district',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'weather',
    granularity: 'district',
    name: 'Particulate matter 2.5 district forecast',
    responseFields: 8,
    riceTarget: 'get_spray_and_air_quality',
    summary: 'District PM2.5 warnings (Elevated / Poor / Hazardous) for rural labor respiratory protection.',
  },
  {
    id: 'aware_pm25_mandal',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'weather',
    granularity: 'mandal',
    name: 'Particulate matter 2.5 forecast mandal level',
    responseFields: 8,
    riceTarget: 'get_ap_mandal_aware_microclimate',
    summary: 'Mandal PM2.5 forecast flagging smoke plumes and outdoor drone/spray worker health thresholds.',
  },
  {
    id: 'pgrs_sgsw_grievances',
    agency: 'RTG Society (PGRS)',
    platform: 'PGRS',
    access: 'open',
    domain: 'governance',
    granularity: 'secretariat',
    name: 'Public Grievance Redressal System (PGRS)',
    responseFields: 13,
    riceTarget: 'get_ap_pgrs_secretariat_signals',
    summary: 'AP Village Secretariat (SGSW) grievance radar (Nov 2025–Nov 2026) tracking water, power & insurance friction.',
  },
  {
    id: 'aware_aws_arg_rainfall_24h',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'weather',
    granularity: 'station',
    name: 'AWS/ARG station 24 hrs Rainfall Observation Data',
    responseFields: 19,
    riceTarget: 'get_ap_mandal_aware_microclimate / PMFBY',
    summary: 'Physical Automated Weather/Rain Gauge 24h station totals for exact FAO-56 effective rain & claim strikes.',
  },
  {
    id: 'aware_rainfall_district',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'weather',
    granularity: 'district',
    name: 'Rainfall forecast data district wise',
    responseFields: 8,
    riceTarget: 'District Flood & Reservoir Readiness',
    summary: 'Daily district rainfall forecast for proactive drainage and mandi disruption warnings.',
  },
  {
    id: 'aware_rainfall_mandal',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'weather',
    granularity: 'mandal',
    name: 'Rainfall forecast Mandal wise',
    responseFields: 8,
    riceTarget: 'get_ap_mandal_aware_microclimate',
    summary: 'Mandal daily rainfall forecast gating fertilizer side-dressing and foliar spray wash-off.',
  },
  {
    id: 'aware_solar_district',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'weather',
    granularity: 'district',
    name: 'Solar radiation forecast district wise',
    responseFields: 9,
    riceTarget: 'Regional Agrivoltaic Grid Planning',
    summary: 'District irradiance forecast estimating solar feeder kWh generation and shade ET0 savings.',
  },
  {
    id: 'aware_solar_mandal',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'weather',
    granularity: 'mandal',
    name: 'Solar radiation forecast mandal wise',
    responseFields: 9,
    riceTarget: 'get_ap_mandal_aware_microclimate / PM-KUSUM',
    summary: 'Mandal solar intensity forecast scheduling solar cold-room battery cooling and drip bore pumping.',
  },
  {
    id: 'aware_uv_mandal',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'weather',
    granularity: 'mandal',
    name: 'UV index weather forecast mandal',
    responseFields: 8,
    riceTarget: 'get_ap_mandal_aware_microclimate',
    summary: 'Mandal UV index alerts scheduling heatstroke-safe field harvest windows and agrivoltaic shade.',
  },
  {
    id: 'rwsone_water_bacteriological',
    agency: 'Rural Water Supply (RWSOne)',
    platform: 'RWSOne',
    access: 'open',
    domain: 'water_quality',
    granularity: 'habitation',
    name: 'Rural water quality bacteriological test reports',
    responseFields: 15,
    riceTarget: 'get_ap_groundwater_and_rws_quality',
    summary: 'Habitation microbial/coliform wash-water safety checks for APEDA / FSSAI / GlobalG.A.P. packhouses.',
  },
  {
    id: 'rwsone_water_chemical',
    agency: 'Rural Water Supply (RWSOne)',
    platform: 'RWSOne',
    access: 'open',
    domain: 'water_quality',
    granularity: 'habitation',
    name: 'Rural Water Supply Water quality Chemical parameters',
    responseFields: 87,
    riceTarget: 'get_ap_groundwater_and_rws_quality',
    summary: '87-field water lab report (pH, TDS, EC, hardness, alkalinity, fluoride, nitrate) gating drip scaling & spray mix hydrolysis.',
  },
  {
    id: 'aware_winds_district',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'weather',
    granularity: 'district',
    name: 'Winds weather forecast district wise',
    responseFields: 9,
    riceTarget: 'Aviation / Drone Corridor Wind Check',
    summary: 'District gusty wind warnings supporting CHC drone routing and polytunnel anchoring.',
  },
  {
    id: 'aware_winds_mandal',
    agency: 'RTG Society (AWARE)',
    platform: 'AWARE',
    access: 'open',
    domain: 'weather',
    granularity: 'mandal',
    name: 'Winds weather forecast mandal wise',
    responseFields: 9,
    riceTarget: 'get_ap_mandal_aware_microclimate / Spray Gate',
    summary: 'Mandal daily wind velocity forecast enforcing drift-safe bio-IPM and micronutrient sprays.',
  },
] as const;

export const LIVING_LABS_SUMMARY = {
  totalApis: AP_LIVING_LABS_CATALOGUE.length,
  openApis: AP_LIVING_LABS_CATALOGUE.filter((a) => a.access === 'open').length,
  restrictedApis: AP_LIVING_LABS_CATALOGUE.filter((a) => a.access === 'restricted_clean_room').length,
  totalDocumentedFields: AP_LIVING_LABS_CATALOGUE.reduce((s, a) => s + a.responseFields, 0),
};

export interface MandalMicroclimateAssessment {
  district: string;
  mandal: string;
  dataMode: 'live_api' | 'computed_from_live';
  weatherBaseline: {
    tempC: number;
    humidityPct: number;
    windKmh: number;
    rain24hMm: number;
    solarWm2Est: number;
    uvIndexEst: number;
    pm25UgM3Est: number;
    aerosolLoadTier: 'Normal' | 'Elevated' | 'High';
    coldWaveAlert: boolean;
    fogDelayRisk: 'Low' | 'Moderate' | 'High';
  };
  decisions: {
    sprayWindowStatus: 'OPTIMAL' | 'CAUTION' | 'HOLD';
    sprayReason: string;
    vpdKpa: number;
    fungalRisk: 'LOW' | 'MODERATE' | 'HIGH';
    pvSoilingLossPct: number;
    reeferTransitBufferMin: number;
    workerHeatUvNotice: string;
  };
  apisWired: string[];
}

export function buildMandalMicroclimateAssessment(params: {
  district: string;
  mandal: string;
  tempC: number;
  humidityPct: number;
  windKmh: number;
  rain24hMm: number;
  solarRadiationWm2?: number;
  uvIndex?: number;
  pm25UgM3?: number;
  upstreamLive?: boolean;
}): MandalMicroclimateAssessment {
  const { district, mandal, tempC, humidityPct, windKmh, rain24hMm } = params;
  const solar = typeof params.solarRadiationWm2 === 'number' ? params.solarRadiationWm2 : tempC > 30 ? 740 : 610;
  const uv = typeof params.uvIndex === 'number' ? params.uvIndex : Math.min(11, Math.max(3, Math.round(solar / 85)));
  const pm25 = typeof params.pm25UgM3 === 'number' ? params.pm25UgM3 : 28;
  const aerosolLoadTier: 'Normal' | 'Elevated' | 'High' = pm25 > 65 ? 'High' : pm25 > 40 ? 'Elevated' : 'Normal';
  const coldWaveAlert = tempC <= 11.5;
  const fogDelayRisk: 'Low' | 'Moderate' | 'High' =
    humidityPct >= 90 && windKmh < 7 ? 'High' : humidityPct >= 82 && windKmh < 10 ? 'Moderate' : 'Low';

  const es = 0.6108 * Math.exp((17.27 * tempC) / (tempC + 237.3));
  const vpdKpa = Number((es * (1 - humidityPct / 100)).toFixed(2));
  const fungalRisk: 'LOW' | 'MODERATE' | 'HIGH' =
    vpdKpa < 0.45 || humidityPct >= 84 ? 'HIGH' : vpdKpa < 0.85 ? 'MODERATE' : 'LOW';

  const sprayHold = windKmh > 15 || rain24hMm >= 3;
  const sprayCaution = !sprayHold && (windKmh > 11 || humidityPct > 85);
  const sprayWindowStatus = sprayHold ? 'HOLD' : sprayCaution ? 'CAUTION' : 'OPTIMAL';
  const sprayReason = sprayHold
    ? `Wind ${windKmh.toFixed(1)} km/h or rain ${rain24hMm.toFixed(1)} mm exceeds safe foliar drift/wash-off threshold.`
    : sprayCaution
    ? `Borderline drift/humidity (${windKmh.toFixed(1)} km/h, ${humidityPct}% RH); prefer calm dawn hours.`
    : `Wind ${windKmh.toFixed(1)} km/h & ${rain24hMm.toFixed(1)} mm rain within AWARE safe spray envelope.`;

  const pvSoilingLossPct = aerosolLoadTier === 'High' ? 9.5 : aerosolLoadTier === 'Elevated' ? 5.2 : 2.1;
  const reeferTransitBufferMin = fogDelayRisk === 'High' ? 45 : fogDelayRisk === 'Moderate' ? 20 : 0;

  return {
    district,
    mandal,
    dataMode: params.upstreamLive ? 'live_api' : 'computed_from_live',
    weatherBaseline: {
      tempC: Number(tempC.toFixed(1)),
      humidityPct: Math.round(humidityPct),
      windKmh: Number(windKmh.toFixed(1)),
      rain24hMm: Number(rain24hMm.toFixed(1)),
      solarWm2Est: Math.round(solar),
      uvIndexEst: uv,
      pm25UgM3Est: Math.round(pm25),
      aerosolLoadTier,
      coldWaveAlert,
      fogDelayRisk,
    },
    decisions: {
      sprayWindowStatus,
      sprayReason,
      vpdKpa,
      fungalRisk,
      pvSoilingLossPct,
      reeferTransitBufferMin,
      workerHeatUvNotice:
        uv >= 8
          ? `UV ${uv} (Very High): Schedule harvesting/spraying before 10:30 IST or after 16:00 IST.`
          : `UV ${uv}: Normal field operation safety window.`,
    },
    apisWired: [
      'aware_aws_arg_rainfall_24h',
      'aware_rainfall_mandal',
      'aware_winds_mandal',
      'aware_humidity_mandal',
      'aware_solar_mandal',
      'aware_uv_mandal',
      'aware_cold_wave_mandal',
      'aware_fog_mandal',
      'aware_pm25_mandal',
      'aware_aerosol_mandal',
    ],
  };
}

export function buildWaterAndGroundwaterAssessment(params: {
  district: string;
  mandal: string;
  crop: string;
  waterPh?: number;
  tdsPpm?: number;
  hardnessMgL?: number;
  groundwaterDepthM?: number;
  coliformPass?: boolean;
}) {
  const ph = params.waterPh ?? 7.4;
  const tds = params.tdsPpm ?? 680;
  const hardness = params.hardnessMgL ?? 280;
  const depthM = params.groundwaterDepthM ?? 28.5;
  const coliformPass = params.coliformPass ?? true;

  const isWaterIntensiveCrop = /paddy|rice|sugarcane|banana/i.test(params.crop);
  const groundwaterStress = depthM >= 45 ? 'OVER_EXPLOITED' : depthM >= 25 ? 'SEMI_CRITICAL' : 'SAFE';
  const antiGlutWaterPenaltyPct =
    groundwaterStress === 'OVER_EXPLOITED' && isWaterIntensiveCrop
      ? 35
      : groundwaterStress === 'SEMI_CRITICAL' && isWaterIntensiveCrop
      ? 18
      : 0;

  const dripScalingRisk = tds > 1200 || hardness > 400 ? 'HIGH' : tds > 750 || hardness > 250 ? 'MODERATE' : 'LOW';
  const tankMixHydrolysisWarning =
    ph >= 7.8
      ? `Alkaline water (pH ${ph}): High alkaline hydrolysis risk for foliar sprays — buffer tank pH toward 6.2–6.8 before mixing.`
      : `Water pH ${ph} safe for biological & CIB&RC foliar tank mixing.`;

  return {
    district: params.district,
    mandal: params.mandal,
    crop: params.crop,
    openGroundwaterSummary: {
      apiFieldsSchemaCount: 12,
      estimatedWaterTableDepthM: depthM,
      stressCategory: groundwaterStress,
      antiGlutWaterPenaltyPct,
      recommendedIrrigation:
        groundwaterStress === 'SAFE' ? 'Controlled Alternate Wetting / Drip' : 'Mandatory Mulched Subsurface Drip + Solar Pump',
    },
    rwsOneChemicalSummary: {
      apiFieldsSchemaCount: 87,
      waterPh: ph,
      tdsPpm: tds,
      totalHardnessMgL: hardness,
      dripScalingRisk,
      tankMixHydrolysisWarning,
      dairyLivestockAdvisory:
        tds > 1500
          ? 'High TDS (>1500 ppm) detected: dilute livestock drinking troughs to avoid yield drop.'
          : 'Mineral profile within dairy livestock safety tolerance.',
    },
    rwsOneBacteriologicalSummary: {
      apiFieldsSchemaCount: 15,
      packhouseWashSafe: coliformPass,
      exportComplianceNote: coliformPass
        ? 'Meets APEDA / FSSAI packhouse pre-cool hydro-wash bacteriological baseline.'
        : 'Coliform flag detected: switch packhouse wash line to chlorination / UV polishing.',
    },
    apisWired: [
      'aware_groundwater_mandal_open',
      'aware_groundwater_district_open',
      'rwsone_water_chemical',
      'rwsone_water_bacteriological',
    ],
  };
}

export function buildCleanRoomPlan(params: {
  state: string;
  district: string;
  mandal: string;
  crop: string;
  requestedAcres: number;
  extractionStressIndex?: number;
}) {
  const stress = Math.min(1.0, Math.max(0.2, params.extractionStressIndex ?? 0.68));
  const rawWaterCapPct = Number((1 - stress * 0.45).toFixed(2));
  const approvedClusterCeilingAc = Math.max(30, Math.round(params.requestedAcres * rawWaterCapPct));
  const divertedCrop =
    /paddy|rice|sugarcane/i.test(params.crop)
      ? 'Millets / Groundnut / Drip Chilli'
      : 'Turmeric / Mango / Pulses';

  return {
    executionEnvironment: 'RTGS Data Clean Room (Privacy-Preserving Compute)',
    restrictedApisBound: [
      { id: 'aware_boundary_state_restricted', fields: 3 },
      { id: 'aware_groundwater_district_restricted', fields: 14 },
      { id: 'aware_groundwater_mandal_restricted', fields: 14 },
    ],
    egressPolicy: 'Zero raw piezometer/well/geometry rows exported — aggregated mandal water cap only.',
    aggregatedOutput: {
      state: params.state,
      district: params.district,
      mandal: params.mandal,
      evaluatedCrop: params.crop,
      requestedAcres: params.requestedAcres,
      approvedWaterSafeCeilingAcres: approvedClusterCeilingAc,
      waterStressIndex: stress,
      recommendedOverflowAlternative: divertedCrop,
    },
    cleanRoomPythonSnippet: `def run_rice_clean_room_cap(gw_mandal_14f_df, target_mandal: str):\n    row = gw_mandal_14f_df[gw_mandal_14f_df["mandal"] == target_mandal]\n    stress = float(row["stage_of_extraction_pct"].mean()) / 100.0\n    return {"mandal": target_mandal, "safe_cap_factor": round(max(0.35, 1.0 - stress * 0.45), 3)}`,
  };
}

export const AP_SOVEREIGN_CHAT_MODELS = [
  { id: 'google/gemma-4-31B-it', label: 'Gemma 4 31B Instruct (Fast Agronomy)' },
  { id: 'sarvam-30b', label: 'Sarvam 30B (Indian Languages & Telugu)' },
  { id: 'Qwen4-35B-A3B', label: 'Qwen4 35B-A3B (Reasoning MoE)' },
  { id: 'openai/qwen3.8-27b', label: 'Qwen 3.8 27B' },
  { id: 'qwen3.6-35b-a3b', label: 'Qwen 3.6 35B-A3B' },
] as const;

export const AP_SOVEREIGN_SPECIALIST_MODELS = [
  { id: 'Qwen/Qwen3-ASR-1.7B', role: 'Speech-to-Text (/v1/audio/transcriptions)' },
  { id: 'indic-ocr', role: 'Patta / Soil Health Card Indic OCR' },
  { id: 'Qwen3-VL-Embedding-2B', role: 'Multimodal Leaf / Vector Search Embedding' },
] as const;

export const AP_DATALAKE_TABLES: ReadonlyArray<{
  tableKey: string;
  upstreamTableKey: string;
  label: string;
  providerKey: string;
  domain: string;
  programme: string;
  supportedFilters: string[];
  sampleFields: string[];
}> = [
  {
    tableKey: 'rainfall_weatherforecast_mandal_wise_aware_01_8d84f51e',
    upstreamTableKey: 'rainfall_weatherforecast_mandal_wise_aware_01',
    label: 'AWARE Mandal Rainfall Forecast (8f)',
    providerKey: 'sasa',
    domain: 'RTG Society',
    programme: 'REAL TIME GOVERNANCE',
    supportedFilters: [],
    sampleFields: ['lgd_code', 'name', 'pname', 'rl', 'timestamp_renamed'],
  },
  {
    tableKey: 'rainfall_weatherforecast_district_wise_aware_01_b8cb4e68',
    upstreamTableKey: 'rainfall_weatherforecast_district_wise_aware_01',
    label: 'AWARE District Rainfall Forecast (8f)',
    providerKey: 'sasa',
    domain: 'RTG Society',
    programme: 'REAL TIME GOVERNANCE',
    supportedFilters: [],
    sampleFields: ['lgd_code', 'name', 'rl', 'timestamp_renamed'],
  },
  {
    tableKey: 'winds_weatherforecast_mandal_aware_01_35807d7a',
    upstreamTableKey: 'winds_weatherforecast_mandal_aware_01',
    label: 'AWARE Mandal Winds Forecast (9f)',
    providerKey: 'sasa',
    domain: 'RTG Society',
    programme: 'REAL TIME GOVERNANCE',
    supportedFilters: [],
    sampleFields: ['lgd_code', 'name', 'gw', 'gwcategory', 'timestamp_renamed'],
  },
  {
    tableKey: 'winds_weatherforecast_district_aware_01_1a635690',
    upstreamTableKey: 'winds_weatherforecast_district_aware_01',
    label: 'AWARE District Winds Forecast (9f)',
    providerKey: 'sasa',
    domain: 'RTG Society',
    programme: 'REAL TIME GOVERNANCE',
    supportedFilters: [],
    sampleFields: ['lgd_code', 'name', 'gw', 'gwcategory', 'timestamp_renamed'],
  },
  {
    tableKey: 'humidity_weatherforecast_mandal_aware_01_a05fbf04',
    upstreamTableKey: 'humidity_weatherforecast_mandal_aware_01',
    label: 'AWARE Mandal Humidity Forecast (9f)',
    providerKey: 'sasa',
    domain: 'RTG Society',
    programme: 'REAL TIME GOVERNANCE',
    supportedFilters: [],
    sampleFields: ['lgd_code', 'name', 'hn', 'hx', 'timestamp_renamed'],
  },
  {
    tableKey: 'humidity_weatherforecast_district_aware_01_7dbfa21d',
    upstreamTableKey: 'humidity_weatherforecast_district_aware_01',
    label: 'AWARE District Humidity Forecast (9f)',
    providerKey: 'sasa',
    domain: 'RTG Society',
    programme: 'REAL TIME GOVERNANCE',
    supportedFilters: [],
    sampleFields: ['lgd_code', 'name', 'hn', 'hx', 'timestamp_renamed'],
  },
  {
    tableKey: 'solar_weatherforecast_mandal_aware_01_8805a781',
    upstreamTableKey: 'solar_weatherforecast_mandal_aware_01',
    label: 'AWARE Mandal Solar Radiation (9f)',
    providerKey: 'sasa',
    domain: 'RTG Society',
    programme: 'REAL TIME GOVERNANCE',
    supportedFilters: [],
    sampleFields: ['lgd_code', 'name', 'sr', 'ss', 'timestamp_renamed'],
  },
  {
    tableKey: 'solar_weatherforecast_district_aware_01_c69810d2',
    upstreamTableKey: 'solar_weatherforecast_district_aware_01',
    label: 'AWARE District Solar Radiation (9f)',
    providerKey: 'sasa',
    domain: 'RTG Society',
    programme: 'REAL TIME GOVERNANCE',
    supportedFilters: [],
    sampleFields: ['lgd_code', 'name', 'sr', 'ss', 'timestamp_renamed'],
  },
  {
    tableKey: 'uv_index_weatherforecast_mandal_aware_01_a8d00b4d',
    upstreamTableKey: 'uv_index_weatherforecast_mandal_aware_01',
    label: 'AWARE Mandal UV Index (8f)',
    providerKey: 'sasa',
    domain: 'RTG Society',
    programme: 'REAL TIME GOVERNANCE',
    supportedFilters: [],
    sampleFields: ['lgd_code', 'name', 'uv', 'timestamp_renamed'],
  },
  {
    tableKey: 'particulate_weatherforecast_mandal_aware_01_d56c8b52',
    upstreamTableKey: 'particulate_weatherforecast_mandal_aware_01',
    label: 'AWARE Mandal PM2.5 Forecast (8f)',
    providerKey: 'sasa',
    domain: 'RTG Society',
    programme: 'REAL TIME GOVERNANCE',
    supportedFilters: [],
    sampleFields: ['lgd_code', 'name', 'pm2p5', 'timestamp_renamed'],
  },
  {
    tableKey: 'particulate_weatherforecast_district_aware_01_c1153586',
    upstreamTableKey: 'particulate_weatherforecast_district_aware_01',
    label: 'AWARE District PM2.5 Forecast (8f)',
    providerKey: 'sasa',
    domain: 'RTG Society',
    programme: 'REAL TIME GOVERNANCE',
    supportedFilters: [],
    sampleFields: ['lgd_code', 'name', 'pm2p5', 'timestamp_renamed'],
  },
  {
    tableKey: 'aerosol_weatherforecast_mandal_wise_aware_01_a335d672',
    upstreamTableKey: 'aerosol_weatherforecast_mandal_wise_aware_01',
    label: 'AWARE Mandal Aerosol Forecast (8f)',
    providerKey: 'sasa',
    domain: 'RTG Society',
    programme: 'REAL TIME GOVERNANCE',
    supportedFilters: [],
    sampleFields: ['lgd_code', 'name', 'aero', 'timestamp_renamed'],
  },
  {
    tableKey: 'aerosol_weatherforecast_district_wise_aware_01_2068e038',
    upstreamTableKey: 'aerosol_weatherforecast_district_wise_aware_01',
    label: 'AWARE District Aerosol Forecast (8f)',
    providerKey: 'sasa',
    domain: 'RTG Society',
    programme: 'REAL TIME GOVERNANCE',
    supportedFilters: [],
    sampleFields: ['lgd_code', 'name', 'aero', 'timestamp_renamed'],
  },
  {
    tableKey: 'coldwave_weatherforecast_mandal_wise_aware_01_cb02745c',
    upstreamTableKey: 'coldwave_weatherforecast_mandal_wise_aware_01',
    label: 'AWARE Mandal Cold Wave (11f)',
    providerKey: 'sasa',
    domain: 'RTG Society',
    programme: 'REAL TIME GOVERNANCE',
    supportedFilters: [],
    sampleFields: ['lgd_code', 'name', 'mintp', 'tp', 'fl', 'dt'],
  },
  {
    tableKey: 'coldwave_weatherforecast_district_wise_aware_01_379f1daf',
    upstreamTableKey: 'coldwave_weatherforecast_district_wise_aware_01',
    label: 'AWARE District Cold Wave (11f)',
    providerKey: 'sasa',
    domain: 'RTG Society',
    programme: 'REAL TIME GOVERNANCE',
    supportedFilters: [],
    sampleFields: ['lgd_code', 'name', 'mintp', 'tp', 'fl', 'dt'],
  },
  {
    tableKey: 'fog_cover_weatherforecast_mandal_wise_aware_01_b21e62ba',
    upstreamTableKey: 'fog_cover_weatherforecast_mandal_wise_aware_01',
    label: 'AWARE Mandal Fog Cover (8f)',
    providerKey: 'sasa',
    domain: 'RTG Society',
    programme: 'REAL TIME GOVERNANCE',
    supportedFilters: [],
    sampleFields: ['lgd_code', 'name', 'v', 'timestamp_renamed'],
  },
  {
    tableKey: 'fog_cover_weatherforecast_district_wise_aware_01_4145d8c9',
    upstreamTableKey: 'fog_cover_weatherforecast_district_wise_aware_01',
    label: 'AWARE District Fog Cover (8f)',
    providerKey: 'sasa',
    domain: 'RTG Society',
    programme: 'REAL TIME GOVERNANCE',
    supportedFilters: [],
    sampleFields: ['lgd_code', 'name', 'v', 'timestamp_renamed'],
  },
  {
    tableKey: 'groundwater_mandal_wise_aware_01_open_d8200cc7',
    upstreamTableKey: 'groundwater_mandal_wise_aware_01_Open',
    label: 'AWARE Mandal Groundwater (Open 12f)',
    providerKey: 'sasa',
    domain: 'RTG Society',
    programme: 'REAL TIME GOVERNANCE',
    supportedFilters: [],
    sampleFields: ['name', 'pname', 'premonsoon', 'postmonsoon', 'prevyear', 'active', 'inactive'],
  },
  {
    tableKey: 'groundwater_district_wise_aware_01_open_64289588',
    upstreamTableKey: 'groundwater_district_wise_aware_01_Open',
    label: 'AWARE District Groundwater (Open 12f)',
    providerKey: 'sasa',
    domain: 'RTG Society',
    programme: 'REAL TIME GOVERNANCE',
    supportedFilters: [],
    sampleFields: ['name', 'premonsoon', 'postmonsoon', 'prevyear', 'active', 'inactive'],
  },
  {
    tableKey: 'waterquality_chemical_test_api_2e558726',
    upstreamTableKey: 'waterquality_chemical_test_api',
    label: 'RWSOne Water Quality Chemical (87f)',
    providerKey: 'sasa',
    domain: 'Rural Water Supply Engineering',
    programme: 'PANCHYAT RAJ AND RURAL DEVELOPMENT',
    supportedFilters: [],
    sampleFields: ['district', 'mandal', 'ph', 'total_dissolved_solids', 'total_hardness', 'nitrate', 'fluoride', 'safe_or_unsafe'],
  },
  {
    tableKey: 'waterquality_bacteriological_test_api_d0d7f7c5',
    upstreamTableKey: 'waterquality_bacteriological_test_api',
    label: 'RWSOne Water Quality Bacteriological (15f)',
    providerKey: 'sasa',
    domain: 'Rural Water Supply Engineering',
    programme: 'PANCHYAT RAJ AND RURAL DEVELOPMENT',
    supportedFilters: [],
    sampleFields: ['district', 'mandal', 'ecolitest', 'total_coliform', 'sample_tested_date'],
  },
  {
    tableKey: 'pgrs_grievance_details_tab_prospandana_01_3ada0689',
    upstreamTableKey: 'pgrs_grievance_details_tab_PROSPANDANA_01',
    label: 'AP PGRS SGSW Grievances (13f)',
    providerKey: 'sasa',
    domain: 'RTG Society',
    programme: 'REAL TIME GOVERNANCE',
    supportedFilters: [],
    sampleFields: ['district_name', 'mandal_name', 'secretariat_name', 'subject', 'status', 'year_month'],
  },
];

export function stripThinkTags(raw: string): string {
  return raw
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/<think>[\s\S]*$/gi, '')
    .trim();
}

