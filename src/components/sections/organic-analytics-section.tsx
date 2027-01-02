'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
  LineChart,
  Line,
  ComposedChart,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Leaf,
  TrendingUp,
  Droplets,
  Sprout,
  BarChart3,
  PieChart as PieIcon,
  Activity,
  Layers,
  MapPin,
} from 'lucide-react';
import { ALL_PLOT_HUBS, useRiceOs } from '@/context/rice-os-context';
import {
  buildRegionalAnalyticsBundle,
  simulateRegenerativeTransition,
  simulateRegionalValueChainRupee,
} from '@/lib/rice-simulations-engine';

export default function OrganicAnalyticsSection() {
  const { activePlot, selectHubById, telemetry } = useRiceOs();
  const [costMode, setCostMode] = useState<'organic' | 'conventional'>('organic');
  const [bioNpkPct, setBioNpkPct] = useState<number>(85);
  const [coldAccessPct, setColdAccessPct] = useState<number>(92);
  const [liveMandiBars, setLiveMandiBars] = useState<Array<{ district: string; farmgate: number; riceNet: number }> | null>(null);
  const [mandiBarLabel, setMandiBarLabel] = useState('State APMC Floor vs Modal Rate (₹/q)');

  const baselineSocPct = useMemo(
    () => Number(Math.min(1.4, Math.max(0.24, telemetry.socGkg > 0 ? telemetry.socGkg / 20 : 0.42)).toFixed(2)),
    [telemetry.socGkg]
  );

  const regenSim = useMemo(
    () =>
      simulateRegenerativeTransition({
        hubName: activePlot.hubName,
        state: activePlot.state,
        crop: activePlot.crop,
        soilPh: activePlot.soilPh,
        initialSocPct: baselineSocPct,
        bioNpkPct,
        dripAdoptionPct: coldAccessPct,
      }),
    [activePlot.hubName, activePlot.state, activePlot.crop, activePlot.soilPh, baselineSocPct, bioNpkPct, coldAccessPct]
  );

  const rupeeSim = useMemo(
    () =>
      simulateRegionalValueChainRupee({
        hubName: activePlot.hubName,
        crop: activePlot.crop,
        modalPricePerQ: activePlot.modalPricePerQ,
        coldAccessPct,
      }),
    [activePlot.hubName, activePlot.crop, activePlot.modalPricePerQ, coldAccessPct]
  );

  const regionalBundle = useMemo(
    () =>
      buildRegionalAnalyticsBundle({
        hubName: activePlot.hubName,
        state: activePlot.state,
        crop: activePlot.crop,
        modalPricePerQ: activePlot.modalPricePerQ,
        rain5dMm: activePlot.rain5dMm,
        et0MmDay: activePlot.et0MmDay,
      }),
    [activePlot.hubName, activePlot.state, activePlot.crop, activePlot.modalPricePerQ, activePlot.rain5dMm, activePlot.et0MmDay]
  );

  useEffect(() => {
    let cancelled = false;
    setLiveMandiBars(null);
    fetch(`/api/india-mandi?state=${encodeURIComponent(activePlot.state)}&limit=40`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data || !Array.isArray(data.mandis) || data.mandis.length === 0) return;
        const stateLower = activePlot.state.toLowerCase();
        const filtered = (data.mandis as Array<{ state?: string; market: string; minPerQ: number; modalPerQ: number }>)
          .filter((m) => (!m.state || m.state.toLowerCase().includes(stateLower)) && m.minPerQ > 0 && m.modalPerQ > 0)
          .slice(0, 5)
          .map((m) => ({
            district: m.market.split(' ')[0].slice(0, 12),
            farmgate: Math.round(m.minPerQ),
            riceNet: Math.round(m.modalPerQ),
          }));
        if (filtered.length >= 2) {
          setLiveMandiBars(filtered);
          setMandiBarLabel(
            data.status === 'live'
              ? `LIVE AGMARKNET · ${activePlot.state} Min vs Modal (₹/q)`
              : `Regional APMC Benchmark · ${activePlot.state} (₹/q)`
          );
        } else {
          setMandiBarLabel(`Regional Hub Benchmark · ${activePlot.state} (₹/q)`);
        }
      })
      .catch(() => {
        if (!cancelled) setMandiBarLabel(`Regional Hub Benchmark · ${activePlot.state} (₹/q)`);
      });
    return () => {
      cancelled = true;
    };
  }, [activePlot.hubId, activePlot.state]);

  const activeCostData =
    costMode === 'organic' ? regenSim.organicCostAllocation : regenSim.conventionalCostAllocation;
  const displayMandiBars = liveMandiBars ?? regionalBundle.mandiReferenceBars;

  return (
    <section
      id="analytics"
      className="border-b border-emerald-100 bg-gradient-to-b from-emerald-50/50 via-white to-sky-50/50 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0F5132]">
              <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Organic &amp; Pan-India Regional Analytics</span>
            </div>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Data-backed organic transition, spoilage reduction &amp; price realization across all {ALL_PLOT_HUBS.length} hubs.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
              Live state-filtered AGMARKNET APMC arrivals paired with ICAR-CIPHET cold-chain loss targets and 4-year regenerative models calibrated to <strong>{activePlot.hubName} ({activePlot.state})</strong> — {activePlot.soilType} (pH {activePlot.soilPh}).
            </p>
          </div>

          <div className="flex flex-wrap gap-3 font-mono text-xs">
            <div className="rounded-xl border border-emerald-200 bg-white px-4 py-2.5 shadow-sm">
              <div className="text-[10px] text-slate-500">4-Yr Organic Carbon Target ({activePlot.hubName.split(',')[0]})</div>
              <div className="mt-0.5 text-base font-semibold text-[#0F5132]">
                {regenSim.initialSocPct}% → {regenSim.targetSocYr4Pct}%
              </div>
            </div>
            <div className="rounded-xl border border-sky-200 bg-white px-4 py-2.5 shadow-sm">
              <div className="text-[10px] text-slate-500">Bio-IPM Protocol Design Target</div>
              <div className="mt-0.5 text-base font-semibold text-sky-700">CIB&amp;RC Non-Synthetic</div>
            </div>
          </div>
        </div>

        {/* Regional District Switcher + Live Transition Simulator Controls */}
        <div className="mt-6 grid gap-3 rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-2xs sm:grid-cols-3">
          <label className="block text-xs">
            <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
              <MapPin className="h-3.5 w-3.5 text-[#0F5132]" aria-hidden="true" />
              Select District / Regional Centre ({ALL_PLOT_HUBS.length} Across India)
            </span>
            <select
              aria-label="Select Regional Centre for Organic Analytics"
              value={activePlot.hubId}
              onChange={(e) => selectHubById(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#FAF8F2] px-3 py-2 text-xs font-semibold text-slate-900"
            >
              {ALL_PLOT_HUBS.map((hub) => (
                <option key={hub.hubId} value={hub.hubId}>
                  {hub.hubName} — {hub.crop} ({hub.soilType})
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs">
            <div className="flex justify-between font-semibold text-slate-800">
              <span>Simulate Bio-NPK &amp; Mulch Transition</span>
              <span className="font-mono text-[#0F5132]">{bioNpkPct}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              step={5}
              value={bioNpkPct}
              onChange={(e) => setBioNpkPct(Number(e.target.value))}
              className="mt-3 w-full accent-[#0F5132]"
            />
          </label>

          <label className="block text-xs">
            <div className="flex justify-between font-semibold text-slate-800">
              <span>Solar Micro-Cold &amp; Drip Access</span>
              <span className="font-mono text-sky-800">{coldAccessPct}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              step={5}
              value={coldAccessPct}
              onChange={(e) => setColdAccessPct(Number(e.target.value))}
              className="mt-3 w-full accent-sky-700"
            />
          </label>
        </div>

        {/* Row 1: Two Pie / Donut Charts */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Pie 1: Organic vs Conventional Input Cost Breakdown */}
          <div className="min-w-0 rounded-2xl border border-emerald-200/80 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F5132]">
                  <PieIcon className="h-4 w-4" aria-hidden="true" />
                  <span>Input Spend Allocation (%) · {activePlot.crop}</span>
                </div>
                <h3 className="mt-0.5 text-base font-semibold text-slate-900">
                  {costMode === 'organic' ? 's4ag Organic Bio-System' : 'Conventional Chemical System'}
                </h3>
              </div>

              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setCostMode('organic')}
                  className={`cursor-pointer rounded-md px-2.5 py-1 font-medium transition-colors ${
                    costMode === 'organic' ? 'bg-[#0F5132] text-white' : 'text-slate-600'
                  }`}
                >
                  Organic
                </button>
                <button
                  type="button"
                  onClick={() => setCostMode('conventional')}
                  className={`cursor-pointer rounded-md px-2.5 py-1 font-medium transition-colors ${
                    costMode === 'conventional' ? 'bg-slate-800 text-white' : 'text-slate-600'
                  }`}
                >
                  Conventional
                </button>
              </div>
            </div>

            <div className="mt-4 grid items-center gap-4 sm:grid-cols-2">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={activeCostData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      {activeCostData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => `${v}%`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <ul className="space-y-2 text-xs">
                {activeCostData.map((item) => (
                  <li key={item.name} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-slate-700">
                      <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      {item.name}
                    </span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">{item.value}%</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Pie 2: Dynamic Regional Crop Area Mix */}
          <div className="min-w-0 rounded-2xl border border-sky-200/80 bg-white p-6 shadow-sm">
            <div className="border-b border-slate-100 pb-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-700">
                <Sprout className="h-4 w-4" aria-hidden="true" />
                <span>{regionalBundle.zoneLabel}</span>
              </div>
              <h3 className="mt-0.5 text-base font-semibold text-slate-900">
                {activePlot.hubName} Regional Crop Distribution
              </h3>
            </div>

            <div className="mt-4 grid items-center gap-4 sm:grid-cols-2">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={regionalBundle.cropMixPie}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      {regionalBundle.cropMixPie.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => `${v}%`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <ul className="space-y-2 text-xs">
                {regionalBundle.cropMixPie.map((item) => (
                  <li key={item.name} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-slate-700">
                      <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      {item.name}
                    </span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">{item.value}%</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Row 2: Two Bar Charts + 1 Area Transition Chart */}
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* Bar Chart 1: Live State Mandi Min vs Modal Realization */}
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F5132]">
              <BarChart3 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{mandiBarLabel}</span>
            </div>
            <h3 className="mt-0.5 text-sm font-semibold text-slate-900">
              {activePlot.state} APMC Floor vs. Modal Rate
            </h3>
            <div className="mt-4 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={displayMandiBars} margin={{ top: 5, right: 5, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="district" tick={{ fontSize: 10.5 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="farmgate" name="Min / Farmgate (₹/q)" fill="#94A3B8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="riceNet" name="Modal / Direct (₹/q)" fill="#0F5132" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bar Chart 2: Post-Harvest Spoilage Reduction */}
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-700">
              <Droplets className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Post-Harvest Loss · ICAR-CIPHET Benchmark</span>
            </div>
            <h3 className="mt-0.5 text-sm font-semibold text-slate-900">
              Ambient Transit vs. Solar Cold ({activePlot.crop})
            </h3>
            <div className="mt-4 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rupeeSim.spoilageBenchmarkRows} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="crop" tick={{ fontSize: 10.5 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} unit="%" />
                  <Tooltip formatter={(v: number) => `${v}%`} />
                  <Bar dataKey="traditionalLoss" name="Ambient Loss %" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="riceColdStore" name="RICE Cold-Room %" fill="#0284C7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Area Chart 3: 4-Year Organic Transition */}
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F5132]">
              <TrendingUp className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>4-Year Regenerative Simulation ({bioNpkPct}% Bio)</span>
            </div>
            <h3 className="mt-0.5 text-sm font-semibold text-slate-900">
              Chemical Drop ({regenSim.year4ChemicalPct}% Yr4) vs. Profit Index ({regenSim.year4ProfitIndex})
            </h3>
            <div className="mt-4 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={regenSim.transitionCurve} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="profitIndex"
                    name="Farmer Profit Index"
                    stroke="#0F5132"
                    fill="#10B981"
                    fillOpacity={0.22}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="chemicalPct"
                    name="Synthetic NPK %"
                    stroke="#0284C7"
                    fill="#0284C7"
                    fillOpacity={0.12}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Row 3: Soil Biology Radar + 12-Month Regional Hydrology Composed Chart */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Radar Chart: Soil Biology */}
          <div className="min-w-0 rounded-2xl border border-emerald-200/80 bg-white p-6 shadow-sm">
            <div className="border-b border-slate-100 pb-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F5132]">
                <Activity className="h-4 w-4" aria-hidden="true" />
                <span>Albrecht &amp; Ingham Soil Biology Index · pH {activePlot.soilPh}</span>
              </div>
              <h3 className="mt-0.5 text-base font-semibold text-slate-900">
                Conventional Monoculture vs. RICE Biological Soil (0–100)
              </h3>
            </div>
            <div className="mt-4 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={regenSim.soilBiologyRadar} cx="50%" cy="52%" outerRadius="62%">
                  <PolarGrid stroke="#E2E8F0" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10.5, fill: '#334155' }} />
                  <PolarRadiusAxis angle={54} domain={[0, 100]} tickCount={4} tick={{ fontSize: 9, fill: '#64748b' }} />
                  <Tooltip />
                  <Radar
                    name="Conventional Soil"
                    dataKey="conventional"
                    stroke="#94A3B8"
                    fill="#94A3B8"
                    fillOpacity={0.25}
                  />
                  <Radar
                    name="RICE s4ag Bio-Soil"
                    dataKey="riceBio"
                    stroke="#0F5132"
                    fill="#10B981"
                    fillOpacity={0.35}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Composed Chart: Annual Rainfall vs ETc Water Demand */}
          <div className="min-w-0 rounded-2xl border border-sky-200/80 bg-white p-6 shadow-sm">
            <div className="border-b border-slate-100 pb-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-700">
                <Droplets className="h-4 w-4" aria-hidden="true" />
                <span>{activePlot.hubName} Agro-Hydrology ({regionalBundle.zoneLabel})</span>
              </div>
              <h3 className="mt-0.5 text-base font-semibold text-slate-900">
                12-Month Rainfall (mm) vs. Crop Water Demand ETc (mm)
              </h3>
            </div>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={regionalBundle.annualHydrology} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="rainMm" name="Rainfall (mm)" fill="#0284C7" radius={[4, 4, 0, 0]} />
                  <Line
                    type="monotone"
                    dataKey="etcMm"
                    name="Crop ETc Demand (mm)"
                    stroke="#0F5132"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Row 4: 12-Month Regional Price Seasonality + Dynamic Value Chain Share Stacked Bar */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Line Chart: 12-Month Price Seasonality */}
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="border-b border-slate-100 pb-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F5132]">
                <TrendingUp className="h-4 w-4" aria-hidden="true" />
                <span>Seasonal Price Volatility ({activePlot.hubName} · ₹/q)</span>
              </div>
              <h3 className="mt-0.5 text-base font-semibold text-slate-900">
                12-Month {regionalBundle.pricePairLabels.primaryLabel} vs. {regionalBundle.pricePairLabels.secondaryLabel}
              </h3>
            </div>
            <div className="mt-4 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={regionalBundle.priceSeasonality} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="primary"
                    name={regionalBundle.pricePairLabels.primaryLabel}
                    stroke="#0F5132"
                    strokeWidth={2.5}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="secondary"
                    name={regionalBundle.pricePairLabels.secondaryLabel}
                    stroke="#0284C7"
                    strokeWidth={2.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Stacked Horizontal Bar: End-to-End Consumer Rupee Split */}
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="border-b border-slate-100 pb-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-700">
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>Unit Economics ({rupeeSim.categoryLabel} · ₹100 Consumer Spend)</span>
              </div>
              <h3 className="mt-0.5 text-base font-semibold text-slate-900">
                Projected Farmer Share: {rupeeSim.traditionalFarmerSharePct}% Traditional vs. {rupeeSim.riceFarmerSharePct}% RICE Direct
              </h3>
            </div>
            <div className="mt-4 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={rupeeSim.valueChainSplit}
                  layout="vertical"
                  margin={{ top: 10, right: 16, left: 20, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                  <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="channel" tick={{ fontSize: 11 }} width={110} />
                  <Tooltip formatter={(v: number) => `${v}%`} />
                  <Bar dataKey="farmerShare" name="Farmer Net Share %" stackId="a" fill="#0F5132" />
                  <Bar dataKey="logistics" name="Cold & Logistics %" stackId="a" fill="#0284C7" />
                  <Bar dataKey="middlemen" name="Platform / Intermediary %" stackId="a" fill="#D97706" />
                  <Bar dataKey="spoilageLoss" name="Spoilage Waste %" stackId="a" fill="#DC2626" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
