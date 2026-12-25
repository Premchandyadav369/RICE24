'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, useMap } from '@vis.gl/react-google-maps';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Droplets,
  Globe2,
  Layers,
  MapPin,
  Sun,
  TrendingUp,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';

interface CorridorSpec {
  id: string;
  hubId: string;
  regionLabel: string;
  states: string;
  matchStates: string[];
  icarZone: string;
  crops: string;
  problem: string;
  transformation: string;
  incomeLift: string;
  waterEnergyMetric: string;
  lat: number;
  lon: number;
}

const INDIA_CORRIDORS: CorridorSpec[] = [
  {
    id: 'gangetic',
    hubId: 'karnal',
    regionLabel: 'Indo-Gangetic Basmati & Wheat Belt',
    states: 'Punjab · Haryana · Western UP',
    matchStates: ['Punjab', 'Haryana', 'Uttar Pradesh'],
    icarZone: 'Zone VI · Trans-Gangetic Plains',
    crops: 'Basmati Paddy, Wheat, Mustard',
    problem: 'Falling water tables & seasonal stubble burning penalties across high-intensity grain plots.',
    transformation: 'AWD + Direct-Seeded Rice sensors, in-situ biochar Verra VM0042 carbon monetization & 70% e-NWR silo hold.',
    incomeLift: '+₹24,500 / ac / yr (Carbon + Post-MSP Hold)',
    waterEnergyMetric: '-38% Borewell kWh · +1.6 tCO₂e/ac',
    lat: 29.6857,
    lon: 76.9905,
  },
  {
    id: 'western',
    hubId: 'anand',
    regionLabel: 'Gujarat & Saurashtra Clean-Energy Belt',
    states: 'Gujarat · Rajasthan',
    matchStates: ['Gujarat', 'Rajasthan'],
    icarZone: 'Zone XIII · Gujarat Plains & Hills',
    crops: 'Cotton, Cumin, Groundnut, Dairy Fodder',
    problem: 'Grid voltage drops & high diesel irrigation bills eat farmer net margins during peak summer winds.',
    transformation: 'PM-KUSUM solar pumps + agrivoltaic shade microgrids paired with APEDA zero-residue spice traceability.',
    incomeLift: '+₹29,200 / ac / yr (Export Grade + Power Sale)',
    waterEnergyMetric: '10 kW Solar/ac · -65% Grid Dependency',
    lat: 22.5645,
    lon: 72.9289,
  },
  {
    id: 'central',
    hubId: 'indore',
    regionLabel: 'Malwa Soy, Wheat & Pulse Heartland',
    states: 'Madhya Pradesh · Chhattisgarh',
    matchStates: ['Madhya Pradesh', 'Chhattisgarh'],
    icarZone: 'Zone VIII · Central Plateau & Hills',
    crops: 'Soybean, Sharbati Wheat, Chickpea, Potato',
    problem: 'Opaque oil-content mandi cuts & distressed harvest-week sales keep farmers below fair market realization.',
    transformation: 'Optical assay grading at FPO gate + bulk NPK input indent pooling (18%–22% discount) + automated GST E-Way bills.',
    incomeLift: '+₹18,400 / ac / yr (Assay Fairness + Bulk Savings)',
    waterEnergyMetric: '22% → 4% Storage Loss · T+0 UPI',
    lat: 22.7196,
    lon: 75.8577,
  },
  {
    id: 'sahyadri',
    hubId: 'nashik',
    regionLabel: 'Deccan Onion, Grape & Tomato Belt',
    states: 'Maharashtra · North Karnataka',
    matchStates: ['Maharashtra'],
    icarZone: 'Zone IX · Western Plateau & Hills',
    crops: 'Onion, Table Grapes, Tomato, Pomegranate',
    problem: 'Sharp cyclical glut swings force growers into 48-hour distressed auctions every harvest peak.',
    transformation: 'Solar Controlled-Atmosphere pre-cooling within 10 km + Day-1 70% WHR working-capital credit + ONDC dispatch.',
    incomeLift: '+₹41,000 / ac / yr (Off-Peak Hold + Zero Waste)',
    waterEnergyMetric: '-42% ET₀ Drip · +14–45d Shelf Gain',
    lat: 19.9975,
    lon: 73.7898,
  },
  {
    id: 'eastern',
    hubId: 'siliguri',
    regionLabel: 'Eastern Terai, Potato & Makhana Bowl',
    states: 'West Bengal · Bihar · Odisha · Jharkhand',
    matchStates: ['West Bengal', 'Bihar', 'Odisha', 'Jharkhand'],
    icarZone: 'Zone III · Lower Gangetic & Eastern Plateau',
    crops: 'Potato, Tea, Paddy, Makhana, Maize',
    problem: 'High-humidity fungal spikes and fragmented micro-plots (<1.5 ac) block institutional buyer contracting.',
    transformation: 'Collective Trust 30-ac operational pooling without losing land deeds + solar cold rooms + WhatsApp vernacular voice AI.',
    incomeLift: '+₹22,800 / ac / yr (Pooling + Fungal Early Alert)',
    waterEnergyMetric: '-31% Pesticide Cost · 100% Ownership Retained',
    lat: 26.7271,
    lon: 88.3953,
  },
  {
    id: 'northeast',
    hubId: 'jorhat',
    regionLabel: 'North-East Organic Spice & Bamboo Corridor',
    states: 'Assam · Meghalaya · Sikkim · Arunachal',
    matchStates: ['Assam', 'Meghalaya', 'Sikkim', 'Arunachal Pradesh'],
    icarZone: 'Zone II · Eastern Himalayan Region',
    crops: 'Nadia Ginger, Lakadong Turmeric, Black Tea, Mustard',
    problem: 'High-potency organic crops earn commodity spot prices due to missing export MRL audit & dehydration hubs.',
    transformation: 'Solar heat-pump spice dryers + QR farm passports + direct B2B spice-board & global wellness buyer contracts.',
    incomeLift: '+₹34,600 / ac / yr (Organic Export Premium)',
    waterEnergyMetric: 'Zero-Residue Audit · Solar Dehydration',
    lat: 26.7509,
    lon: 94.2037,
  },
  {
    id: 'southern-horti',
    hubId: 'palamaner',
    regionLabel: 'Southern Red-Soil Horticulture & Dairy Belt',
    states: 'Andhra Pradesh · Telangana · Tamil Nadu · Karnataka',
    matchStates: ['Andhra Pradesh', 'Telangana', 'Tamil Nadu', 'Karnataka'],
    icarZone: 'Zone X · Southern Plateau & Hills',
    crops: 'Tomato, Mango, Red Chilli, Groundnut, Maize',
    problem: 'Groundwater depletion (>800 ft) & peak summer harvest gluts trap rainfed families in cycle debt.',
    transformation: 'Integrated 4-Stack Model: food-forest intercropping, agrivoltaics shade, 10 km solar cold, and livestock fodder integration.',
    incomeLift: '+₹38,500 / ac / yr (4-Stack Integrated Acre)',
    waterEnergyMetric: '-45% Water via ET₀ · 70% WHR Credit',
    lat: 13.2008,
    lon: 78.7458,
  },
  {
    id: 'coastal-spices',
    hubId: 'wayanad',
    regionLabel: 'Western Ghats Coffee, Pepper & Cardamom Belt',
    states: 'Kerala · Coastal Karnataka · Goa',
    matchStates: ['Kerala', 'Goa'],
    icarZone: 'Zone XII · West Coast Plains & Ghats',
    crops: 'Black Pepper, Arabica Coffee, Coconut, Cardamom',
    problem: 'Export lots face rejection from strict European EUDR deforestation rules & erratic monsoon curing losses.',
    transformation: 'Geo-fenced polygon EUDR compliance + solar biomass spice curing + GI-verified direct export escrow.',
    incomeLift: '+₹46,000 / ac / yr (EUDR Compliant Export)',
    waterEnergyMetric: 'Polygon Verified · Direct Exporter Escrow',
    lat: 11.6854,
    lon: 76.132,
  },
];

const NATIONAL_DPI_PILLARS = [
  'AgriStack UFSI Ready',
  '1,389+ e-NAM Mandis',
  'ONDC AGR10 Protocol',
  'WDRA e-NWR 70% Credit',
  'PM-KUSUM 60% Solar',
  'Verra VM0042 Carbon',
  '12+ Indian Languages',
];

interface GeoJsonFeature {
  type: 'Feature';
  properties?: {
    st_nm?: string;
    district?: string;
  };
  geometry: {
    type: 'Polygon' | 'MultiPolygon';
    coordinates: number[][][] | number[][][][];
  };
}

interface GeoJsonCollection {
  type: 'FeatureCollection';
  features: GeoJsonFeature[];
}

const BUILD_ENV_MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

/** Projects lon [67..98], lat [6..38] cleanly to SVG box [420 x 430] */
function projectPoint(lon: number, lat: number): [number, number] {
  const minLon = 67.0;
  const maxLon = 98.0;
  const minLat = 6.0;
  const maxLat = 37.8;
  const w = 420;
  const h = 430;
  const pad = 14;
  const x = pad + ((lon - minLon) / (maxLon - minLon)) * (w - pad * 2);
  const y = h - pad - ((lat - minLat) / (maxLat - minLat)) * (h - pad * 2);
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

function ringToPath(ring: number[][]): string {
  if (!ring || ring.length < 2) return '';
  return ring
    .map(([lon, lat], idx) => {
      const [x, y] = projectPoint(lon, lat);
      return `${idx === 0 ? 'M' : 'L'}${x} ${y}`;
    })
    .join(' ') + ' Z';
}

function IndiaGeoJsonGoogleOverlay({
  geoJson,
  activeStates,
}: {
  geoJson: GeoJsonCollection | null;
  activeStates: string[];
}) {
  const map = useMap();
  const addedRef = useRef(false);

  useEffect(() => {
    if (!map || !geoJson || addedRef.current) return;
    try {
      map.data.addGeoJson(geoJson as unknown as object);
      addedRef.current = true;
    } catch {
      // ignore duplicate adds
    }
  }, [map, geoJson]);

  useEffect(() => {
    if (!map || !addedRef.current) return;
    map.data.setStyle((feature) => {
      const stNm = String(feature.getProperty('st_nm') ?? '');
      const isHighlighted = activeStates.includes(stNm);
      return {
        fillColor: isHighlighted ? '#10B981' : '#064E3B',
        fillOpacity: isHighlighted ? 0.34 : 0.08,
        strokeColor: isHighlighted ? '#FBBF24' : '#34D399',
        strokeOpacity: isHighlighted ? 0.85 : 0.25,
        strokeWeight: isHighlighted ? 1.4 : 0.45,
        clickable: false,
      };
    });
  }, [map, activeStates, geoJson]);

  return null;
}

export function IndiaAgriRevolutionAtlas() {
  const { lang, activePlot, selectHubById } = useRiceOs();
  const isTe = lang === 'te';

  const [selectedId, setSelectedId] = useState<string>('gangetic');
  const [runtimeKey, setRuntimeKey] = useState<string>(BUILD_ENV_MAPS_KEY);
  const [geoJson, setGeoJson] = useState<GeoJsonCollection | null>(null);
  const [viewMode, setViewMode] = useState<'gmaps' | 'geojson'>('gmaps');
  const [gmapType, setGmapType] = useState<'hybrid' | 'roadmap' | 'terrain'>('hybrid');

  const current = INDIA_CORRIDORS.find((c) => c.id === selectedId) ?? INDIA_CORRIDORS[0];
  const activeKey = runtimeKey.trim();

  // Resolve Google Maps API key at runtime + load verified udit-001/india-maps-data GeoJSON
  useEffect(() => {
    let active = true;
    fetch('/api/google-maps/config')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d?.apiKey) setRuntimeKey(d.apiKey);
      })
      .catch(() => {});

    fetch('/data/india-states.geojson')
      .then((r) => (r.ok ? r.json() : null))
      .then((g) => {
        if (active && g?.features) setGeoJson(g as GeoJsonCollection);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const svgDistrictPaths = useMemo(() => {
    if (!geoJson) return [];
    return geoJson.features.map((feat, idx) => {
      const stNm = feat.properties?.st_nm ?? '';
      let d = '';
      if (feat.geometry.type === 'Polygon') {
        const coords = feat.geometry.coordinates as number[][][];
        d = coords.map((ring) => ringToPath(ring)).join(' ');
      } else if (feat.geometry.type === 'MultiPolygon') {
        const polys = feat.geometry.coordinates as number[][][][];
        d = polys.map((poly) => poly.map((ring) => ringToPath(ring)).join(' ')).join(' ');
      }
      return { id: `${stNm}-${idx}`, stNm, d };
    });
  }, [geoJson]);

  const activateCorridor = (hubId: string) => {
    selectHubById(hubId);
    const el = document.getElementById('platform');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const showGoogleMaps = viewMode === 'gmaps' && Boolean(activeKey);

  return (
    <section
      id="india-revolution"
      className="border-y border-emerald-200/70 bg-gradient-to-b from-white via-emerald-50/35 to-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-900">
              <Globe2 className="h-3.5 w-3.5 text-emerald-700" />
              {isTe
                ? 'ఆల్-ఇండియా 15 ICAR జోన్లు • భారత వ్యవసాయ విప్లవం'
                : 'Pan-India Infrastructure • Built for All 15 ICAR Agro-Climatic Zones'}
            </div>
            <h2 className="mt-3 text-2xl sm:text-4xl font-bold tracking-tight text-slate-950">
              {isTe
                ? 'పంజాబ్ నుండి కేరళ వరకు, గుజరాత్ నుండి అస్సాం వరకు — ప్రతి భారతీయ ఎకరానికి ఒకే ఆపరేటింగ్ సిస్టమ్.'
                : 'Built to Revolutionize Indian Agriculture — From Punjab Wheat to Assam Spices.'}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              {isTe
                ? 'గూగుల్ మ్యాప్స్ API & ధృవీకరించబడిన భారత జియోజేసన్ (udit-001/india-maps-data) ఆధారంగా అన్ని వ్యవసాయ కారిడార్లు లైవ్‌లో చూడండి.'
                : 'Powered by Google Maps API + verified India GeoJSON boundaries (udit-001/india-maps-data). Every crop corridor across India connects into one agronomy, solar cold, and fintech OS.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs shadow-2xs shrink-0">
            <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Active OS Corridor</div>
            <div className="font-bold text-[#0A3B1E]">
              {activePlot.hubName} • {activePlot.crop}
            </div>
          </div>
        </div>

        {/* DPI Stack Ribbon */}
        <div className="mt-6 flex flex-wrap gap-1.5">
          {NATIONAL_DPI_PILLARS.map((pill) => (
            <span
              key={pill}
              className="whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-[10.5px] font-semibold text-slate-700 shadow-2xs"
            >
              {pill}
            </span>
          ))}
        </div>

        {/* Interactive Real India Google Map + GeoJSON Overlay + Corridor Detail Card */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 rounded-3xl border border-slate-200 bg-[#071B12] p-4 text-white flex flex-col justify-between shadow-lg">
            {/* Map Mode & Layer Controls */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-amber-300">
                <Compass className="h-4 w-4 text-emerald-400" />
                <span>{showGoogleMaps ? 'Google Maps + India GeoJSON' : 'India GeoJSON Choropleth'}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {Boolean(activeKey) && (
                  <button
                    type="button"
                    onClick={() => setViewMode('gmaps')}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      viewMode === 'gmaps' ? 'bg-emerald-500 text-slate-950' : 'bg-white/10 text-slate-200 hover:bg-white/20'
                    }`}
                  >
                    Google Maps Live
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setViewMode('geojson')}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    !showGoogleMaps ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  India GeoJSON SVG
                </button>
                {showGoogleMaps && (
                  <button
                    type="button"
                    onClick={() =>
                      setGmapType((prev) =>
                        prev === 'hybrid' ? 'terrain' : prev === 'terrain' ? 'roadmap' : 'hybrid'
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-white/20"
                  >
                    <Layers className="h-3 w-3" />
                    {gmapType}
                  </button>
                )}
              </div>
            </div>

            {/* Map Viewport */}
            <div className="h-[430px] w-full overflow-hidden rounded-2xl border border-white/15 bg-slate-950">
              {showGoogleMaps ? (
                <APIProvider
                  apiKey={activeKey}
                  libraries={['marker']}
                  language={isTe ? 'te' : 'en'}
                  region="IN"
                >
                  <Map
                    mapId="DEMO_MAP_ID"
                    internalUsageAttributionIds={['gmp_git_agentskills_v1']}
                    defaultCenter={{ lat: 22.35, lng: 79.08 }}
                    defaultZoom={4.4}
                    mapTypeId={gmapType}
                    gestureHandling="cooperative"
                    style={{ width: '100%', height: '100%' }}
                  >
                    <IndiaGeoJsonGoogleOverlay geoJson={geoJson} activeStates={current.matchStates} />
                    {INDIA_CORRIDORS.map((c) => {
                      const isActive = c.id === current.id;
                      return (
                        <AdvancedMarker
                          key={c.id}
                          position={{ lat: c.lat, lng: c.lon }}
                          title={`${c.hubId.toUpperCase()} — ${c.regionLabel}`}
                          onClick={() => setSelectedId(c.id)}
                        >
                          <Pin
                            background={isActive ? '#FBBF24' : '#0A3B1E'}
                            borderColor="#FFFFFF"
                            glyphColor={isActive ? '#0A3B1E' : '#FDE68A'}
                            scale={isActive ? 1.2 : 0.95}
                          />
                        </AdvancedMarker>
                      );
                    })}
                  </Map>
                </APIProvider>
              ) : (
                <svg
                  viewBox="0 0 420 430"
                  role="img"
                  aria-label="Verified India districts and states choropleth from udit-001/india-maps-data"
                  className="h-full w-full select-none bg-[#061810]"
                >
                  {svgDistrictPaths.map((item) => {
                    const active = current.matchStates.includes(item.stNm);
                    return (
                      <path
                        key={item.id}
                        d={item.d}
                        fill={active ? '#10B981' : '#0D3322'}
                        fillOpacity={active ? 0.65 : 0.72}
                        stroke={active ? '#FDE68A' : '#34D399'}
                        strokeOpacity={active ? 0.85 : 0.28}
                        strokeWidth={active ? 0.9 : 0.35}
                      />
                    );
                  })}
                  {INDIA_CORRIDORS.map((c) => {
                    const [cx, cy] = projectPoint(c.lon, c.lat);
                    const active = c.id === current.id;
                    return (
                      <g key={c.id} onClick={() => setSelectedId(c.id)} className="cursor-pointer">
                        {active && <circle cx={cx} cy={cy} r="14" fill="#FBBF24" fillOpacity="0.28" />}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={active ? 7 : 5}
                          fill={active ? '#FBBF24' : '#34D399'}
                          stroke="#FFFFFF"
                          strokeWidth={active ? 2 : 1.2}
                        />
                        <text
                          x={cx}
                          y={cy - 10}
                          textAnchor="middle"
                          fill={active ? '#FDE68A' : '#E2E8F0'}
                          fontSize={active ? '10' : '8.5'}
                          fontWeight={active ? 'bold' : 'normal'}
                          fontFamily="monospace"
                        >
                          {c.hubId.toUpperCase()}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-emerald-200/80">
              <span>Boundaries: udit-001/india-maps-data (760 Districts · 36 States/UTs)</span>
              <span>Click any map pin or belt card</span>
            </div>
          </div>

          {/* Corridor Details & Live OS Activation */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {INDIA_CORRIDORS.map((c) => {
                const active = c.id === current.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedId(c.id)}
                    className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${
                      active
                        ? 'border-[#0A3B1E] bg-[#0A3B1E] text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="truncate">{c.hubId.toUpperCase()}</div>
                    <div className={`truncate text-[10px] font-normal ${active ? 'text-amber-300' : 'text-slate-500'}`}>
                      {c.states.split('·')[0].trim()}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex-1 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 font-mono text-[11px] font-bold text-emerald-900">
                    <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                    {current.states}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">{current.icarZone}</span>
                </div>

                <h3 className="mt-3 text-xl sm:text-2xl font-extrabold text-slate-900">
                  {current.regionLabel}
                </h3>
                <div className="mt-1 text-xs font-semibold text-emerald-800">
                  Focus Crops: {current.crops}
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-rose-100 bg-rose-50/60 p-3.5">
                    <div className="font-mono text-[10px] font-bold uppercase text-rose-800">Structural Bottleneck</div>
                    <p className="mt-1 text-xs text-slate-700 leading-relaxed">{current.problem}</p>
                  </div>
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                    <div className="font-mono text-[10px] font-bold uppercase text-emerald-800">RICE Full-Stack Reset</div>
                    <p className="mt-1 text-xs text-slate-700 leading-relaxed">{current.transformation}</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap gap-3 text-xs">
                  <span className="inline-flex items-center gap-1 font-bold text-[#0A3B1E]">
                    <TrendingUp className="h-4 w-4 text-emerald-700" />
                    {current.incomeLift}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-sky-800">
                    <Sun className="h-4 w-4 text-amber-500" />
                    <Droplets className="h-3.5 w-3.5 text-sky-600" />
                    {current.waterEnergyMetric}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => activateCorridor(current.hubId)}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0A3B1E] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#082d17] transition"
                >
                  <CheckCircle2 className="h-4 w-4 text-amber-300" />
                  Load {current.hubId.toUpperCase()} in Live OS
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
