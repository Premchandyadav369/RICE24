'use server';

import { cropPlanner, type CropPlannerInput, type CropPlannerOutput } from '@/ai/flows/crop-planner';
import { z } from 'zod';

const CropPlannerServerInputSchema = z.object({
  location: z.string().min(3, 'Location must be at least 3 characters long.'),
  resources: z.string().min(10, 'Please describe your resources in more detail (at least 10 characters).'),
  landSizeAcres: z.coerce.number().optional(),
  lastSeasonCrop: z.string().optional(),
});

interface CropPlannerActionResult {
  success: boolean;
  data?: CropPlannerOutput;
  error?: string | z.ZodError<CropPlannerInput>;
}

function buildDeterministicS4agPlan(input: CropPlannerInput): CropPlannerOutput {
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

  return {
    suggestedCrops: [
      {
        cropName: 'Hybrid Tomato (Drip + Mulch) with RICE Cold-Store',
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

export async function getCropSuggestions(input: CropPlannerInput): Promise<CropPlannerActionResult> {
  const validationResult = CropPlannerServerInputSchema.safeParse(input);
  if (!validationResult.success) {
    return { success: false, error: validationResult.error };
  }

  // 1. Try local/hosted vLLM (google/gemma-4-31B-it)
  const vllmResult = await tryVllmCropAdvisor(validationResult.data);
  if (vllmResult) {
    return { success: true, data: vllmResult };
  }

  // 2. Fallback to Gemini if key is set, else deterministic s4ag engine
  try {
    if (process.env.GEMINI_API_KEY) {
      const result = await cropPlanner(validationResult.data);
      return { success: true, data: result };
    }
    return { success: true, data: buildDeterministicS4agPlan(validationResult.data) };
  } catch {
    return { success: true, data: buildDeterministicS4agPlan(validationResult.data) };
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
