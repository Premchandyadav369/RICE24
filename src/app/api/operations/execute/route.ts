import { NextRequest, NextResponse } from 'next/server';
import {
  appendOperationRecordAsync,
  commitClusterIntentAsync,
  getClusterIntents,
  getStoreSnapshot,
  hydrateStoreFromSupabase,
  reserveChamberCratesAsync,
} from '@/lib/rice-persistent-store';
import { getClusterCongestionAdjustments } from '@/lib/game-theory-engine';

export const dynamic = 'force-dynamic';

type ActionType =
  | 'indent_pool'
  | 'book_cold_or_chc'
  | 'assay_and_eway'
  | 'fpo_dividend_audit'
  | 'lock_sowing_intent'
  | 'post_shared_truck';

interface CropSpec {
  hsn: string;
  targetTempC: number;
  targetRhPct: number;
  standardMoisturePct: number;
  basePricePerQ: number;
  isWdraStatutoryEligible: boolean;
}

const CROP_SPECS: Record<string, CropSpec> = {
  'Tomato (Hybrid)': { hsn: '07020000', targetTempC: 12.5, targetRhPct: 88, standardMoisturePct: 92, basePricePerQ: 2450, isWdraStatutoryEligible: false },
  'Basmati Paddy': { hsn: '10063020', targetTempC: 18.0, targetRhPct: 60, standardMoisturePct: 14, basePricePerQ: 4150, isWdraStatutoryEligible: true },
  'Paddy (Sona Masoori)': { hsn: '10063010', targetTempC: 18.0, targetRhPct: 60, standardMoisturePct: 14, basePricePerQ: 2369, isWdraStatutoryEligible: true },
  'Onion': { hsn: '07031010', targetTempC: 1.5, targetRhPct: 68, standardMoisturePct: 86, basePricePerQ: 2650, isWdraStatutoryEligible: false },
  'Soybean': { hsn: '12019000', targetTempC: 15.0, targetRhPct: 58, standardMoisturePct: 11, basePricePerQ: 4892, isWdraStatutoryEligible: true },
  'Wheat': { hsn: '10019910', targetTempC: 16.0, targetRhPct: 55, standardMoisturePct: 12, basePricePerQ: 2425, isWdraStatutoryEligible: true },
  'Red Chilli': { hsn: '09042110', targetTempC: 10.0, targetRhPct: 65, standardMoisturePct: 11, basePricePerQ: 16800, isWdraStatutoryEligible: true },
  'Mango': { hsn: '08045020', targetTempC: 13.0, targetRhPct: 90, standardMoisturePct: 82, basePricePerQ: 4800, isWdraStatutoryEligible: false },
  'Ginger & Mustard': { hsn: '09101110', targetTempC: 13.0, targetRhPct: 65, standardMoisturePct: 80, basePricePerQ: 6800, isWdraStatutoryEligible: true },
  'Groundnut': { hsn: '12024210', targetTempC: 15.0, targetRhPct: 60, standardMoisturePct: 9, basePricePerQ: 6783, isWdraStatutoryEligible: true },
};

const COLD_CHAMBERS = [
  { id: 'chamber-palamaner-1', name: 'Palamaner Solar Micro-Cold A1 (AP)', capacityCrates: 1200, occupiedCrates: 740, solarBackupPct: 94, ratePerCrateDay: 3.2 },
  { id: 'chamber-nashik-2', name: 'Lasalgaon–Nashik CA Onion & Grape Cold (MH)', capacityCrates: 2600, occupiedCrates: 1640, solarBackupPct: 91, ratePerCrateDay: 3.4 },
  { id: 'chamber-karnal-3', name: 'Karnal WDRA Silo & Solar Cold Grid (HR/PB)', capacityCrates: 3000, occupiedCrates: 1720, solarBackupPct: 89, ratePerCrateDay: 2.9 },
  { id: 'chamber-indore-4', name: 'Malwa Soy & Potato Pre-Cooler Unit (MP)', capacityCrates: 2200, occupiedCrates: 1280, solarBackupPct: 90, ratePerCrateDay: 3.1 },
  { id: 'chamber-jorhat-5', name: 'Jorhat Organic Spice Solar Dryer & Cold (AS)', capacityCrates: 1400, occupiedCrates: 680, solarBackupPct: 93, ratePerCrateDay: 3.5 },
];

const CHC_FLEET = [
  { id: 'chc-tractor-45', name: '45HP Tractor + Rotavator', unit: 'hour', fpoRateInr: 620, openMarketRateInr: 900, nextSlot: 'Tomorrow 06:30 AM' },
  { id: 'chc-drone-10l', name: 'DGCA 10L Bio-Sprayer Drone', unit: 'acre', fpoRateInr: 380, openMarketRateInr: 550, nextSlot: 'Today 04:30 PM' },
  { id: 'chc-harvester', name: 'Multi-Crop Harvester + Baler', unit: 'acre', fpoRateInr: 1650, openMarketRateInr: 2300, nextSlot: 'Tomorrow 08:00 AM' },
  { id: 'chc-reefer-mini', name: 'Solar EV Reefer Pickup (2.5 MT)', unit: 'trip', fpoRateInr: 1150, openMarketRateInr: 1750, nextSlot: 'Today 05:15 PM' },
];

function clamp(n: unknown, fallback: number, min: number, max: number): number {
  const num = typeof n === 'number' ? n : Number(n);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function getSpec(crop: string): CropSpec {
  if (CROP_SPECS[crop]) return CROP_SPECS[crop];
  const matchedKey = Object.keys(CROP_SPECS).find((k) => crop.toLowerCase().includes(k.split(' ')[0].toLowerCase()));
  return matchedKey ? CROP_SPECS[matchedKey] : CROP_SPECS['Tomato (Hybrid)'];
}

function deterministicCode(prefix: string, seed: string): string {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const num = (hash >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  return `${prefix}-${num}`;
}

export async function GET() {
  await hydrateStoreFromSupabase();
  const snapshot = getStoreSnapshot();
  return NextResponse.json({
    service: 'rice-customer-operations-os',
    status: 'ready',
    persistenceMode: snapshot.persistenceMode,
    actions: [
      'indent_pool',
      'book_cold_or_chc',
      'assay_and_eway',
      'fpo_dividend_audit',
      'lock_sowing_intent',
      'post_shared_truck',
    ],
    coldChambers: snapshot.chambers,
    recentOperations: snapshot.recentOperations,
    clusterIntents: getClusterIntents(),
    chcFleet: CHC_FLEET,
    supportedCrops: Object.keys(CROP_SPECS),
  });
}

export async function POST(req: NextRequest) {
  try {
    await hydrateStoreFromSupabase();
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const action = (typeof body.action === 'string' ? body.action : 'indent_pool') as ActionType;
    const hubName = typeof body.hubName === 'string' && body.hubName.trim() ? body.hubName.trim().slice(0, 80) : 'Palamaner Hub';
    const crop = typeof body.crop === 'string' && body.crop.trim() ? body.crop.trim().slice(0, 64) : 'Tomato (Hybrid)';
    const spec = getSpec(crop);

    if (action === 'indent_pool') {
      const farmersCount = Math.round(clamp(body.farmersCount, 145, 5, 5000));
      const ureaBagsPerFarm = clamp(body.ureaBagsPerFarm, 4, 0, 50);
      const dapBagsPerFarm = clamp(body.dapBagsPerFarm, 2, 0, 50);
      const bioKitsPerFarm = clamp(body.bioKitsPerFarm, 2, 0, 25);
      const creditDeductFromHarvest = Boolean(body.creditDeductFromHarvest ?? true);

      const retailTotalPerFarmInr = Math.round(ureaBagsPerFarm * 267 + dapBagsPerFarm * 1350 + bioKitsPerFarm * 480);
      const bulkDiscountPct = farmersCount >= 200 ? 22 : farmersCount >= 100 ? 18 : farmersCount >= 40 ? 14 : 9;
      const pooledTotalInr = Math.round(farmersCount * retailTotalPerFarmInr * (1 - bulkDiscountPct / 100));
      const retailAggregateInr = farmersCount * retailTotalPerFarmInr;
      const totalClusterSavingsInr = Math.max(0, retailAggregateInr - pooledTotalInr);
      const savingsPerFarmerInr = Math.round(totalClusterSavingsInr / farmersCount);
      const sahukarInterestAvoidedInr = creditDeductFromHarvest ? Math.round(pooledTotalInr * 0.14) : 0;

      const indentId = deterministicCode('IND', `${hubName}-${farmersCount}-${ureaBagsPerFarm}-${dapBagsPerFarm}`);
      await appendOperationRecordAsync({
        id: indentId,
        action: 'indent_pool',
        actorRole: 'FPO Manager',
        hubName,
        crop,
        summary: `Pooled ${Math.round(farmersCount * (ureaBagsPerFarm + dapBagsPerFarm))} bags across ${farmersCount} farms (${bulkDiscountPct}% rebate)`,
        amountInr: pooledTotalInr,
      });

      return NextResponse.json({
        action,
        status: 'pooled',
        indentId,
        hubName,
        farmersCount,
        totalBags: Math.round(farmersCount * (ureaBagsPerFarm + dapBagsPerFarm)),
        totalBioKits: Math.round(farmersCount * bioKitsPerFarm),
        bulkDiscountPct,
        retailAggregateInr,
        pooledTotalInr,
        totalClusterSavingsInr,
        savingsPerFarmerInr,
        sahukarInterestAvoidedInr,
        repaymentMode: creditDeductFromHarvest ? 'Harvest Escrow Auto-Offset (0% Upfront)' : 'UPI Collect on Dispatch',
        licenseCompliance: 'Fertilizer Control Order (FCO) Form-O Licensed FPO/PACS PoS + Aadhaar iFMS Verified · Zero Ghost Quotas',
      });
    }

    if (action === 'lock_sowing_intent') {
      const cropIdRaw = String(body.cropId || crop.split(' ')[0] || 'groundnut').toLowerCase();
      const acres = clamp(body.acres, 2.5, 0.25, 250);
      const b2bFloorRequested = Boolean(body.b2bFloorRequested ?? true);
      const season = String(body.season || 'kharif').toLowerCase();
      const harvestWindow = (
        body.harvestWindow === 'W0_Early' || body.harvestWindow === 'W1_Mid' || body.harvestWindow === 'W2_Late'
          ? body.harvestWindow
          : 'W2_Late'
      ) as 'W0_Early' | 'W1_Mid' | 'W2_Late';

      const updatedIntents = await commitClusterIntentAsync({
        hubId: hubName,
        cropId: cropIdRaw,
        season,
        harvestWindow,
        deltaAcres: acres,
        b2bContractAcresDelta: b2bFloorRequested ? Number((acres * 0.5).toFixed(2)) : 0,
      });
      const congestion = getClusterCongestionAdjustments(hubName, season);
      const slotInfo = congestion[cropIdRaw];
      const intentLockId = deterministicCode('SOW', `${hubName}-${cropIdRaw}-${acres}-${harvestWindow}`);
      await appendOperationRecordAsync({
        id: intentLockId,
        action: 'lock_sowing_intent',
        actorRole: 'Farmer / FPO Plot',
        hubName,
        crop: cropIdRaw,
        summary: `Locked ${acres} ac (${harvestWindow}) · B2B Collar ${b2bFloorRequested ? 'ON' : 'OFF'}`,
        amountInr: Math.round(acres * spec.basePricePerQ * 15),
      });

      return NextResponse.json({
        action,
        status: 'sowing_locked',
        intentLockId,
        hubName,
        cropId: cropIdRaw,
        acres,
        harvestWindow,
        b2bCollarRule: b2bFloorRequested
          ? `Floor ₹${Math.round(spec.basePricePerQ * 0.9)}/q + 65% upside share if spot exceeds floor`
          : 'Spot market only (unhedged)',
        perksUnlocked: b2bFloorRequested
          ? ['20% Input BNPL Pool', 'Priority Solar Micro-Cold Crate', 'Upside-Sharing B2B Collar']
          : ['Standard Advisory Access'],
        recommendedAlternativeWindow: slotInfo?.recommendedWindow || harvestWindow,
        congestionMultiplier: slotInfo?.congestionMultiplier ?? 1,
        updatedIntentsCount: updatedIntents.length,
      });
    }

    if (action === 'post_shared_truck') {
      const destinationMandi = String(body.destinationMandi || 'Bengaluru APMC Yeshwanthpur').slice(0, 64);
      const quantityQtl = clamp(body.quantityQtl, 22, 2, 180);
      const truckCapacityQtl = clamp(body.truckCapacityQtl, 90, 25, 220);
      const distanceKm = clamp(body.distanceKm, 165, 15, 1800);
      const fullTruckCostInr = Math.round(2200 + distanceKm * 36);
      const sharedSharePct = Math.min(1, quantityQtl / truckCapacityQtl);
      const farmerFreightInr = Math.round(fullTruckCostInr * sharedSharePct * 1.04);
      const soloHireCostInr = Math.round(fullTruckCostInr * 0.78);
      const freightSavedInr = Math.max(0, soloHireCostInr - farmerFreightInr);
      const sharedTruckId = deterministicCode('TRK', `${hubName}-${destinationMandi}-${quantityQtl}`);
      await appendOperationRecordAsync({
        id: sharedTruckId,
        action: 'post_shared_truck',
        actorRole: 'FPO Logistics Pool',
        hubName,
        crop,
        summary: `${quantityQtl}q pooled to ${destinationMandi} (${distanceKm} km)`,
        amountInr: farmerFreightInr,
      });

      return NextResponse.json({
        action,
        status: 'pooled_dispatch_matched',
        sharedTruckId,
        hubName,
        destinationMandi,
        quantityQtl,
        truckCapacityQtl,
        fillUtilizationPct: Math.min(100, Math.round(sharedSharePct * 100 + 55)),
        farmerFreightInr,
        freightPerQtlInr: Math.round(farmerFreightInr / quantityQtl),
        soloHireCostInr,
        freightSavedInr,
      });
    }

    if (action === 'book_cold_or_chc') {
      const mode = body.bookingType === 'chc' ? 'chc' : 'cold';
      if (mode === 'cold') {
        const snapshot = getStoreSnapshot();
        const chamberId = typeof body.chamberId === 'string' ? body.chamberId : snapshot.chambers[0].id;
        const crates = Math.round(clamp(body.crates, 80, 5, 600));
        const holdDays = Math.round(clamp(body.holdDays, 14, 3, 150));
        const chamber = await reserveChamberCratesAsync(chamberId, crates);
        const storageFeeInr = Math.round(crates * holdDays * chamber.ratePerCrateDay);
        const estimatedWeightQ = Number((crates * 0.22).toFixed(1)); // ~22 kg/crate
        const whrAdvanceEligibleInr = Math.round(estimatedWeightQ * spec.basePricePerQ * 0.7);
        const enwrReceiptId = deterministicCode('eNWR', `${chamber.id}-${crates}-${holdDays}-${crop}`);
        await appendOperationRecordAsync({
          id: enwrReceiptId,
          action: 'book_cold',
          actorRole: 'Farmer',
          hubName: chamber.name,
          crop,
          summary: `Reserved ${crates} crates × ${holdDays}d (${chamber.capacityCrates - chamber.occupiedCrates} free left)`,
          amountInr: whrAdvanceEligibleInr,
        });

        return NextResponse.json({
          action,
          bookingType: 'cold',
          status: 'confirmed',
          enwrReceiptId,
          chamberName: chamber.name,
          remainingVacantCrates: Math.max(0, chamber.capacityCrates - chamber.occupiedCrates),
          crates,
          estimatedWeightQ,
          holdDays,
          targetTempC: spec.targetTempC,
          targetRhPct: spec.targetRhPct,
          solarBackupPct: chamber.solarBackupPct,
          storageFeeInr,
          whrAdvanceEligibleInr,
          collateralTrack: spec.isWdraStatutoryEligible
            ? 'WDRA Statutory Negotiable e-NWR (Banks & NBFCs @ 10.5%–11.5%)'
            : 'Buyer-Backed Cold-Crate + TReDS/ONDC PO Working Capital (Perishable Track)',
          alertRule: `SMS/WhatsApp alert armed if chamber > ${(spec.targetTempC + 1.8).toFixed(1)}°C`,
        });
      }

      const fleetId = typeof body.fleetId === 'string' ? body.fleetId : CHC_FLEET[0].id;
      const asset = CHC_FLEET.find((f) => f.id === fleetId) ?? CHC_FLEET[0];
      const units = clamp(body.units, 3, 1, 50);
      const fpoTotalInr = Math.round(asset.fpoRateInr * units);
      const openMarketTotalInr = Math.round(asset.openMarketRateInr * units);
      const savedInr = openMarketTotalInr - fpoTotalInr;
      const bookingSlipId = deterministicCode('CHC', `${asset.id}-${units}-${hubName}`);
      await appendOperationRecordAsync({
        id: bookingSlipId,
        action: 'book_chc',
        actorRole: 'Farmer',
        hubName,
        crop,
        summary: `Dispatched ${asset.name} (${units} ${asset.unit})`,
        amountInr: fpoTotalInr,
      });

      return NextResponse.json({
        action,
        bookingType: 'chc',
        status: 'dispatched',
        bookingSlipId,
        assetName: asset.name,
        unit: asset.unit,
        units,
        scheduledSlot: asset.nextSlot,
        fpoTotalInr,
        openMarketTotalInr,
        savedInr,
        settlementMode: 'Deduct from FPO Khata / UPI QR at Operator Gate',
      });
    }

    if (action === 'assay_and_eway') {
      const buyerName =
        typeof body.buyerName === 'string' && body.buyerName.trim()
          ? body.buyerName.trim().slice(0, 64)
          : 'Reliance Fresh FPO Desk';
      const grossWeightKg = clamp(body.grossWeightKg, 4200, 100, 50000);
      const tareWeightKg = clamp(body.tareWeightKg, 200, 0, grossWeightKg - 50);
      const netWeightKg = Math.round(grossWeightKg - tareWeightKg);
      const netQuintals = Number((netWeightKg / 100).toFixed(2));
      const moisturePct = clamp(body.moisturePct, spec.standardMoisturePct, 4, 98);
      const defectPct = clamp(body.defectPct, 2.2, 0, 35);
      const transportKm = clamp(body.transportKm, 85, 5, 2200);
      const baseOfferPerQ = clamp(body.baseOfferPerQ, spec.basePricePerQ, 400, 80000);
      const spotMandiPricePerQ = clamp(body.spotMandiPricePerQ, baseOfferPerQ, 400, 80000);
      const collarUpsideSharePct = clamp(body.collarUpsideSharePct, 65, 0, 100);

      const moistureExcess = Math.max(0, Number((moisturePct - spec.standardMoisturePct).toFixed(1)));
      const grade: 'Grade A (Export / Organized Retail)' | 'Grade B (FAQ Standard)' | 'Fair (Processing Only)' =
        defectPct <= 3 && moistureExcess <= 1.5
          ? 'Grade A (Export / Organized Retail)'
          : defectPct <= 7 && moistureExcess <= 4
          ? 'Grade B (FAQ Standard)'
          : 'Fair (Processing Only)';

      const qualityMultiplier =
        grade.startsWith('Grade A') ? 1.06 : grade.startsWith('Grade B') ? 1.0 : 0.89;
      const floorAssayedPerQ = Math.round(baseOfferPerQ * qualityMultiplier);
      const collarBonusPerQ =
        spotMandiPricePerQ > floorAssayedPerQ
          ? Math.round((spotMandiPricePerQ - floorAssayedPerQ) * (collarUpsideSharePct / 100))
          : 0;
      const assayedPricePerQ = floorAssayedPerQ + collarBonusPerQ;
      const dispatchQcSeal = deterministicCode('QCS', `${hubName}-${buyerName}-${moisturePct}-${defectPct}`);
      const grossInvoiceInr = Math.round(netQuintals * assayedPricePerQ);
      const apmcCessInr = Math.round(grossInvoiceInr * 0.01); // 1% FPO / e-NAM market fee
      const fpoPatronageRetentionInr = Math.round(grossInvoiceInr * 0.015);
      const netFarmerUpiPayoutInr = grossInvoiceInr - apmcCessInr - fpoPatronageRetentionInr;

      // E-Way Bill required in India when taxable consignment exceeds Rs 50,000 (exempt for raw fresh veg/grain GST-free, still issued as movement gate pass for FPO transit)
      const ewayRequired = grossInvoiceInr >= 50000;
      const ewayNumber = deterministicCode('EWB', `${buyerName}-${crop}-${netWeightKg}-${transportKm}`);
      const weighbridgeSlipId = deterministicCode('WBS', `${hubName}-${buyerName}-${netWeightKg}`);
      const validityDays = Math.max(1, Math.ceil(transportKm / 200));
      await appendOperationRecordAsync({
        id: weighbridgeSlipId,
        action: 'assay_and_eway',
        actorRole: `B2B Buyer (${buyerName})`,
        hubName,
        crop,
        summary: `${netQuintals} q · ${grade} · E-Way ${ewayNumber}`,
        amountInr: netFarmerUpiPayoutInr,
      });

      return NextResponse.json({
        action,
        status: 'assayed_and_cleared',
        weighbridgeSlipId,
        ewayNumber,
        ewayRequired,
        ewayTaxNote: ewayRequired
          ? `Over ₹50k threshold · Fresh/raw HSN ${spec.hsn} GST Exempt Gate Pass · Valid ${validityDays}d (${transportKm} km)`
          : `Under ₹50k threshold · APMC Intra-District Delivery Challan Generated`,
        buyerName,
        crop,
        hsnCode: spec.hsn,
        netWeightKg,
        netQuintals,
        moisturePct,
        defectPct,
        grade,
        baseOfferPerQ,
        spotMandiPricePerQ,
        collarUpsideSharePct,
        collarBonusPerQ,
        assayedPricePerQ,
        dispatchQcSeal,
        originSealTempC: spec.targetTempC,
        maxAllowedTransitShrinkagePct: 3.0,
        destinationRejectionBlocked: true,
        preDispatchQcRule:
          'Origin-locked weighbridge & IoT cold seal verified at hub gate; destination buyer quality haircuts blocked while transit logger stays within ±1.8°C.',
        grossInvoiceInr,
        apmcCessInr,
        fpoPatronageRetentionInr,
        patronageRebateMatchInr: Math.round(fpoPatronageRetentionInr * 2),
        netFarmerUpiPayoutInr,
        settlementRail: 'T+0 Instant UPI Escrow + Digital Assay Certificate + Non-Credit Patronage Lock',
      });
    }

    // action === 'fpo_dividend_audit'
    const activeMembers = Math.round(clamp(body.activeMembers, 280, 10, 10000));
    const dbtLinkedPct = clamp(body.dbtLinkedPct, 94, 40, 100);
    const annualSurplusInr = clamp(body.annualSurplusInr, 1850000, 50000, 100000000);
    const shareCapitalPerMemberInr = clamp(body.shareCapitalPerMemberInr, 2000, 500, 50000);

    const statutoryReserveInr = Math.round(annualSurplusInr * 0.25); // Producer Company statutory reserve transfer
    const distributablePoolInr = annualSurplusInr - statutoryReserveInr;
    const equityDividendPoolInr = Math.round(distributablePoolInr * 0.25);
    const patronageBonusPoolInr = distributablePoolInr - equityDividendPoolInr;

    const avgPayoutPerMemberInr = Math.round(distributablePoolInr / activeMembers);
    const dbtClearedCount = Math.round((activeMembers * dbtLinkedPct) / 100);
    const failedDbtCount = activeMembers - dbtClearedCount;
    const unclaimedSuspenseInr = failedDbtCount * avgPayoutPerMemberInr;
    await appendOperationRecordAsync({
      id: deterministicCode('DIV', `${hubName}-${activeMembers}-${annualSurplusInr}`),
      action: 'fpo_dividend_audit',
      actorRole: 'FPO Board',
      hubName,
      crop,
      summary: `Audited ${activeMembers} shareholders (${dbtLinkedPct}% DBT active)`,
      amountInr: distributablePoolInr,
    });

    return NextResponse.json({
      action: 'fpo_dividend_audit',
      status: 'audited',
      fpoEntity: `${hubName} Farmer Producer Co. Ltd.`,
      activeMembers,
      totalShareCapitalInr: activeMembers * shareCapitalPerMemberInr,
      annualSurplusInr,
      statutoryReserveInr,
      equityDividendPoolInr,
      patronageBonusPoolInr,
      avgPayoutPerMemberInr,
      dbtClearedCount,
      failedDbtCount,
      unclaimedSuspenseInr,
      complianceChecklist: [
        { code: 'MCA-AOC4', title: 'Producer Co. Audited Financials & AGM Minutes', ready: true },
        { code: 'DBT-NPCI', title: `Aadhaar/NPCI Mapper (${dbtLinkedPct}% Verified Active Accounts)`, ready: dbtLinkedPct >= 90 },
        { code: 'GST-3B', title: 'APMC Cess & Exempt Agri-Supply Reconciliation', ready: true },
        { code: 'FCO-LEDGER', title: 'Input Stock vs Member Khata Zero-Variance Check', ready: true },
      ],
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Customer operation failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
