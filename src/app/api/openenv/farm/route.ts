import { NextRequest, NextResponse } from 'next/server';
import { isAppLang, LANG_META, type AppLang } from '@/lib/i18n';
import {
  resetFarmEnv,
  stepFarmEnv,
  trainOpenEnvPolicy,
  selectRICEHeuristicAction,
  type FarmAction,
  type FarmEnvState,
  type FarmResetParams,
} from '@/lib/openenv-farm';
import { getEnvKey } from '@/lib/env';

export const dynamic = 'force-dynamic';

/**
 * OpenEnv Specification Endpoint: GET /api/openenv/farm
 * Exposes standard OpenEnv interface metadata, JSON schemas for Action & Observation, and reward formula.
 */
export async function GET() {
  return NextResponse.json({
    env_id: 'rice-farmland-openenv-v1',
    protocol: 'OpenEnv 1.0 (Gymnasium + Structured Tool-Action Schema)',
    horizonSteps: 12,
    seasonDays: 115,
    endpoints: {
      reset: 'POST /api/openenv/farm { op: "reset", crop, acres, soilPh, modalPricePerQ, regime, seed }',
      step: 'POST /api/openenv/farm { op: "step", state, action }',
      ai_step: 'POST /api/openenv/farm { op: "ai_step", state, lang }',
      train: 'POST /api/openenv/farm { op: "train", episodes, crop, acres, soilPh, modalPricePerQ, regime, seed }',
    },
    actionSpace: {
      irrigation: ['none', 'drip_precision', 'flood'],
      nutrient: ['none', 'bio_npk', 'synthetic_urea'],
      pestControl: ['none', 'bio_ipm', 'targeted_spray'],
      market: ['hold_field', 'harvest_sell_spot', 'harvest_cold_store_whr', 'export_qr_direct'],
    },
    rewardFormula:
      'R(s,a,s\') = ΔNetProfit(₹/2500) + WaterEfficiencyTerm + BioEcoTerm - SpoilagePenalty + CarbonMRVBonus',
  });
}

async function selectGroqAgentAction(
  state: FarmEnvState,
  lang: AppLang
): Promise<{ action: FarmAction; rationale: string; modelUsed: string }> {
  const obs = state.observation;
  const fallback = selectRICEHeuristicAction(obs, state);
  const groqKey = getEnvKey('GROQ_API_KEY');
  if (!groqKey) {
    return {
      action: fallback,
      rationale: 'Heuristic OpenEnv policy selected optimal agronomic control.',
      modelUsed: 's4ag-heuristic-policy',
    };
  }

  const prompt = `You are an RL Agricultural Policy Agent operating inside OpenEnv "rice-farmland-openenv-v1".
Current Observation JSON:
${JSON.stringify(obs)}
Base Reference Mandi Price: ₹${state.basePricePerQ}/q | Chemical Sprays So Far: ${state.chemicalSprayCount}

Constraints:
- Harvest actions ("harvest_sell_spot", "harvest_cold_store_whr", "export_qr_direct") are only effective on step >= 9 (otherwise choose "hold_field").
- If chemicalSprayCount <= 2 and price is good on harvest step, "export_qr_direct" gets +24% zero-residue premium.
- If weatherShock is "Mandi Glut Crash", "harvest_cold_store_whr" preserves 96% crates to sell after glut rebounds!
- Never flood irrigate when drip_precision or none works; avoid synthetic urea & chemical spray below threshold.

Return ONLY valid JSON:
{
  "irrigation": "none" | "drip_precision" | "flood",
  "nutrient": "none" | "bio_npk" | "synthetic_urea",
  "pestControl": "none" | "bio_ipm" | "targeted_spray",
  "market": "hold_field" | "harvest_sell_spot" | "harvest_cold_store_whr" | "export_qr_direct",
  "rationale": "concise 1-sentence ${LANG_META[lang].englishName} (${LANG_META[lang].nativeLabel}) explanation"
}`;

  for (const model of ['llama-3.3-70b-versatile', 'openai/gpt-oss-120b', 'llama-3.1-8b-instant']) {
    try {
      const payload: Record<string, unknown> = {
        model,
        temperature: 0.15,
        max_tokens: 900,
        response_format: { type: 'json_object' },
        messages: [{ role: 'user', content: prompt }],
      };
      if (model.startsWith('openai/gpt-oss')) payload.reasoning_effort = 'low';

      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${groqKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(7000),
      });

      if (!res.ok) continue;
      const json = await res.json();
      const raw = json?.choices?.[0]?.message?.content?.trim();
      if (!raw) continue;
      const parsed = JSON.parse(raw);

      const action: FarmAction = {
        irrigation: ['none', 'drip_precision', 'flood'].includes(parsed.irrigation)
          ? parsed.irrigation
          : fallback.irrigation,
        nutrient: ['none', 'bio_npk', 'synthetic_urea'].includes(parsed.nutrient)
          ? parsed.nutrient
          : fallback.nutrient,
        pestControl: ['none', 'bio_ipm', 'targeted_spray'].includes(parsed.pestControl)
          ? parsed.pestControl
          : fallback.pestControl,
        market: ['hold_field', 'harvest_sell_spot', 'harvest_cold_store_whr', 'export_qr_direct'].includes(parsed.market)
          ? parsed.market
          : fallback.market,
      };
      return {
        action,
        rationale: String(parsed.rationale || 'OpenEnv LLM policy step executed.'),
        modelUsed: json?.model || model,
      };
    } catch {
      // try fallback
    }
  }

  return {
    action: fallback,
    rationale: 'Heuristic fallback policy selected optimal step.',
    modelUsed: 's4ag-heuristic-policy',
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const op = String(body?.op || 'reset');

    if (op === 'reset') {
      const state = resetFarmEnv(body as FarmResetParams);
      return NextResponse.json({
        op: 'reset',
        observation: state.observation,
        state,
      });
    }

    if (op === 'step') {
      const state = body?.state as FarmEnvState | undefined;
      const action = body?.action as FarmAction | undefined;
      if (!state || !action) {
        return NextResponse.json({ error: 'OpenEnv step requires both { state, action }' }, { status: 400 });
      }
      const stepRes = stepFarmEnv(state, action);
      return NextResponse.json({ op: 'step', ...stepRes });
    }

    if (op === 'ai_step') {
      const state = body?.state as FarmEnvState | undefined;
      const lang: AppLang = isAppLang(body?.lang) ? body.lang : 'en';
      if (!state) {
        return NextResponse.json({ error: 'OpenEnv ai_step requires { state }' }, { status: 400 });
      }
      const decision = await selectGroqAgentAction(state, lang);
      const stepRes = stepFarmEnv(state, decision.action);
      return NextResponse.json({
        op: 'ai_step',
        chosenAction: decision.action,
        rationale: decision.rationale,
        modelUsed: decision.modelUsed,
        ...stepRes,
      });
    }

    if (op === 'train') {
      const res = trainOpenEnvPolicy(body as FarmResetParams & { episodes?: number });
      return NextResponse.json({ op: 'train', ...res });
    }

    return NextResponse.json({ error: `Unsupported OpenEnv op "${op}"` }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'OpenEnv execution error' },
      { status: 500 }
    );
  }
}
