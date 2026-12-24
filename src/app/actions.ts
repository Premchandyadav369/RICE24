'use server';

import { cropPlanner, type CropPlannerInput, type CropPlannerOutput } from '@/ai/flows/crop-planner';
import { z } from 'zod';
import { getEnvKey } from '@/lib/env';
import { getStoreSnapshot, hydrateStoreFromSupabase } from '@/lib/rice-persistent-store';
import { getClusterCongestionAdjustments } from '@/lib/game-theory-engine';

const CropPlannerServerInputSchema = z.object({
  location: z.string().min(3, 'Location must be at least 3 characters long.'),
  resources: z.string().min(10, 'Please describe your resources in more detail (at least 10 characters).'),
  landSizeAcres: z.coerce.number().optional(),
  lastSeasonCrop: z.string().optional(),
  preferredModel: z.string().optional(),
});

interface CropPlannerActionResult {
  success: boolean;
  data?: CropPlannerOutput;
  provider?: string;
  modelUsed?: string;
  latencyMs?: number;
  error?: string | z.ZodError<CropPlannerInput>;
}

function buildDeterministicS4agPlan(input: CropPlannerInput): CropPlannerOutput {
  getStoreSnapshot();
  const congestion = getClusterCongestionAdjustments(input.location, 'kharif');
  const tomatoCrowded = (congestion.tomato?.congestionMultiplier ?? 1) < 0.92;
  const loc = input.location.toLowerCase();
  const res = input.resources.toLowerCase();
  const last = (input.lastSeasonCrop || '').toLowerCase();
  const isDry = res.includes('low') || res.includes('rain') || res.includes('dry');
  const isBlack = res.includes('black') || loc.includes('guntur') || loc.includes('indore') || loc.includes('nagpur');

  if (isDry) {
    return {
      suggestedCrops: [
        {
          cropName: 'Groundnut (Kadiri-6) + Red Gram 6:1',
          reasoning: 'Drought-resilient legume-oilseed intercrop suited for low-water red sandy loam. Fixes atmospheric nitrogen and hedges monsoon variability.',
          isRICErecommended: true,
          estimatedProfitRangePerAcre: '₹28,000 - ₹36,000',
          estimatedInputCostPerAcre: '₹11,500 - ₹14,000',
          estimatedMarginPercentage: '58% - 64%',
          demandIndicator: 'High',
          seasonalFit: 'Excellent',
        },
        {
          cropName: 'Finger Millet (Ragi) / Foxtail Millet',
          reasoning: 'Requires under 350 mm seasonal water, scavenges residual subsoil phosphorus, and builds deep root organic carbon.',
          isRICErecommended: true,
          estimatedProfitRangePerAcre: '₹18,000 - ₹24,000',
          estimatedInputCostPerAcre: '₹6,500 - ₹8,000',
          estimatedMarginPercentage: '60% - 68%',
          demandIndicator: 'Medium',
          seasonalFit: 'Good',
        },
      ],
      intercroppingSuggestion: 'Pair Groundnut with 1 row of Red Gram every 6 rows to break wind speed and double land-equivalent ratio.',
      rotationAlert: last.includes('groundnut')
        ? 'Avoid consecutive groundnut monoculture; insert Pearl Millet or Sorghum to break collar-rot pathogen buildup.'
        : 'Include Trichoderma viride seed treatment (4 g/kg) prior to sowing.',
    };
  }

  if (isBlack) {
    return {
      suggestedCrops: [
        {
          cropName: 'Bengal Gram (Chickpea) / Soybean Rotation',
          reasoning: 'Deep black vertisols retain residual moisture well; pulse-oilseed rotation restores soil aggregation and commands strong APMC liquidity.',
          isRICErecommended: true,
          estimatedProfitRangePerAcre: '₹32,000 - ₹44,000',
          estimatedInputCostPerAcre: '₹13,000 - ₹16,000',
          estimatedMarginPercentage: '55% - 62%',
          demandIndicator: 'High',
          seasonalFit: 'Excellent',
        },
        {
          cropName: 'Guntur Chilli / Processing Tomato (Drip)',
          reasoning: 'High-margin horticultural option when drip irrigation and Madanapalle/Guntur cold-chain access are available.',
          isRICErecommended: false,
          estimatedProfitRangePerAcre: '₹55,000 - ₹80,000',
          estimatedInputCostPerAcre: '₹28,000 - ₹34,000',
          estimatedMarginPercentage: '52% - 60%',
          demandIndicator: 'High',
          seasonalFit: 'Good',
        },
      ],
      intercroppingSuggestion: 'Raise bunds with Marigold border rows to trap Helicoverpa fruit borers naturally.',
      rotationAlert: last.includes('chilli') || last.includes('tomato')
        ? 'Solanaceae crop detected last season — rotate with a legume (Bengal Gram) to break bacterial wilt.'
        : 'Apply 2 tonnes/acre enriched vermicompost before ridge formation.',
    };
  }

  if (tomatoCrowded) {
    return {
      suggestedCrops: [
        {
          cropName: `Chilli / Groundnut Kadiri-6 (${congestion.groundnut?.recommendedWindow ?? 'W1_Mid'} Anti-Glut Slot)`,
          reasoning: `Regional cluster guard detected high Tomato acreage near ${input.location} (congestion factor ${congestion.tomato?.congestionMultiplier}). Rotating to Chilli/Groundnut avoids harvest-peak mandi crash and secures B2B buyer floor.`,
          isRICErecommended: true,
          estimatedProfitRangePerAcre: '₹38,000 - ₹54,000',
          estimatedInputCostPerAcre: '₹15,000 - ₹20,000',
          estimatedMarginPercentage: '58% - 66%',
          demandIndicator: 'High',
          seasonalFit: 'Excellent',
        },
        {
          cropName: `Processing Tomato (B2B Collar Floor · ${congestion.tomato?.recommendedWindow ?? 'W2_Late'} Staggered Slot)`,
          reasoning: 'Only viable if staggered into late nursery window with pre-signed Brix processor floor and solar cold-room reservation.',
          isRICErecommended: false,
          estimatedProfitRangePerAcre: '₹42,000 - ₹58,000',
          estimatedInputCostPerAcre: '₹26,000 - ₹31,000',
          estimatedMarginPercentage: '48% - 55%',
          demandIndicator: 'Medium',
          seasonalFit: 'Good',
        },
      ],
      intercroppingSuggestion: 'Intercrop Red Gram or Marigold trap rows along borders to diversify revenue and protect against Helicoverpa.',
      rotationAlert: `Cluster supply guard active around ${input.location}: avoid synchronous spot-market Tomato unless backed by a cold-crate + B2B collar contract.`,
    };
  }

  return {
    suggestedCrops: [
      {
        cropName: `Hybrid Tomato (Drip + Mulch · ${congestion.tomato?.recommendedWindow ?? 'W1_Mid'} Cold-Store Slot)`,
        reasoning: `Well-suited for ${input.location} with irrigated access. Pairing drip scheduling with 21-day cold-room holding avoids harvest-peak price dips.`,
        isRICErecommended: true,
        estimatedProfitRangePerAcre: '₹52,000 - ₹74,000',
        estimatedInputCostPerAcre: '₹26,000 - ₹31,000',
        estimatedMarginPercentage: '54% - 62%',
        demandIndicator: 'High',
        seasonalFit: 'Excellent',
      },
      {
        cropName: 'Sona Masoori Paddy + Azolla',
        reasoning: 'Reliable staple demand across Kurnool & Chittoor millers; Azolla bio-fertilizer cuts synthetic urea spend by 25%.',
        isRICErecommended: false,
        estimatedProfitRangePerAcre: '₹24,000 - ₹32,000',
        estimatedInputCostPerAcre: '₹14,000 - ₹17,000',
        estimatedMarginPercentage: '44% - 50%',
        demandIndicator: 'Medium',
        seasonalFit: 'Good',
      },
    ],
    intercroppingSuggestion: 'Use plastic or paddy-straw mulching along tomato beds to cut evaporation by 30% and suppress weeds.',
    rotationAlert: last.includes('tomato')
      ? 'Follow tomato harvest with Cowpea or Green Gram for 60 days to replenish soil nitrogen (+40 kg/acre).'
      : 'Conduct a quick pH & Organic Carbon check in the s4ag Soil Lab before basal dose.',
  };
}

async function tryVllmCropAdvisor(input: CropPlannerInput): Promise<CropPlannerOutput | null> {
  const vllmUrl = process.env.VLLM_BASE_URL || 'http://localhost:8000/v1';
  const vllmModel = process.env.VLLM_MODEL || 'google/gemma-4-31B-it';
  try {
    const res = await fetch(`${vllmUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: vllmModel,
        temperature: 0.25,
        max_tokens: 700,
        messages: [
          {
            role: 'user',
            content: `You are an Indian agronomist. Given location="${input.location}", resources="${input.resources}", landSizeAcres=${input.landSizeAcres ?? 2}, lastSeasonCrop="${input.lastSeasonCrop ?? 'none'}", return ONLY valid JSON matching: {"suggestedCrops":[{"cropName":"...","reasoning":"...","isRICErecommended":true,"estimatedProfitRangePerAcre":"₹...","estimatedInputCostPerAcre":"₹...","estimatedMarginPercentage":"...%","demandIndicator":"High","seasonalFit":"Excellent"}],"intercroppingSuggestion":"...","rotationAlert":"..."}.`,
          },
        ],
      }),
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const raw = data?.choices?.[0]?.message?.content || '';
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) return null;
    const parsed = JSON.parse(match[0]);
    if (Array.isArray(parsed.suggestedCrops) && parsed.suggestedCrops.length > 0) {
      return parsed as CropPlannerOutput;
    }
    return null;
  } catch {
    return null;
  }
}

const GROQ_CANDIDATE_MODELS = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'];

async function tryGroqCropAdvisor(
  input: CropPlannerInput & { preferredModel?: string }
): Promise<{ output: CropPlannerOutput; modelUsed: string; latencyMs: number } | null> {
  const groqKey = getEnvKey('GROQ_API_KEY');
  if (!groqKey) return null;

  const preferred =
    input.preferredModel && GROQ_CANDIDATE_MODELS.includes(input.preferredModel)
      ? input.preferredModel
      : GROQ_CANDIDATE_MODELS[0];
  const modelsToTry = [preferred, ...GROQ_CANDIDATE_MODELS.filter((m) => m !== preferred)];

  getStoreSnapshot();
  const congestion = getClusterCongestionAdjustments(input.location, 'kharif');
  const congestionNote = Object.entries(congestion)
    .map(([id, c]) => `${id}: ${c.committedAcres}/${c.safeCapAcres} ac (window=${c.recommendedWindow}, mult=${c.congestionMultiplier})`)
    .join('; ');

  const prompt = `You are an expert Indian Agronomist for smallholder farmers.
Farmer Inputs:
- Location: ${input.location}
- Resources (Soil/Water/Equipment): ${input.resources}
- Land Size: ${input.landSizeAcres ?? 'Not specified'} acres
- Last Season Crop: ${input.lastSeasonCrop ?? 'None'}
- Live Regional Cluster Supply Load (Anti-Glut Guard): ${congestionNote}
If any crop has congestion mult < 0.90, DO NOT recommend it for spot mandi without warning; prioritize open-capacity diversified crops or staggered windows.

Return ONLY a valid JSON object matching this exact schema:
{
  "suggestedCrops": [
    {
      "cropName": "string",
      "reasoning": "string (2-3 sentences tailored to location, soil and water)",
      "isRICErecommended": true,
      "estimatedProfitRangePerAcre": "₹XX,000 - ₹XX,000",
      "estimatedInputCostPerAcre": "₹XX,000 - ₹XX,000",
      "estimatedMarginPercentage": "XX% - XX%",
      "demandIndicator": "High",
      "seasonalFit": "Excellent"
    }
  ],
  "intercroppingSuggestion": "string",
  "rotationAlert": "string"
}
Provide 2 to 3 realistic suggestedCrops. demandIndicator must be one of "High","Medium","Low","N/A". seasonalFit must be one of "Excellent","Good","Average","Poor","N/A".`;

  for (const model of modelsToTry) {
    const t0 = Date.now();
    try {
      const payload: Record<string, unknown> = {
        model,
        temperature: 0.25,
        max_tokens: 1800,
        response_format: { type: 'json_object' },
        messages: [{ role: 'user', content: prompt }],
      };
      if (model.startsWith('openai/gpt-oss')) {
        payload.reasoning_effort = 'low';
      }

      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${groqKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(12000),
      });

      if (!res.ok) continue;
      const data = await res.json();
      const raw = data?.choices?.[0]?.message?.content || '';
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.suggestedCrops) && parsed.suggestedCrops.length > 0) {
        return {
          output: parsed as CropPlannerOutput,
          modelUsed: data?.model || model,
          latencyMs: Date.now() - t0,
        };
      }
    } catch {
      // Try next Groq model
    }
  }
  return null;
}

export async function getCropSuggestions(
  input: CropPlannerInput & { preferredModel?: string }
): Promise<CropPlannerActionResult> {
  const validationResult = CropPlannerServerInputSchema.safeParse(input);
  if (!validationResult.success) {
    return { success: false, error: validationResult.error };
  }
  await hydrateStoreFromSupabase();

  const t0 = Date.now();

  // 1. Live Groq Cloud LPU (openai/gpt-oss-120b, qwen/qwen3.8-27b, openai/gpt-oss-20b)
  const groqResult = await tryGroqCropAdvisor(validationResult.data);
  if (groqResult) {
    return {
      success: true,
      data: groqResult.output,
      provider: 'Groq Cloud LPU',
      modelUsed: groqResult.modelUsed,
      latencyMs: groqResult.latencyMs,
    };
  }

  // 2. Try local/hosted vLLM (google/gemma-4-31B-it)
  const vllmResult = await tryVllmCropAdvisor(validationResult.data);
  if (vllmResult) {
    return {
      success: true,
      data: vllmResult,
      provider: 'vLLM Self-Hosted',
      modelUsed: process.env.VLLM_MODEL || 'google/gemma-4-31B-it',
      latencyMs: Date.now() - t0,
    };
  }

  // 3. Fallback to Gemini if key is set, else deterministic s4ag engine
  try {
    if (process.env.GEMINI_API_KEY) {
      const result = await cropPlanner(validationResult.data);
      return {
        success: true,
        data: result,
        provider: 'Google Gemini',
        modelUsed: 'gemini-genkit',
        latencyMs: Date.now() - t0,
      };
    }
    return {
      success: true,
      data: buildDeterministicS4agPlan(validationResult.data),
      provider: 's4ag Deterministic Agronomy Engine',
      modelUsed: 's4ag-rules-v49',
      latencyMs: Date.now() - t0,
    };
  } catch {
    return {
      success: true,
      data: buildDeterministicS4agPlan(validationResult.data),
      provider: 's4ag Deterministic Agronomy Engine',
      modelUsed: 's4ag-rules-v49',
      latencyMs: Date.now() - t0,
    };
  }
}

const FranchiseRoiServerInputSchema = z.object({
  farmersServed: z.coerce.number().min(1).max(10000),
  avgRevenuePerFarmer: z.coerce.number().min(1000).max(1000000),
  commissionRate: z.coerce.number().min(1).max(50),
});
export type FranchiseRoiInput = z.infer<typeof FranchiseRoiServerInputSchema>;

interface FranchiseRoiOutput {
  estimatedAnnualEarnings: number;
}
interface FranchiseRoiActionResult {
  success: boolean;
  data?: FranchiseRoiOutput;
  error?: string | z.ZodError<FranchiseRoiInput>;
}

export async function calculateFranchiseRoiAction(input: FranchiseRoiInput): Promise<FranchiseRoiActionResult> {
  const validationResult = FranchiseRoiServerInputSchema.safeParse(input);
  if (!validationResult.success) {
    return { success: false, error: validationResult.error };
  }
  const totalRevenue = input.farmersServed * input.avgRevenuePerFarmer;
  const estimatedAnnualEarnings = totalRevenue * (input.commissionRate / 100);
  return { success: true, data: { estimatedAnnualEarnings } };
}

const FarmerImpactServerInputSchema = z.object({
  currentAnnualIncome: z.coerce.number().min(1000).max(5000000),
  expectedIncreasePercentage: z.coerce.number().min(1).max(200),
  crop: z.string().optional(),
  landSize: z.coerce.number().optional(),
});
export type FarmerImpactInput = z.infer<typeof FarmerImpactServerInputSchema>;

interface FarmerImpactOutput {
  projectedAnnualIncome: number;
  additionalAnnualIncome: number;
}
interface FarmerImpactActionResult {
  success: boolean;
  data?: FarmerImpactOutput;
  error?: string | z.ZodError<FarmerImpactInput>;
}

export async function calculateFarmerImpactAction(input: FarmerImpactInput): Promise<FarmerImpactActionResult> {
  const calculationSchema = z.object({
    currentAnnualIncome: z.coerce.number().min(1000).max(5000000),
    expectedIncreasePercentage: z.coerce.number().min(1).max(200),
  });
  const validationResult = calculationSchema.safeParse(input);

  if (!validationResult.success) {
    return { success: false, error: validationResult.error };
  }
  const additionalAnnualIncome =
    validationResult.data.currentAnnualIncome * (validationResult.data.expectedIncreasePercentage / 100);
  const projectedAnnualIncome = validationResult.data.currentAnnualIncome + additionalAnnualIncome;
  return { success: true, data: { projectedAnnualIncome, additionalAnnualIncome } };
}
