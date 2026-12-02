'use client';

import Link from 'next/link';
import { RefreshCw, Droplets, Warehouse, Leaf, GitBranch, Mountain } from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';

export default function InterconnectCommandBar() {
  const { activePlot, telemetry, syncLivePlotTelemetry, derived } = useRiceOs();

  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-950 p-3.5 text-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Connected Live Telemetry Chain */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded bg-emerald-500/15 px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
            Unified Data Mesh
          </span>

          <div className="flex items-center gap-1.5 text-slate-300 tabular-nums">
            <Mountain className="h-3.5 w-3.5 text-slate-400" />
            <span>{telemetry.elevationM}m DEM</span>
            <span className="text-slate-600">·</span>
            <span>pH {activePlot.soilPh}</span>
            <span className="text-slate-600">·</span>
            <span>SOC {telemetry.socGkg} g/kg</span>
          </div>

          <div className="hidden items-center gap-1.5 text-sky-200 tabular-nums sm:flex">
            <Droplets className="h-3.5 w-3.5 text-sky-400" />
            <span>Drip Target: {derived.dailyDripLiters.toLocaleString('en-IN')} L/d</span>
          </div>

          <div className="hidden items-center gap-1.5 text-amber-200 tabular-nums md:flex">
            <Warehouse className="h-3.5 w-3.5 text-amber-400" />
            <span>
              WHR Credit: ₹{derived.whrUnlockedInr.toLocaleString('en-IN')} ({derived.coldBufferQuintals} q)
            </span>
          </div>

          <div className="hidden items-center gap-1.5 text-emerald-200 tabular-nums lg:flex">
            <Leaf className="h-3.5 w-3.5 text-emerald-400" />
            <span>Carbon MRV: +₹{derived.carbonAnnualInr.toLocaleString('en-IN')}/yr</span>
          </div>
        </div>

        {/* Live API Sync + Send Plot to Multiverse */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void syncLivePlotTelemetry()}
            disabled={telemetry.syncing}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 font-mono text-[11px] font-semibold text-white transition-colors hover:bg-white/20 disabled:opacity-60"
          >
            <RefreshCw className={`h-3 w-3 ${telemetry.syncing ? 'animate-spin' : ''}`} />
            <span>
              {telemetry.syncing
                ? 'Syncing Soil + Weather...'
                : telemetry.lastSyncAt
                  ? `Synced ${telemetry.lastSyncAt}`
                  : 'Sync Live Soil & Weather'}
            </span>
          </button>

          <Link
            href="/digital-twin"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 font-mono text-[11px] font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
          >
            <GitBranch className="h-3 w-3" />
            <span>Simulate 6 Realities</span>
          </Link>
        </div>
      </div>

      {/* Live Source Provenance Row */}
      <div className="mt-2.5 flex flex-wrap items-center gap-3 border-t border-white/10 pt-2 font-mono text-[10px] text-slate-400">
        <span>Soil Feed: {telemetry.soilSource}</span>
        <span>·</span>
        <span>Weather Feed: {telemetry.weatherSource}</span>
        <span>·</span>
        <span>
          Temp {telemetry.temperatureC}°C · RH {telemetry.humidityPct}% · Soil Moisture {telemetry.soilMoisturePct}%
        </span>
      </div>
    </div>
  );
}
