import { NextRequest, NextResponse } from 'next/server';
import {
  simulateColdChainThermal,
  simulateDripHydraulicsSolar,
  simulateMandiArbitrageMonteCarlo,
  simulateRegenerativeTransition,
  simulateRegionalValueChainRupee,
  simulateSoilCarbonMonteCarlo,
} from '@/lib/rice-simulations-engine';

export const dynamic = 'force-dynamic';

type SimToolName =
  | 'simulate_cold_chain_thermal'
  | 'simulate_drip_hydraulics_solar'
  | 'simulate_soil_carbon_monte_carlo'
  | 'simulate_mandi_arbitrage_monte_carlo'
  | 'simulate_regenerative_soil_transition'
  | 'simulate_regional_value_chain_rupee';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const crop = searchParams.get('crop') || 'Tomato (Hybrid)';
  const hubName = searchParams.get('hub') || 'Palamaner (HQ Proving Ground)';
  const state = searchParams.get('state') || 'Andhra Pradesh';
  const acres = Number(searchParams.get('acres')) || 2.4;
  const modalPrice = Number(searchParams.get('price')) || 2450;

  return NextResponse.json({
    ok: true,
    engine: 'rice-multiphysics-simulators-v2',
    simulators: [
      'simulate_cold_chain_thermal',
      'simulate_drip_hydraulics_solar',
      'simulate_soil_carbon_monte_carlo',
      'simulate_mandi_arbitrage_monte_carlo',
      'simulate_regenerative_soil_transition',
      'simulate_regional_value_chain_rupee',
    ],
    defaults: {
      coldChain: simulateColdChainThermal({ crop, lotQuintals: Math.round(acres * 35) }),
      dripHydraulics: simulateDripHydraulicsSolar({ acres }),
      carbonMonteCarlo: simulateSoilCarbonMonteCarlo({ acres: Math.max(10, acres * 4) }),
      mandiMonteCarlo: simulateMandiArbitrageMonteCarlo({ crop, lotQuintals: Math.round(acres * 40), spotPricePerQ: modalPrice }),
      regenerativeTransition: simulateRegenerativeTransition({ hubName, state, crop }),
      valueChainRupee: simulateRegionalValueChainRupee({ hubName, crop, modalPricePerQ: modalPrice }),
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
      case 'simulate_regenerative_soil_transition':
        return NextResponse.json({ ok: true, tool, result: simulateRegenerativeTransition(a) });
      case 'simulate_regional_value_chain_rupee':
        return NextResponse.json({ ok: true, tool, result: simulateRegionalValueChainRupee(a) });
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
