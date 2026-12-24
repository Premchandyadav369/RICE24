import { NextRequest, NextResponse } from 'next/server';
import {
  computeIotVpdAndVra,
  evaluateDpiCreditAndOndcCheckout,
  evaluateParametricInsurance,
  verifyEudrAndMrlExport,
  verifySeedQrAndBasket,
  type ParametricTriggerId,
} from '@/lib/agritech-absorber-engine';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    engine: 'rice-agritech-absorber-v1',
    absorbedCategories: [
      'IoT Micro-Climate VPD & 3-Zone VRA (Fasal, Climate FieldView, John Deere Ops)',
      'EUDR Polygon Deforestation & MRL Export Gate (Cropin Cloud, Farmonaut)',
      'Parametric Weather & Satellite Auto-Payout (SatSure, Skymet, PMFBY)',
      'QR Seed Authenticity Shield & FPO Bulk Basket (AgroStar, DeHaat, Gramophone)',
      'AgriStack UFSI + ONDC AGR10 + 70% WHR T+0 Escrow (Arya.ag, Samunnati, Ninjacart)',
    ],
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      module?: string;
      payload?: Record<string, unknown>;
    };
    const mod = String(body.module || 'all');
    const p = body.payload && typeof body.payload === 'object' ? body.payload : {};

    if (mod === 'iot') {
      return NextResponse.json({
        module: 'iot',
        result: computeIotVpdAndVra({
          crop: String(p.crop || 'Tomato'),
          acres: Number(p.acres ?? 2.4),
          canopyTempC: Number(p.canopyTempC ?? 27.5),
          relativeHumidityPct: Number(p.relativeHumidityPct ?? 81),
          leafWetnessHours: Number(p.leafWetnessHours ?? 7),
          soilMoisture15CmPct: Number(p.soilMoisture15CmPct ?? 26),
          soilMoisture45CmPct: Number(p.soilMoisture45CmPct ?? 31),
        }),
      });
    }

    if (mod === 'eudr') {
      const lat = Number(p.lat ?? 13.204);
      const lon = Number(p.lon ?? 78.748);
      const defaultPoly: Array<[number, number]> = [
        [lat, lon],
        [lat, lon + 0.0018],
        [lat + 0.0015, lon + 0.0018],
        [lat + 0.0015, lon],
      ];
      return NextResponse.json({
        module: 'eudr',
        result: verifyEudrAndMrlExport({
          hubName: String(p.hubName || 'Palamaner (Chittoor)'),
          crop: String(p.crop || 'Arabica Coffee'),
          acres: Number(p.acres ?? 2.4),
          farmerId: String(p.farmerId || 'FPO-CHIT-2026-084'),
          lastSprayDate: String(p.lastSprayDate || '2026-12-10'),
          harvestDate: String(p.harvestDate || '2026-12-24'),
          phiDays: Number(p.phiDays ?? 7),
          polygonCoords: Array.isArray(p.polygonCoords) ? (p.polygonCoords as Array<[number, number]>) : defaultPoly,
        }),
      });
    }

    if (mod === 'parametric') {
      return NextResponse.json({
        module: 'parametric',
        result: evaluateParametricInsurance({
          hubName: String(p.hubName || 'Palamaner'),
          crop: String(p.crop || 'Tomato'),
          acres: Number(p.acres ?? 2.4),
          sumInsuredPerAcreInr: Number(p.sumInsuredPerAcreInr ?? 50000),
          triggerId: (p.triggerId as ParametricTriggerId) || 'dry_spell_12d',
          observedValue: Number(p.observedValue ?? 15),
        }),
      });
    }

    if (mod === 'inputs') {
      return NextResponse.json({
        module: 'inputs',
        result: verifySeedQrAndBasket({
          batchCode: String(p.batchCode || 'CIBRC-2026-TM84'),
          crop: String(p.crop || 'Tomato'),
          acres: Number(p.acres ?? 2.4),
          preferBioFirst: Boolean(p.preferBioFirst ?? true),
        }),
      });
    }

    if (mod === 'dpi_ondc') {
      return NextResponse.json({
        module: 'dpi_ondc',
        result: evaluateDpiCreditAndOndcCheckout({
          farmerName: String(p.farmerName || 'Ramesh Naidu (FPO Block 04)'),
          hubName: String(p.hubName || 'Palamaner'),
          crop: String(p.crop || 'Tomato'),
          acres: Number(p.acres ?? 2.4),
          quintals: Number(p.quintals ?? 45),
          modalPricePerQInr: Number(p.modalPricePerQInr ?? 3120),
          fpoScore: Number(p.fpoScore ?? 88),
        }),
      });
    }

    return NextResponse.json({
      module: 'all',
      iot: computeIotVpdAndVra({
        crop: String(p.crop || 'Tomato'),
        acres: Number(p.acres ?? 2.4),
        canopyTempC: Number(p.canopyTempC ?? 27.5),
        relativeHumidityPct: Number(p.relativeHumidityPct ?? 81),
        leafWetnessHours: Number(p.leafWetnessHours ?? 7),
        soilMoisture15CmPct: Number(p.soilMoisture15CmPct ?? 26),
        soilMoisture45CmPct: Number(p.soilMoisture45CmPct ?? 31),
      }),
      parametric: evaluateParametricInsurance({
        hubName: String(p.hubName || 'Palamaner'),
        crop: String(p.crop || 'Tomato'),
        acres: Number(p.acres ?? 2.4),
        sumInsuredPerAcreInr: 50000,
        triggerId: 'dry_spell_12d',
        observedValue: 15,
      }),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Invalid absorber payload' },
      { status: 400 }
    );
  }
}
