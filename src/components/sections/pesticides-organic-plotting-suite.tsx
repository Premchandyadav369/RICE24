'use client';

import { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import {
  Leaf,
  FlaskConical,
  Map as MapIcon,
  Search,
  ShieldCheck,
  AlertTriangle,
  FileCode2,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';
import { PlotImportShcScanner } from './plot-import-shc-scanner';

const RealMapParcelPlotter = dynamic(() => import('./real-map-parcel-plotter'), {
  ssr: false,
  loading: () => (
    <div className="mt-5 flex h-[440px] items-center justify-center rounded-xl border border-slate-200 bg-slate-950 font-mono text-xs text-emerald-300">
      Loading Satellite &amp; GPS Parcel Plotting Engine...
    </div>
  ),
});

type SubTab = 'directory' | 'plotter' | 'scanner';
type InputCategory = 'All' | 'NPOP Organic / ZBNF' | 'Botanical / Biocontrol' | 'CIBRC Safe Chemical';

interface AgriInputEntry {
  id: string;
  name: string;
  activeIngredient: string;
  category: Exclude<InputCategory, 'All'>;
  regions: string[];
  targetCrops: string;
  targetPestOrRole: string;
  dosagePerLiter: string;
  dosagePerAcre: number;
  unitPerAcre: string;
  phiDays: number;
  toxicityLabel: 'Green (Organic / Safe)' | 'Blue (Moderately Toxic)' | 'Yellow (Strict PHI)';
  universityRec: string;
  incompatibilityWarning: string;
}

const INPUTS_DIRECTORY: AgriInputEntry[] = [
  {
    id: 'jeevamrutham',
    name: 'Jeevamrutham (ZBNF Microbial Ferment)',
    activeIngredient: 'Cow Dung + Urine + Jaggery + Pulse Flour Consortia',
    category: 'NPOP Organic / ZBNF',
    regions: ['Andhra Pradesh', 'Telangana', 'Karnataka', 'Tamil Nadu', 'All India'],
    targetCrops: 'Tomato, Chilli, Paddy, Banana, Mango, Sugarcane',
    targetPestOrRole: 'Soil microbiome activation & Phosphate/Nitrogen mobilization',
    dosagePerLiter: '100 ml/L foliar or drench',
    dosagePerAcre: 200,
    unitPerAcre: 'Liters/ac (every 15d)',
    phiDays: 0,
    toxicityLabel: 'Green (Organic / Safe)',
    universityRec: 'RySS AP Natural Farming / ZBNF Protocol',
    incompatibilityWarning: 'Do not mix with synthetic fungicides or copper bactericides.',
  },
  {
    id: 'neemastra',
    name: 'Neemastra / Agniastra Botanical Spray',
    activeIngredient: 'Neem Kernel + Garlic + Green Chilli + Tobacco Leaf Extract',
    category: 'NPOP Organic / ZBNF',
    regions: ['Andhra Pradesh', 'Telangana', 'Maharashtra', 'Gujarat', 'All India'],
    targetCrops: 'Cotton, Chilli, Tomato, Onion, Pulses',
    targetPestOrRole: 'Sucking pests (Thrips, Whitefly, Aphids, Jassids) & Early Borers',
    dosagePerLiter: '30–50 ml/L spray',
    dosagePerAcre: 6,
    unitPerAcre: 'Liters concentrate/ac',
    phiDays: 1,
    toxicityLabel: 'Green (Organic / Safe)',
    universityRec: 'ANGRAU & RySS Zero-Budget Organic Protocol',
    incompatibilityWarning: 'Spray early morning or evening; avoid midday UV photodegradation.',
  },
  {
    id: 'trichoderma',
    name: 'Trichoderma viride 1.5% WP',
    activeIngredient: 'Antagonistic Soil Fungus (2×10⁶ CFU/g min)',
    category: 'Botanical / Biocontrol',
    regions: ['Kerala', 'Karnataka', 'Tamil Nadu', 'Andhra Pradesh', 'West Bengal', 'Assam', 'All India'],
    targetCrops: 'Black Pepper, Cardamom, Turmeric, Ginger, Tomato, Potato',
    targetPestOrRole: 'Phytophthora Quick Wilt, Pythium Rhizome Rot & Fusarium Wilt',
    dosagePerLiter: '5 g/L basin drench',
    dosagePerAcre: 2,
    unitPerAcre: 'kg/ac (enriched in 100 kg FYM)',
    phiDays: 0,
    toxicityLabel: 'Green (Organic / Safe)',
    universityRec: 'IISR Kozhikode (KAU Kerala) & TNAU Bio-Control Lab',
    incompatibilityWarning: 'Never tank-mix with Copper Oxychloride, Carbendazim, or Mancozeb.',
  },
  {
    id: 'pseudomonas',
    name: 'Pseudomonas fluorescens 1.0% WP',
    activeIngredient: 'Beneficial Rhizobacteria (2×10⁸ CFU/g)',
    category: 'Botanical / Biocontrol',
    regions: ['Tamil Nadu', 'Andhra Pradesh', 'Telangana', 'Punjab', 'Haryana', 'All India'],
    targetCrops: 'Paddy, Basmati, Banana, Chilli, Turmeric',
    targetPestOrRole: 'Paddy Sheath Blight, Rice Blast & Bacterial Leaf Spot',
    dosagePerLiter: '5–10 g/L foliar & seed treat',
    dosagePerAcre: 1,
    unitPerAcre: 'kg/ac',
    phiDays: 0,
    toxicityLabel: 'Green (Organic / Safe)',
    universityRec: 'TNAU Coimbatore & PJTSAU Hyderabad',
    incompatibilityWarning: 'Maintain soil moisture > 50% FC after application.',
  },
  {
    id: 'azadirachtin',
    name: 'Azadirachtin 10,000 ppm (Neem EC)',
    activeIngredient: '1% Standardized Neem Limonoid',
    category: 'Botanical / Biocontrol',
    regions: ['Andhra Pradesh', 'Telangana', 'Karnataka', 'Maharashtra', 'Madhya Pradesh', 'All India'],
    targetCrops: 'Tomato, Chilli, Cotton, Soybean, Onion',
    targetPestOrRole: 'Tuta absoluta Pinworm, Whitefly, Mites & Aphids',
    dosagePerLiter: '2.0 ml/L',
    dosagePerAcre: 400,
    unitPerAcre: 'ml/ac',
    phiDays: 3,
    toxicityLabel: 'Green (Organic / Safe)',
    universityRec: 'ICAR-IIHR Bengaluru & ANGRAU IPM Package',
    incompatibilityWarning: 'Safe for honeybees after spray dries; keep tank pH 6.0–6.5.',
  },
  {
    id: 'beauveria',
    name: 'Beauveria bassiana 1.15% WP',
    activeIngredient: 'Entomopathogenic Fungus (1×10⁸ CFU/g)',
    category: 'Botanical / Biocontrol',
    regions: ['Karnataka', 'Kerala', 'Tamil Nadu', 'Gujarat', 'Maharashtra', 'All India'],
    targetCrops: 'Arabica Coffee, Coconut, Cotton, Potato, Vegetables',
    targetPestOrRole: 'Coffee Berry Borer, Root Grubs, Helicoverpa & Whitefly',
    dosagePerLiter: '5 g/L',
    dosagePerAcre: 1,
    unitPerAcre: 'kg/ac',
    phiDays: 0,
    toxicityLabel: 'Green (Organic / Safe)',
    universityRec: 'UAS Bengaluru & CCRI Chikmagalur',
    incompatibilityWarning: 'Requires RH > 65% for spore germination; spray at dusk.',
  },
  {
    id: 'spinosad',
    name: 'Spinosad 45% SC (Microbial Ferment)',
    activeIngredient: 'Spinosyn A + Spinosyn D',
    category: 'CIBRC Safe Chemical',
    regions: ['Andhra Pradesh', 'Telangana', 'Maharashtra', 'Tamil Nadu', 'Karnataka', 'All India'],
    targetCrops: 'Red Chilli, Tomato, Cotton, Soybean',
    targetPestOrRole: 'Chilli Thrips (Scirtothrips), Spodoptera & Fruit Borer',
    dosagePerLiter: '0.35 ml/L',
    dosagePerAcre: 75,
    unitPerAcre: 'ml/ac',
    phiDays: 3,
    toxicityLabel: 'Blue (Moderately Toxic)',
    universityRec: 'ANGRAU Guntur Lam Station & CIBRC Export MRL Safe',
    incompatibilityWarning: 'Toxic to wet bees—spray strictly post-sunset when foraging stops.',
  },
  {
    id: 'chlorantraniliprole',
    name: 'Chlorantraniliprole 18.5% SC',
    activeIngredient: 'Anthranilic Diamide (Green-Triangle Low-Mammalian)',
    category: 'CIBRC Safe Chemical',
    regions: ['Punjab', 'Haryana', 'Telangana', 'Andhra Pradesh', 'Karnataka', 'Madhya Pradesh', 'All India'],
    targetCrops: 'Paddy, Basmati, Cotton, Sugarcane, Tomato, Soybean',
    targetPestOrRole: 'Paddy Stem Borer, Pink Bollworm & Early Shoot Borer',
    dosagePerLiter: '0.3 ml/L',
    dosagePerAcre: 60,
    unitPerAcre: 'ml/ac',
    phiDays: 14,
    toxicityLabel: 'Green (Organic / Safe)',
    universityRec: 'PAU Ludhiana & ICAR-IIRR Hyderabad',
    incompatibilityWarning: 'Rotate MOA after 1 spray cycle to prevent diamide resistance.',
  },
  {
    id: 'copper-oxy',
    name: 'Copper Oxychloride 50% WP',
    activeIngredient: 'Copper Hydroxide/Oxychloride Broad Fungicide',
    category: 'CIBRC Safe Chemical',
    regions: ['Kerala', 'Karnataka', 'Andhra Pradesh', 'West Bengal', 'Assam', 'Maharashtra', 'All India'],
    targetCrops: 'Black Pepper, Coffee, Mango, Potato, Citrus, Tomato',
    targetPestOrRole: 'Late Blight, Black Rot, Coffee Rust & Anthracnose',
    dosagePerLiter: '2.5 g/L',
    dosagePerAcre: 500,
    unitPerAcre: 'grams/ac',
    phiDays: 7,
    toxicityLabel: 'Blue (Moderately Toxic)',
    universityRec: 'KAU Thrissur, IIHR & CIBRC Export Approved within MRL',
    incompatibilityWarning: 'Never mix with Trichoderma, Pseudomonas, or Zinc-EDTA chelates.',
  },
  {
    id: 'panchagavya',
    name: 'Panchagavya + Fish Amino Acid Tonic',
    activeIngredient: 'Fermented Milk/Curd/Ghee/Dung + Marine Amino Peptides',
    category: 'NPOP Organic / ZBNF',
    regions: ['Tamil Nadu', 'Kerala', 'Karnataka', 'Andhra Pradesh', 'All India'],
    targetCrops: 'Mango, Banana, Jasmine, Coconut, Vegetables',
    targetPestOrRole: 'Flowering boost, fruit set immunity & chlorophyll surge',
    dosagePerLiter: '30 ml/L foliar',
    dosagePerAcre: 6,
    unitPerAcre: 'Liters/ac',
    phiDays: 0,
    toxicityLabel: 'Green (Organic / Safe)',
    universityRec: 'TNAU Organic Research Kendra (Sathur/Pollachi)',
    incompatibilityWarning: 'Filter through double muslin cloth before drip Venturi injection.',
  },
];

export default function PesticidesOrganicPlottingSuite() {
  const { activePlot } = useRiceOs();
  const [subTab, setSubTab] = useState<SubTab>('plotter');

  // Directory filters
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<InputCategory>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Parcel sub-zone partition sliders shared into RealMapParcelPlotter
  const [cropZonePct, setCropZonePct] = useState<number>(82);
  const [pondZonePct, setPondZonePct] = useState<number>(10);
  const [coldPadPct, setColdPadPct] = useState<number>(8);

  // Directory Filtering
  const filteredInputs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return INPUTS_DIRECTORY.filter((item) => {
      const regionMatch =
        regionFilter === 'ALL'
          ? true
          : regionFilter === 'ACTIVE_STATE'
            ? item.regions.includes(activePlot.state) || item.regions.includes('All India')
            : item.regions.includes(regionFilter) || item.regions.includes('All India');
      const catMatch = categoryFilter === 'All' || item.category === categoryFilter;
      const textMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.activeIngredient.toLowerCase().includes(q) ||
        item.targetCrops.toLowerCase().includes(q) ||
        item.targetPestOrRole.toLowerCase().includes(q);
      return regionMatch && catMatch && textMatch;
    });
  }, [regionFilter, categoryFilter, searchQuery, activePlot.state]);

  return (
    <div className="p-4 sm:p-6">
      {/* Header + Switcher */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-[#0A3B1E] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
              <Leaf className="h-3 w-3" />
              Unrestricted All-India Inputs &amp; Parcel Plotter
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              24+ Hubs · CIBRC &amp; NPOP Organic Directory
            </span>
          </div>
          <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-slate-950">
            Region-Wise Pesticides, Bio-Chemicals, Organic Directory &amp; Custom Field Plotter
          </h3>
        </div>

        <div className="inline-flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => setSubTab('directory')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              subTab === 'directory'
                ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-200'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <FlaskConical className="h-3.5 w-3.5 text-emerald-700" />
            <span>Pesticides, Chemicals &amp; Organic Directory</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('plotter')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              subTab === 'plotter'
                ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-200'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5 text-sky-700" />
            <span>Unrestricted Field &amp; Zone Plotter</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('scanner')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              subTab === 'scanner'
                ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-200'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <FileCode2 className="h-3.5 w-3.5 text-amber-600" />
            <span>KML Boundary &amp; Soil Card OCR</span>
          </button>
        </div>
      </div>

      {/* MODULE A: REGION-WISE PESTICIDES, CHEMICALS & ORGANIC DIRECTORY */}
      {subTab === 'directory' && (
        <div className="rice-panel-enter mt-5 space-y-4">
          <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3">
            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Filter Region / State
              </label>
              <select
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-emerald-600 focus:outline-none"
              >
                <option value="ALL">All India (24 Hubs)</option>
                <option value="ACTIVE_STATE">Active Plot State ({activePlot.state})</option>
                <option value="Andhra Pradesh">Andhra Pradesh (ANGRAU / RySS)</option>
                <option value="Telangana">Telangana (PJTSAU)</option>
                <option value="Tamil Nadu">Tamil Nadu (TNAU)</option>
                <option value="Karnataka">Karnataka (UAS / IIHR)</option>
                <option value="Kerala">Kerala (KAU / IISR)</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Gujarat">Gujarat</option>
                <option value="Punjab">Punjab (PAU)</option>
                <option value="West Bengal">West Bengal / Assam (NE)</option>
              </select>
            </div>

            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Input Classification
              </label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as InputCategory)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-emerald-600 focus:outline-none"
              >
                <option value="All">All Formulations</option>
                <option value="NPOP Organic / ZBNF">NPOP Organic / ZBNF Natural</option>
                <option value="Botanical / Biocontrol">Botanical &amp; Microbial Biocontrol</option>
                <option value="CIBRC Safe Chemical">CIBRC Approved Chemical (MRL Safe)</option>
              </select>
            </div>

            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Search Crop, Pest or Formulation
              </label>
              <div className="relative mt-1">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="e.g. Wilt, Thrips, Pepper, Neem..."
                  className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-2.5 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {filteredInputs.map((item) => {
              const totalForPlot = +(item.dosagePerAcre * activePlot.acres).toFixed(1);
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          item.toxicityLabel.startsWith('Green')
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-sky-100 text-sky-900'
                        }`}
                      >
                        {item.toxicityLabel}
                      </span>
                      <span className="font-mono text-[10px] font-semibold text-slate-500">
                        PHI: {item.phiDays} days
                      </span>
                    </div>

                    <h4 className="mt-2 text-sm font-semibold text-slate-950">{item.name}</h4>
                    <div className="mt-0.5 text-[11px] font-medium text-emerald-800">
                      {item.activeIngredient}
                    </div>

                    <div className="mt-2.5 space-y-1 text-xs text-slate-600">
                      <div>
                        <strong className="text-slate-800">Target:</strong> {item.targetPestOrRole}
                      </div>
                      <div>
                        <strong className="text-slate-800">Crops:</strong> {item.targetCrops}
                      </div>
                      <div>
                        <strong className="text-slate-800">Dose ({activePlot.acres} ac plot):</strong>{' '}
                        <span className="font-mono font-semibold text-slate-950 tabular-nums">
                          {totalForPlot} {item.unitPerAcre.replace('/ac', '')}
                        </span>{' '}
                        ({item.dosagePerLiter})
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-2.5">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-500">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                      <span>{item.universityRec}</span>
                    </div>
                    <div className="flex items-start gap-1.5 text-[11px] text-amber-800">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                      <span>{item.incompatibilityWarning}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODULE B: REAL SATELLITE & GPS PARCEL BOUNDARY PLOTTER */}
      {subTab === 'plotter' && (
        <RealMapParcelPlotter
          cropZonePct={cropZonePct}
          pondZonePct={pondZonePct}
          coldPadPct={coldPadPct}
          onPartitionChange={(val) => {
            setCropZonePct(val);
            const rem = 100 - val;
            setPondZonePct(Math.round(rem * 0.55));
            setColdPadPct(rem - Math.round(rem * 0.55));
          }}
        />
      )}

      {/* MODULE C: BHUNAKSHA KML/GEOJSON PARCEL IMPORTER & ICAR SOIL HEALTH CARD SCANNER */}
      {subTab === 'scanner' && (
        <div className="rice-panel-enter mt-5">
          <PlotImportShcScanner />
        </div>
      )}
    </div>
  );
}
