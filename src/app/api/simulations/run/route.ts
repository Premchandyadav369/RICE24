import { NextRequest, NextResponse } from 'next/server';
import {
  simulateColdChainThermal,
  simulateDripHydraulicsSolar,
  simulateMandiArbitrageMonteCarlo,
  simulateSoilCarbonMonteCarlo,
} from '@/lib/rice-simulations-engine';

export const dynamic = 'force-dynamic';

type SimToolName =
  | 'simulate_cold_chain_thermal'
  | 'simulate_drip_hydraulics_solar'
  | 'simulate_soil_carbon_monte_carlo'
  | 'simulate_mandi_arbitrage_monte_carlo';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const crop = searchParams.get('crop') || 'Tomato (Hybrid)';
  const acres = Number(searchParams.get('acres')) || 2.4;
  const modalPrice = Number(searchParams.get('price')) || 2450;

  return NextResponse.json({
    ok: true,
    engine: 'rice-multiphysics-simulators-v1',
    simulators: [
      'simulate_cold_chain_thermal',
      'simulate_drip_hydraulics_solar',
      'simulate_soil_carbon_monte_carlo',
      'simulate_mandi_arbitrage_monte_carlo',
    ],
    defaults: {
      coldChain: simulateColdChainThermal({ crop, lotQuintals: Math.round(acres * 35) }),
      dripHydraulics: simulateDripHydraulicsSolar({ acres }),
      carbonMonteCarlo: simulateSoilCarbonMonteCarlo({ acres: Math.max(10, acres * 4) }),
      mandiMonteCarlo: simulateMandiArbitrageMonteCarlo({ crop, lotQuintals: Math.round(acres * 40), spotPricePerQ: modalPrice }),
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { tool?: SimToolName; args?: Record<string, unknown> };
    const tool = body.tool || 'simulate_cold_chain_thermal';
    const a = body.args || {};

    switch (tool) {
      case 'simulate_cold_chain_thermal':
        return NextResponse.json({ ok: true, tool, result: simulateColdChainThermal(a) });
      case 'simulate_drip_hydraulics_solar':
        return NextResponse.json({ ok: true, tool, result: simulateDripHydraulicsSolar(a) });
      case 'simulate_soil_carbon_monte_carlo':
        return NextResponse.json({ ok: true, tool, result: simulateSoilCarbonMonteCarlo(a) });
      case 'simulate_mandi_arbitrage_monte_carlo':
        return NextResponse.json({ ok: true, tool, result: simulateMandiArbitrageMonteCarlo(a) });
      default:
        return NextResponse.json({ ok: false, error: `Unknown simulator '${tool}'` }, { status: 400 });
    }
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Simulation execution error' },
      { status: 400 }
    );
  }
}
