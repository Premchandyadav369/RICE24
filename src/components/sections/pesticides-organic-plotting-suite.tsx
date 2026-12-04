'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Leaf,
  FlaskConical,
  Map as MapIcon,
  Search,
  ShieldCheck,
  AlertTriangle,
  Download,
  Undo2,
  Trash2,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';

type SubTab = 'directory' | 'plotter';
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

interface GridPoint {
  x: number; // 0..400 meters along East-West
  y: number; // 0..260 meters along North-South
}

const DEFAULT_PARCEL: GridPoint[] = [
  { x: 60, y: 48 },
  { x: 250, y: 40 },
  { x: 310, y: 185 },
  { x: 95, y: 215 },
];

const SHAPE_PRESETS: Record<string, { label: string; scale: number; points: GridPoint[] }> = {
  oneAcre: {
    label: '1.0 Ac Square',
    scale: 0.75,
    points: [
      { x: 155, y: 85 },
      { x: 240, y: 85 },
      { x: 240, y: 170 },
      { x: 155, y: 170 },
    ],
  },
  twoHalfAcre: {
    label: '2.5 Ac Rectangle',
    scale: 1.0,
    points: [
      { x: 120, y: 75 },
      { x: 280, y: 75 },
      { x: 280, y: 140 },
      { x: 120, y: 140 },
    ],
  },
  fiveAcre: {
    label: '5.0 Ac Terrace',
    scale: 1.25,
    points: [
      { x: 85, y: 55 },
      { x: 310, y: 50 },
      { x: 330, y: 165 },
      { x: 95, y: 170 },
    ],
  },
};

export default function PesticidesOrganicPlottingSuite() {
  const { activePlot, updatePlotFields } = useRiceOs();
  const [subTab, setSubTab] = useState<SubTab>('directory');

  // Directory filters
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<InputCategory>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Unrestricted Field Boundary & Sub-Zone Plotter state
  const [geoQuery, setGeoQuery] = useState<string>(activePlot.hubName);
  const [geoBusy, setGeoBusy] = useState<boolean>(false);
  const [geoResolvedLabel, setGeoResolvedLabel] = useState<string>(
    `${activePlot.hubName} (${activePlot.lat.toFixed(3)}, ${activePlot.lon.toFixed(3)})`
  );
  const [resolvedLatLon, setResolvedLatLon] = useState<{ lat: number; lon: number; state: string }>({
    lat: activePlot.lat,
    lon: activePlot.lon,
    state: activePlot.state,
  });
  const [points, setPoints] = useState<GridPoint[]>(DEFAULT_PARCEL);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [scaleMetersPerPx, setScaleMetersPerPx] = useState<number>(1.0); // scale multiplier
  const [cropZonePct, setCropZonePct] = useState<number>(82);
  const [pondZonePct, setPondZonePct] = useState<number>(10);
  const [coldPadPct, setColdPadPct] = useState<number>(8);
  const [plotAppliedMsg, setPlotAppliedMsg] = useState<string>('');

  // Keep plotter anchored when global activePlot switches
  useEffect(() => {
    setGeoQuery(activePlot.hubName);
    setResolvedLatLon({ lat: activePlot.lat, lon: activePlot.lon, state: activePlot.state });
    setGeoResolvedLabel(`${activePlot.hubName} (${activePlot.lat.toFixed(3)}, ${activePlot.lon.toFixed(3)})`);
  }, [activePlot.hubName, activePlot.lat, activePlot.lon, activePlot.state]);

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

  // Shoelace Area & Perimeter in real physical units (1 canvas unit = 1m * scaleMetersPerPx)
  const plotGeometry = useMemo(() => {
    if (points.length < 3) {
      return { sqMeters: 0, acres: 0, hectares: 0, guntas: 0, perimeterM: 0 };
    }
    let area = 0;
    let perimeter = 0;
    for (let i = 0; i < points.length; i++) {
      const j = (i + 1) % points.length;
      const xi = points[i].x * scaleMetersPerPx;
      const yi = points[i].y * scaleMetersPerPx;
      const xj = points[j].x * scaleMetersPerPx;
      const yj = points[j].y * scaleMetersPerPx;
      area += xi * yj - xj * yi;
      perimeter += Math.hypot(xj - xi, yj - yi);
    }
    const sqMeters = Math.abs(area) / 2;
    const hectares = +(sqMeters / 10000).toFixed(2);
    const acres = +(sqMeters / 4046.86).toFixed(2);
    const guntas = +(acres * 40).toFixed(1);
    return { sqMeters: Math.round(sqMeters), acres, hectares, guntas, perimeterM: Math.round(perimeter) };
  }, [points, scaleMetersPerPx]);

  const toSvgCoords = (clientX: number, clientY: number, svgEl: SVGSVGElement): GridPoint => {
    const rect = svgEl.getBoundingClientRect();
    const x = Math.min(392, Math.max(8, Math.round(((clientX - rect.left) / rect.width) * 400)));
    const y = Math.min(252, Math.max(8, Math.round(((clientY - rect.top) / rect.height) * 260)));
    return { x, y };
  };

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (draggingIdx !== null) return;
    const pt = toSvgCoords(e.clientX, e.clientY, e.currentTarget);
    setPoints((prev) => [...prev, pt]);
    setPlotAppliedMsg('');
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (draggingIdx === null) return;
    const pt = toSvgCoords(e.clientX, e.clientY, e.currentTarget);
    setPoints((prev) => prev.map((item, idx) => (idx === draggingIdx ? pt : item)));
    setPlotAppliedMsg('');
  };

  const resolveCustomLocation = async () => {
    if (!geoQuery.trim()) return;
    setGeoBusy(true);
    try {
      const res = await fetch(`/api/india-geocode?q=${encodeURIComponent(geoQuery.trim())}`);
      if (res.ok) {
        const data = await res.json();
        const parts = String(data.displayName || '').split(',').map((s) => s.trim());
        const parsedState = parts.length >= 2 ? parts[parts.length - 2] : activePlot.state;
        setResolvedLatLon({ lat: data.lat, lon: data.lon, state: parsedState || activePlot.state });
        setGeoResolvedLabel(
          `${data.displayName || geoQuery} · ${data.icar?.zone ?? 'All-India Zone'}`
        );
      }
    } finally {
      setGeoBusy(false);
    }
  };

  const applyPlotToGlobalOs = () => {
    if (plotGeometry.acres <= 0) return;
    updatePlotFields({
      hubName: geoQuery.trim() || activePlot.hubName,
      state: resolvedLatLon.state || activePlot.state,
      lat: resolvedLatLon.lat,
      lon: resolvedLatLon.lon,
      acres: plotGeometry.acres,
    });
    setPlotAppliedMsg(
      `Synced ${plotGeometry.acres} ac (${plotGeometry.guntas} guntas) at ${geoQuery || activePlot.hubName} to all 21 workspaces & /digital-twin`
    );
  };

  const exportGeoJson = () => {
    const coords = points.map((p) => [
      +(resolvedLatLon.lon + (p.x - 200) * 0.00001 * scaleMetersPerPx).toFixed(6),
      +(resolvedLatLon.lat - (p.y - 130) * 0.00001 * scaleMetersPerPx).toFixed(6),
    ]);
    if (coords.length > 0) coords.push(coords[0]);

    const geojson = {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: {
            location: geoResolvedLabel,
            acres: plotGeometry.acres,
            hectares: plotGeometry.hectares,
            perimeterM: plotGeometry.perimeterM,
            zones: { cropZonePct, pondZonePct, coldPadPct },
          },
          geometry: {
            type: 'Polygon',
            coordinates: [coords],
          },
        },
      ],
    };
    const blob = new Blob([JSON.stringify(geojson, null, 2)], { type: 'application/geo+json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RICE-PARCEL-${plotGeometry.acres}ac.geojson`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const polygonPointsAttr = points.map((p) => `${p.x},${p.y}`).join(' ');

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

      {/* MODULE B: UNRESTRICTED FIELD BOUNDARY & SUB-ZONE PLOTTING TOOL */}
      {subTab === 'plotter' && (
        <div className="rice-panel-enter mt-5 space-y-5">
          {/* Search Any Village / District / Pincode in India */}
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Search Any Indian Village, Taluk, District or PIN Code (Unrestricted)
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  type="text"
                  value={geoQuery}
                  onChange={(e) => setGeoQuery(e.target.value)}
                  placeholder="Enter any Indian location e.g. Adilabad, 517408, Coimbatore, Varanasi..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={resolveCustomLocation}
                  disabled={geoBusy}
                  className="shrink-0 cursor-pointer rounded-lg bg-[#0A3B1E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#082d17] disabled:opacity-60"
                >
                  {geoBusy ? 'Locating...' : 'Locate Parcel'}
                </button>
              </div>
              <div className="mt-1.5 flex items-center gap-1.5 font-mono text-[11px] text-emerald-800">
                <MapPin className="h-3.5 w-3.5" />
                <span>{geoResolvedLabel}</span>
              </div>
            </div>

            <div className="sm:w-56">
              <div className="flex justify-between font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                <span>Grid Scale</span>
                <span className="text-slate-900">{scaleMetersPerPx}x m/unit</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={3.0}
                step={0.25}
                value={scaleMetersPerPx}
                onChange={(e) => setScaleMetersPerPx(Number(e.target.value))}
                className="mt-2.5 w-full accent-[#0A3B1E]"
              />
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {/* Interactive Geo-Parcel SVG Plotting Canvas */}
            <div className="rounded-xl border border-slate-800 bg-[#07130E] p-4 text-white lg:col-span-2">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-300">
                    CLICK TO PLOT BOUNDARY · DRAG ANY GOLD VERTEX TO RESHAPE
                  </span>
                  <div className="text-xs text-slate-300">
                    {points.length} vertices plotted · Double-click vertex to remove · Real meters shown
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {Object.entries(SHAPE_PRESETS).map(([key, preset]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setPoints(preset.points);
                        setScaleMetersPerPx(preset.scale);
                        setPlotAppliedMsg('');
                      }}
                      className="cursor-pointer rounded border border-emerald-500/30 bg-emerald-500/15 px-2 py-1 font-mono text-[10px] text-emerald-200 hover:bg-emerald-500/30"
                    >
                      {preset.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setPoints(DEFAULT_PARCEL);
                      setScaleMetersPerPx(1.0);
                    }}
                    className="cursor-pointer rounded border border-white/15 bg-white/10 px-2 py-1 text-[11px] text-white hover:bg-white/20"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setPoints((p) => p.slice(0, -1))}
                    className="inline-flex cursor-pointer items-center gap-1 rounded border border-white/15 bg-white/10 px-2 py-1 text-[11px] text-white hover:bg-white/20"
                  >
                    <Undo2 className="h-3 w-3" />
                    Undo
                  </button>
                  <button
                    type="button"
                    onClick={() => setPoints([])}
                    className="inline-flex cursor-pointer items-center gap-1 rounded border border-rose-400/30 bg-rose-500/15 px-2 py-1 text-[11px] text-rose-200 hover:bg-rose-500/25"
                  >
                    <Trash2 className="h-3 w-3" />
                    Clear
                  </button>
                </div>
              </div>

              <svg
                viewBox="0 0 400 260"
                onClick={handleCanvasClick}
                onPointerMove={handleSvgPointerMove}
                onPointerUp={() => setDraggingIdx(null)}
                onPointerLeave={() => setDraggingIdx(null)}
                className="h-72 w-full touch-none cursor-crosshair rounded-lg border border-emerald-500/25 bg-[#040D09]"
                role="img"
                aria-label="Interactive field boundary plotting canvas"
              >
                {/* Survey Grid Lines */}
                {[40, 80, 120, 160, 200, 240, 280, 320, 360].map((gx) => (
                  <line key={`x-${gx}`} x1={gx} y1={0} x2={gx} y2={260} stroke="#1E3A2F" strokeWidth="0.6" />
                ))}
                {[40, 80, 120, 160, 200, 240].map((gy) => (
                  <line key={`y-${gy}`} x1={0} y1={gy} x2={400} y2={gy} stroke="#1E3A2F" strokeWidth="0.6" />
                ))}

                {points.length >= 3 && (
                  <polygon
                    points={polygonPointsAttr}
                    fill="#10B981"
                    fillOpacity="0.22"
                    stroke="#34D399"
                    strokeWidth="2.2"
                  />
                )}
                {points.length === 2 && (
                  <line
                    x1={points[0].x}
                    y1={points[0].y}
                    x2={points[1].x}
                    y2={points[1].y}
                    stroke="#34D399"
                    strokeWidth="2"
                  />
                )}

                {/* Edge Lengths in Real Meters */}
                {points.length >= 2 &&
                  points.map((pt, i) => {
                    const next = points[(i + 1) % points.length];
                    if (points.length === 2 && i === 1) return null;
                    const midX = (pt.x + next.x) / 2;
                    const midY = (pt.y + next.y) / 2;
                    const meters = Math.round(
                      Math.hypot((next.x - pt.x) * scaleMetersPerPx, (next.y - pt.y) * scaleMetersPerPx)
                    );
                    return (
                      <text
                        key={`edge-${i}`}
                        x={midX}
                        y={midY - 3}
                        textAnchor="middle"
                        fill="#7DD3FC"
                        fontSize="8.5"
                        fontFamily="monospace"
                        className="pointer-events-none select-none"
                      >
                        {meters}m
                      </text>
                    );
                  })}

                {points.map((pt, i) => (
                  <g
                    key={i}
                    onPointerDown={(ev) => {
                      ev.stopPropagation();
                      setDraggingIdx(i);
                    }}
                    onDoubleClick={(ev) => {
                      ev.stopPropagation();
                      setPoints((prev) => prev.filter((_, idx) => idx !== i));
                    }}
                    className="cursor-grab active:cursor-grabbing"
                  >
                    <circle cx={pt.x} cy={pt.y} r="6.5" fill="#DF9F26" stroke="#FFFFFF" strokeWidth="1.6" />
                    <text
                      x={pt.x + 9}
                      y={pt.y - 6}
                      fill="#E2E8F0"
                      fontSize="9"
                      fontFamily="monospace"
                      className="pointer-events-none select-none"
                    >
                      P{i + 1}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            {/* Calculated Parcel Metrics & Sub-Zone Partition */}
            <div className="flex flex-col justify-between space-y-4 rounded-xl border border-slate-200 bg-white p-5">
              <div>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Measured Farmland Area
                </div>
                <div className="mt-1 font-mono text-3xl font-semibold text-slate-950 tabular-nums">
                  {plotGeometry.acres} Acres
                </div>
                <div className="mt-1 font-mono text-xs text-slate-600 tabular-nums">
                  {plotGeometry.hectares} ha · {plotGeometry.guntas} guntas · {plotGeometry.sqMeters.toLocaleString('en-IN')} m²
                </div>
                <div className="mt-2 space-y-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-700 tabular-nums">
                  <div>Fencing / Drip Perimeter: {plotGeometry.perimeterM} m</div>
                  <div className="text-emerald-800">
                    Spray Mix Tank (200L/ac): {Math.round(plotGeometry.acres * 200).toLocaleString('en-IN')} L ({Math.max(1, Math.ceil((plotGeometry.acres * 200) / 16))} knapsack tanks)
                  </div>
                </div>

                {/* Multi-Zone Split */}
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Land Use Partitioning (Sum = 100%)
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Main Crop Bed ({cropZonePct}%)</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {((plotGeometry.acres * cropZonePct) / 100).toFixed(2)} ac
                    </span>
                  </div>
                  <input
                    type="range"
                    min={65}
                    max={92}
                    value={cropZonePct}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setCropZonePct(val);
                      const rem = 100 - val;
                      setPondZonePct(Math.round(rem * 0.55));
                      setColdPadPct(rem - Math.round(rem * 0.55));
                    }}
                    className="w-full accent-[#0A3B1E]"
                  />
                  <div className="flex justify-between text-[11px] text-slate-600 tabular-nums">
                    <span>Farm Pond ({pondZonePct}%)</span>
                    <span>Micro-Cold / Solar Pad ({coldPadPct}%)</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={applyPlotToGlobalOs}
                  disabled={plotGeometry.acres <= 0}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0A3B1E] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#082d17] disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Sync Plotted Land to Entire RICE OS</span>
                </button>

                <button
                  type="button"
                  onClick={exportGeoJson}
                  disabled={points.length < 3}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5 text-emerald-700" />
                  <span>Download Boundary GeoJSON</span>
                </button>

                {plotAppliedMsg && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-[11px] text-emerald-900">
                    {plotAppliedMsg}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
