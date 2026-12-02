'use client';

import { useState } from 'react';
import {
  Sprout,
  CalendarDays,
  Beaker,
  Grid3X3,
  Stethoscope,
  CheckCircle2,
  Send,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';

type FarmingSubTab = 'rotation' | 'fertigation' | 'nursery' | 'triage';

interface RotationProfile {
  kharif: string;
  rabi: string;
  zaid: string;
  intercrop: string;
  seedRateKgAc: string;
  spacingCm: string;
  durationDays: number;
  soilGainNote: string;
}

const ROTATION_BY_CROP: Record<string, RotationProfile> = {
  Tomato: {
    kharif: 'Tomato + Marigold (16:1 trap rows)',
    rabi: 'French Bean / Groundnut (N-fixer)',
    zaid: 'Sunhemp Green Manure (35-day plough-in)',
    intercrop: 'African Marigold border (Nematode & Fruit-borer trap)',
    seedRateKgAc: '0.06 kg/ac (hybrid seed)',
    spacingCm: '90 × 45 cm',
    durationDays: 110,
    soilGainNote: 'Breaks Solanaceous wilt cycle & adds +18 kg/ac residual Nitrogen.',
  },
  Paddy: {
    kharif: 'AWD Short-Duration Paddy (115d)',
    rabi: 'Black Gram / Green Gram (Rice-Fallow Pulse)',
    zaid: 'Sesame / Dhaincha Green Manure',
    intercrop: 'Azolla pinnata fern mat (+25 kg/ac bio-N)',
    seedRateKgAc: '8 kg/ac (DSR) / 12 kg/ac (Transplant)',
    spacingCm: '20 × 15 cm',
    durationDays: 115,
    soilGainNote: 'Pulse fallow fixes atmospheric N₂ and cuts next Kharif urea by 25%.',
  },
  'Red Chilli': {
    kharif: 'Guntur Red Chilli + Castor Border',
    rabi: 'Onion / Coriander Trap Intercrop',
    zaid: 'Foxtail Millet / Sorghum Cover Crop',
    intercrop: 'Maize + Cowpea barrier rows (Reduces thrips migration)',
    seedRateKgAc: '0.25 kg/ac',
    spacingCm: '75 × 45 cm',
    durationDays: 165,
    soilGainNote: 'Sorghum rotation suppresses verticillium & root-knot nematodes.',
  },
  Turmeric: {
    kharif: 'Turmeric (Salem/Erode) + Fenugreek',
    rabi: 'Turmeric Maturing + Onion inter-row',
    zaid: 'Red Gram / Green Manure Mulch',
    intercrop: 'Pigeonpea / Castor partial shade rows (20% canopy shade)',
    seedRateKgAc: '800 kg/ac mother rhizomes',
    spacingCm: '45 × 20 cm (raised bed)',
    durationDays: 240,
    soilGainNote: 'Fenugreek early intercrop covers weeds during first 45 slow-germination days.',
  },
  Cotton: {
    kharif: 'Cotton + Green Gram (1:2 strip)',
    rabi: 'Chickpea / Rabi Jowar',
    zaid: 'Summer Sesame',
    intercrop: 'Pigeonpea (6:1 trap ratio for Helicoverpa)',
    seedRateKgAc: '0.9 kg/ac',
    spacingCm: '90 × 60 cm',
    durationDays: 160,
    soilGainNote: 'Breaks Pink Bollworm overwintering cycle and restores Vertisol humus.',
  },
  Mango: {
    kharif: 'Perennial Orchard + Pineapple / Turmeric understorey',
    rabi: 'Cowpea Live Mulch + Flower Induction Window',
    zaid: 'Harvest Window + Pruning & Basin Compost',
    intercrop: 'Dwarf Papaya or Groundnut in young (<5 yr) orchard alleys',
    seedRateKgAc: '40–70 grafts/ac',
    spacingCm: '800 × 800 cm',
    durationDays: 365,
    soilGainNote: 'Basin mulching cuts summer evap loss by 32% & boosts fruit Brix.',
  },
  'Black Pepper': {
    kharif: 'Pepper on Silver Oak + Cardamom/Ginger alleys',
    rabi: 'Mulched Moisture Retention + Spike Development',
    zaid: 'Shade Regulation + Trichoderma Basin Drench',
    intercrop: 'Robusta Coffee + Areca + Pepper 3-tier spice system',
    seedRateKgAc: '450–650 rooted cuttings/ac',
    spacingCm: '300 × 300 cm',
    durationDays: 365,
    soilGainNote: 'Leaf litter mulch sustains >1.2% organic carbon in Western Ghats laterite.',
  },
  Banana: {
    kharif: 'Tissue-Culture G9 Banana + Coriander/Radish',
    rabi: 'Bunch Management + Potassium Fertigation',
    zaid: 'Ratoon Selection + Sunhemp Mulch',
    intercrop: 'Early 45-day Leafy Greens / Onion between suckers',
    seedRateKgAc: '1,200 TC plants/ac',
    spacingCm: '180 × 180 cm',
    durationDays: 300,
    soilGainNote: 'Chopping pseudostem post-harvest recycles ~42 kg/ac soluble Potash.',
  },
  Coconut: {
    kharif: 'Tall/Hybrid Coconut + Cocoa + Pepper',
    rabi: 'Banana + Nutmeg High-Density Multi-Storey',
    zaid: 'Husk Burial Moisture Trenching',
    intercrop: 'ICAR Multi-Tier (Coconut + Pepper + Cocoa + Pineapple)',
    seedRateKgAc: '70 palms/ac',
    spacingCm: '750 × 750 cm',
    durationDays: 365,
    soilGainNote: 'Husk trenches store 45 days extra monsoon moisture per palm.',
  },
  Potato: {
    kharif: 'Maize / Paddy (Rotational Break)',
    rabi: 'Potato (Kufri Jyoti) + French Bean border',
    zaid: 'Bitter Gourd / Cowpea',
    intercrop: 'Relay Maize or Mustard trap strips',
    seedRateKgAc: '600 kg/ac seed tubers',
    spacingCm: '60 × 20 cm',
    durationDays: 95,
    soilGainNote: 'Strict 2-year non-Solanaceous rotation prevents late blight carry-over.',
  },
  'Arabica Coffee': {
    kharif: 'Shade-Grown Arabica + Black Pepper on Silver Oak',
    rabi: 'Berry Ripening + Zero-Water Eco-Pulping',
    zaid: 'Blossom Showers + Lime & Compost',
    intercrop: 'Coorg Mandarin Orange + Vanilla + Cardamom canopy',
    seedRateKgAc: '1,100 seedlings/ac',
    spacingCm: '200 × 200 cm',
    durationDays: 365,
    soilGainNote: 'Two-tier shade canopy locks soil temp < 24°C and preserves biodiversity.',
  },
  Onion: {
    kharif: 'Soybean / Bajra',
    rabi: 'Rangda / Bhima Kiran Storage Onion',
    zaid: 'Green Gram / Fodder Maize',
    intercrop: 'Maize border barrier (Cuts Iris Yellow Spot Thrips by 40%)',
    seedRateKgAc: '3.2 kg/ac nursery seed',
    spacingCm: '15 × 10 cm',
    durationDays: 120,
    soilGainNote: 'Sulphur-rich gypsum pre-sowing raises pyruvic acid & bulb storage life.',
  },
  Wheat: {
    kharif: 'Direct-Seeded Rice (DSR)',
    rabi: 'Zero-Till Wheat (Happy Seeder)',
    zaid: 'Short-Duration Moong (60 days)',
    intercrop: 'Mustard 9:1 border rows',
    seedRateKgAc: '40 kg/ac',
    spacingCm: '22.5 cm row drill',
    durationDays: 135,
    soilGainNote: 'Zero-till rice straw mulch cuts wheat irrigation need by 1 full cycle.',
  },
};

const DEFICIENCY_TRIAGE = [
  {
    id: 'n',
    symptom: 'Uniform yellowing on older lower leaves (V-shaped tip dieback)',
    diagnosis: 'Nitrogen (N) Deficiency',
    remedy: 'Drip 19:19:19 @ 3 kg/ac or foliar Urea 1% (10 g/L) + Azospirillum basin boost',
    phi: '0 days (Nutrient)',
  },
  {
    id: 'k',
    symptom: 'Scorched / burnt brown margins on older leaves & weak fruit firmness',
    diagnosis: 'Potassium (K) Deficiency',
    remedy: 'Drip SOP (0:0:50) @ 4 kg/ac during fruit bulking + Potash Mobilizing Bacteria',
    phi: '0 days (Nutrient)',
  },
  {
    id: 'ca',
    symptom: 'Sunken black blossom-end rot on tomato/chilli fruit or cupped young tips',
    diagnosis: 'Calcium (Ca) & Moisture Fluctuation',
    remedy: 'Stabilize drip cycles + apply Calcium Nitrate (2 kg/ac drip) & foliar Boron 0.1%',
    phi: '0 days (Nutrient)',
  },
  {
    id: 'zn',
    symptom: 'Interveinal chlorosis (green veins, yellow leaf) on new top shoots',
    diagnosis: 'Zinc (Zn) & Iron (Fe) Micronutrient Lockout (often high pH > 7.5)',
    remedy: 'Foliar Chelated Zn-EDTA + Fe-EDTA (1.5 g/L each) with Citric Acid pH buffer',
    phi: '1 day',
  },
  {
    id: 'wilt',
    symptom: 'Sudden green-plant daytime wilting despite wet soil; brown vascular stem ring',
    diagnosis: 'Bacterial / Fusarium Soil Wilt Suspect',
    remedy: 'Isolate drip line, drench Trichoderma viride + Pseudomonas (2 kg/ac in humic drench)',
    phi: '0 days (Bio-Control)',
  },
];

export default function TopFarmingSuite() {
  const { activePlot, updatePlotFields } = useRiceOs();
  const [subTab, setSubTab] = useState<FarmingSubTab>('rotation');

  // Fertigation Doser state
  const [growthStage, setGrowthStage] = useState<'vegetative' | 'flowering'>('flowering');
  const [targetEc, setTargetEc] = useState<number>(1.8);

  // Nursery & Spacing state
  const [rowCm, setRowCm] = useState<number>(90);
  const [plantCm, setPlantCm] = useState<number>(45);
  const [trayCells, setTrayCells] = useState<number>(98);

  // Triage state
  const [selectedSymptom, setSelectedSymptom] = useState<string>(DEFICIENCY_TRIAGE[0].id);
  const [scoutStatus, setScoutStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  const rotation = ROTATION_BY_CROP[activePlot.crop] ?? ROTATION_BY_CROP.Tomato;

  // Fertigation Math (per acre per week)
  const ecScale = targetEc / 1.8;
  const npk191919KgWk = +(
    (growthStage === 'vegetative' ? 12.5 : 4.0) *
    ecScale *
    activePlot.acres
  ).toFixed(1);
  const npk13045KgWk = +(
    (growthStage === 'flowering' ? 14.0 : 4.5) *
    ecScale *
    activePlot.acres
  ).toFixed(1);
  const calNitrateKgWk = +(
    (growthStage === 'flowering' ? 6.5 : 3.5) *
    ecScale *
    activePlot.acres
  ).toFixed(1);
  const magSulphateKgWk = +(3.0 * ecScale * activePlot.acres).toFixed(1);

  // Nursery Population Math (1 acre = 4046.86 m² = 40,468,600 cm²)
  const plantsExact = Math.round((40468600 / (rowCm * plantCm)) * activePlot.acres);
  const plantsWithBuffer = Math.round(plantsExact * 1.08); // +8% mortality buffer
  const proTraysNeeded = Math.ceil(plantsWithBuffer / trayCells);
  const cocopeatBlocks = Math.ceil(proTraysNeeded / 14); // 1 block (5kg) fills ~14 pro-trays

  const activeTriage = DEFICIENCY_TRIAGE.find((d) => d.id === selectedSymptom) ?? DEFICIENCY_TRIAGE[0];

  const dispatchFieldScout = async () => {
    setScoutStatus('sending');
    try {
      await fetch('/api/pilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `Crop Doctor Triage (${activePlot.hubName})`,
          phone: '9030822369',
          district: `${activePlot.hubName}, ${activePlot.state}`,
          crop: activePlot.crop,
          acres: String(activePlot.acres),
          notes: `Field Symptom: ${activeTriage.diagnosis} -> Remedy: ${activeTriage.remedy}`,
        }),
      });
      setScoutStatus('sent');
    } catch {
      setScoutStatus('idle');
    }
  };

  const tabs: { id: FarmingSubTab; label: string; icon: typeof CalendarDays }[] = [
    { id: 'rotation', label: 'Crop Calendar & Intercropping', icon: CalendarDays },
    { id: 'fertigation', label: 'Smart Drip & Polyhouse Fertigation', icon: Beaker },
    { id: 'nursery', label: 'Nursery Pro-Tray & Spacing', icon: Grid3X3 },
    { id: 'triage', label: 'Crop Doctor Symptom Triage', icon: Stethoscope },
  ];

  return (
    <div className="p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-[#0A3B1E] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
              <Sprout className="h-3 w-3" />
              Precision Field Agronomy
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              {activePlot.hubName} · {activePlot.crop} · {activePlot.acres} ac
            </span>
          </div>
          <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-slate-950">
            Crop Rotation, Drip Fertigation Doser, Nursery Spacing &amp; Symptom Doctor
          </h3>
        </div>

        <div className="inline-flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-200'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <Icon className="h-3.5 w-3.5 text-emerald-700" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. Crop Calendar & Intercropping */}
      {subTab === 'rotation' && (
        <div className="rice-panel-enter mt-5 space-y-4">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-800">
                KHARIF (JUN–OCT)
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-950">{rotation.kharif}</div>
            </div>
            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-900">
                RABI (NOV–FEB)
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-950">{rotation.rabi}</div>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-900">
                ZAID / SUMMER (MAR–MAY)
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-950">{rotation.zaid}</div>
            </div>
          </div>

          <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="text-[11px] font-medium text-slate-500">Recommended Seed Rate</div>
              <div className="mt-1 font-mono text-sm font-semibold text-slate-950">
                {rotation.seedRateKgAc}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-500">Standard Geometry</div>
              <div className="mt-1 font-mono text-sm font-semibold text-slate-950">
                {rotation.spacingCm}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-500">Trap / Intercrop Partner</div>
              <div className="mt-1 text-xs font-semibold text-emerald-800">{rotation.intercrop}</div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-500">Cycle &amp; Soil Benefit</div>
              <div className="mt-1 text-xs text-slate-700">
                {rotation.durationDays}d · {rotation.soilGainNote}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Smart Drip & Polyhouse Fertigation Doser */}
      {subTab === 'fertigation' && (
        <div className="rice-panel-enter mt-5 grid gap-5 lg:grid-cols-3">
          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-5">
            <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Fertigation Tank Controls ({activePlot.acres} ac)
            </div>
            <div>
              <div className="mb-1.5 text-xs font-medium text-slate-700">Phenology Growth Stage</div>
              <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-slate-200 bg-white p-1">
                {(['vegetative', 'flowering'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setGrowthStage(st)}
                    className={`cursor-pointer rounded py-1.5 text-xs font-semibold capitalize transition-colors ${
                      growthStage === st
                        ? 'bg-[#0A3B1E] text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span>Target Drip EC (mS/cm)</span>
                <span className="font-mono font-semibold tabular-nums">{targetEc} mS/cm</span>
              </div>
              <input
                type="range"
                min={1.0}
                max={2.8}
                step={0.1}
                value={targetEc}
                onChange={(e) => setTargetEc(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0A3B1E]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span>Sync Plot Soil pH</span>
                <span className="font-mono font-semibold tabular-nums">pH {activePlot.soilPh}</span>
              </div>
              <input
                type="range"
                min={5.0}
                max={8.2}
                step={0.1}
                value={activePlot.soilPh}
                onChange={(e) => updatePlotFields({ soilPh: Number(e.target.value) })}
                className="mt-1.5 w-full accent-[#0A3B1E]"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                WSF 19:19:19 (Tank A)
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold text-slate-950 tabular-nums">
                {npk191919KgWk} kg / wk
              </div>
              <div className="mt-1 text-xs text-slate-500">Balanced vegetative &amp; root push</div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-800">
                Potassium Nitrate 13:0:45 (Tank B)
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold text-emerald-950 tabular-nums">
                {npk13045KgWk} kg / wk
              </div>
              <div className="mt-1 text-xs text-emerald-800">Fruit size, TSS Brix &amp; shine</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                Calcium Nitrate (Separate Tank!)
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold text-slate-950 tabular-nums">
                {calNitrateKgWk} kg / wk
              </div>
              <div className="mt-1 text-xs text-rose-700">Never mix directly with Sulphates</div>
            </div>
            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-sky-900">
                Magnesium Sulphate + Micro
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold text-slate-950 tabular-nums">
                {magSulphateKgWk} kg / wk
              </div>
              <div className="mt-1 text-xs text-sky-800">Chlorophyll photosynthesis driver</div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Nursery Pro-Tray & Plant Population Calculator */}
      {subTab === 'nursery' && (
        <div className="rice-panel-enter mt-5 grid gap-5 lg:grid-cols-3">
          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-5">
            <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Field Geometry Inputs ({activePlot.acres} ac)
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span>Row-to-Row Spacing (cm)</span>
                <span className="font-mono font-semibold tabular-nums">{rowCm} cm</span>
              </div>
              <input
                type="range"
                min={20}
                max={300}
                step={5}
                value={rowCm}
                onChange={(e) => setRowCm(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0A3B1E]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span>Plant-to-Plant Spacing (cm)</span>
                <span className="font-mono font-semibold tabular-nums">{plantCm} cm</span>
              </div>
              <input
                type="range"
                min={10}
                max={200}
                step={5}
                value={plantCm}
                onChange={(e) => setPlantCm(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0A3B1E]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Pro-Tray Cavity Size</label>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                {[50, 98, 104].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setTrayCells(c)}
                    className={`cursor-pointer rounded border py-1.5 font-mono text-xs font-semibold ${
                      trayCells === c
                        ? 'border-[#0A3B1E] bg-[#0A3B1E] text-white'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {c}-cell
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                Target Plant Population
              </div>
              <div className="mt-2 font-mono text-2xl font-semibold text-slate-950 tabular-nums">
                {plantsExact.toLocaleString('en-IN')}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Sow {plantsWithBuffer.toLocaleString('en-IN')} (+8% buffer)
              </div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-800">
                Nursery Pro-Trays
              </div>
              <div className="mt-2 font-mono text-2xl font-semibold text-emerald-950 tabular-nums">
                {proTraysNeeded} trays
              </div>
              <div className="mt-1 text-xs text-emerald-800">{trayCells} cavities/tray</div>
            </div>
            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-sky-900">
                Sterile Coco-Peat Media
              </div>
              <div className="mt-2 font-mono text-2xl font-semibold text-slate-950 tabular-nums">
                {cocopeatBlocks} blocks
              </div>
              <div className="mt-1 text-xs text-sky-800">5 kg washed blocks + Trichoderma</div>
            </div>
          </div>
        </div>
      )}

      {/* 4. Crop Doctor Symptom Triage */}
      {subTab === 'triage' && (
        <div className="rice-panel-enter mt-5 grid gap-5 lg:grid-cols-3">
          <div className="space-y-2 lg:col-span-2">
            <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Select Observed Field Symptom ({activePlot.crop})
            </div>
            {DEFICIENCY_TRIAGE.map((item) => {
              const active = selectedSymptom === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedSymptom(item.id);
                    setScoutStatus('idle');
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-[#0A3B1E] bg-emerald-50/70'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold text-slate-900">{item.symptom}</div>
                    <div className="mt-0.5 text-[11px] font-medium text-emerald-800">
                      {item.diagnosis}
                    </div>
                  </div>
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-emerald-700' : 'text-slate-300'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#07130E] p-5 text-white">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-300">
                INSTANT FIELD RX
              </div>
              <div className="mt-2 text-base font-semibold">{activeTriage.diagnosis}</div>
              <p className="mt-3 rounded-lg border border-white/10 bg-white/5 p-3 text-xs leading-relaxed text-emerald-100">
                {activeTriage.remedy}
              </p>
              <div className="mt-3 font-mono text-[11px] text-slate-300">
                PHI Window: {activeTriage.phi}
              </div>
            </div>

            <button
              type="button"
              onClick={dispatchFieldScout}
              disabled={scoutStatus === 'sending'}
              className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400 disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              <span>
                {scoutStatus === 'sent'
                  ? 'Agronomist Dispatch Queued'
                  : scoutStatus === 'sending'
                    ? 'Dispatching...'
                    : 'Confirm with Village Agronomist'}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
