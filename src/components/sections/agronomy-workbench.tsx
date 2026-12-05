'use client';

import { useState, useMemo } from 'react';
import {
  Beaker,
  Bug,
  CalendarRange,
  Droplets,
  IndianRupee,
  CheckCircle2,
  AlertTriangle,
  Sprout,
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { SharedPlotContext } from '@/types/rice-context';

type CropKey = 'tomato' | 'paddy' | 'groundnut' | 'mango' | 'chilli';

const IPM_PROTOCOLS: Record<
  CropKey,
  {
    name: string;
    symptoms: {
      id: string;
      label: string;
      cause: string;
      cultural: string;
      biological: string;
      organic: string;
      organicNote: string;
      conventionalThreshold: string;
    }[];
  }
> = {
  tomato: {
    name: 'Tomato (Hybrid / Desi)',
    symptoms: [
      {
        id: 'leaf-curl',
        label: 'Upward leaf curling & stunted shoots',
        cause: 'Tomato Leaf Curl Virus (vectored by Whitefly, Bemisia tabaci)',
        cultural: 'Rogue infected plants immediately; install 15 yellow sticky traps per acre; border with 2 rows of maize.',
        biological: 'Release Encarsia formosa parasitoids or spray Beauveria bassiana (1×10⁸ CFU/ml) at 5 ml/L during evening.',
        organic: 'Azadirachtin 1500 ppm neem oil (3 ml/L) + fish oil rosin soap.',
        organicNote: 'Safe for ladybird beetles when sprayed after 17:00 IST.',
        conventionalThreshold: 'Threshold: >5 whiteflies per leaf. Last resort: Imidacloprid 17.8% SL (0.3 ml/L) — avoid during flowering to protect bees.',
      },
      {
        id: 'fruit-borer',
        label: 'Circular bore holes on green/ripening fruit',
        cause: 'Helicoverpa armigera (Tomato Fruit Borer)',
        cultural: 'Plant African Marigold as trap crop (1 row per 16 tomato rows); install 5 Helilure pheromone traps/acre.',
        biological: 'Release Trichogramma chilonis (50,000 eggs/acre) + spray HaNPV (250 LE/acre) at dusk.',
        organic: 'Bacillus thuringiensis var. kurstaki (Bt) at 2 g/L targeting early instars.',
        organicNote: 'Targets only lepidopteran larvae; zero harm to soil mycorrhizae.',
        conventionalThreshold: 'Threshold: >1 larva per plant. Last resort: Chlorantraniliprole 18.5% SC (0.3 ml/L) with 7-day pre-harvest interval.',
      },
    ],
  },
  paddy: {
    name: 'Paddy (Sona Masoori / BPT)',
    symptoms: [
      {
        id: 'blast',
        label: 'Diamond-shaped grey lesions on leaves',
        cause: 'Magnaporthe oryzae (Rice Blast)',
        cultural: 'Avoid excess nitrogen top-dressing; maintain 2–3 cm water depth; clear bund weeds.',
        biological: 'Foliar spray Pseudomonas fluorescens (10 g/L) at tillering and panicle initiation.',
        organic: 'Silica-rich rice hull ash dusting + Panchagavya 3% foliar strengthening.',
        organicNote: 'Improves epidermal silica barrier without disrupting paddy pond ecology.',
        conventionalThreshold: 'Threshold: >5% leaf area affected. Last resort: Tricyclazole 75% WP (0.6 g/L) only if panicle neck is threatened.',
      },
      {
        id: 'bph',
        label: 'Circular yellowing patches (Hopperburn)',
        cause: 'Nilaparvata lugens (Brown Planthopper)',
        cultural: 'Create 30 cm alleyways every 2 meters for sunlight/airflow; drain standing water for 3–4 days.',
        biological: 'Conserve mirid bugs and wolf spiders; spray Metarhizium anisopliae (5 g/L) at stem base.',
        organic: 'Neem seed kernel extract (NSKE 5%) directed at the basal tiller zone.',
        organicNote: 'Preserves predatory spiders unlike synthetic pyrethroids which trigger resurgence.',
        conventionalThreshold: 'Threshold: >10 hoppers per hill. Last resort: Pymetrozine 50% WG (0.6 g/L) directed at plant base.',
      },
    ],
  },
  groundnut: {
    name: 'Groundnut (Kadiri-6)',
    symptoms: [
      {
        id: 'tikka',
        label: 'Dark brown circular spots with yellow halo',
        cause: 'Cercospora arachidicola (Early/Late Tikka Leaf Spot)',
        cultural: 'Rotate with pearl millet or sorghum; remove volunteer groundnut plants.',
        biological: 'Seed treatment + foliar spray of Trichoderma viride (5 g/L) at 30 and 45 DAS.',
        organic: 'Diluted sour buttermilk spray (1:10) + neem oil 3 ml/L.',
        organicNote: 'Lactic acid bacteria outcompete foliar fungal spores on leaf surface.',
        conventionalThreshold: 'Threshold: >10% lower canopy defoliation. Last resort: Hexaconazole 5% EC (2 ml/L).',
      },
    ],
  },
  mango: {
    name: 'Mango (Banganapalli)',
    symptoms: [
      {
        id: 'hopper',
        label: 'Sticky honeydew & sooty mould on panicles',
        cause: 'Idioscopus nitidulus (Mango Hopper)',
        cultural: 'Prune dense inner canopy after harvest to allow sunlight penetration.',
        biological: 'Spray Metarhizium anisopliae or Verticillium lecanii (5 g/L) on bark crevices and panicles.',
        organic: 'Azadirachtin 3000 ppm (2 ml/L) before bud burst; avoid spraying during peak pollination.',
        organicNote: 'Must be timed before 10% flower opening to protect honeybees.',
        conventionalThreshold: 'Threshold: >5 hoppers per panicle. Last resort: Thiamethoxam 25% WG (0.25 g/L) pre-bloom only.',
      },
    ],
  },
  chilli: {
    name: 'Chilli (Guntur Sannam)',
    symptoms: [
      {
        id: 'thrips',
        label: 'Upward boat-shaped leaf curl & silvery streaks',
        cause: 'Scirtothrips dorsalis (Chilli Thrips)',
        cultural: 'Install 15 blue sticky traps/acre; intercrop with onion or garlic rows.',
        biological: 'Release Amblyseius swirskii predatory mites or spray Lecanicillium lecanii (5 g/L).',
        organic: 'NSKE 5% alternating with Pongamia oil (3 ml/L).',
        organicNote: 'Avoid broad-spectrum sprays that kill anthocorid pirate bugs.',
        conventionalThreshold: 'Threshold: >2 thrips per terminal shoot. Last resort: Spinosad 45% SC (0.3 ml/L).',
      },
    ],
  },
};

const ROTATION_PLANS: Record<
  string,
  {
    title: string;
    nitrogenCredit: string;
    socLift: string;
    beds: { season: string; crop: string; role: string; rationale: string }[];
  }
> = {
  tomato: {
    title: 'Solanaceae Recovery 4-Season Cycle',
    nitrogenCredit: '+42 kg N/acre',
    socLift: '+0.14% OC / year',
    beds: [
      { season: 'Kharif (Jun–Sep)', crop: 'Hybrid Tomato + Marigold border', role: 'Heavy feeder (Cash)', rationale: 'High-value fruit crop; marigold suppresses root-knot nematodes.' },
      { season: 'Rabi (Oct–Jan)', crop: 'Bengal Gram / Cowpea', role: 'Nitrogen fixer (Legume)', rationale: 'Restores 40–45 kg/acre atmospheric nitrogen and breaks bacterial wilt cycle.' },
      { season: 'Summer (Feb–Apr)', crop: 'Finger Millet (Ragi) / Sorghum', role: 'Deep-rooted scavenger', rationale: 'Scavenges residual subsoil P & K and adds high-carbon root biomass.' },
      { season: 'Pre-Monsoon (May)', crop: 'Sunhemp / Dhaincha Green Manure', role: 'Living mulch & biomass', rationale: 'Incorporated at 45 days to feed soil fungi before next Kharif planting.' },
    ],
  },
  paddy: {
    title: 'Irrigated Lowland Soil-Restoring Cycle',
    nitrogenCredit: '+38 kg N/acre',
    socLift: '+0.18% OC / year',
    beds: [
      { season: 'Kharif (Jul–Nov)', crop: 'Sona Masoori Paddy + Azolla', role: 'Primary cereal', rationale: 'Azolla fern fixes up to 25 kg N/acre while suppressing paddy weeds.' },
      { season: 'Rabi (Dec–Mar)', crop: 'Black Gram / Green Gram (Zero-till)', role: 'Pulse relay crop', rationale: 'Sown into residual paddy moisture; zero tillage preserves fungal hyphae.' },
      { season: 'Summer (Apr–May)', crop: 'Sesame + Sunhemp mix', role: 'Oilseed + bio-fumigant', rationale: 'Breaks stem borer lifecycle and improves topsoil aggregation.' },
      { season: 'Pre-Kharif (Jun)', crop: 'In-situ residue mulching', role: 'Carbon sequestration', rationale: 'Zero stubble burning; microbial decomposer converts straw into humus.' },
    ],
  },
  groundnut: {
    title: 'Rainfed Red-Soil Resilience Cycle',
    nitrogenCredit: '+30 kg N/acre',
    socLift: '+0.12% OC / year',
    beds: [
      { season: 'Kharif (Jul–Oct)', crop: 'Groundnut + Red Gram (6:1 intercrop)', role: 'Legume oilseed', rationale: 'Red gram acts as windbreak and drought insurance if rains fail.' },
      { season: 'Rabi (Nov–Feb)', crop: 'Foxtail Millet / Horse Gram', role: 'Low-water grain', rationale: 'Thrives on residual moisture (<200 mm) with minimal external inputs.' },
      { season: 'Summer (Mar–May)', crop: 'Keyline contour bunding + Mulch', role: 'Water harvesting', rationale: 'Captures pre-monsoon showers into root zone.' },
      { season: 'Pre-Kharif (Jun)', crop: 'Farmyard compost + Trichoderma', role: 'Biological priming', rationale: 'Prevents collar rot and boosts nodulation for next Kharif groundnut.' },
    ],
  },
};

const REGIONAL_SOIL_PRESETS = [
  { label: 'Chittoor Red Loam', soilType: 'red' as const, ph: 6.2, oc: 0.42, n: 195, p: 28, k: 165 },
  { label: 'Guntur Black Cotton', soilType: 'black' as const, ph: 7.6, oc: 0.58, n: 220, p: 34, k: 240 },
  { label: 'Punjab Alluvial', soilType: 'alluvial' as const, ph: 7.8, oc: 0.68, n: 250, p: 40, k: 210 },
  { label: 'Assam Acidic', soilType: 'alluvial' as const, ph: 5.3, oc: 0.85, n: 215, p: 22, k: 150 },
];

export default function AgronomyWorkbench({ sharedPlot }: { sharedPlot?: SharedPlotContext }) {
  // Tab 1: Soil & Fertility Lab
  const [soilPh, setSoilPh] = useState(sharedPlot?.soilPh ?? 6.2);
  const [organicCarbon, setOrganicCarbon] = useState(0.42);
  const [nitrogen, setNitrogen] = useState(195);
  const [phosphorus, setPhosphorus] = useState(28);
  const [potassium, setPotassium] = useState(165);
  const [soilType, setSoilType] = useState<'red' | 'black' | 'alluvial'>(
    (sharedPlot?.soilType ?? '').toLowerCase().includes('black')
      ? 'black'
      : (sharedPlot?.soilType ?? '').toLowerCase().includes('alluvial')
      ? 'alluvial'
      : 'red'
  );

  // Tab 2: Water & Keyline Scheduler
  const [waterCrop, setWaterCrop] = useState<'tomato' | 'paddy' | 'groundnut' | 'mango'>('tomato');
  const [waterStage, setWaterStage] = useState<'vegetative' | 'flowering' | 'maturity'>('flowering');
  const [plotAcres, setPlotAcres] = useState(sharedPlot?.acres ?? 2.5);
  const [forecastRainMm, setForecastRainMm] = useState(sharedPlot?.rain5dMm ?? 18);

  // Tab 3: IPM Pest Ladder
  const [ipmCrop, setIpmCrop] = useState<CropKey>('tomato');
  const [ipmSymptomId, setIpmSymptomId] = useState<string>('leaf-curl');

  // Tab 4: Rotation Planner
  const [rotationBase, setRotationBase] = useState<'tomato' | 'paddy' | 'groundnut'>('tomato');

  // Tab 5: Gross Margin & Storage
  const [harvestQuintals, setHarvestQuintals] = useState(60);
  const [harvestPrice, setHarvestPrice] = useState(2400);
  const [storageDays, setStorageDays] = useState(25);
  const [expectedFuturePrice, setExpectedFuturePrice] = useState(3150);

  // Soil calculation
  const soilDiagnosis = useMemo(() => {
    const phStatus =
      soilPh < 5.8 ? 'Acidic — Apply agricultural lime (250 kg/acre)' :
      soilPh > 7.8 ? 'Alkaline — Apply agricultural gypsum (300 kg/acre) + elemental sulfur' :
      'Optimal (6.0–7.5) — Nutrient availability maximized';

    const ocStatus =
      organicCarbon < 0.5
        ? 'Low organic matter — Apply 2 tonnes/acre enriched vermicompost + 200 L Jeevamrutham'
        : organicCarbon < 0.75
        ? 'Moderate — Maintain with 1 tonne/acre compost and cover crop mulching'
        : 'Healthy living soil — Sustains strong mycorrhizal network';

    const nDeficit = Math.max(0, 280 - nitrogen);
    const pDeficit = Math.max(0, 35 - phosphorus);
    const kDeficit = Math.max(0, 200 - potassium);

    const score = Math.min(
      98,
      Math.max(
        34,
        Math.round(
          100 -
            Math.abs(soilPh - 6.7) * 14 -
            Math.max(0, 0.75 - organicCarbon) * 38 -
            nDeficit * 0.08 -
            pDeficit * 0.35 -
            kDeficit * 0.08
        )
      )
    );

    const compostRatio = soilType === 'red' ? 'Bacterial-balanced (1:1 F:B)' : soilType === 'black' ? 'Fungal-dominant (1.5:1 F:B)' : 'Balanced (1:1 F:B)';
    const savingsPerAcre = Math.round(1800 + (organicCarbon >= 0.5 ? 1200 : 600));

    return { phStatus, ocStatus, nDeficit, pDeficit, kDeficit, score, compostRatio, savingsPerAcre };
  }, [soilPh, organicCarbon, nitrogen, phosphorus, potassium, soilType]);

  // Water calculation
  const waterPlan = useMemo(() => {
    const baseEtc: Record<string, number> = { tomato: 34, paddy: 56, groundnut: 26, mango: 22 };
    const stageFactor: Record<string, number> = { vegetative: 0.85, flowering: 1.15, maturity: 0.75 };
    const weeklyDemandMm = Math.round(baseEtc[waterCrop] * stageFactor[waterStage]);
    const effectiveRainMm = Math.round(forecastRainMm * 0.82);
    const netIrrigationMm = Math.max(0, weeklyDemandMm - effectiveRainMm);
    const litersNeeded = Math.round(netIrrigationMm * 4047 * plotAcres);

    return {
      weeklyDemandMm,
      effectiveRainMm,
      netIrrigationMm,
      litersNeeded,
      shouldSkipToday: forecastRainMm >= 15 && waterCrop !== 'paddy',
      pumpWindow: '06:00 – 09:00 IST (minimizes wind drift & evaporation)',
    };
  }, [waterCrop, waterStage, plotAcres, forecastRainMm]);

  // Active IPM symptom
  const activeIpmCrop = IPM_PROTOCOLS[ipmCrop];
  const activeSymptom =
    activeIpmCrop.symptoms.find((s) => s.id === ipmSymptomId) ?? activeIpmCrop.symptoms[0];

  // Financial & Storage comparison
  const financeComparison = useMemo(() => {
    const ambientLossRate = 0.20; // 20% ambient spoilage/shrinkage without cold storage
    const coldStorageLossRate = 0.04; // 4% loss in RICE micro-cold room
    const storageFeePerQuintalPerMonth = 55;
    const months = storageDays / 30;

    const sellNowSellableQ = harvestQuintals * (1 - ambientLossRate * 0.35); // transit & grading loss
    const sellNowGross = Math.round(sellNowSellableQ * harvestPrice);
    const transportCost = Math.round(harvestQuintals * 55);
    const sellNowNet = sellNowGross - transportCost;

    const storedSellableQ = harvestQuintals * (1 - coldStorageLossRate);
    const storedGross = Math.round(storedSellableQ * expectedFuturePrice);
    const storageFee = Math.round(harvestQuintals * storageFeePerQuintalPerMonth * months);
    const storedNet = storedGross - storageFee - transportCost;

    const netAdvantage = storedNet - sellNowNet;

    return { sellNowNet, storedNet, storageFee, netAdvantage, sellNowSellableQ, storedSellableQ };
  }, [harvestQuintals, harvestPrice, storageDays, expectedFuturePrice]);

  return (
    <div id="workbench" className="bg-white p-5 sm:p-6">
      <div>
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-primary">
            RICE Agronomy Decision Workbench · s4ag Protocols
          </div>
          <h3 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
            Soil, water, IPM, crop rotation, and storage margin calculators.
          </h3>
        </div>

        <Tabs defaultValue="soil" className="mt-5">
          <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1.5 rounded-xl border border-border bg-background p-1.5">
            <TabsTrigger value="soil" className="gap-2 rounded-lg px-4 py-2.5 text-xs font-medium sm:text-sm">
              <Beaker className="h-4 w-4 stroke-[1.5]" />
              <span>Soil & Fertility Lab</span>
            </TabsTrigger>
            <TabsTrigger value="water" className="gap-2 rounded-lg px-4 py-2.5 text-xs font-medium sm:text-sm">
              <Droplets className="h-4 w-4 stroke-[1.5]" />
              <span>Water & Keyline</span>
            </TabsTrigger>
            <TabsTrigger value="ipm" className="gap-2 rounded-lg px-4 py-2.5 text-xs font-medium sm:text-sm">
              <Bug className="h-4 w-4 stroke-[1.5]" />
              <span>IPM Pest Ladder</span>
            </TabsTrigger>
            <TabsTrigger value="rotation" className="gap-2 rounded-lg px-4 py-2.5 text-xs font-medium sm:text-sm">
              <CalendarRange className="h-4 w-4 stroke-[1.5]" />
              <span>4-Bed Rotation</span>
            </TabsTrigger>
            <TabsTrigger value="finance" className="gap-2 rounded-lg px-4 py-2.5 text-xs font-medium sm:text-sm">
              <IndianRupee className="h-4 w-4 stroke-[1.5]" />
              <span>Storage & Margin</span>
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: SOIL & FERTILITY LAB */}
          <TabsContent value="soil" className="mt-6">
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-5 rounded-2xl border border-border bg-background/60 p-6 lg:col-span-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-foreground">Soil Test Inputs</h3>
                  <span className="font-mono text-xs text-sky-700">/s4ag-soil</span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {REGIONAL_SOIL_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setSoilType(preset.soilType);
                        setSoilPh(preset.ph);
                        setOrganicCarbon(preset.oc);
                        setNitrogen(preset.n);
                        setPhosphorus(preset.p);
                        setPotassium(preset.k);
                      }}
                      className="rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-medium text-sky-900 hover:bg-sky-100"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Soil Classification</Label>
                  <Select value={soilType} onValueChange={(v) => setSoilType(v as 'red' | 'black' | 'alluvial')}>
                    <SelectTrigger className="bg-card">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="red">Red Sandy Loam (Chittoor / Rayalaseema)</SelectItem>
                      <SelectItem value="black">Black Cotton Soil (Vertisol)</SelectItem>
                      <SelectItem value="alluvial">Alluvial Delta Loam (Krishna / Godavari)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Soil pH</span>
                    <span className="font-mono font-medium text-foreground tabular-nums">{soilPh.toFixed(1)}</span>
                  </div>
                  <Slider value={[soilPh]} min={4.5} max={8.5} step={0.1} onValueChange={([v]) => setSoilPh(v)} />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Organic Carbon (OC %)</span>
                    <span className="font-mono font-medium text-foreground tabular-nums">{organicCarbon.toFixed(2)}%</span>
                  </div>
                  <Slider value={[organicCarbon]} min={0.2} max={1.4} step={0.02} onValueChange={([v]) => setOrganicCarbon(v)} />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label className="text-[11px] text-muted-foreground">N (kg/ha)</Label>
                    <Input
                      type="number"
                      value={nitrogen}
                      onChange={(e) => setNitrogen(Number(e.target.value) || 0)}
                      className="mt-1 bg-card font-mono text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-[11px] text-muted-foreground">P (kg/ha)</Label>
                    <Input
                      type="number"
                      value={phosphorus}
                      onChange={(e) => setPhosphorus(Number(e.target.value) || 0)}
                      className="mt-1 bg-card font-mono text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-[11px] text-muted-foreground">K (kg/ha)</Label>
                    <Input
                      type="number"
                      value={potassium}
                      onChange={(e) => setPotassium(Number(e.target.value) || 0)}
                      className="mt-1 bg-card font-mono text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
                    <div>
                      <div className="text-xs text-muted-foreground">Albrecht & Ingham Biological Lens</div>
                      <h3 className="mt-0.5 text-lg font-semibold text-foreground">Soil Amendment Prescription</h3>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-2xl font-semibold text-primary tabular-nums">
                        {soilDiagnosis.score}/100
                      </div>
                      <div className="text-[11px] text-muted-foreground">Biological fertility score</div>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-border bg-background/50 p-4">
                      <div className="text-xs font-medium text-muted-foreground">pH & Mineral Balance</div>
                      <p className="mt-1.5 text-sm text-foreground">{soilDiagnosis.phStatus}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-background/50 p-4">
                      <div className="text-xs font-medium text-muted-foreground">Carbon & Biology Target</div>
                      <p className="mt-1.5 text-sm text-foreground">{soilDiagnosis.ocStatus}</p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl border border-border p-4">
                    <div className="flex items-center justify-between text-xs font-medium text-foreground">
                      <span>Recommended Compost & Microbial Inoculants</span>
                      <span className="font-mono text-primary">{soilDiagnosis.compostRatio}</span>
                    </div>
                    <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-primary" />
                        <span>
                          Nitrogen gap: <strong className="text-foreground">{soilDiagnosis.nDeficit} kg/ha</strong> — supplement with Neem Cake (150 kg/acre) + Azospirillum bio-fertilizer before chemical top-dress.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-primary" />
                        <span>
                          Phosphorus gap: <strong className="text-foreground">{soilDiagnosis.pDeficit} kg/ha</strong> — inoculate with Phosphate Solubilizing Bacteria (PSB) + VAM mycorrhizae.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-primary" />
                        <span>
                          Potassium gap: <strong className="text-foreground">{soilDiagnosis.kDeficit} kg/ha</strong> — apply Potash Mobilizing Bacteria (KMB) + wood ash / SOP.
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs">
                  <span className="text-muted-foreground">Estimated chemical fertilizer reduction</span>
                  <span className="font-mono text-sm font-semibold text-primary tabular-nums">
                    ₹{soilDiagnosis.savingsPerAcre.toLocaleString('en-IN')} saved / acre
                  </span>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* TAB 2: WATER & KEYLINE SCHEDULER */}
          <TabsContent value="water" className="mt-6">
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-5 rounded-2xl border border-border bg-background/60 p-6 lg:col-span-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-foreground">Plot & Weather Parameters</h3>
                  <span className="font-mono text-xs text-muted-foreground">/s4ag-water</span>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Active Crop</Label>
                  <Select value={waterCrop} onValueChange={(v) => setWaterCrop(v as any)}>
                    <SelectTrigger className="bg-card">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tomato">Tomato (Drip Irrigated)</SelectItem>
                      <SelectItem value="paddy">Paddy (Lowland Flooded)</SelectItem>
                      <SelectItem value="groundnut">Groundnut (Rainfed / Protective)</SelectItem>
                      <SelectItem value="mango">Mango Orchard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Growth Stage</Label>
                  <Select value={waterStage} onValueChange={(v) => setWaterStage(v as any)}>
                    <SelectTrigger className="bg-card">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="vegetative">Vegetative Canopy</SelectItem>
                      <SelectItem value="flowering">Flowering & Fruit Set (Peak ETc)</SelectItem>
                      <SelectItem value="maturity">Maturity & Ripening</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Plot Size (Acres)</span>
                    <span className="font-mono font-medium text-foreground tabular-nums">{plotAcres} ac</span>
                  </div>
                  <Slider value={[plotAcres]} min={0.5} max={15} step={0.5} onValueChange={([v]) => setPlotAcres(v)} />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">48h Forecast Rainfall (mm)</span>
                    <span className="font-mono font-medium text-foreground tabular-nums">{forecastRainMm} mm</span>
                  </div>
                  <Slider value={[forecastRainMm]} min={0} max={60} step={2} onValueChange={([v]) => setForecastRainMm(v)} />
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 lg:col-span-7">
                <div>
                  <div className="border-b border-border pb-4">
                    <div className="text-xs text-muted-foreground">FAO-56 Evapotranspiration & Yeomans Keyline</div>
                    <h3 className="mt-0.5 text-lg font-semibold text-foreground">7-Day Irrigation Schedule</h3>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-4">
                    <div className="rounded-xl border border-border bg-background/50 p-4">
                      <div className="text-xs text-muted-foreground">Crop Demand (ETc)</div>
                      <div className="mt-1 font-mono text-2xl font-medium text-foreground tabular-nums">
                        {waterPlan.weeklyDemandMm} mm
                      </div>
                    </div>
                    <div className="rounded-xl border border-border bg-background/50 p-4">
                      <div className="text-xs text-muted-foreground">Effective Rain</div>
                      <div className="mt-1 font-mono text-2xl font-medium text-primary tabular-nums">
                        {waterPlan.effectiveRainMm} mm
                      </div>
                    </div>
                    <div className="rounded-xl border border-border bg-background/50 p-4">
                      <div className="text-xs text-muted-foreground">Net Irrigation</div>
                      <div className="mt-1 font-mono text-2xl font-medium text-accent tabular-nums">
                        {waterPlan.netIrrigationMm} mm
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl border border-primary/20 bg-primary/5 p-4">
                    <div className="text-sm font-semibold text-foreground">
                      {waterPlan.shouldSkipToday
                        ? 'Action: Skip irrigation today — rainfall covers near-term demand'
                        : `Action: Schedule ${(waterPlan.litersNeeded / 1000).toFixed(1)} kL across ${plotAcres} acres`}
                    </div>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                      Recommended solar pump window: <span className="font-medium text-foreground">{waterPlan.pumpWindow}</span>. Maintain on-contour mulching to reduce bare-soil evaporation by up to 30%.
                    </p>
                  </div>
                </div>

                <div className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">
                  Earthworks tip: Direct runoff along keyline contour swales into recharge trenches to lift borewell recovery during dry spells.
                </div>
              </div>
            </div>
          </TabsContent>

          {/* TAB 3: IPM PEST & DISEASE LADDER */}
          <TabsContent value="ipm" className="mt-6">
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-5 rounded-2xl border border-border bg-background/60 p-6 lg:col-span-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-foreground">Field Observation</h3>
                  <span className="font-mono text-xs text-muted-foreground">/s4ag-pests</span>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Select Crop</Label>
                  <Select
                    value={ipmCrop}
                    onValueChange={(v) => {
                      const next = v as CropKey;
                      setIpmCrop(next);
                      setIpmSymptomId(IPM_PROTOCOLS[next].symptoms[0].id);
                    }}
                  >
                    <SelectTrigger className="bg-card">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(IPM_PROTOCOLS).map(([key, val]) => (
                        <SelectItem key={key} value={key}>
                          {val.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Observed Symptom</Label>
                  <div className="space-y-2">
                    {activeIpmCrop.symptoms.map((sym) => (
                      <button
                        key={sym.id}
                        type="button"
                        onClick={() => setIpmSymptomId(sym.id)}
                        className={`w-full rounded-xl border p-3 text-left text-xs transition-colors ${
                          activeSymptom.id === sym.id
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-card text-foreground hover:bg-secondary'
                        }`}
                      >
                        {sym.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-card p-6 lg:col-span-8">
                <div className="border-b border-border pb-4">
                  <div className="text-xs text-muted-foreground">Probable Causal Agent</div>
                  <h3 className="mt-0.5 text-lg font-semibold text-foreground">{activeSymptom.cause}</h3>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border bg-background/50 p-4">
                    <div className="font-mono text-[11px] font-medium text-primary">Step 1 · Cultural & Mechanical</div>
                    <p className="mt-1.5 text-sm leading-relaxed text-foreground">{activeSymptom.cultural}</p>
                  </div>
                  <div className="rounded-xl border border-border bg-background/50 p-4">
                    <div className="font-mono text-[11px] font-medium text-primary">Step 2 · Biological Agents</div>
                    <p className="mt-1.5 text-sm leading-relaxed text-foreground">{activeSymptom.biological}</p>
                  </div>
                  <div className="rounded-xl border border-border bg-background/50 p-4">
                    <div className="font-mono text-[11px] font-medium text-accent">Step 3 · Organic Intervention</div>
                    <p className="mt-1.5 text-sm leading-relaxed text-foreground">{activeSymptom.organic}</p>
                    <p className="mt-2 text-xs text-muted-foreground">{activeSymptom.organicNote}</p>
                  </div>
                  <div className="rounded-xl border border-destructive/25 bg-destructive/5 p-4">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-medium text-destructive">
                      <AlertTriangle className="h-3.5 w-3.5 stroke-[1.5]" />
                      <span>Step 4 · Last-Resort Threshold</span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-foreground">
                      {activeSymptom.conventionalThreshold}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* TAB 4: 4-BED ROTATION & SEASON PLANNER */}
          <TabsContent value="rotation" className="mt-6">
            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
                <div>
                  <div className="text-xs text-muted-foreground">/s4ag-seasons · /s4ag-regenerative</div>
                  <h3 className="mt-0.5 text-lg font-semibold text-foreground">
                    {ROTATION_PLANS[rotationBase].title}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  {(['tomato', 'paddy', 'groundnut'] as const).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setRotationBase(key)}
                      className={`rounded-lg border px-3.5 py-2 text-xs font-medium capitalize transition-colors ${
                        rotationBase === key
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-background text-foreground hover:bg-secondary'
                      }`}
                    >
                      {key} System
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {ROTATION_PLANS[rotationBase].beds.map((bed, idx) => (
                  <div key={bed.season} className="flex flex-col justify-between rounded-xl border border-border bg-background/50 p-4">
                    <div>
                      <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
                        <span>Phase 0{idx + 1}</span>
                        <span>{bed.season}</span>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <Sprout className="h-4 w-4 shrink-0 stroke-[1.5] text-primary" />
                        <div className="text-sm font-semibold text-foreground">{bed.crop}</div>
                      </div>
                      <div className="mt-1 text-xs font-medium text-accent">{bed.role}</div>
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{bed.rationale}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4 text-xs">
                <span className="text-muted-foreground">
                  Keeping living roots in soil year-round feeds mycorrhizal fungi and breaks pest lifecycles.
                </span>
                <div className="flex gap-6 font-mono font-medium text-foreground tabular-nums">
                  <span>Natural N credit: <strong className="text-primary">{ROTATION_PLANS[rotationBase].nitrogenCredit}</strong></span>
                  <span>Carbon lift: <strong className="text-primary">{ROTATION_PLANS[rotationBase].socLift}</strong></span>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* TAB 5: ENTERPRISE GROSS MARGIN & STORAGE CALCULATOR */}
          <TabsContent value="finance" className="mt-6">
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 rounded-2xl border border-border bg-background/60 p-6 lg:col-span-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-foreground">Harvest & Storage Inputs</h3>
                  <span className="font-mono text-xs text-muted-foreground">/s4ag-finance · /s4ag-storage</span>
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">Harvest Volume (Quintals)</Label>
                  <Input
                    type="number"
                    min={5}
                    max={1000}
                    value={harvestQuintals}
                    onChange={(e) => setHarvestQuintals(Number(e.target.value) || 0)}
                    className="mt-1 bg-card font-mono"
                  />
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">Immediate Harvest Price (₹ / Quintal)</Label>
                  <Input
                    type="number"
                    min={500}
                    max={15000}
                    step={50}
                    value={harvestPrice}
                    onChange={(e) => setHarvestPrice(Number(e.target.value) || 0)}
                    className="mt-1 bg-card font-mono"
                  />
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">Expected Post-Storage Price (₹ / Quintal)</Label>
                  <Input
                    type="number"
                    min={500}
                    max={20000}
                    step={50}
                    value={expectedFuturePrice}
                    onChange={(e) => setExpectedFuturePrice(Number(e.target.value) || 0)}
                    className="mt-1 bg-card font-mono"
                  />
                </div>

                <div className="space-y-2 pt-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Micro-Cold Storage Hold Duration</span>
                    <span className="font-mono font-medium text-foreground tabular-nums">{storageDays} days</span>
                  </div>
                  <Slider value={[storageDays]} min={7} max={90} step={1} onValueChange={([v]) => setStorageDays(v)} />
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 lg:col-span-7">
                <div>
                  <div className="border-b border-border pb-4">
                    <div className="text-xs text-muted-foreground">Post-Harvest Realization Comparison</div>
                    <h3 className="mt-0.5 text-lg font-semibold text-foreground">Sell Immediately vs RICE Micro-Storage</h3>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-border bg-background/50 p-4">
                      <div className="text-xs font-medium text-muted-foreground">Option A · Sell at Harvest</div>
                      <div className="mt-2 font-mono text-2xl font-semibold text-foreground tabular-nums">
                        ₹{financeComparison.sellNowNet.toLocaleString('en-IN')}
                      </div>
                      <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                        <div>Sellable weight: {financeComparison.sellNowSellableQ.toFixed(1)} q (ambient transit loss)</div>
                        <div>Immediate cash liquidity at APMC</div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-primary/40 bg-primary/5 p-4">
                      <div className="text-xs font-medium text-primary">Option B · RICE Micro-Cold Store</div>
                      <div className="mt-2 font-mono text-2xl font-semibold text-primary tabular-nums">
                        ₹{financeComparison.storedNet.toLocaleString('en-IN')}
                      </div>
                      <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                        <div>Sellable weight: {financeComparison.storedSellableQ.toFixed(1)} q (4% max shrinkage)</div>
                        <div>Storage fee: ₹{financeComparison.storageFee.toLocaleString('en-IN')} ({storageDays}d)</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between rounded-xl border border-border bg-background p-4 text-sm">
                  <span className="font-medium text-foreground">Projected Net Advantage from Micro-Storage</span>
                  <span
                    className={`font-mono text-lg font-semibold tabular-nums ${
                      financeComparison.netAdvantage >= 0 ? 'text-primary' : 'text-destructive'
                    }`}
                  >
                    {financeComparison.netAdvantage >= 0 ? '+' : ''}₹
                    {financeComparison.netAdvantage.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
