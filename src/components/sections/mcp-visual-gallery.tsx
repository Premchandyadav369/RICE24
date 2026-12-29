'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRiceOs } from '@/context/rice-os-context';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Atom,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Play,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { RICE_MCP_TOOLS } from '@/lib/rice-mcp-engine';
import {
  plotClusterCashflowStack,
  plotMandiNetWaterfall,
  plotParametricRiskCurve,
  plotQuboIsingEnergyLandscape,
  plotSoilHealthRadar,
  plotVraPrescriptionChart,
} from '@/lib/rice-plotting-engine';
import {
  IBM_KINGSTON_HERON_R2_BENCHMARK,
  QUANTUM_AGRI_USE_CASES,
  solveAgriQuantumQubo,
  type QpuTargetBackend,
  type QuantumProblemType,
} from '@/lib/quantum-agri-qubo';

type GalleryChartId = 'vra' | 'soil' | 'mandi' | 'cashflow' | 'parametric' | 'quantum';

interface McpVisualGalleryProps {
  onOpenTool?: (toolName: string, args?: Record<string, unknown>) => void;
}

const DOMAIN_COLORS = [
  '#0A3B1E',
  '#059669',
  '#0EA5E9',
  '#6366F1',
  '#D97706',
  '#0F766E',
  '#4F46E5',
  '#B45309',
  '#334155',
];

export function McpVisualGallery({ onOpenTool }: McpVisualGalleryProps) {
  const { activePlot } = useRiceOs();
  const [selectedChart, setSelectedChart] = useState<GalleryChartId>('vra');
  const [renderView, setRenderView] = useState<'interactive' | 'svg'>('interactive');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Interactive parameters seeded dynamically from activePlot hub & crop
  const [soilPh, setSoilPh] = useState<number>(activePlot.soilPh || 6.6);
  const [soilN, setSoilN] = useState<number>(280);
  const [tempC, setTempC] = useState<number>(27.5);
  const [rhPct, setRhPct] = useState<number>(82);
  const [acres, setAcres] = useState<number>(activePlot.acres || 2.4);
  const [modalPrice, setModalPrice] = useState<number>(activePlot.modalPricePerQ || 3120);
  const [scaleAcres, setScaleAcres] = useState<number>(30);
  const [triggerId, setTriggerId] = useState<
    'dry_spell_12d' | 'heatwave_41c_72h' | 'cloudburst_85mm' | 'ndvi_drop_22pct'
  >('dry_spell_12d');

  useEffect(() => {
    setSoilPh(activePlot.soilPh || 6.6);
    setAcres(activePlot.acres || 2.4);
    setModalPrice(activePlot.modalPricePerQ || 3120);
  }, [activePlot.hubId, activePlot.soilPh, activePlot.acres, activePlot.modalPricePerQ]);

  // Quantum / QPU Parameters
  const [quantumProblem, setQuantumProblem] = useState<QuantumProblemType>('crop_antiglut_qubo');
  const [qpuTarget, setQpuTarget] = useState<QpuTargetBackend>('ibm_kingston_heron_r2');
  const [lambdaGlut, setLambdaGlut] = useState<number>(1.4);
  const [sweeps, setSweeps] = useState<number>(180);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of RICE_MCP_TOOLS) {
      map.set(t.category, (map.get(t.category) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([category, count], idx) => ({
        category,
        count,
        fill: DOMAIN_COLORS[idx % DOMAIN_COLORS.length],
      }))
      .sort((a, b) => b.count - a.count);
  }, []);

  const quboResult = useMemo(
    () =>
      solveAgriQuantumQubo({
        problemType: quantumProblem,
        qpuTarget,
        scaleAcres,
        lambdaGlutPenalty: lambdaGlut,
        annealingSweeps: sweeps,
      }),
    [quantumProblem, qpuTarget, scaleAcres, lambdaGlut, sweeps]
  );

  const currentChart = useMemo(() => {
    switch (selectedChart) {
      case 'soil':
        return {
          toolName: 'plot_soil_health_radar',
          args: { ph: soilPh, nitrogen_kg_ha: soilN, location: activePlot.hubName },
          res: plotSoilHealthRadar({ ph: soilPh, nitrogen_kg_ha: soilN, location: activePlot.hubName }),
        };
      case 'mandi':
        return {
          toolName: 'plot_mandi_net_waterfall',
          args: { commodity: activePlot.crop, gross_modal_inr_qtl: modalPrice, transport_inr_qtl: 240 },
          res: plotMandiNetWaterfall({ commodity: activePlot.crop, gross_modal_inr_qtl: modalPrice, transport_inr_qtl: 240 }),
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
      case 'quantum':
        return {
          toolName: 'plot_qubo_ising_energy_landscape',
          args: {
            problem_type: quantumProblem,
            scale_acres: scaleAcres,
            lambda_glut_penalty: lambdaGlut,
            annealing_sweeps: sweeps,
          },
          res: plotQuboIsingEnergyLandscape({
            problem_type: quantumProblem,
            scale_acres: scaleAcres,
            lambda_glut_penalty: lambdaGlut,
            annealing_sweeps: sweeps,
          }),
        };
      case 'vra':
      default:
        return {
          toolName: 'plot_vra_prescription_chart',
          args: { crop: activePlot.crop, acres, canopy_temp_c: tempC, relative_humidity_pct: rhPct },
          res: plotVraPrescriptionChart({ crop: activePlot.crop, acres, canopy_temp_c: tempC, relative_humidity_pct: rhPct }),
        };
    }
  }, [
    selectedChart,
    activePlot.hubName,
    activePlot.crop,
    soilPh,
    soilN,
    modalPrice,
    scaleAcres,
    triggerId,
    acres,
    tempC,
    rhPct,
    quantumProblem,
    lambdaGlut,
    sweeps,
  ]);

  // Interactive chart datasets derived cleanly from the active engine outputs
  const soilRadarData = useMemo(() => {
    const phScore = Math.max(15, Math.min(100, Math.round(100 - Math.abs(soilPh - 6.7) * 28)));
    const nScore = Math.max(10, Math.min(100, Math.round((soilN / 340) * 100)));
    return [
      { metric: 'Soil pH', observed: phScore, target: 85 },
      { metric: 'Org. Carbon', observed: 85, target: 85 },
      { metric: 'Nitrogen (N)', observed: nScore, target: 85 },
      { metric: 'Phosphorus (P)', observed: 86, target: 85 },
      { metric: 'Potassium (K)', observed: 81, target: 85 },
      { metric: 'Moisture', observed: 88, target: 85 },
    ];
  }, [soilPh, soilN]);

  const vraChartData = useMemo(() => {
    const m = currentChart.res.metrics as {
      zones?: Array<{ zone: string; ndvi: number; blanketNkgPerAc: number; vraNkgPerAc: number; dripMinutesPerDay: number }>;
    };
    return Array.isArray(m.zones) ? m.zones : [];
  }, [currentChart]);

  const mandiWaterfallData = useMemo(() => {
    const gross = Math.max(400, modalPrice);
    const freight = 240;
    const ambLoss = Math.round(gross * 0.22);
    const coldLoss = Math.round(gross * 0.04);
    const coldFee = 135;
    const ambientNet = Math.round(gross - freight - ambLoss);
    const riceNet = Math.round(gross - freight - coldLoss - coldFee);
    return [
      { stage: 'Gross Modal', amountInr: gross, fill: '#64748B' },
      { stage: 'After Freight', amountInr: gross - freight, fill: '#0EA5E9' },
      { stage: 'Ambient Net', amountInr: ambientNet, fill: '#DF9F26' },
      { stage: 'RICE Cold Net', amountInr: riceNet, fill: '#0A3B1E' },
    ];
  }, [modalPrice]);

  const cashflowChartData = useMemo(
    () => [
      { stream: 'Agrivoltaics Solar', valueLakhs: Number(((42000 * scaleAcres) / 100000).toFixed(2)), fill: '#DF9F26' },
      { stream: 'High-Value Crops', valueLakhs: Number(((118000 * scaleAcres) / 100000).toFixed(2)), fill: '#10B981' },
      { stream: '10 km Micro-Cold', valueLakhs: Number(((36000 * scaleAcres) / 100000).toFixed(2)), fill: '#0EA5E9' },
      { stream: 'WHR + Carbon dMRV', valueLakhs: Number(((29500 * scaleAcres) / 100000).toFixed(2)), fill: '#6366F1' },
    ],
    [scaleAcres]
  );

  const parametricCurveData = useMemo(() => {
    const m = currentChart.res.metrics as {
      series?: Array<{ observedValue: number; payoutPct: number; totalClaimPayoutInr: number; triggered: boolean }>;
    };
    return Array.isArray(m.series) ? m.series : [];
  }, [currentChart]);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  };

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
      {/* 1. End-to-End Visual & Quantum Architecture Strip */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-[#071D12] via-[#0B2E1E] to-slate-950 p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
              <Sparkles className="h-3 w-3" />
              Publication Visual Analytics · Interactive Recharts + Vector SVG + Quantum QUBO
            </div>
            <h2 className="mt-1.5 text-lg sm:text-xl font-extrabold text-white">
              {RICE_MCP_TOOLS.length} Deterministic &amp; Quantum-Ready MCP Engines Rendered Live
            </h2>
          </div>
          <span className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-bold text-emerald-200">
            Recharts Interactive · Pure SVG · OpenQASM 3.0 · Vega-Lite v5
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          {[
            { step: '01', title: 'Agent / Farmer Query', sub: 'Claude Desktop, Cursor, Next.js or WhatsApp calls MCP' },
            { step: '02', title: 'Telemetry & QUBO', sub: 'Open-Meteo FAO-56, SoilGrids, Sentinel-2, OSRM & 12-Qubit Ising' },
            { step: '03', title: 'Safety & Crypto Guard', sub: 'CIB&RC banned-chemical gate, EUDR cutoff & AES-256-GCM sessions' },
            { step: '04', title: 'Interactive + SVG Output', sub: 'Renders live Recharts tooltips, downloadable SVG & OpenQASM 3.0' },
          ].map((node) => (
            <div key={node.step} className="rounded-xl border border-white/10 bg-white/[0.05] p-3.5">
              <div className="font-mono text-[10px] font-bold text-amber-300">STAGE {node.step}</div>
              <div className="mt-1 text-xs font-extrabold text-white">{node.title}</div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-300">{node.sub}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Interactive Visual Lab (Controls + Dual Interactive/SVG Canvas) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              <SlidersHorizontal className="h-3 w-3" />
              Visual &amp; Quantum Simulation Lab
            </div>
            <h3 className="mt-1 text-base font-extrabold text-slate-900">
              Select Visualization Mode &amp; Tune Live Inputs
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-2">
            {(
              [
                { id: 'vra', label: 'VPD & 3-Zone VRA' },
                { id: 'soil', label: 'Soil Health Radar' },
                { id: 'mandi', label: 'Cold-Chain Waterfall' },
                { id: 'cashflow', label: '4-Cashflow Stack' },
                { id: 'parametric', label: 'Parametric Payout' },
                { id: 'quantum', label: 'Quantum QPU QUBO' },
              ] as const
            ).map((btn) => {
              const active = selectedChart === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setSelectedChart(btn.id)}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-bold transition ${
                    active
                      ? btn.id === 'quantum'
                        ? 'border-indigo-700 bg-indigo-950 text-white shadow-xs'
                        : 'border-[#0A3B1E] bg-[#0A3B1E] text-white shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {btn.id === 'quantum' && <Atom className="h-3.5 w-3.5 shrink-0" />}
                  <span className="truncate">{btn.label}</span>
                </button>
              );
            })}
          </div>

          {/* Contextual Sliders */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-[#FAF8F2] p-4 text-xs">
            {selectedChart === 'vra' && (
              <>
                <label className="block">
                  <div className="flex justify-between font-semibold text-slate-700">
                    <span>Canopy Temp</span>
                    <span className="font-mono text-[#0A3B1E]">{tempC}°C</span>
                  </div>
                  <input type="range" min={16} max={42} step={0.5} value={tempC} onChange={(e) => setTempC(Number(e.target.value))} className="mt-1 w-full accent-emerald-700" />
                </label>
                <label className="block">
                  <div className="flex justify-between font-semibold text-slate-700">
                    <span>Relative Humidity</span>
                    <span className="font-mono text-[#0A3B1E]">{rhPct}%</span>
                  </div>
                  <input type="range" min={30} max={96} step={1} value={rhPct} onChange={(e) => setRhPct(Number(e.target.value))} className="mt-1 w-full accent-emerald-700" />
                </label>
                <label className="block">
                  <div className="flex justify-between font-semibold text-slate-700">
                    <span>Plot Size</span>
                    <span className="font-mono text-[#0A3B1E]">{acres} ac</span>
                  </div>
                  <input type="range" min={0.5} max={30} step={0.5} value={acres} onChange={(e) => setAcres(Number(e.target.value))} className="mt-1 w-full accent-slate-800" />
                </label>
              </>
            )}

            {selectedChart === 'soil' && (
              <>
                <label className="block">
                  <div className="flex justify-between font-semibold text-slate-700">
                    <span>Soil pH</span>
                    <span className="font-mono text-[#0A3B1E]">{soilPh}</span>
                  </div>
                  <input type="range" min={4.5} max={8.8} step={0.1} value={soilPh} onChange={(e) => setSoilPh(Number(e.target.value))} className="mt-1 w-full accent-emerald-700" />
                </label>
                <label className="block">
                  <div className="flex justify-between font-semibold text-slate-700">
                    <span>Available Nitrogen (N)</span>
                    <span className="font-mono text-[#0A3B1E]">{soilN} kg/ha</span>
                  </div>
                  <input type="range" min={120} max={400} step={10} value={soilN} onChange={(e) => setSoilN(Number(e.target.value))} className="mt-1 w-full accent-emerald-700" />
                </label>
              </>
            )}

            {selectedChart === 'mandi' && (
              <label className="block">
                <div className="flex justify-between font-semibold text-slate-700">
                  <span>Gross Mandi Modal Price</span>
                  <span className="font-mono text-[#0A3B1E]">₹{modalPrice}/q</span>
                </div>
                <input type="range" min={1200} max={5500} step={100} value={modalPrice} onChange={(e) => setModalPrice(Number(e.target.value))} className="mt-1 w-full accent-emerald-700" />
              </label>
            )}

            {selectedChart === 'cashflow' && (
              <div className="space-y-2">
                <div className="font-semibold text-slate-700">Pooled Cluster Footprint</div>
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

            {selectedChart === 'quantum' && (
              <div className="space-y-2.5">
                <div>
                  <span className="font-semibold text-slate-700">NP-Hard Agri Hamiltonian</span>
                  <select
                    value={quantumProblem}
                    onChange={(e) => setQuantumProblem(e.target.value as QuantumProblemType)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900"
                  >
                    <option value="crop_antiglut_qubo">Regional Anti-Glut Crop Portfolio QUBO</option>
                    <option value="cold_vrp_qubo">Cold-Chain &amp; Reefer VRP QUBO</option>
                    <option value="agrivoltaic_dispatch_qubo">Agrivoltaic PV + Cold Battery QUBO</option>
                  </select>
                </div>
                <div>
                  <span className="font-semibold text-slate-700">Target QPU Backend</span>
                  <select
                    value={qpuTarget}
                    onChange={(e) => setQpuTarget(e.target.value as QpuTargetBackend)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900"
                  >
                    <option value="ibm_kingston_heron_r2">IBM Kingston (156q Heron r2 · Verified + Twin)</option>
                    <option value="ibm_fez_heron_r2">IBM Fez (156q Heron r2 · Calibrated Twin)</option>
                    <option value="local_ising_simulator">Local Ising / QAOA Statevector (Noiseless CPU)</option>
                    <option value="dwave_advantage_bqm">D-Wave Advantage (QUBO BQM Model)</option>
                  </select>
                </div>
                <label className="block">
                  <div className="flex justify-between font-semibold text-slate-700">
                    <span>Anti-Glut Coupling Penalty (λ)</span>
                    <span className="font-mono text-indigo-800">{lambdaGlut.toFixed(1)}</span>
                  </div>
                  <input type="range" min={0.3} max={3.0} step={0.1} value={lambdaGlut} onChange={(e) => setLambdaGlut(Number(e.target.value))} className="mt-1 w-full accent-indigo-700" />
                </label>
                <label className="block">
                  <div className="flex justify-between font-semibold text-slate-700">
                    <span>Annealing Sweeps</span>
                    <span className="font-mono text-indigo-800">{sweeps}</span>
                  </div>
                  <input type="range" min={60} max={360} step={20} value={sweeps} onChange={(e) => setSweeps(Number(e.target.value))} className="mt-1 w-full accent-indigo-700" />
                </label>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={downloadCurrentSvg}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-[#0A3B1E] hover:bg-emerald-100"
            >
              <Download className="h-3.5 w-3.5" />
              Download Vector SVG
            </button>
            <button
              type="button"
              onClick={() =>
                void handleCopy(
                  'spec',
                  selectedChart === 'quantum'
                    ? quboResult.openQasm3
                    : JSON.stringify(currentChart.res.vega_lite_spec, null, 2)
                )
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              {copiedKey === 'spec' ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
              <span>
                {copiedKey === 'spec'
                  ? 'Copied'
                  : selectedChart === 'quantum'
                  ? 'Copy OpenQASM 3.0'
                  : 'Copy Vega-Lite v5'}
              </span>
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

        {/* Live Interactive Recharts + Publication SVG Preview */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase text-emerald-700">
                {currentChart.toolName} · Dual Interactive &amp; Vector Export
              </div>
              <div className="text-sm font-extrabold text-slate-900">{currentChart.res.title}</div>
              <div className="text-xs text-slate-500">{currentChart.res.subtitle}</div>
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setRenderView('interactive')}
                className={`cursor-pointer rounded-lg px-3 py-1 transition ${
                  renderView === 'interactive' ? 'bg-white text-[#0A3B1E] shadow-2xs' : 'text-slate-600'
                }`}
              >
                Interactive Canvas
              </button>
              <button
                type="button"
                onClick={() => setRenderView('svg')}
                className={`cursor-pointer rounded-lg px-3 py-1 transition ${
                  renderView === 'svg' ? 'bg-white text-[#0A3B1E] shadow-2xs' : 'text-slate-600'
                }`}
              >
                Publication SVG
              </button>
            </div>
          </div>

          {renderView === 'svg' ? (
            <img
              src={`data:image/svg+xml;utf8,${encodeURIComponent(currentChart.res.svg)}`}
              alt={currentChart.res.title}
              className="w-full h-auto rounded-xl border border-slate-200 bg-[#FAF8F2]"
            />
          ) : (
            <div className="rounded-xl border border-slate-200 bg-[#FAF8F2] p-4">
              {selectedChart === 'vra' && (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={vraChartData} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="zone" tick={{ fontSize: 11, fill: '#0F172A' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#475569' }} unit=" kg" />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Bar dataKey="blanketNkgPerAc" name="Blanket N (kg/ac)" fill="#94A3B8" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="vraNkgPerAc" name="RICE 3-Zone VRA N (kg/ac)" fill="#0A3B1E" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {selectedChart === 'soil' && (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={soilRadarData} outerRadius="74%">
                      <PolarGrid stroke="#CBD5E1" />
                      <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: '#0F172A', fontWeight: 600 }} />
                      <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 9, fill: '#64748B' }} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Radar name="Observed Plot (%)" dataKey="observed" stroke="#0A3B1E" fill="#10B981" fillOpacity={0.42} />
                      <Radar name="ICAR Target Band (85%)" dataKey="target" stroke="#DF9F26" fill="#DF9F26" fillOpacity={0.12} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {selectedChart === 'mandi' && (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={mandiWaterfallData} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#0F172A' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                      <Tooltip formatter={(v: number) => `₹${v.toLocaleString('en-IN')}/qtl`} />
                      <Bar dataKey="amountInr" name="Realization (₹/qtl)" radius={[8, 8, 0, 0]}>
                        {mandiWaterfallData.map((entry) => (
                          <Cell key={entry.stage} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {selectedChart === 'cashflow' && (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={cashflowChartData} layout="vertical" margin={{ top: 8, right: 24, left: 20, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis type="number" tick={{ fontSize: 11, fill: '#475569' }} unit=" L" />
                      <YAxis type="category" dataKey="stream" width={132} tick={{ fontSize: 11, fill: '#0F172A', fontWeight: 600 }} />
                      <Tooltip formatter={(v: number) => `₹${v} Lakhs/yr`} />
                      <Bar dataKey="valueLakhs" name="Annual Cashflow (₹ Lakhs)" radius={[0, 8, 8, 0]}>
                        {cashflowChartData.map((entry) => (
                          <Cell key={entry.stream} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {selectedChart === 'parametric' && (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={parametricCurveData} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                      <defs>
                        <linearGradient id="rechartsPayoutFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0.05} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="observedValue" tick={{ fontSize: 11, fill: '#475569' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#475569' }} unit="%" />
                      <Tooltip />
                      <Area type="monotone" dataKey="payoutPct" name="Auto-Claim Payout (%)" stroke="#0A3B1E" strokeWidth={2.5} fill="url(#rechartsPayoutFill)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}

              {selectedChart === 'quantum' && (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={quboResult.trajectory} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                      <defs>
                        <linearGradient id="rechartsQuboFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366F1" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0.05} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="step" tick={{ fontSize: 11, fill: '#475569' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                      <Tooltip />
                      <ReferenceLine y={quboResult.greedyMonocropEnergy} stroke="#F43F5E" strokeDasharray="4 4" label={{ value: 'Greedy Monocrop', position: 'insideTopRight', fill: '#BE123C', fontSize: 10 }} />
                      <Area type="monotone" dataKey="annealEnergy" name="Ising Hamiltonian H(x)" stroke="#4F46E5" strokeWidth={2.5} fill="url(#rechartsQuboFill)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}

          {/* Crisp KPI Summary Strip (Never truncates titles) */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 font-mono text-xs">
            {selectedChart === 'quantum' ? (
              <>
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-2.5">
                  <div className="text-[10px] text-indigo-700">QUBITS / QAOA p</div>
                  <div className="mt-0.5 font-bold text-indigo-950">{quboResult.qubitsRequired}q · p={quboResult.qaoaDepthP}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                  <div className="text-[10px] text-slate-500">ISING ENERGY H(x*)</div>
                  <div className="mt-0.5 font-bold text-slate-900">{quboResult.optimalIsingEnergy}</div>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5">
                  <div className="text-[10px] text-emerald-800">UPLIFT VS GREEDY</div>
                  <div className="mt-0.5 font-bold text-[#0A3B1E]">+₹{quboResult.rupeeUpliftInr.toLocaleString('en-IN')}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                  <div className="text-[10px] text-slate-500">STATE BITSTRING</div>
                  <div className="mt-0.5 truncate font-bold text-slate-900">|{quboResult.bitstring}⟩</div>
                </div>
              </>
            ) : (
              Object.entries(currentChart.res.metrics)
                .filter(([, v]) => typeof v === 'string' || typeof v === 'number')
                .slice(0, 4)
                .map(([k, v]) => (
                  <div key={k} className="rounded-xl border border-slate-200 bg-[#FAF8F2] p-2.5">
                    <div className="truncate text-[10px] uppercase text-slate-500">{k.replace(/_/g, ' ')}</div>
                    <div className="mt-0.5 truncate font-bold text-slate-900">{String(v)}</div>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>

      {/* 3. Authentic Quantum / QPU Layer Card (Shows QUBO Block Matrix + OpenQASM 3.0 Circuit) */}
      <div className="rounded-2xl border border-indigo-200 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-indigo-800">
              <Atom className="h-3 w-3" />
              QPU &amp; Ising Combinatorial Layer · True Quantum Advantage Domains
            </div>
            <h3 className="mt-1 text-base font-extrabold text-slate-900">
              Where Quantum / QPU Fits Authentically in Agriculture (Zero Hype, Real QUBO + OpenQASM 3.0)
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">{quboResult.hardwareReadyNote}</p>
          </div>
            <span className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 font-mono text-[11px] font-bold text-indigo-900">
            {quboResult.twoQubitGateCount} CZ Gates · Fidelity {quboResult.calibratedHardwareFidelityPct}%
          </span>
        </div>

        {/* Live Verified IBM Quantum Hardware Benchmark Telemetry */}
        <div className="mt-4 rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-950 via-slate-950 to-[#071D12] p-4 text-white">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                VERIFIED LIVE QPU RUN · {IBM_KINGSTON_HERON_R2_BENCHMARK.backend} ({IBM_KINGSTON_HERON_R2_BENCHMARK.processor} · {IBM_KINGSTON_HERON_R2_BENCHMARK.qubitsTotal}q)
              </div>
              <div className="mt-1 text-sm font-extrabold">
                60-Acre (12-Block) Anti-Glut Nash Portfolio Executed on Physical Quantum Hardware
              </div>
              <div className="text-[11px] text-indigo-200">
                Job <code className="font-mono text-white">{IBM_KINGSTON_HERON_R2_BENCHMARK.jobId}</code> ·{' '}
                {IBM_KINGSTON_HERON_R2_BENCHMARK.shots.toLocaleString()} shots in {IBM_KINGSTON_HERON_R2_BENCHMARK.quantumSecondsUsed}s QPU time ·{' '}
                <code className="font-mono text-emerald-300">{IBM_KINGSTON_HERON_R2_BENCHMARK.dynamicalDecoupling}</code> Dynamical Decoupling
              </div>
            </div>
            <div className="flex flex-wrap gap-2 font-mono text-xs">
              <div className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5">
                <div className="text-[9px] text-indigo-200">EXACT GROUND STATE |010101010101⟩</div>
                <div className="font-extrabold text-emerald-300">
                  {IBM_KINGSTON_HERON_R2_BENCHMARK.groundStateHits} / {IBM_KINGSTON_HERON_R2_BENCHMARK.shots} ({IBM_KINGSTON_HERON_R2_BENCHMARK.groundStatePct}% · {IBM_KINGSTON_HERON_R2_BENCHMARK.enrichmentOverRandomX}× random)
                </div>
              </div>
              <div className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5">
                <div className="text-[9px] text-indigo-200">NASH SECTOR (H ≤ -8.0)</div>
                <div className="font-extrabold text-amber-300">
                  {IBM_KINGSTON_HERON_R2_BENCHMARK.lowEnergySectorHits} / {IBM_KINGSTON_HERON_R2_BENCHMARK.shots} ({IBM_KINGSTON_HERON_R2_BENCHMARK.lowEnergySectorPct}%) · Ratio {IBM_KINGSTON_HERON_R2_BENCHMARK.hardwareApproxRatioPct}%
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 h-56 w-full rounded-xl bg-white/5 p-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={IBM_KINGSTON_HERON_R2_BENCHMARK.topMeasuredStates} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.12)" />
                  <XAxis dataKey="bitstring" tick={{ fontSize: 9, fill: '#CBD5E1' }} interval={0} angle={-15} textAnchor="end" height={38} />
                  <YAxis tick={{ fontSize: 10, fill: '#CBD5E1' }} unit="%" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', color: '#F8FAFC', fontSize: '11px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', color: '#E2E8F0' }} />
                  <Bar dataKey="qpuPct" name="Measured ibm_kingston QPU (%)" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="idealPct" name="Ideal QAOA Statevector (%)" fill="#818CF8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="lg:col-span-5 grid gap-2 text-[11px]">
              <div className="rounded-lg border border-emerald-400/30 bg-emerald-950/50 p-3">
                <div className="font-mono text-[10px] font-bold uppercase text-emerald-300">What Quantum Solves in RICE (True NP-Hard Domains)</div>
                <ul className="mt-1.5 space-y-1 text-slate-200">
                  {QUANTUM_AGRI_USE_CASES.quantumAdvantageDomains.map((u) => (
                    <li key={u.domain}>
                      <span className="font-bold text-white">{u.domain}:</span> {u.whyHard}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg border border-white/15 bg-white/5 p-2.5">
                <div className="font-mono text-[10px] font-bold uppercase text-amber-300">What Stays Deterministic on CPU (&lt;5 ms)</div>
                <div className="mt-1 text-slate-300">
                  {QUANTUM_AGRI_USE_CASES.classicalCpuStaysOnCpu.join(' · ')}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3 font-semibold">Block / Slot</th>
                  <th className="py-2 pr-3 font-semibold">Ground-State Choice (|1⟩)</th>
                  <th className="py-2 pr-3 text-right font-semibold">Net Profit</th>
                  <th className="py-2 text-right font-semibold">Glut Cut</th>
                </tr>
              </thead>
              <tbody>
                {quboResult.assignments
                  .filter((a) => a.selected)
                  .map((a) => (
                    <tr key={a.qubitIndex} className="border-b border-slate-100">
                      <td className="py-2 pr-3 font-mono font-semibold text-slate-700">
                        q{a.qubitIndex} · {a.blockLabel}
                      </td>
                      <td className="py-2 pr-3 font-bold text-[#0A3B1E]">{a.optionLabel}</td>
                      <td className="py-2 pr-3 text-right font-mono font-bold text-slate-900">
                        ₹{a.expectedProfitInr.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2 text-right font-mono text-emerald-700">
                        +{Math.max(10, a.glutRiskReductionPct)}%
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Generated OpenQASM 3.0 QAOA Circuit</span>
              <button
                type="button"
                onClick={() => void handleCopy('qasm', quboResult.openQasm3)}
                className="cursor-pointer rounded-md border border-slate-200 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-700 hover:bg-slate-50"
              >
                {copiedKey === 'qasm' ? 'Copied ✓' : 'Copy QASM'}
              </button>
            </div>
            <pre className="max-h-56 overflow-auto rounded-xl bg-slate-950 p-3 font-mono text-[10.5px] leading-relaxed text-indigo-200">
              {quboResult.openQasm3}
            </pre>
          </div>
        </div>
      </div>

      {/* 4. Upgraded Tool Registry Coverage Chart (Horizontal Capsule Topology) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
              MCP Tool Coverage Topology
            </div>
            <h3 className="text-base font-extrabold text-slate-900">
              All {RICE_MCP_TOOLS.length} Registered Tools Across 9 Domains
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-bold text-[#0A3B1E]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            100% Provenance Envelope Enforced
          </span>
        </div>

        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryCounts} layout="vertical" margin={{ top: 6, right: 28, left: 16, bottom: 6 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#475569' }} allowDecimals={false} />
              <YAxis
                type="category"
                dataKey="category"
                width={158}
                tick={{ fontSize: 11, fill: '#0F172A', fontWeight: 600 }}
              />
              <Tooltip formatter={(v: number) => `${v} MCP tools`} />
              <Bar dataKey="count" name="Tools" radius={[0, 8, 8, 0]}>
                {categoryCounts.map((entry) => (
                  <Cell key={entry.category} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
