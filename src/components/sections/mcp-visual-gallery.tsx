'use client';

import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Cpu,
  Download,
  Layers,
  Play,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { RICE_MCP_TOOLS } from '@/lib/rice-mcp-engine';
import {
  plotClusterCashflowStack,
  plotMandiNetWaterfall,
  plotParametricRiskCurve,
  plotSoilHealthRadar,
  plotVraPrescriptionChart,
} from '@/lib/rice-plotting-engine';

type GalleryChartId = 'soil' | 'vra' | 'mandi' | 'cashflow' | 'parametric';

interface McpVisualGalleryProps {
  onOpenTool?: (toolName: string, args?: Record<string, unknown>) => void;
}

export function McpVisualGallery({ onOpenTool }: McpVisualGalleryProps) {
  const [selectedChart, setSelectedChart] = useState<GalleryChartId>('vra');

  // Interactive sliders across the 5 publication-grade vector SVG generators
  const [soilPh, setSoilPh] = useState<number>(6.6);
  const [soilN, setSoilN] = useState<number>(280);
  const [tempC, setTempC] = useState<number>(27.5);
  const [rhPct, setRhPct] = useState<number>(82);
  const [acres, setAcres] = useState<number>(2.4);
  const [modalPrice, setModalPrice] = useState<number>(3120);
  const [scaleAcres, setScaleAcres] = useState<number>(30);
  const [triggerId, setTriggerId] = useState<'dry_spell_12d' | 'heatwave_41c_72h' | 'cloudburst_85mm' | 'ndvi_drop_22pct'>('dry_spell_12d');

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of RICE_MCP_TOOLS) {
      map.set(t.category, (map.get(t.category) || 0) + 1);
    }
    return Array.from(map.entries()).map(([category, count]) => ({
      category: category.replace(' & ', '\n& '),
      fullCategory: category,
      count,
    }));
  }, []);

  const currentChart = useMemo(() => {
    switch (selectedChart) {
      case 'soil':
        return {
          toolName: 'plot_soil_health_radar',
          args: { ph: soilPh, nitrogen_kg_ha: soilN, location: 'Palamaner Cluster' },
          res: plotSoilHealthRadar({ ph: soilPh, nitrogen_kg_ha: soilN, location: 'Palamaner Cluster' }),
        };
      case 'mandi':
        return {
          toolName: 'plot_mandi_net_waterfall',
          args: { commodity: 'Tomato', gross_modal_inr_qtl: modalPrice, transport_inr_qtl: 240 },
          res: plotMandiNetWaterfall({ commodity: 'Tomato', gross_modal_inr_qtl: modalPrice, transport_inr_qtl: 240 }),
        };
      case 'cashflow':
        return {
          toolName: 'plot_cluster_cashflow_stack',
          args: { scale_acres: scaleAcres },
          res: plotClusterCashflowStack({ scale_acres: scaleAcres }),
        };
      case 'parametric':
        return {
          toolName: 'plot_parametric_risk_curve',
          args: { trigger_id: triggerId, acres },
          res: plotParametricRiskCurve({ trigger_id: triggerId, acres }),
        };
      case 'vra':
      default:
        return {
          toolName: 'plot_vra_prescription_chart',
          args: { crop: 'Tomato', acres, canopy_temp_c: tempC, relative_humidity_pct: rhPct },
          res: plotVraPrescriptionChart({ crop: 'Tomato', acres, canopy_temp_c: tempC, relative_humidity_pct: rhPct }),
        };
    }
  }, [selectedChart, soilPh, soilN, modalPrice, scaleAcres, triggerId, acres, tempC, rhPct]);

  const downloadCurrentSvg = () => {
    const blob = new Blob([currentChart.res.svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentChart.toolName}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* 1. End-to-End Visual Architecture Strip */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-[#071D12] via-[#0B2E1E] to-slate-950 p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
              <Sparkles className="h-3 w-3" />
              MCP + AgriDataKit Visual Analytics &amp; System Flow
            </div>
            <h2 className="mt-1.5 text-lg sm:text-xl font-extrabold text-white">
              How {RICE_MCP_TOOLS.length} Deterministic MCP Engines Render Grounded Visual Intelligence
            </h2>
          </div>
          <span className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-bold text-emerald-200">
            Zero Binary Dependencies · SVG + Vega-Lite v5
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          {[
            { step: '01', title: 'Agent / Farmer Query', sub: 'Claude Desktop, Cursor, Next.js or WhatsApp calls MCP' },
            { step: '02', title: 'Live Connectors', sub: 'Open-Meteo FAO-56, SoilGrids, Sentinel-2, OSRM & AGMARKNET' },
            { step: '03', title: 'Python & TS Guardrails', sub: 'CIB&RC banned-chemical check, EUDR cutoff & secret scrubber' },
            { step: '04', title: 'Vector SVG + ToolEnvelope', sub: 'Returns provenance JSON + instant downloadable vector SVG charts' },
          ].map((node) => (
            <div key={node.step} className="rounded-xl border border-white/10 bg-white/[0.05] p-3.5">
              <div className="font-mono text-[10px] font-bold text-amber-300">STAGE {node.step}</div>
              <div className="mt-1 text-xs font-extrabold text-white">{node.title}</div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-300">{node.sub}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Interactive Vector Chart Lab (Reacts Live to Sliders) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              Interactive Vector Chart Lab (`agridatakit.plotting`)
            </div>
            <h3 className="mt-1 text-base font-extrabold text-slate-900">
              Tune Plot Parameters &amp; Inspect Live SVG Output
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'vra', label: 'VPD & 3-Zone VRA' },
                { id: 'soil', label: 'Soil Health Radar' },
                { id: 'mandi', label: 'Cold-Chain Waterfall' },
                { id: 'cashflow', label: '4-Cashflow Stack' },
                { id: 'parametric', label: 'Parametric Payout' },
              ] as const
            ).map((btn) => {
              const active = selectedChart === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setSelectedChart(btn.id)}
                  className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-bold ${
                    active
                      ? 'border-[#0A3B1E] bg-[#0A3B1E] text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          {/* Contextual Sliders */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-[#FAF8F2] p-4 text-xs">
            {selectedChart === 'vra' && (
              <>
                <label className="block">
                  <span className="font-semibold text-slate-700">Canopy Temp: {tempC}°C</span>
                  <input type="range" min={16} max={42} step={0.5} value={tempC} onChange={(e) => setTempC(Number(e.target.value))} className="mt-1 w-full accent-emerald-700" />
                </label>
                <label className="block">
                  <span className="font-semibold text-slate-700">Relative Humidity: {rhPct}%</span>
                  <input type="range" min={30} max={96} step={1} value={rhPct} onChange={(e) => setRhPct(Number(e.target.value))} className="mt-1 w-full accent-emerald-700" />
                </label>
                <label className="block">
                  <span className="font-semibold text-slate-700">Plot Acres: {acres} ac</span>
                  <input type="range" min={0.5} max={30} step={0.5} value={acres} onChange={(e) => setAcres(Number(e.target.value))} className="mt-1 w-full accent-slate-800" />
                </label>
              </>
            )}

            {selectedChart === 'soil' && (
              <>
                <label className="block">
                  <span className="font-semibold text-slate-700">Soil pH: {soilPh}</span>
                  <input type="range" min={4.5} max={8.8} step={0.1} value={soilPh} onChange={(e) => setSoilPh(Number(e.target.value))} className="mt-1 w-full accent-emerald-700" />
                </label>
                <label className="block">
                  <span className="font-semibold text-slate-700">Available Nitrogen: {soilN} kg/ha</span>
                  <input type="range" min={120} max={400} step={10} value={soilN} onChange={(e) => setSoilN(Number(e.target.value))} className="mt-1 w-full accent-emerald-700" />
                </label>
              </>
            )}

            {selectedChart === 'mandi' && (
              <label className="block">
                <span className="font-semibold text-slate-700">Gross Mandi Modal Price: ₹{modalPrice}/q</span>
                <input type="range" min={1200} max={5500} step={100} value={modalPrice} onChange={(e) => setModalPrice(Number(e.target.value))} className="mt-1 w-full accent-emerald-700" />
              </label>
            )}

            {selectedChart === 'cashflow' && (
              <div className="flex flex-wrap gap-2">
                {[1, 30, 600].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setScaleAcres(val)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 font-mono text-xs font-bold ${
                      scaleAcres === val
                        ? 'bg-[#0A3B1E] text-white'
                        : 'border border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {val === 1 ? '1 Acre Plot' : val === 30 ? '30-Ac Block' : '600-Ac Cluster'}
                  </button>
                ))}
              </div>
            )}

            {selectedChart === 'parametric' && (
              <label className="block">
                <span className="font-semibold text-slate-700">Weather / Satellite Strike Trigger</span>
                <select
                  value={triggerId}
                  onChange={(e) => setTriggerId(e.target.value as typeof triggerId)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-medium text-slate-900"
                >
                  <option value="dry_spell_12d">12-Day Monsoon Dry Spell (IMD)</option>
                  <option value="heatwave_41c_72h">Heatwave &gt;41°C for 72h (NASA POWER)</option>
                  <option value="cloudburst_85mm">24h Excess Rain &gt;85mm (IMD Radar)</option>
                  <option value="ndvi_drop_22pct">Sentinel-2 NDVI Drop &gt;=22% (STAC)</option>
                </select>
              </label>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={downloadCurrentSvg}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-[#0A3B1E] hover:bg-emerald-100"
            >
              <Download className="h-3.5 w-3.5" />
              Download Vector SVG
            </button>
            {onOpenTool && (
              <button
                type="button"
                onClick={() => onOpenTool(currentChart.toolName, currentChart.args)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0A3B1E] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#082d17]"
              >
                <Play className="h-3.5 w-3.5" />
                Run in MCP Playground
              </button>
            )}
          </div>
        </div>

        {/* Live Vector Preview */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase text-emerald-700">
                Live Vector Render • {currentChart.toolName}
              </div>
              <div className="text-sm font-bold text-slate-900">{currentChart.res.title}</div>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0A3B1E]">
              Instant Client + Server Sync
            </span>
          </div>
          <img
            src={`data:image/svg+xml;utf8,${encodeURIComponent(currentChart.res.svg)}`}
            alt={currentChart.res.title}
            className="w-full h-auto rounded-xl border border-slate-200 bg-[#FAF8F2]"
          />
        </div>
      </div>

      {/* 3. Tool Registry Coverage Chart (Recharts across all 52 Tools) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
              MCP Tool Coverage Topology
            </div>
            <h3 className="text-base font-extrabold text-slate-900">
              All {RICE_MCP_TOOLS.length} Tools Across 9 Agricultural, Clean-Energy &amp; Plotting Domains
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-bold text-[#0A3B1E]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            100% Provenance Envelope Enforced
          </span>
        </div>

        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryCounts} margin={{ top: 10, right: 16, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="fullCategory" tick={{ fontSize: 10, fill: '#334155' }} interval={0} angle={-12} textAnchor="end" height={54} />
              <YAxis tick={{ fontSize: 11, fill: '#475569' }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" name="Registered MCP Tools" fill="#0A3B1E" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
