import { NextRequest, NextResponse } from 'next/server';
import { isFounderRequestAuthenticated } from '@/lib/founder-auth';
import { solveClusterGameEquilibrium, type EquilibriumInput } from '@/lib/game-theory-engine';
import {
  commitClusterIntentAsync,
  getClusterIntents,
  hydrateStoreFromSupabase,
  resetClusterIntentsAsync,
} from '@/lib/rice-persistent-store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!isFounderRequestAuthenticated(req)) {
    return NextResponse.json({ error: 'Founder authentication required' }, { status: 401 });
  }
  await hydrateStoreFromSupabase();
  const sp = req.nextUrl.searchParams;
  const result = solveClusterGameEquilibrium({
    hubName: sp.get('hubName') || 'Palamaner / Madanapalle',
    season: sp.get('season') || 'kharif',
    totalClusterAcres: Number(sp.get('totalClusterAcres') || 600),
    farmerCount: Number(sp.get('farmerCount') || 280),
    coldChambersActive: Number(sp.get('coldChambersActive') ?? 2),
    staggeredWeeks: (Number(sp.get('staggeredWeeks') || 3) as 1 | 2 | 3),
    b2bForwardLockPct: Number(sp.get('b2bForwardLockPct') ?? 30),
    processingDiversionPct: Number(sp.get('processingDiversionPct') ?? 18),
    soilPh: Number(sp.get('soilPh') ?? 6.7),
  });
  return NextResponse.json({
    ok: true,
    equilibrium: result,
    clusterIntents: getClusterIntents(result.input.hubName, result.input.season),
  });
}

export async function POST(req: NextRequest) {
  if (!isFounderRequestAuthenticated(req)) {
    return NextResponse.json({ error: 'Founder authentication required' }, { status: 401 });
  }
  await hydrateStoreFromSupabase();
  const body = (await req.json().catch(() => ({}))) as Partial<EquilibriumInput> & {
    action?: 'solve' | 'commit_intent' | 'reset_intents';
    cropId?: string;
    harvestWindow?: 'W0_Early' | 'W1_Mid' | 'W2_Late';
    deltaAcres?: number;
    b2bContractAcresDelta?: number;
  };

  if (body.action === 'commit_intent' && body.cropId) {
    await commitClusterIntentAsync({
      hubId: body.hubName || 'Palamaner / Madanapalle',
      cropId: body.cropId,
      season: body.season || 'kharif',
      harvestWindow: body.harvestWindow || 'W1_Mid',
      deltaAcres: Number(body.deltaAcres || 40),
      b2bContractAcresDelta: Number(body.b2bContractAcresDelta || 0),
    });
  } else if (body.action === 'reset_intents') {
    await resetClusterIntentsAsync();
  }

  const equilibrium = solveClusterGameEquilibrium(body);
  return NextResponse.json({
    ok: true,
    equilibrium,
    clusterIntents: getClusterIntents(equilibrium.input.hubName, equilibrium.input.season),
  });
}
