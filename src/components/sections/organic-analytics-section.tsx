'use client';

import { useState } from 'react';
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
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Leaf, TrendingUp, Droplets, Sprout, BarChart3, PieChart as PieIcon } from 'lucide-react';

const ORGANIC_COST_PIE = [
  { name: 'Vermicompost & Jeevamrutham', value: 28, color: '#0F5132' },
  { name: 'Drip & Mulch', value: 22, color: '#0284C7' },
  { name: 'Certified Heirloom Seeds', value: 20, color: '#10B981' },
  { name: 'Harvesting & Grading', value: 16, color: '#38BDF8' },
  { name: 'Bio-IPM & Traps', value: 14, color: '#D97706' },
];

const CONVENTIONAL_COST_PIE = [
  { name: 'Synthetic Urea & DAP', value: 42, color: '#DC2626' },
  { name: 'Chemical Pesticides', value: 31, color: '#EA580C' },
  { name: 'Flood Water & Power', value: 15, color: '#64748B' },
  { name: 'Hybrid Seeds', value: 12, color: '#94A3B8' },
];

const CHITTOOR_CROP_MIX = [
  { name: 'Tomato (Hybrid)', value: 31, color: '#0F5132' },
  { name: 'Mango Orchards', value: 26, color: '#10B981' },
  { name: 'Groundnut', value: 18, color: '#0284C7' },
  { name: 'Paddy', value: 14, color: '#38BDF8' },
  { name: 'Ragi & Pulses', value: 11, color: '#D97706' },
];

const MANDI_REALIZATION_BAR = [
  { district: 'Palamaner', farmgate: 2540, riceNet: 3120 },
  { district: 'Madanapalle', farmgate: 2620, riceNet: 3200 },
  { district: 'Chittoor', farmgate: 2210, riceNet: 2680 },
  { district: 'Punganur', farmgate: 5600, riceNet: 6420 },
  { district: 'Guntur', farmgate: 12900, riceNet: 15200 },
];

const REGENERATIVE_TRANSITION = [
  { year: 'Baseline', soilOcPct: 0.42, chemicalPct: 100, profitIndex: 100 },
  { year: 'Year 1', soilOcPct: 0.56, chemicalPct: 65, profitIndex: 114 },
  { year: 'Year 2', soilOcPct: 0.72, chemicalPct: 35, profitIndex: 129 },
  { year: 'Year 3', soilOcPct: 0.84, chemicalPct: 18, profitIndex: 142 },
  { year: 'Year 4', soilOcPct: 0.92, chemicalPct: 8, profitIndex: 156 },
];

const SPOILAGE_BAR = [
  { crop: 'Tomato', traditionalLoss: 24, riceColdStore: 4 },
  { crop: 'Mango', traditionalLoss: 21, riceColdStore: 5 },
  { crop: 'Chilli', traditionalLoss: 14, riceColdStore: 3 },
  { crop: 'Onion', traditionalLoss: 19, riceColdStore: 4 },
  { crop: 'Leafy Greens', traditionalLoss: 32, riceColdStore: 6 },
];

export default function OrganicAnalyticsSection() {
  const [costMode, setCostMode] = useState<'organic' | 'conventional'>('organic');
  const activeCostData = costMode === 'organic' ? ORGANIC_COST_PIE : CONVENTIONAL_COST_PIE;

  return (
    <section
      id="analytics"
      className="border-b border-emerald-100 bg-gradient-to-b from-emerald-50/50 via-white to-sky-50/50 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0F5132]">
              <Leaf className="h-3.5 w-3.5" />
              <span>Organic &amp; Real-World Analytics</span>
            </div>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Data-backed organic transition, spoilage reduction &amp; price realization.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
              Real agronomy economics from our Palamaner &amp; Chittoor proving ground—tracking soil organic carbon recovery, input shifts, and APMC net realization.
            </p>
          </div>

          <div className="flex gap-3 font-mono text-xs">
            <div className="rounded-xl border border-emerald-200 bg-white px-4 py-2.5 shadow-sm">
              <div className="text-[10px] text-slate-500">Organic Carbon Target</div>
              <div className="mt-0.5 text-base font-semibold text-[#0F5132]">0.42% → 0.92%</div>
            </div>
            <div className="rounded-xl border border-sky-200 bg-white px-4 py-2.5 shadow-sm">
              <div className="text-[10px] text-slate-500">Bio-IPM Coverage</div>
              <div className="mt-0.5 text-base font-semibold text-sky-700">92% Non-Synthetic</div>
            </div>
          </div>
        </div>

        {/* Row 1: Two Pie / Donut Charts */}
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {/* Pie 1: Organic vs Conventional Input Cost Breakdown */}
          <div className="rounded-2xl border border-emerald-200/80 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F5132]">
                  <PieIcon className="h-4 w-4" />
                  <span>Input Spend Allocation (%)</span>
                </div>
                <h3 className="mt-0.5 text-base font-semibold text-slate-900">
                  {costMode === 'organic' ? 's4ag Organic Bio-System' : 'Conventional Chemical System'}
                </h3>
              </div>

              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setCostMode('organic')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    costMode === 'organic' ? 'bg-[#0F5132] text-white' : 'text-slate-600'
                  }`}
                >
                  Organic
                </button>
                <button
                  type="button"
                  onClick={() => setCostMode('conventional')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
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

          {/* Pie 2: Palamaner & Chittoor Crop Area Mix */}
          <div className="rounded-2xl border border-sky-200/80 bg-white p-6 shadow-sm">
            <div className="border-b border-slate-100 pb-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-700">
                <Sprout className="h-4 w-4" />
                <span>Proving Ground Acreage Share</span>
              </div>
              <h3 className="mt-0.5 text-base font-semibold text-slate-900">
                Palamaner &amp; Chittoor Regional Crop Distribution
              </h3>
            </div>

            <div className="mt-4 grid items-center gap-4 sm:grid-cols-2">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={CHITTOOR_CROP_MIX}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      {CHITTOOR_CROP_MIX.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => `${v}%`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <ul className="space-y-2 text-xs">
                {CHITTOOR_CROP_MIX.map((item) => (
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
          {/* Bar Chart 1: Farmgate vs RICE Net Realization */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F5132]">
              <BarChart3 className="h-4 w-4" />
              <span>Net Price Uplift (₹ / Quintal)</span>
            </div>
            <h3 className="mt-0.5 text-sm font-semibold text-slate-900">Farmgate vs. RICE Direct APMC</h3>
            <div className="mt-4 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={MANDI_REALIZATION_BAR} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="district" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="farmgate" name="Farmgate (₹/q)" fill="#94A3B8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="riceNet" name="RICE Net (₹/q)" fill="#0F5132" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bar Chart 2: Post-Harvest Spoilage Reduction */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-700">
              <Droplets className="h-4 w-4" />
              <span>Post-Harvest Loss (% Weight)</span>
            </div>
            <h3 className="mt-0.5 text-sm font-semibold text-slate-900">Ambient Transit vs. Solar Cold Room</h3>
            <div className="mt-4 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={SPOILAGE_BAR} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="crop" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} unit="%" />
                  <Tooltip formatter={(v: number) => `${v}%`} />
                  <Bar dataKey="traditionalLoss" name="Ambient Loss %" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="riceColdStore" name="RICE Cold-Room %" fill="#0284C7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Area Chart 3: 4-Year Organic Transition */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F5132]">
              <TrendingUp className="h-4 w-4" />
              <span>/s4ag-regenerative 4-Year Arc</span>
            </div>
            <h3 className="mt-0.5 text-sm font-semibold text-slate-900">Chemical Drop (%) vs. Net Profit Index</h3>
            <div className="mt-4 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={REGENERATIVE_TRANSITION} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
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
      </div>
    </section>
  );
}
