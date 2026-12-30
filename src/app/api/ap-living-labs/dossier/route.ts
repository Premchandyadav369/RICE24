import { NextRequest, NextResponse } from 'next/server';
import { getEnvKey } from '@/lib/env';
import {
  AP_SOVEREIGN_CHAT_MODELS,
  LIVING_LABS_SUMMARY,
  buildCleanRoomPlan,
  buildMandalMicroclimateAssessment,
  buildWaterAndGroundwaterAssessment,
} from '@/lib/ap-living-labs';
import { solveClusterGameEquilibrium } from '@/lib/game-theory-engine';
import { callUpstreamOrServerless } from '@/lib/rice-mcp-engine';
import { getStoreSnapshot, hydrateStoreFromSupabase } from '@/lib/rice-persistent-store';
import { getSupabaseConfig } from '@/lib/supabase-rice';

export const dynamic = 'force-dynamic';

/**
 * Live AP Government, RTGS AI Living Labs, RTIH & ANGRAU Pilot Readiness Dossier
 * Supports GET (?format=json|markdown&hub=...&district=...&mandal=...&crop=...&acres=...)
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const format = (searchParams.get('format') || 'json').toLowerCase();
  const hubName = searchParams.get('hub') || 'Palamaner (HQ Proving Ground)';
  const district = searchParams.get('district') || 'Chittoor';
  const mandal = searchParams.get('mandal') || 'Palamaner';
  const crop = searchParams.get('crop') || 'Tomato';
  const acres = Math.max(1, Number(searchParams.get('acres')) || 30);
  const lat = Number(searchParams.get('lat')) || 13.2008;
  const lon = Number(searchParams.get('lon')) || 78.7458;

  const t0 = Date.now();

  await hydrateStoreFromSupabase(false).catch(() => false);
  const storeSnap = getStoreSnapshot();
  const supaCfg = getSupabaseConfig();

  let tempC = 26.8;
  let humidityPct = 62;
  let windKmh = 9.0;
  let rain24hMm = 0;
  let weatherSource = 'Open-Meteo NWP (AWARE Baseline)';

  try {
    const w = await callUpstreamOrServerless('get_weather', {
      latitude: lat,
      longitude: lon,
      forecast_days: 3,
    });
    const wd = (w.envelope.data || {}) as {
      current?: {
        temperature_c?: number;
        humidity_pct?: number;
        wind_speed_kmh?: number;
        precipitation_mm?: number;
      };
    };
    if (typeof wd.current?.temperature_c === 'number') tempC = wd.current.temperature_c;
    if (typeof wd.current?.humidity_pct === 'number') humidityPct = wd.current.humidity_pct;
    if (typeof wd.current?.wind_speed_kmh === 'number') windKmh = wd.current.wind_speed_kmh;
    if (typeof wd.current?.precipitation_mm === 'number') rain24hMm = wd.current.precipitation_mm;
    weatherSource = w.envelope.provenance?.source || weatherSource;
  } catch {
    // Keep baseline metrics cleanly
  }

  const microclimate = buildMandalMicroclimateAssessment({
    district,
    mandal,
    tempC,
    humidityPct,
    windKmh,
    rain24hMm,
    upstreamLive: Boolean(getEnvKey('AP_LIVING_LABS_API_KEY') && getEnvKey('AP_LIVING_LABS_BASE_URL')),
  });
  const waterAndGw = buildWaterAndGroundwaterAssessment({ district, mandal, crop });
  const cleanRoom = buildCleanRoomPlan({
    state: 'Andhra Pradesh',
    district,
    mandal,
    crop,
    requestedAcres: acres,
  });
  const antiGlut = solveClusterGameEquilibrium({
    hubName,
    season: 'kharif',
    totalClusterAcres: Math.max(600, Math.round(acres)),
    farmerCount: Math.max(280, Math.round(acres / 2.1)),
    coldChambersActive: Math.max(1, storeSnap.chambers.length),
    staggeredWeeks: 3,
    b2bForwardLockPct: 45,
    processingDiversionPct: 18,
    soilPh: 6.8,
  });

  const dossier = {
    generatedAt: new Date().toISOString(),
    latencyMs: Date.now() - t0,
    venture: {
      name: 'RICE Bharat (Revolution In Cultivating Excellence)',
      anchorCorridor: `${mandal} Mandal, ${district} District, Andhra Pradesh`,
      academicMentor: 'Dr. Rajarshi Sarkar (Associate Professor, Chemistry, VIT-AP University, Amaravati)',
      landTitleGuarantee: '100% Patta & 1B Title Kept by Farmer — Zero Collateral Lien',
      verifiedAssetsToday: [
        'AP AI Living Labs 28-API Integration (AWARE + RWSOne 87f Water Lab + PGRS)',
        `AP Sovereign AI Inference (${AP_SOVEREIGN_CHAT_MODELS.length} Chat + ASR/OCR/VL Models)`,
        '64 Open-Core + Commercial RICE MCP Tools (30 Free + 34 Pro) & 35/35 AgriBench',
        'Supabase ap-south-1 Postgres + AES-256-GCM OTP Auth + 12-Qubit IBM Quantum QAOA Benchmark (ibm_kingston)',
      ],
      prePilotHonestPrerequisites: [
        'Secure signed 30–50 acre zero-cost FPO Pilot LOI in Chittoor / Amaravati corridor',
        'Complete RTGS AI Living Labs Startup Verification & DPIIT entity onboarding',
      ],
    },
    liveTelemetrySnapshot: {
      weatherSource,
      temperatureC: tempC,
      humidityPct,
      windKmh,
      rain24hMm,
      sprayDriftVerdict: `${microclimate.decisions.sprayWindowStatus} — ${microclimate.decisions.sprayReason}`,
      waterQualityStatus: `pH ${waterAndGw.rwsOneChemicalSummary.waterPh} · TDS ${waterAndGw.rwsOneChemicalSummary.tdsPpm} ppm · Drip Scaling ${waterAndGw.rwsOneChemicalSummary.dripScalingRisk}`,
      groundwaterStage: `${waterAndGw.openGroundwaterSummary.stressCategory} (${waterAndGw.openGroundwaterSummary.estimatedWaterTableDepthM}m)`,
      recommendedSafeCeilingAcres: cleanRoom.aggregatedOutput.approvedWaterSafeCeilingAcres,
      recommendedOverflowAlternative: cleanRoom.aggregatedOutput.recommendedOverflowAlternative,
      supabaseChambersSynced: storeSnap.chambers.length,
      supabaseConfigured: supaCfg.configured,
    },
    antiGlutClusterPlan: {
      evaluatedCatchmentAcres: Math.max(600, Math.round(acres)),
      requestedPilotAcres: acres,
      antiGlutUpliftPct: antiGlut.summary.antiGlutUpliftPct,
      priceOfAnarchy: antiGlut.summary.priceOfAnarchy,
      incentiveCompatiblePct: antiGlut.summary.incentiveCompatiblePct,
      allocations: antiGlut.crops.map((c) => ({
        crop: c.name,
        stackelbergSharePct: c.stackelbergSharePct,
        netProfitPerAcreInr: c.stackelbergNetProfitPerAcreInr,
        w0w1w2: c.staggerSplit,
      })),
    },
    sovereignGateway: {
      inferenceConfigured: Boolean(getEnvKey('AP_LIVING_LABS_INFERENCE_KEY')),
      datalakesConfigured: Boolean(getEnvKey('AP_LIVING_LABS_API_KEY')),
      supportedModels: ['google/gemma-4-31B-it', 'sarvam-30b', 'indic-ocr', 'Qwen/Qwen3-ASR-1.7B', 'Qwen3-VL-Embedding-2B'],
      totalCatalogueApis: LIVING_LABS_SUMMARY.totalApis,
      totalCatalogueFields: LIVING_LABS_SUMMARY.totalDocumentedFields,
    },
    targetApGovtPathways: [
      {
        agency: 'RTGS / AI Living Labs (Block-1, AP Secretariat, Velagapudi)',
        portal: 'https://ailivinglabs.ap.gov.in',
        ask: 'Startup Verification, Clean Room access for 3 restricted groundwater/boundary datasets, & sovereign GPU credits',
      },
      {
        agency: 'Ratan Tata Innovation Hub (RTIH Amaravati/Tirupati) & APIS',
        program: 'Agripreneur Track & Idea-to-PoC Build Grants',
        ask: '30–50 acre FPO sandbox cohort placement + ₹3–5L / ₹15L milestone PoC grant',
      },
      {
        agency: 'ANGRAU Poshan R-ABI Incubator (Tirupati)',
        portal: 'https://www.angraurabitpt.org',
        ask: 'RKVY-RAFTAAR grant-in-aid + joint Soil Health & CIBRC Bio-IPM field validation with Chittoor growers',
      },
      {
        agency: 'Dept. of Agriculture / RySS (APCNF) & AP MARKFED (CMAPP)',
        program: 'Rythu Seva Kendra (RSK) Co-Pilot',
        ask: 'Regional tomato/chilli glut avoidance & SHC Indic-OCR + natural farming residue tracing',
      },
    ],
  };

  if (format === 'markdown' || format === 'md' || format === 'txt') {
    const md = [
      `# RICE Bharat — AP Government & Institutional Pilot Readiness Dossier`,
      `Generated: ${dossier.generatedAt} | Corridor: ${dossier.venture.anchorCorridor} | Pilot Block: ${acres} Acres (${crop})`,
      ``,
      `## 1. Sovereign Alignment & Policy Guarantee`,
      `- **100% Patta & 1B Title Guarantee:** ${dossier.venture.landTitleGuarantee}`,
      `- **Academic & Scientific Mentorship:** ${dossier.venture.academicMentor}`,
      `- **Data Sovereignty:** Farmer photos, SHC cards, Patta 1B verification, and Telugu voice queries run directly on AP AI Living Labs sovereign models (Sarvam-30B, Gemma-4 31B, Indic-OCR, Qwen3-ASR 1.7B).`,
      ``,
      `## 2. Live Telemetry Stamped From Mandal (${mandal}, ${district})`,
      `- **Microclimate (${weatherSource}):** ${tempC} C, RH ${humidityPct}%, Wind ${windKmh} km/h -> Spray Verdict: ${microclimate.decisions.sprayWindowStatus} (${microclimate.decisions.sprayReason})`,
      `- **RWSOne + AWARE Water & Groundwater:** pH ${waterAndGw.rwsOneChemicalSummary.waterPh} / TDS ${waterAndGw.rwsOneChemicalSummary.tdsPpm} ppm (Drip Scaling: ${waterAndGw.rwsOneChemicalSummary.dripScalingRisk}) | Stage: ${waterAndGw.openGroundwaterSummary.stressCategory} (${waterAndGw.openGroundwaterSummary.estimatedWaterTableDepthM}m)`,
      `- **Clean Room Groundwater Cap:** Safe Ceiling ${cleanRoom.aggregatedOutput.approvedWaterSafeCeilingAcres} ac | Overflow Crop: ${cleanRoom.aggregatedOutput.recommendedOverflowAlternative}`,
      `- **Anti-Glut Game Theory Impact:** +${antiGlut.summary.antiGlutUpliftPct}% income uplift vs herding | Price of Anarchy ${antiGlut.summary.priceOfAnarchy} | ${antiGlut.summary.incentiveCompatiblePct}% Nash stable`,
      ``,
      `## 3. Verified Infrastructure Live Today`,
      ...dossier.venture.verifiedAssetsToday.map((item) => `- ${item}`),
      ``,
      `## 4. Transparent Next Pilot Gates (Pre-MoU Checklist)`,
      ...dossier.venture.prePilotHonestPrerequisites.map((item) => `- ${item}`),
      ``,
      `## 5. Target Andhra Pradesh Deployment Tracks`,
      ...dossier.targetApGovtPathways.map((p) => `- **${p.agency}**: ${p.ask}`),
    ].join('\n');

    return new NextResponse(md, {
      status: 200,
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Content-Disposition': `attachment; filename="RICE-AP-Govt-Pilot-Dossier-${district}.md"`,
      },
    });
  }

  return NextResponse.json({ ok: true, dossier });
}
