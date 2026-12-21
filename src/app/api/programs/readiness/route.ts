import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export interface GlobalProgramProfile {
  id: string;
  name: string;
  region: string;
  authority: string;
  fundingType: string;
  maxAward: string;
  acceptanceTier: 'High-Priority Sovereign Fit' | 'Strong Equity-Free Match' | 'Global Venture Accelerator';
  fitScore: number;
  alignedSectors: string[];
  whyRiceWins: string[];
  evaluatorAsk: string[];
  qatarOrLocalPilotPlan: string;
  applyUrl: string;
  f6sCopySummary: string;
}

export const GLOBAL_STARTUP_PROGRAMS: GlobalProgramProfile[] = [
  {
    id: 'startup-qatar-start',
    name: 'Startup Qatar Investment Program — START & GROW',
    region: 'Qatar (Doha · QDB / Invest Qatar)',
    authority: 'Qatar Development Bank (QDB)',
    fundingType: 'Mixed Equity / Sovereign Relocation + Subsidies',
    maxAward: 'Up to $1.1M (START) / $5.5M (GROW)',
    acceptanceTier: 'High-Priority Sovereign Fit',
    fitScore: 96,
    alignedSectors: [
      'AgriTech',
      'Climate Tech',
      'AI & ML',
      'Energy Tech',
      'B2B SaaS',
      'FinTech',
      'Supply Chain Tech',
      'IoT & Big Data',
      'Robotics & Drones',
    ],
    whyRiceWins: [
      'Matches 9 of Startup Qatar’s 15 Priority Sectors simultaneously in one working production OS.',
      'Solves National Food Security Strategy via solar-cooled protected agriculture (-41% ET₀ water evaporation at 45°C+ ambient) & cold-chain spoilage drop (22% → 4%).',
      'AI-Native & Zero-Hallucination: 43 deterministic MCP tools + PlantVillage/IP102 pathology CV eligible for Startup Qatar AI Compute Credits & QSTP R&D co-deployment.',
      'Proven MVP live today (TRL-8): 24 operational modules, B2B traceability, T+0 escrow, and instant English/Telugu/Arabic extensibility.',
    ],
    evaluatorAsk: [
      'Establish QFC / QSTP registered entity & anchor engineering/agritech hub in Doha.',
      'Launch a 6-month Al-Khor / Shahaniya arid agrivoltaics + solar cold-chain pilot with Qatari commercial greenhouses.',
      'Partner with QEERI & Qatar University on high-salinity soil reclamation and desert solar cooling telemetry.',
    ],
    qatarOrLocalPilotPlan:
      'Deploy a 50-hectare Arid Controlled-Environment + Solar Micro-Cold hub in Al-Khor integrating seawater-desal drip budgets, QEERI PV cooling sensors, and Hassad Food cold-chain e-NWR traceability.',
    applyUrl: 'https://www.f6s.com/sqinvestmentprogram',
    f6sCopySummary:
      'RICE Bharat is building the Rural Acre & Arid Food-Security Operating System—uniting elevated agrivoltaic solar canopies (-41% crop water evaporation), 43 deterministic AI MCP engines (FAO-56 irrigation, 28-class PlantVillage+IP102 CV pathology), 10 km solar micro-cold storage (cutting spoilage from 22% to 4%), and embedded WHR working capital + T+0 B2B escrow. Via Startup Qatar START ($1.1M), we will establish our GCC headquarters in QSTP/QFC to deploy AI-driven arid agrivoltaic cold hubs for Qatari protected farms and regional food-security importers.',
  },
  {
    id: 'hub71-climatetech',
    name: 'Hub71 & Hub71+ ClimateTech',
    region: 'UAE (Abu Dhabi · ADGM)',
    authority: 'Mubadala & Abu Dhabi Investment Office',
    fundingType: 'Equity-Free Incentives + Capital Match',
    maxAward: 'AED 500k–750k Equity-Free + ADGM Perks',
    acceptanceTier: 'High-Priority Sovereign Fit',
    fitScore: 93,
    alignedSectors: ['Climate Tech', 'AgriTech', 'Energy Tech', 'AI & ML'],
    whyRiceWins: [
      'Direct fit for UAE Net Zero 2050 & National Food Security Strategy via Verra VM0042 carbon dMRV + agrivoltaics.',
      'Production-ready B2B cold-chain & port-to-farm APIs built for Abu Dhabi Ports / Silal / Fresh food corridors.',
    ],
    evaluatorAsk: [
      'ADGM entity incorporation and Abu Dhabi MENA HQ commitment.',
      'Pilot agreement with local food/agritech enterprises (e.g., Silal / Elite Agro).',
    ],
    qatarOrLocalPilotPlan: 'ADGM climate-fintech HQ + Liwa arid date/tomato solar micro-cold pilot.',
    applyUrl: 'https://www.hub71.com',
    f6sCopySummary:
      'RICE pairs Verra VM0042 digital carbon MRV with elevated solar cooling and solar cold hubs—turning MENA arid acreage into verifiable water-saving, carbon-negative food supply.',
  },
  {
    id: 'kaust-waed-ksa',
    name: 'KAUST TAQADAM & Wa’ed Ventures / Monsha’at',
    region: 'Saudi Arabia (Thuwal / Riyadh)',
    authority: 'KAUST + Aramco Wa’ed + Monsha’at',
    fundingType: 'Zero-Equity Grants ($40k–$100k) + Seed ($500k+)',
    maxAward: '$100k Non-Dilutive + $500k–$2M Venture',
    acceptanceTier: 'High-Priority Sovereign Fit',
    fitScore: 91,
    alignedSectors: ['AgriTech', 'Energy Tech', 'Climate Tech', 'IoT & Big Data'],
    whyRiceWins: [
      'Aligns with Saudi Vision 2030 Red Sea / Al-Ula water-efficiency mandates and desert agrivoltaics research.',
      'Combines B2B greenhouse water telemetry with off-grid solar cold hubs for remote oasis growers.',
    ],
    evaluatorAsk: [
      'Founder participation in KAUST accelerator cohort & KSA commercial pilot.',
    ],
    qatarOrLocalPilotPlan: 'Al-Khobar / Al-Ahsa solar cold & date/horticulture B2B escrow deployment.',
    applyUrl: 'https://taqadam.kaust.edu.sa',
    f6sCopySummary:
      'RICE deploys AI-calibrated ET₀ drip budgets and solar cold hubs that halve agricultural groundwater extraction across Saudi arid belts.',
  },
  {
    id: 'enterprisesg-30x30',
    name: 'EnterpriseSG Startup SG Tech & Temasek Liveability',
    region: 'Singapore (APAC)',
    authority: 'Enterprise Singapore / SEEDS Capital / Temasek',
    fundingType: 'Non-Dilutive Grant + Co-Investment',
    maxAward: 'S$250k–S$1M+ Grant / S$2M Co-Invest',
    acceptanceTier: 'Strong Equity-Free Match',
    fitScore: 89,
    alignedSectors: ['AgriTech', 'Food Security', 'Supply Chain Tech', 'Carbon MRV'],
    whyRiceWins: [
      'Supports Singapore “30 by 30” urban/regional farm resilience and ASEAN cold-chain import sourcing.',
      'Built-in EUDR / GlobalG.A.P. / ONDC export passports verify pesticide-safe tropical imports.',
    ],
    evaluatorAsk: [
      'ACRA entity incorporation and local IP / AI R&D commercialization milestone.',
    ],
    qatarOrLocalPilotPlan: 'Singapore regional cold-chain import passport connecting ASEAN farms to SG distributors.',
    applyUrl: 'https://www.startupsg.gov.sg',
    f6sCopySummary:
      'RICE equips Singapore buyers and regional tropical clusters with deterministic pest/residue AI passports and Q10 cold-chain shelf extension.',
  },
  {
    id: 'eit-food-eic',
    name: 'EIT Food Launchpad & EIC Accelerator',
    region: 'European Union (Horizon Europe)',
    authority: 'European Innovation Council & EIT',
    fundingType: 'Equity-Free Grant + Blended Equity',
    maxAward: 'Up to €2.5M Grant (+ €15M Equity)',
    acceptanceTier: 'Strong Equity-Free Match',
    fitScore: 88,
    alignedSectors: ['Regenerative Ag', 'EUDR Compliance', 'Carbon MRV', 'Deep Tech AI'],
    whyRiceWins: [
      'Native polygon EUDR deforestation/traceability proof for Coffee, Spices & Horticulture exported to EU.',
      'Verra VM0042 + soil organic carbon calibration meets EU Soil Mission targets.',
    ],
    evaluatorAsk: [
      'EU subsidiary establishment & TRL-6 to TRL-8 multi-country validation.',
    ],
    qatarOrLocalPilotPlan: 'Spain/Greece Mediterranean olive & greenhouse solar-drip pilot + EUDR import rail.',
    applyUrl: 'https://www.eitfood.eu',
    f6sCopySummary:
      'RICE provides EUDR-compliant field polygons, non-chemical bio-IPM escalation, and solar micro-cold storage from EU greenhouses to smallholder import origins.',
  },
  {
    id: 'nabard-rkvy-india',
    name: 'RKVY-RAFTAAR, NABARD FPO & Startup India Seed Fund',
    region: 'India (Pan-India 15 ICAR Zones)',
    authority: 'Ministry of Agriculture / NABARD / DPIIT',
    fundingType: 'Zero-Equity Govt Grant + Concessional Debt',
    maxAward: '₹25L–₹50L Grant + ₹5 Cr AIF Cold Subsidy',
    acceptanceTier: 'Strong Equity-Free Match',
    fitScore: 98,
    alignedSectors: ['FPO Operations', 'e-NAM & ONDC', 'PM-KUSUM Solar', 'WDRA e-NWR'],
    whyRiceWins: [
      'Built directly around Indian DPI: AgriStack DCS, ONDC AGR10, PM-KUSUM 60% solar, FCO Form-O & e-NWR credit.',
      'Covers 15 ICAR zones, 760 Indian districts GeoJSON, and Telugu/English/Hindi voice UX today.',
    ],
    evaluatorAsk: [
      'DPIIT Startup India recognition & KVK / R-ABI incubator incubation tie-up.',
    ],
    qatarOrLocalPilotPlan: 'Multi-state 18 FPO cluster rollout across AP, MH, MP, HR & AS.',
    applyUrl: 'https://seedfund.startupindia.gov.in',
    f6sCopySummary:
      'RICE unifies PM-KUSUM solar pumps, 10 km micro-cold hubs, FPO bulk input pooling, and 70% e-NWR financing across 15 ICAR zones.',
  },
  {
    id: 'yc-techstars',
    name: 'Y Combinator & Techstars Sustainability',
    region: 'USA / Global',
    authority: 'Y Combinator / Techstars',
    fundingType: 'Standard Venture Accelerator',
    maxAward: '$500k (YC) / $120k (Techstars)',
    acceptanceTier: 'Global Venture Accelerator',
    fitScore: 92,
    alignedSectors: ['Vertical AI', 'System of Action', 'Embedded Fintech', 'Climate Tech'],
    whyRiceWins: [
      'Exact fit for YC Vertical AI + System of Action RFS: 60s WhatsApp Whisper voice wedge + 3.4x–4.2x fintech take-rate.',
      'High shipping velocity (43 MCP tools, 13/13 AgriBench, live production architecture built cleanly).',
    ],
    evaluatorAsk: [
      'Live weekly FPO retention/GMV velocity & clear US Delaware C-Corp / India flip or parent structure.',
    ],
    qatarOrLocalPilotPlan: 'Delaware C-Corp parent scaling India + GCC + LatAm tropical smallholder belts.',
    applyUrl: 'https://www.ycombinator.com/apply',
    f6sCopySummary:
      'RICE turns fragmented 1–3 acre farms into bankable fintech + cold-chain clusters using a 60s WhatsApp voice wedge and 43 deterministic AI tools.',
  },
];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const programId = searchParams.get('id');
  const selected = programId
    ? GLOBAL_STARTUP_PROGRAMS.find((p) => p.id === programId) || GLOBAL_STARTUP_PROGRAMS[0]
    : null;

  return NextResponse.json({
    service: 'rice-global-programs-readiness',
    totalPrograms: GLOBAL_STARTUP_PROGRAMS.length,
    selected,
    programs: GLOBAL_STARTUP_PROGRAMS,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      programId?: string;
      stage?: 'START_MVP' | 'GROW_SCALE';
      ambientTempC?: number;
      hectares?: number;
    };

    const program =
      GLOBAL_STARTUP_PROGRAMS.find((p) => p.id === body.programId) || GLOBAL_STARTUP_PROGRAMS[0];
    const stage = body.stage === 'GROW_SCALE' ? 'GROW_SCALE' : 'START_MVP';
    const ambientTempC = Math.min(52, Math.max(25, Number(body.ambientTempC ?? 45)));
    const hectares = Math.min(5000, Math.max(5, Number(body.hectares ?? 50)));

    // Arid & GCC Food Security Simulation (Doha / Abu Dhabi / Rajasthan dry summer conditions)
    const openFieldEvapLossPct = 68;
    const agrivoltaicShadeEvapCutPct = Number((35 + (ambientTempC - 35) * 0.45).toFixed(1));
    const solarKwDeployed = Math.round(hectares * 24); // ~24 kW/ha under 28% GCR
    const annualSolarMwh = Math.round(solarKwDeployed * 1.85); // High MENA irradiance
    const spoilageSavedTonnes = Math.round(hectares * 42 * 0.18); // 22% -> 4% cold save on protected tomatoes/greens
    const importValueReplacedUsd = Math.round(spoilageSavedTonnes * 1150 + hectares * 28000);
    const waterSavedCubicMeters = Math.round(hectares * 14000 * (agrivoltaicShadeEvapCutPct / 100));

    return NextResponse.json({
      program,
      stage,
      recommendedTrack:
        stage === 'GROW_SCALE'
          ? 'GROW Track (Up to $5.5M) — Proven multi-cluster ARR expansion'
          : 'START Track (Up to $1.1M) — MVP live + First Local Market Pilot',
      aridFoodSecuritySimulation: {
        ambientTempC,
        hectares,
        openFieldEvapLossPct,
        agrivoltaicShadeEvapCutPct,
        solarKwDeployed,
        annualSolarMwh,
        spoilageSavedTonnes,
        waterSavedCubicMeters,
        importValueReplacedUsd,
      },
      generatedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({ error: 'Unable to evaluate global program readiness' }, { status: 400 });
  }
}
