import { NextRequest, NextResponse } from 'next/server';
import { logFintechUnderwriteAsync } from '@/lib/rice-persistent-store';

export interface FintechUnderwriteInput {
  crop: string;
  acres: number;
  storedQuintals: number;
  modalPricePerQ: number;
  holdDays: number;
  inputBnplInr: number;
  clusterFarmers: number;
  avgGmvPerFarmerInr: number;
  whrAdoptionPct: number;
  coldAdoptionPct: number;
}

const DEFAULT_INPUT: FintechUnderwriteInput = {
  crop: 'Tomato (Arka Rakshak)',
  acres: 3.5,
  storedQuintals: 140,
  modalPricePerQ: 2450,
  holdDays: 45,
  inputBnplInr: 42000,
  clusterFarmers: 280,
  avgGmvPerFarmerInr: 360000,
  whrAdoptionPct: 62,
  coldAdoptionPct: 75,
};

function clampNum(value: unknown, fallback: number, min: number, max: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function sanitizeInput(raw: Partial<FintechUnderwriteInput> = {}): FintechUnderwriteInput {
  const crop = typeof raw.crop === 'string' && raw.crop.trim().length > 0 ? raw.crop.trim().slice(0, 64) : DEFAULT_INPUT.crop;
  return {
    crop,
    acres: clampNum(raw.acres, DEFAULT_INPUT.acres, 0.5, 500),
    storedQuintals: clampNum(raw.storedQuintals, DEFAULT_INPUT.storedQuintals, 5, 25000),
    modalPricePerQ: clampNum(raw.modalPricePerQ, DEFAULT_INPUT.modalPricePerQ, 300, 35000),
    holdDays: clampNum(raw.holdDays, DEFAULT_INPUT.holdDays, 7, 180),
    inputBnplInr: clampNum(raw.inputBnplInr, DEFAULT_INPUT.inputBnplInr, 0, 2500000),
    clusterFarmers: clampNum(raw.clusterFarmers, DEFAULT_INPUT.clusterFarmers, 10, 100000),
    avgGmvPerFarmerInr: clampNum(raw.avgGmvPerFarmerInr, DEFAULT_INPUT.avgGmvPerFarmerInr, 50000, 2500000),
    whrAdoptionPct: clampNum(raw.whrAdoptionPct, DEFAULT_INPUT.whrAdoptionPct, 5, 95),
    coldAdoptionPct: clampNum(raw.coldAdoptionPct, DEFAULT_INPUT.coldAdoptionPct, 5, 98),
  };
}

function computeUnderwriting(input: FintechUnderwriteInput) {
  const storedGrossValueInr = Math.round(input.storedQuintals * input.modalPricePerQ);

  // Harvest distress spot dump suffers middleman grading cuts + peak-glut price compression (~22%)
  const spotDistressRealizationInr = Math.round(storedGrossValueInr * 0.78);

  // e-NWR / WHR formal warehouse receipt financing: 70% LTV at 11.5% p.a. (grain) or 12.5% (cold-crate TReDS/PO bridge) vs 36% informal sahukar rate
  const isNonPerishable = /paddy|rice|wheat|maize|groundnut|soy|chilli|turmeric|gram|pulse/i.test(input.crop);
  const recommendedMaxHoldDays = isNonPerishable ? 180 : 21;
  const effectiveHoldDays = Math.min(input.holdDays, recommendedMaxHoldDays);
  const formalAnnualRate = isNonPerishable ? 0.115 : 0.125;
  const whrCreditLimitInr = Math.round(storedGrossValueInr * 0.7);
  const kccAnchorLimitInr = Math.round(input.acres * 38000);
  const formalInterestInr = Math.round(whrCreditLimitInr * formalAnnualRate * (effectiveHoldDays / 365));
  const informalInterestInr = Math.round(whrCreditLimitInr * 0.36 * (effectiveHoldDays / 365));
  const interestSavedInr = Math.max(0, informalInterestInr - formalInterestInr);

  // Off-peak hold price appreciation (+18% median in cold chain) net of solar micro-cold opex (Rs 95/q/30d)
  const expectedOffPeakGrossInr = Math.round(storedGrossValueInr * 1.18);
  const coldStorageFeeInr = Math.round(input.storedQuintals * 95 * (effectiveHoldDays / 30));
  const escrowTakeFeeInr = Math.round(expectedOffPeakGrossInr * 0.014);
  const netEscrowPayoutInr = Math.max(
    0,
    expectedOffPeakGrossInr - coldStorageFeeInr - input.inputBnplInr - formalInterestInr - escrowTakeFeeInr
  );

  // Net economic lift vs harvest distress dump (accounting for BNPL repaid in both scenarios)
  const spotAfterBnplInr = Math.max(0, spotDistressRealizationInr - input.inputBnplInr);
  const netFarmerGainInr = netEscrowPayoutInr - spotAfterBnplInr;
  const riskGrade = input.coldAdoptionPct >= 60 && input.acres >= 1 ? 'A- (Cold + Collateral Verified)' : 'B+ (Field Telemetry Verified)';
  const collateralInstrument = (isNonPerishable ? 'ENWR_WHR_70' : 'COLD_CRATE_TREDS_70') as
    | 'ENWR_WHR_70'
    | 'COLD_CRATE_TREDS_70';
  const collateralTrack = isNonPerishable
    ? 'WDRA Statutory Negotiable e-NWR (Banks & NBFCs @ 10.5%–11.5%)'
    : 'Buyer-Backed Cold-Crate + TReDS/ONDC PO Working Capital (Max 21d Perishable Track)';
  const collarUpsideSharePct = 65;

  // a16z Vertical SaaS vs Embedded Fintech Take-Rate Model across cluster
  const annualClusterGmvInr = Math.round(input.clusterFarmers * input.avgGmvPerFarmerInr);
  const saasArrPerFarmerInr = 2400; // Rs 200/mo pure SaaS baseline
  const saasArrInr = input.clusterFarmers * saasArrPerFarmerInr;

  const bnplGmvInr = Math.round(annualClusterGmvInr * 0.18 * (input.coldAdoptionPct / 100));
  const whrOriginatedVolumeInr = Math.round(annualClusterGmvInr * 0.45 * (input.whrAdoptionPct / 100));
  const ondcEscrowVolumeInr = Math.round(annualClusterGmvInr * (input.coldAdoptionPct / 100) * 0.85);

  const bnplTakeInr = Math.round(bnplGmvInr * 0.025); // 2.5% input supplier + BNPL spread
  const whrTakeInr = Math.round(whrOriginatedVolumeInr * 0.015); // 1.5% lender origination + servicing bps
  const escrowTakeInr = Math.round(ondcEscrowVolumeInr * 0.014); // 1.4% verified buyer-to-trust escrow settlement
  const energyCarbonTakeInr = Math.round(input.clusterFarmers * 1850 * (input.coldAdoptionPct / 100)); // Solar wheeling + Verra VM0042 servicing

  const totalFintechTakeInr = bnplTakeInr + whrTakeInr + escrowTakeInr + energyCarbonTakeInr;
  const totalRevenueInr = saasArrInr + totalFintechTakeInr;
  const fintechMultiplier = saasArrInr > 0 ? Number((totalRevenueInr / saasArrInr).toFixed(2)) : 1;
  const effectiveTakeRatePct = annualClusterGmvInr > 0 ? Number(((totalFintechTakeInr / annualClusterGmvInr) * 100).toFixed(2)) : 0;

  // Unit economics (CAC = Rs 3,400 per cluster-onboarded farmer via WhatsApp/FPO wedge, 76% blended gross margin)
  const cacPerFarmerInr = 3400;
  const annualArpuInr = Math.round(totalRevenueInr / input.clusterFarmers);
  const annualGrossProfitPerFarmerInr = Math.round(annualArpuInr * 0.76);
  const ltv3YrInr = annualGrossProfitPerFarmerInr * 3;
  const ltvToCacRatio = Number((ltv3YrInr / cacPerFarmerInr).toFixed(1));
  const cacPaybackMonths = annualGrossProfitPerFarmerInr > 0
    ? Number(((cacPerFarmerInr / annualGrossProfitPerFarmerInr) * 12).toFixed(1))
    : 0;

  return {
    input,
    underwriting: {
      riskGrade,
      collateralInstrument,
      collateralTrack,
      isNonPerishable,
      recommendedMaxHoldDays,
      effectiveHoldDays,
      formalAnnualRatePct: Number((formalAnnualRate * 100).toFixed(1)),
      collarUpsideSharePct,
      antiSideSellNote: `Floor protected + ${collarUpsideSharePct}% spot-spike upside shared automatically via T+0 escrow.`,
      nonCreditLockMechanisms: [
        '1.5% Seasonal FPO Patronage Holdback matched 2x when >=75% declared yield clears via escrow',
        '65% Spot-Spike Upside Collar prevents farmers missing out during mandi rallies',
        'Priority CHC Drone/Reefer booking + Verra VM0042 carbon share gated to compliant lots',
      ],
      storedGrossValueInr,
      spotDistressRealizationInr,
      spotAfterBnplInr,
      whrCreditLimitInr,
      kccAnchorLimitInr,
      formalInterestInr,
      informalInterestInr,
      interestSavedInr,
      expectedOffPeakGrossInr,
      coldStorageFeeInr,
      escrowTakeFeeInr,
      netEscrowPayoutInr,
      netFarmerGainInr,
      settlementRail: 'e-NWR Lien + UPI T+0 Split Escrow',
    },
    takeRateModel: {
      annualClusterGmvInr,
      saasArrInr,
      bnplTakeInr,
      whrTakeInr,
      escrowTakeInr,
      energyCarbonTakeInr,
      totalFintechTakeInr,
      totalRevenueInr,
      fintechMultiplier,
      effectiveTakeRatePct,
      annualArpuInr,
      cacPerFarmerInr,
      ltv3YrInr,
      ltvToCacRatio,
      cacPaybackMonths,
    },
  };
}

export async function GET() {
  return NextResponse.json({
    engine: 'rice-embedded-fintech-v1',
    status: 'ready',
    endpoints: ['GET /api/fintech/underwrite', 'POST /api/fintech/underwrite'],
    sample: computeUnderwriting(DEFAULT_INPUT),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as Partial<FintechUnderwriteInput>;
    const sanitized = sanitizeInput(body);
    const computed = computeUnderwriting(sanitized);
    const persistedToSupabase = await logFintechUnderwriteAsync({
      id: `FIN-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      farmOrHubRef: `${sanitized.crop} (${sanitized.acres} ac)`,
      instrumentType: computed.underwriting.collateralInstrument,
      amountInr: computed.underwriting.whrCreditLimitInr,
      collateralRatio: computed.underwriting.storedGrossValueInr > 0 ? Number((computed.underwriting.storedGrossValueInr / Math.max(1, computed.underwriting.whrCreditLimitInr)).toFixed(2)) : 1.43,
      status: 'APPROVED',
      metadata: {
        riskGrade: computed.underwriting.riskGrade,
        collateralTrack: computed.underwriting.collateralTrack,
        netFarmerGainInr: computed.underwriting.netFarmerGainInr,
      },
    });
    return NextResponse.json({
      engine: 'rice-embedded-fintech-v1',
      status: 'underwritten',
      persistedToSupabase,
      generatedAt: new Date().toISOString(),
      ...computed,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to compute underwriting decision';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
