'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  Landmark,
  ShieldCheck,
  ThermometerSun,
} from 'lucide-react';

interface GlobalProgramProfile {
  id: string;
  name: string;
  region: string;
  authority: string;
  fundingType: string;
  maxAward: string;
  acceptanceTier: string;
  fitScore: number;
  alignedSectors: string[];
  whyRiceWins: string[];
  evaluatorAsk: string[];
  qatarOrLocalPilotPlan: string;
  applyUrl: string;
  f6sCopySummary: string;
}

interface AridSimulation {
  ambientTempC: number;
  hectares: number;
  openFieldEvapLossPct: number;
  agrivoltaicShadeEvapCutPct: number;
  solarKwDeployed: number;
  annualSolarMwh: number;
  spoilageSavedTonnes: number;
  waterSavedCubicMeters: number;
  importValueReplacedUsd: number;
}

export function GlobalProgramsStudio() {
  const [programs, setPrograms] = useState<GlobalProgramProfile[]>([]);
  const [selectedId, setSelectedId] = useState<string>('startup-qatar-start');
  const [stage, setStage] = useState<'START_MVP' | 'GROW_SCALE'>('START_MVP');
  const [ambientTempC, setAmbientTempC] = useState<number>(45);
  const [hectares, setHectares] = useState<number>(50);
  const [activeProgram, setActiveProgram] = useState<GlobalProgramProfile | null>(null);
  const [recommendedTrack, setRecommendedTrack] = useState<string>('START Track (Up to $1.1M)');
  const [aridSim, setAridSimulation] = useState<AridSimulation | null>(null);
  const [copiedApp, setCopiedApp] = useState<boolean>(false);

  const loadPrograms = useCallback(async () => {
    try {
      const r = await fetch('/api/programs/readiness');
      if (!r.ok) return;
      const d = await r.json();
      if (Array.isArray(d.programs)) setPrograms(d.programs);
    } catch {
      // ignore
    }
  }, []);

  const evaluateProgram = useCallback(async () => {
    try {
      const res = await fetch('/api/programs/readiness', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          programId: selectedId,
          stage,
          ambientTempC,
          hectares,
        }),
      });
      if (!res.ok) return;
      const json = await res.json();
      if (json.program) setActiveProgram(json.program);
      if (json.recommendedTrack) setRecommendedTrack(json.recommendedTrack);
      if (json.aridFoodSecuritySimulation) setAridSimulation(json.aridFoodSecuritySimulation);
    } catch {
      // ignore
    }
  }, [selectedId, stage, ambientTempC, hectares]);

  useEffect(() => {
    void loadPrograms();
  }, [loadPrograms]);

  useEffect(() => {
    void evaluateProgram();
  }, [evaluateProgram]);

  const handleCopyApplication = () => {
    if (!activeProgram || typeof navigator === 'undefined' || !navigator.clipboard) return;
    const text = `PROGRAM: ${activeProgram.name} (${recommendedTrack})\nSECTORS: ${activeProgram.alignedSectors.join(', ')}\n\nEXECUTIVE SUMMARY:\n${activeProgram.f6sCopySummary}\n\nLOCAL DEPLOYMENT PLAN:\n${activeProgram.qatarOrLocalPilotPlan}\n\nLIVE PRODUCTION LINKS:\n- Platform: https://rice-24.vercel.app\n- Investor Data Room: https://rice-24.vercel.app/investors\n- Live AI MCP (43 Tools, 13/13 AgriBench): https://rice-24.vercel.app/mcp\n- 6-Reality Farm Twin: https://rice-24.vercel.app/digital-twin`;
    void navigator.clipboard.writeText(text);
    setCopiedApp(true);
    setTimeout(() => setCopiedApp(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Banner: Startup Qatar QDB + Highest-Acceptance Global Sovereign Grants */}
      <div className="rounded-3xl border border-amber-200 bg-gradient-to-br from-slate-950 via-[#0A2218] to-amber-950/60 p-5 sm:p-7 text-white">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-white/10 pb-4">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-amber-400/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
              <Globe className="h-3.5 w-3.5" />
              SOVEREIGN GRANTS, ACCELERATORS &amp; FOOD-SECURITY PROGRAMS (GCC · APAC · EU · INDIA · US)
            </div>
            <h3 className="mt-2.5 text-xl sm:text-2xl font-extrabold text-white">
              Startup Qatar ($1.1M–$5.5M) &amp; Highest-Acceptance Global Programs Hub
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-300">
              Live sector mapping, arid-climate food security proof simulator (45°C+ Gulf / Arid zones), QDB/F6S rubric alignment &amp; instant copyable submission dossiers across 7 premier global ecosystems.
            </p>
          </div>
          {activeProgram && (
            <div className="shrink-0 rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-3 text-right">
              <div className="font-mono text-[10px] uppercase text-emerald-300">Rubric Fit Score</div>
              <div className="font-mono text-3xl font-extrabold text-white">{activeProgram.fitScore} / 100</div>
              <div className="font-mono text-[10px] text-amber-300">{activeProgram.acceptanceTier}</div>
            </div>
          )}
        </div>

        {/* Program Selector Matrix */}
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {programs.map((prog) => {
            const active = prog.id === selectedId;
            return (
              <button
                key={prog.id}
                type="button"
                onClick={() => setSelectedId(prog.id)}
                className={`rounded-2xl border p-3.5 text-left transition ${
                  active
                    ? 'border-amber-400 bg-white text-slate-950 shadow-md'
                    : 'border-white/15 bg-white/5 text-white hover:bg-white/10'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className={active ? 'text-emerald-800 font-bold' : 'text-emerald-300'}>
                    {prog.fitScore}/100 Match
                  </span>
                  <span className={active ? 'text-slate-500' : 'text-slate-400'}>
                    {prog.region.split('(')[0].trim()}
                  </span>
                </div>
                <div className="mt-1.5 text-xs font-extrabold leading-snug">{prog.name}</div>
                <div className={`mt-1.5 font-mono text-[11px] font-bold ${active ? 'text-amber-700' : 'text-amber-300'}`}>
                  {prog.maxAward}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Program Deep Dive & Copyable Dossier */}
      {activeProgram && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase text-emerald-800">
                  {activeProgram.authority} • {activeProgram.fundingType}
                </div>
                <h4 className="mt-1 text-lg font-extrabold text-slate-900">{activeProgram.name}</h4>
              </div>
              <a
                href={activeProgram.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A3B1E] px-4 py-2 text-xs font-bold text-white hover:bg-[#082d17]"
              >
                Official Portal
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {activeProgram.alignedSectors.map((sec) => (
                <span
                  key={sec}
                  className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-emerald-900"
                >
                  {sec}
                </span>
              ))}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Why RICE Ranks Top-Decile for Selection Evaluators
              </div>
              {activeProgram.whyRiceWins.map((pt) => (
                <div key={pt} className="flex items-start gap-2 text-xs text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>{pt}</span>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-amber-900">
                <Landmark className="h-3.5 w-3.5" />
                In-Country Value &amp; Local Commitments
              </div>
              {activeProgram.evaluatorAsk.map((ask) => (
                <div key={ask} className="text-xs text-slate-700">• {ask}</div>
              ))}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold uppercase text-slate-700">
                  Ready-to-Paste F6S / Evaluator Application Pitch
                </span>
                <button
                  type="button"
                  onClick={handleCopyApplication}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1 text-[11px] font-bold text-white hover:bg-slate-800"
                >
                  {copiedApp ? <CheckCircle2 className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  {copiedApp ? 'Copied Full Dossier!' : 'Copy Application Dossier'}
                </button>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{activeProgram.f6sCopySummary}</p>
              <div className="text-[11px] font-semibold text-emerald-800">
                Local Pilot Design: {activeProgram.qatarOrLocalPilotPlan}
              </div>
            </div>
          </div>

          {/* Arid & Food-Security Proof Simulator (Qatar / MENA / Global Stress Zones) */}
          <div className="lg:col-span-5 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-4">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-emerald-900">
                <ThermometerSun className="h-3.5 w-3.5 text-amber-600" />
                MENA / ARID FOOD SECURITY SIMULATOR
              </div>
              <h4 className="mt-1 text-base font-extrabold text-slate-900">
                Prove 45°C+ Water, Solar &amp; Import-Replacement ROI
              </h4>
              <p className="mt-0.5 text-xs text-slate-600">
                Demonstrate live metrics for QDB / Hub71 / KAUST / EnterpriseSG national food security rubrics.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setStage('START_MVP')}
                className={`rounded-xl px-3 py-2 text-xs font-bold border transition ${
                  stage === 'START_MVP'
                    ? 'border-[#0A3B1E] bg-[#0A3B1E] text-white'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                START ($1.1M MVP)
              </button>
              <button
                type="button"
                onClick={() => setStage('GROW_SCALE')}
                className={`rounded-xl px-3 py-2 text-xs font-bold border transition ${
                  stage === 'GROW_SCALE'
                    ? 'border-[#0A3B1E] bg-[#0A3B1E] text-white'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                GROW ($5.5M Scale)
              </button>
            </div>

            <div className="space-y-3">
              <label className="block rounded-xl border border-slate-200 bg-white p-3">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Peak Arid Ambient Temp (°C)</span>
                  <span className="font-mono font-bold text-amber-700">{ambientTempC}°C</span>
                </div>
                <input
                  type="range"
                  min={28}
                  max={50}
                  step={1}
                  value={ambientTempC}
                  onChange={(e) => setAmbientTempC(Number(e.target.value))}
                  className="mt-1.5 w-full accent-amber-600"
                />
              </label>

              <label className="block rounded-xl border border-slate-200 bg-white p-3">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Pilot Protected / Cold Footprint (Hectares)</span>
                  <span className="font-mono font-bold text-emerald-700">{hectares} ha</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={500}
                  step={10}
                  value={hectares}
                  onChange={(e) => setHectares(Number(e.target.value))}
                  className="mt-1.5 w-full accent-emerald-700"
                />
              </label>
            </div>

            {aridSim && (
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-sky-200 bg-white p-3">
                  <div className="text-[10px] font-mono uppercase text-sky-800">Desal Water Saved/Yr</div>
                  <div className="mt-0.5 text-lg font-extrabold text-slate-900">
                    {aridSim.waterSavedCubicMeters.toLocaleString('en-IN')} m³
                  </div>
                  <div className="text-[10.5px] text-slate-500">-{aridSim.agrivoltaicShadeEvapCutPct}% canopy ET₀</div>
                </div>
                <div className="rounded-xl border border-amber-200 bg-white p-3">
                  <div className="text-[10px] font-mono uppercase text-amber-800">Clean Solar Cooling</div>
                  <div className="mt-0.5 text-lg font-extrabold text-slate-900">
                    {aridSim.annualSolarMwh.toLocaleString('en-IN')} MWh
                  </div>
                  <div className="text-[10.5px] text-slate-500">{aridSim.solarKwDeployed} kW installed</div>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-white p-3">
                  <div className="text-[10px] font-mono uppercase text-emerald-800">Cold Spoilage Saved</div>
                  <div className="mt-0.5 text-lg font-extrabold text-emerald-700">
                    {aridSim.spoilageSavedTonnes.toLocaleString('en-IN')} MT
                  </div>
                  <div className="text-[10.5px] text-slate-500">22% → 4% post-harvest loss</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-900 p-3 text-white">
                  <div className="text-[10px] font-mono uppercase text-amber-300">Import Value Replaced</div>
                  <div className="mt-0.5 text-lg font-extrabold">
                    ${aridSim.importValueReplacedUsd.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[10.5px] text-slate-300">Annual local food value</div>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-emerald-200 bg-white p-3 text-[11px] text-slate-700 flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" />
              <span>
                <strong>Track Recommendation:</strong> {recommendedTrack}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
