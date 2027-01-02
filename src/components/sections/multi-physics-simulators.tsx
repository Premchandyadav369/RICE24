'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowUpRight,
  Cpu,
  Droplets,
  Layers,
  Leaf,
  Snowflake,
  Sprout,
  Terminal,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useRiceOs } from '@/context/rice-os-context';
import {
  simulateColdChainThermal,
  simulateDripHydraulicsSolar,
  simulateMandiArbitrageMonteCarlo,
  simulateRegenerativeTransition,
  simulateRegionalValueChainRupee,
  simulateSoilCarbonMonteCarlo,
  type CarbonMonteCarloResult,
  type ColdChainThermalResult,
  type DripHydraulicsSolarResult,
  type MandiArbitrageMonteCarloResult,
  type RegenerativeTransitionResult,
  type RegionalValueChainRupeeResult,
} from '@/lib/rice-simulations-engine';

type SimTab = 'thermal' | 'hydraulics' | 'carbon' | 'mandi' | 'soil' | 'valuechain';

export function MultiPhysicsSimulators() {
  const { activePlot } = useRiceOs();
  const [tab, setTab] = useState<SimTab>('thermal');
  const [showRpc, setShowRpc] = useState(false);

  // Interactive parameters seeded from active global farm plot
  const [lotQuintals, setLotQuintals] = useState(Math.round((activePlot.acres || 2.4) * 35));
  const [fieldTempC, setFieldTempC] = useState(36);
  const [solarArrayKwp, setSolarArrayKwp] = useState(12);
  const [borewellDepthM, setBorewellDepthM] = useState(32);
  const [waterTdsPpm, setWaterTdsPpm] = useState(680);
  const [carbonAcres, setCarbonAcres] = useState(Math.max(10, Math.round((activePlot.acres || 2.4) * 5)));
  const [practiceTier, setPracticeTier] = useState<'agrivoltaics_zero_till' | 'bio_npk_mulch'>('agrivoltaics_zero_till');
  const [volatilityPct, setVolatilityPct] = useState(24);
  const [bioNpkPct, setBioNpkPct] = useState(85);
  const [coldAccessPct, setColdAccessPct] = useState(92);

  const [thermal, setThermal] = useState<ColdChainThermalResult>(() =>
    simulateColdChainThermal({ crop: activePlot.crop, lotQuintals: Math.round((activePlot.acres || 2.4) * 35) })
  );
  const [hydraulics, setHydraulics] = useState<DripHydraulicsSolarResult>(() =>
    simulateDripHydraulicsSolar({ acres: activePlot.acres || 2.4 })
  );
  const [carbon, setCarbon] = useState<CarbonMonteCarloResult>(() =>
    simulateSoilCarbonMonteCarlo({ acres: Math.max(10, Math.round((activePlot.acres || 2.4) * 5)) })
  );
  const [mandi, setMandi] = useState<MandiArbitrageMonteCarloResult>(() =>
    simulateMandiArbitrageMonteCarlo({
      crop: activePlot.crop,
      lotQuintals: Math.round((activePlot.acres || 2.4) * 35),
      spotPricePerQ: activePlot.modalPricePerQ || 2450,
    })
  );
  const [soilRegen, setSoilRegen] = useState<RegenerativeTransitionResult>(() =>
    simulateRegenerativeTransition({
      hubName: activePlot.hubName,
      state: activePlot.state,
      crop: activePlot.crop,
      soilPh: activePlot.soilPh,
    })
  );
  const [valueChain, setValueChain] = useState<RegionalValueChainRupeeResult>(() =>
    simulateRegionalValueChainRupee({
      hubName: activePlot.hubName,
      crop: activePlot.crop,
      modalPricePerQ: activePlot.modalPricePerQ,
    })
  );

  // Sync live plot switches cleanly
  useEffect(() => {
    setLotQuintals(Math.round((activePlot.acres || 2.4) * 35));
    setCarbonAcres(Math.max(10, Math.round((activePlot.acres || 2.4) * 5)));
  }, [activePlot.hubId, activePlot.acres]);

  // Execute active simulator live via /api/simulations/run
  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const payload =
        tab === 'thermal'
          ? {
              tool: 'simulate_cold_chain_thermal',
              args: { crop: activePlot.crop, lotQuintals, fieldTempC, solarArrayKwp },
            }
          : tab === 'hydraulics'
          ? {
              tool: 'simulate_drip_hydraulics_solar',
              args: { acres: activePlot.acres || 2.4, borewellDepthM, waterTdsPpm },
            }
          : tab === 'carbon'
          ? {
              tool: 'simulate_soil_carbon_monte_carlo',
              args: { acres: carbonAcres, practiceTier },
            }
          : tab === 'mandi'
          ? {
              tool: 'simulate_mandi_arbitrage_monte_carlo',
              args: {
                crop: activePlot.crop,
                lotQuintals,
                spotPricePerQ: activePlot.modalPricePerQ || 2450,
                volatilityPct,
              },
            }
          : tab === 'soil'
          ? {
              tool: 'simulate_regenerative_soil_transition',
              args: {
                hubName: activePlot.hubName,
                state: activePlot.state,
                crop: activePlot.crop,
                soilPh: activePlot.soilPh,
                bioNpkPct,
                dripAdoptionPct: coldAccessPct,
              },
            }
          : {
              tool: 'simulate_regional_value_chain_rupee',
              args: {
                hubName: activePlot.hubName,
                crop: activePlot.crop,
                modalPricePerQ: activePlot.modalPricePerQ,
                coldAccessPct,
              },
            };

      try {
        const res = await fetch('/api/simulations/run', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok || cancelled) return;
        const json = await res.json();
        if (cancelled || !json?.ok) return;
        if (tab === 'thermal') setThermal(json.result);
        if (tab === 'hydraulics') setHydraulics(json.result);
        if (tab === 'carbon') setCarbon(json.result);
        if (tab === 'mandi') setMandi(json.result);
        if (tab === 'soil') setSoilRegen(json.result);
        if (tab === 'valuechain') setValueChain(json.result);
      } catch {
        // Fallback already rendered synchronously
      }
    };
    const timer = setTimeout(() => {
      void run();
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    tab,
    activePlot.hubName,
    activePlot.state,
    activePlot.soilPh,
    activePlot.crop,
    activePlot.acres,
    activePlot.modalPricePerQ,
    lotQuintals,
    fieldTempC,
    solarArrayKwp,
    borewellDepthM,
    waterTdsPpm,
    carbonAcres,
    practiceTier,
    volatilityPct,
    bioNpkPct,
    coldAccessPct,
  ]);

  const activeRpcTool =
    tab === 'thermal'
      ? 'simulate_cold_chain_thermal'
      : tab === 'hydraulics'
      ? 'simulate_drip_hydraulics_solar'
      : tab === 'carbon'
      ? 'simulate_soil_carbon_monte_carlo'
      : tab === 'mandi'
      ? 'simulate_mandi_arbitrage_monte_carlo'
      : tab === 'soil'
      ? 'simulate_regenerative_soil_transition'
      : 'simulate_regional_value_chain_rupee';

  const activeOutput =
    tab === 'thermal'
      ? thermal
      : tab === 'hydraulics'
      ? hydraulics
      : tab === 'carbon'
      ? carbon
      : tab === 'mandi'
      ? mandi
      : tab === 'soil'
      ? soilRegen
      : valueChain;

  return (
    <div className="min-w-0 space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 lg:flex-row lg:items-center">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A3B1E]">
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            <span>6 Live Engineering &amp; Stochastic Monte Carlo Simulators · MCP Wired</span>
          </div>
          <h3 className="mt-2 text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
            Multi-Physics &amp; Regional Bio-Economic Lab ({activePlot.hubName} · {activePlot.crop})
          </h3>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Test solar cold-room pulldown, Hazen-Williams drip hydraulics, Verra VM0042 carbon confidence bands, and 200-path stochastic mandi price release — every engine runs identically inside <code className="font-mono text-[11px] font-semibold text-[#0A3B1E]">rice-mcp</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowRpc((s) => !s)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] font-bold text-slate-800 hover:bg-slate-100"
          >
            <Terminal className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
            <span>{showRpc ? 'Hide MCP JSON' : 'Inspect MCP Payload'}</span>
          </button>
          <Link
            href="/mcp"
            className="inline-flex items-center gap-1 rounded-xl bg-[#0A3B1E] px-3.5 py-2 font-mono text-[11px] font-bold text-white hover:bg-[#082d17]"
          >
            <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open MCP Studio (70)</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* 6 Simulator Tabs */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { id: 'thermal' as SimTab, label: '1. Cold Thermal', icon: Snowflake },
          { id: 'hydraulics' as SimTab, label: '2. Drip TDH', icon: Droplets },
          { id: 'carbon' as SimTab, label: '3. Carbon MC', icon: Leaf },
          { id: 'mandi' as SimTab, label: '4. Mandi Frontier', icon: TrendingUp },
          { id: 'soil' as SimTab, label: '5. Soil Biology', icon: Sprout },
          { id: 'valuechain' as SimTab, label: '6. Value Chain', icon: Layers },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                active
                  ? 'border-[#0A3B1E] bg-[#0A3B1E] text-white shadow-xs'
                  : 'border-slate-200 bg-[#FAF8F2] text-slate-700 hover:bg-emerald-50/70'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {showRpc && (
        <div className="min-w-0 rounded-2xl border border-slate-800 bg-slate-950 p-4 font-mono text-[11px] text-emerald-100">
          <div className="mb-1.5 text-[10px] font-bold uppercase text-amber-300">
            POST /api/rice-mcp/rpc · {`{ "method": "tools/call", "params": { "name": "${activeRpcTool}" } }`}
          </div>
          <pre className="max-h-52 w-full max-w-full overflow-x-auto whitespace-pre-wrap break-all text-[10.5px] leading-relaxed">
            {JSON.stringify(activeOutput, null, 2)}
          </pre>
        </div>
      )}

      {/* TAB 1: COLD-ROOM THERMAL & PCM SIMULATION */}
      {tab === 'thermal' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-[#FAF8F2] p-4 lg:col-span-5">
            <label className="block text-xs">
              <div className="flex justify-between font-semibold text-slate-800">
                <span>Harvest Batch Lot (Quintals)</span>
                <span className="font-mono text-[#0A3B1E]">{lotQuintals} q ({thermal.massKg} kg)</span>
              </div>
              <input
                type="range"
                min={10}
                max={300}
                step={5}
                value={lotQuintals}
                onChange={(e) => setLotQuintals(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0A3B1E]"
              />
            </label>

            <label className="block text-xs">
              <div className="flex justify-between font-semibold text-slate-800">
                <span>Field Picking Temperature</span>
                <span className="font-mono text-amber-800">{fieldTempC}°C → Target {thermal.targetTempC}°C</span>
              </div>
              <input
                type="range"
                min={24}
                max={45}
                step={1}
                value={fieldTempC}
                onChange={(e) => setFieldTempC(Number(e.target.value))}
                className="mt-1.5 w-full accent-amber-600"
              />
            </label>

            <label className="block text-xs">
              <div className="flex justify-between font-semibold text-slate-800">
                <span>Solar Roof Array Capacity</span>
                <span className="font-mono text-sky-800">{solarArrayKwp} kWp PV</span>
              </div>
              <input
                type="range"
                min={5}
                max={30}
                step={1}
                value={solarArrayKwp}
                onChange={(e) => setSolarArrayKwp(Number(e.target.value))}
                className="mt-1.5 w-full accent-sky-700"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="font-mono text-[10px] uppercase text-slate-500">Pull-Down Time</div>
                <div className="mt-1 font-mono text-lg font-bold text-[#0A3B1E]">{thermal.pulldownHours} hrs</div>
                <div className="text-[10.5px] text-slate-600">{thermal.totalThermalLoadKwh} kWh thermal load</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="font-mono text-[10px] uppercase text-slate-500">PCM Blackout Hold</div>
                <div className="mt-1 font-mono text-lg font-bold text-sky-800">{thermal.pcmHoldoverHours} hrs</div>
                <div className="text-[10.5px] text-slate-600">Grid-off thermal buffer</div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 col-span-2">
                <div className="font-mono text-[10px] font-bold uppercase text-emerald-900">Arrhenius Q10 Shelf-Life Impact</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-[#0A3B1E]">
                  {thermal.shelfLifeMultiplier}x Shelf Life · Spoilage {thermal.ambientSpoilagePct}% → {thermal.coldRoomSpoilagePct}%
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-7">
            <div className="mb-2 font-mono text-[10px] font-bold uppercase text-slate-500">
              24-Hour Produce Core Pull-Down &amp; Ambient Heat Curve (°C)
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={thermal.hourlyCurve} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="hour" tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}h`} />
                  <YAxis tick={{ fontSize: 11 }} unit="°C" />
                  <Tooltip />
                  <Line type="monotone" dataKey="ambientTempC" name="Ambient (°C)" stroke="#d97706" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="coreTempC" name="Cold Core (°C)" stroke="#0284c7" strokeWidth={2.8} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DRIP HYDRAULICS & SOLAR PUMP SIZING */}
      {tab === 'hydraulics' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-[#FAF8F2] p-4 lg:col-span-5">
            <label className="block text-xs">
              <div className="flex justify-between font-semibold text-slate-800">
                <span>Borewell Dynamic Water Depth (m)</span>
                <span className="font-mono text-[#0A3B1E]">{borewellDepthM} m (TDH {hydraulics.totalDynamicHeadM}m)</span>
              </div>
              <input
                type="range"
                min={10}
                max={120}
                step={2}
                value={borewellDepthM}
                onChange={(e) => setBorewellDepthM(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0A3B1E]"
              />
            </label>

            <label className="block text-xs">
              <div className="flex justify-between font-semibold text-slate-800">
                <span>RWSOne Water Salinity (TDS ppm)</span>
                <span className="font-mono text-amber-800">{waterTdsPpm} ppm ({hydraulics.cloggingRisk})</span>
              </div>
              <input
                type="range"
                min={200}
                max={2400}
                step={40}
                value={waterTdsPpm}
                onChange={(e) => setWaterTdsPpm(Number(e.target.value))}
                className="mt-1.5 w-full accent-amber-600"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="font-mono text-[10px] uppercase text-slate-500">Solar Pump / PV</div>
                <div className="mt-1 font-mono text-lg font-bold text-[#0A3B1E]">
                  {hydraulics.recommendedSolarPumpHp} HP · {hydraulics.recommendedPvKwp} kWp
                </div>
                <div className="text-[10.5px] text-slate-600">{hydraulics.flowRateLph.toLocaleString('en-IN')} LPH flow</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="font-mono text-[10px] uppercase text-slate-500">Uniformity (EU)</div>
                <div className="mt-1 font-mono text-lg font-bold text-sky-800">{hydraulics.emissionUniformityPct}%</div>
                <div className="text-[10.5px] text-slate-600">Acid flush every {hydraulics.acidFlushScheduleDays}d</div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 col-span-2">
                <div className="font-mono text-[10px] font-bold uppercase text-emerald-900">Seasonal Diesel Fuel Avoided</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-[#0A3B1E]">
                  ₹{hydraulics.dieselSavedPerSeasonInr.toLocaleString('en-IN')} / season saved via DC Solar Drive
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-7">
            <div className="mb-2 font-mono text-[10px] font-bold uppercase text-slate-500">
              16mm Lateral Pressure Drop Along Row Run (Bar · Hazen-Williams Friction {hydraulics.frictionLossM}m)
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={hydraulics.lateralPressureProfile} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="distanceM" tick={{ fontSize: 11 }} unit="m" />
                  <YAxis domain={[0.4, 1.5]} tick={{ fontSize: 11 }} unit=" bar" />
                  <Tooltip />
                  <Line type="monotone" dataKey="pressureBar" name="Line Pressure (Bar)" stroke="#0A3B1E" strokeWidth={2.8} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: VERRA VM0042 CARBON MONTE CARLO */}
      {tab === 'carbon' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-[#FAF8F2] p-4 lg:col-span-5">
            <label className="block text-xs">
              <div className="flex justify-between font-semibold text-slate-800">
                <span>Cluster Enrolled Acreage</span>
                <span className="font-mono text-[#0A3B1E]">{carbonAcres} acres</span>
              </div>
              <input
                type="range"
                min={5}
                max={600}
                step={5}
                value={carbonAcres}
                onChange={(e) => setCarbonAcres(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0A3B1E]"
              />
            </label>

            <label className="block text-xs">
              <span className="font-semibold text-slate-800">Practice Methodology</span>
              <select
                value={practiceTier}
                onChange={(e) => setPracticeTier(e.target.value as 'agrivoltaics_zero_till' | 'bio_npk_mulch')}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
              >
                <option value="agrivoltaics_zero_till">Agrivoltaics Shade + Zero-Till + Bio-NPK</option>
                <option value="bio_npk_mulch">Bio-NPK + Residue Mulching Only</option>
              </select>
            </label>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="font-mono text-[10px] uppercase text-slate-500">P50 Credits / Yr</div>
                <div className="mt-1 font-mono text-lg font-bold text-[#0A3B1E]">{carbon.p50NetTco2Yr} tCO₂e</div>
                <div className="text-[10.5px] text-slate-600">After {carbon.verraBufferPct}% Verra buffer</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="font-mono text-[10px] uppercase text-slate-500">5-Yr Net Payout</div>
                <div className="mt-1 font-mono text-lg font-bold text-amber-800">
                  ₹{carbon.fiveYearNetPayoutInr.toLocaleString('en-IN')}
                </div>
                <div className="text-[10.5px] text-slate-600">@ ${carbon.carbonPriceUsdPerTonne}/tCO₂e</div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 col-span-2">
                <div className="font-mono text-[10px] font-bold uppercase text-emerald-900">120-Run Confidence Band (Yr 1)</div>
                <div className="mt-0.5 font-mono text-xs font-bold text-[#0A3B1E]">
                  P10 Conservative: {carbon.p10NetTco2Yr} t · P50 Median: {carbon.p50NetTco2Yr} t · P90 Upside: {carbon.p90NetTco2Yr} t
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-7">
            <div className="mb-2 font-mono text-[10px] font-bold uppercase text-slate-500">
              5-Year Cumulative Net Sequestered Carbon (P10 / P50 / P90 tCO₂e · VM0042)
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={carbon.yearlyTrajectory} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} unit="t" />
                  <Tooltip />
                  <Area type="monotone" dataKey="p90" name="P90 Upside (t)" stroke="#0284c7" fill="#bae6fd" fillOpacity={0.35} />
                  <Area type="monotone" dataKey="p50" name="P50 Median (t)" stroke="#0A3B1E" fill="#86efac" fillOpacity={0.5} strokeWidth={2.5} />
                  <Area type="monotone" dataKey="p10" name="P10 Floor (t)" stroke="#d97706" fill="#fde68a" fillOpacity={0.35} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: 200-PATH MANDI PRICE & COLD-HOLD ARBITRAGE FRONTIER */}
      {tab === 'mandi' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-[#FAF8F2] p-4 lg:col-span-5">
            <label className="block text-xs">
              <div className="flex justify-between font-semibold text-slate-800">
                <span>Annualized Harvest Volatility</span>
                <span className="font-mono text-amber-800">{volatilityPct}% σ</span>
              </div>
              <input
                type="range"
                min={8}
                max={55}
                step={2}
                value={volatilityPct}
                onChange={(e) => setVolatilityPct(Number(e.target.value))}
                className="mt-1.5 w-full accent-amber-600"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="font-mono text-[10px] uppercase text-slate-500">Day 0 Spot Exit</div>
                <div className="mt-1 font-mono text-base font-bold text-slate-700">
                  ₹{mandi.spotNetDay0Inr.toLocaleString('en-IN')}
                </div>
                <div className="text-[10.5px] text-slate-500">No storage hold</div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                <div className="font-mono text-[10px] uppercase text-emerald-900">Best Day {mandi.optimalHoldDay} Cold Hold</div>
                <div className="mt-1 font-mono text-base font-bold text-[#0A3B1E]">
                  ₹{mandi.expectedBestColdHoldNetInr.toLocaleString('en-IN')}
                </div>
                <div className="text-[10.5px] text-emerald-800">B2B Collar: ₹{mandi.collarProtectedNetInr.toLocaleString('en-IN')}</div>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 col-span-2">
                <div className="font-mono text-[10px] font-bold uppercase text-amber-900">200-Path VaR 95% &amp; Action Signal</div>
                <p className="mt-1 text-[11px] leading-snug text-slate-800">
                  <strong>VaR95 Worst Case:</strong> ₹{mandi.var95DownsideColdNetInr.toLocaleString('en-IN')} · {mandi.recommendedAction}
                </p>
              </div>
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-7">
            <div className="mb-2 font-mono text-[10px] font-bold uppercase text-slate-500">
              30-Day Cold-Hold Expected Net Payoff vs. Uncooled Ambient Decay (₹)
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mandi.horizonCurve} margin={{ top: 8, right: 12, left: 6, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} tickFormatter={(d) => `D${d}`} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                  <Tooltip formatter={(val: number) => `₹${Math.round(val).toLocaleString('en-IN')}`} />
                  <Line type="monotone" dataKey="coldHoldNetInr" name="10km Solar Cold Hold (₹)" stroke="#0A3B1E" strokeWidth={2.8} dot={false} />
                  <Line type="monotone" dataKey="spotDecliningNetInr" name="Uncooled Ambient Rot (₹)" stroke="#e11d48" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: 4-YR REGENERATIVE SOIL BIOLOGY RADAR */}
      {tab === 'soil' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-[#FAF8F2] p-4 lg:col-span-5">
            <label className="block text-xs">
              <div className="flex justify-between font-semibold text-slate-800">
                <span>Bio-NPK &amp; Mulch Transition Target</span>
                <span className="font-mono text-[#0A3B1E]">{bioNpkPct}%</span>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                step={5}
                value={bioNpkPct}
                onChange={(e) => setBioNpkPct(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0A3B1E]"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="font-mono text-[10px] uppercase text-slate-500">Yr 4 Soil OC</div>
                <div className="mt-1 font-mono text-lg font-bold text-[#0A3B1E]">
                  {soilRegen.initialSocPct}% → {soilRegen.targetSocYr4Pct}%
                </div>
                <div className="text-[10.5px] text-slate-600">{soilRegen.state} pH {soilRegen.soilPh}</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="font-mono text-[10px] uppercase text-slate-500">Yr 4 Profit / Chem</div>
                <div className="mt-1 font-mono text-lg font-bold text-sky-800">
                  {soilRegen.year4ProfitIndex} idx · {soilRegen.year4ChemicalPct}% chem
                </div>
                <div className="text-[10.5px] text-slate-600">vs 100 baseline</div>
              </div>
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-7">
            <div className="mb-2 font-mono text-[10px] font-bold uppercase text-slate-500">
              Albrecht &amp; Ingham Soil Biology Index (Conventional vs RICE Biological Soil · 0–100)
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={soilRegen.soilBiologyRadar} cx="50%" cy="52%" outerRadius="65%">
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10.5 }} />
                  <PolarRadiusAxis angle={54} domain={[0, 100]} tickCount={4} tick={{ fontSize: 9 }} />
                  <Tooltip />
                  <Radar name="Conventional" dataKey="conventional" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.25} />
                  <Radar name="RICE Bio-Soil" dataKey="riceBio" stroke="#0A3B1E" fill="#10b981" fillOpacity={0.35} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: REGIONAL VALUE-CHAIN RUPEE & CIPHET COLD-HOLD */}
      {tab === 'valuechain' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-[#FAF8F2] p-4 lg:col-span-5">
            <label className="block text-xs">
              <div className="flex justify-between font-semibold text-slate-800">
                <span>Cluster Solar Cold &amp; Direct T+0 Coverage</span>
                <span className="font-mono text-[#0A3B1E]">{coldAccessPct}%</span>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                step={5}
                value={coldAccessPct}
                onChange={(e) => setColdAccessPct(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0A3B1E]"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="font-mono text-[10px] uppercase text-slate-500">Consumer ₹100 Share</div>
                <div className="mt-1 font-mono text-lg font-bold text-[#0A3B1E]">
                  {valueChain.traditionalFarmerSharePct}% → {valueChain.riceFarmerSharePct}%
                </div>
                <div className="text-[10.5px] text-slate-600">{valueChain.categoryLabel}</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="font-mono text-[10px] uppercase text-slate-500">Realization Lift</div>
                <div className="mt-1 font-mono text-lg font-bold text-amber-800">
                  ₹{valueChain.farmgateBeforePerQ.toLocaleString('en-IN')} → ₹{valueChain.riceDirectNetPerQ.toLocaleString('en-IN')}/q
                </div>
                <div className="text-[10.5px] text-slate-600">Net after losses</div>
              </div>
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-7">
            <div className="mb-2 font-mono text-[10px] font-bold uppercase text-slate-500">
              ₹100 Consumer Rupee Split: Traditional Chain vs RICE Direct Loop (%)
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={valueChain.valueChainSplit} layout="vertical" margin={{ top: 10, right: 16, left: 20, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="channel" tick={{ fontSize: 11 }} width={110} />
                  <Tooltip formatter={(v: number) => `${v}%`} />
                  <Bar dataKey="farmerShare" name="Farmer Net Share %" stackId="a" fill="#0F5132" />
                  <Bar dataKey="logistics" name="Cold & Logistics %" stackId="a" fill="#0284C7" />
                  <Bar dataKey="middlemen" name="Intermediary %" stackId="a" fill="#D97706" />
                  <Bar dataKey="spoilageLoss" name="Spoilage Waste %" stackId="a" fill="#DC2626" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
