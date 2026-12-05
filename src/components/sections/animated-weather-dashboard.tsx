'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Sun,
  Cloud,
  CloudRain,
  CloudLightning,
  Wind,
  Droplets,
  Compass,
  Sunrise,
  Sunset,
  Gauge,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  Eye,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';

interface OpenWeatherPayload {
  status: string;
  provider: string;
  stationName: string;
  lat: number;
  lon: number;
  current: {
    conditionMain: string;
    description: string;
    iconCode: string;
    tempC: number;
    feelsLikeC: number;
    humidityPct: number;
    pressureHpa: number;
    visibilityKm: number;
    cloudPct: number;
    windKmh: number;
    windGustKmh: number;
    windDeg: number;
    dewPointC: number;
    dewSpreadC: number;
    vpdKpa: number;
    et0MmDay: number;
    soilMoisturePct: number;
    sprayVerdict: 'OPTIMAL' | 'CAUTION' | 'NO-SPRAY';
    sunriseTime: string;
    sunsetTime: string;
  };
  hourlySlots: Array<{
    timeLabel: string;
    tempC: number;
    rainProbPct: number;
    rainMm: number;
    windKmh: number;
    conditionMain: string;
    description: string;
  }>;
  daily5d: Array<{
    date: string;
    dayLabel: string;
    conditionMain: string;
    description: string;
    tempMaxC: number;
    tempMinC: number;
    rainProbPct: number;
    rainMm: number;
    windKmh: number;
    humidityPct: number;
  }>;
  updatedAt: string;
}

function ConditionGlyph({ main, className = 'h-6 w-6' }: { main: string; className?: string }) {
  const m = main.toLowerCase();
  if (m.includes('thunder')) return <CloudLightning className={`${className} text-amber-300`} />;
  if (m.includes('rain') || m.includes('drizzle')) return <CloudRain className={`${className} text-sky-300`} />;
  if (m.includes('cloud') || m.includes('mist') || m.includes('haze')) {
    return <Cloud className={`${className} text-slate-200`} />;
  }
  return <Sun className={`${className} text-amber-300`} />;
}

function getSkyGradient(main: string) {
  const m = main.toLowerCase();
  if (m.includes('thunder')) return 'from-slate-950 via-indigo-950 to-slate-900';
  if (m.includes('rain') || m.includes('drizzle')) return 'from-slate-950 via-sky-950 to-emerald-950';
  if (m.includes('cloud')) return 'from-[#071B14] via-slate-900 to-[#0B2B26]';
  return 'from-[#06281B] via-[#0B3B28] to-sky-950';
}

export default function AnimatedWeatherDashboard({ compact = false }: { compact?: boolean }) {
  const { lang, activePlot } = useRiceOs();
  const isTe = lang === 'te';

  const [data, setData] = useState<OpenWeatherPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [simulatedScene, setSimulatedScene] = useState<string | null>(null);

  const loadWeather = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/openweather?lat=${activePlot.lat}&lon=${activePlot.lon}`);
      if (res.ok) {
        const json = (await res.json()) as OpenWeatherPayload;
        setData(json);
      }
    } catch {
      // ignore transient network failure
    } finally {
      setLoading(false);
    }
  }, [activePlot.lat, activePlot.lon]);

  useEffect(() => {
    void loadWeather();
  }, [loadWeather]);

  const activeMain = simulatedScene ?? data?.current?.conditionMain ?? 'Clouds';
  const activeLower = activeMain.toLowerCase();
  const isRaining = activeLower.includes('rain') || activeLower.includes('drizzle') || activeLower.includes('thunder');
  const isStorm = activeLower.includes('thunder');
  const isCloudy = activeLower.includes('cloud') || isRaining || activeLower.includes('mist');
  const isClear = !isCloudy;

  const verdict = data?.current?.sprayVerdict ?? 'OPTIMAL';
  const verdictBadge =
    verdict === 'NO-SPRAY'
      ? 'border-rose-400/40 bg-rose-500/20 text-rose-200'
      : verdict === 'CAUTION'
        ? 'border-amber-400/40 bg-amber-500/20 text-amber-200'
        : 'border-emerald-400/40 bg-emerald-500/20 text-emerald-200';

  const content = (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Animated Live Sky Hero Header */}
      <div className={`relative overflow-hidden bg-gradient-to-br ${getSkyGradient(activeMain)} p-5 text-white sm:p-6`}>
        {/* Animated Weather Scene Layer */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {isClear && (
            <div className="absolute -right-8 -top-8 flex h-44 w-44 items-center justify-center rounded-full bg-amber-400/15 blur-xl">
              <div className="weather-sun-spin h-28 w-28 rounded-full border border-dashed border-amber-300/40" />
            </div>
          )}

          {isCloudy && (
            <>
              <div className="weather-cloud-drift absolute right-8 top-4 h-16 w-40 rounded-full bg-white/10 blur-md" />
              <div
                className="weather-cloud-drift absolute right-32 top-12 h-12 w-32 rounded-full bg-sky-200/10 blur-md"
                style={{ animationDelay: '-3.5s' }}
              />
            </>
          )}

          {isRaining &&
            Array.from({ length: 14 }).map((_, i) => (
              <span
                key={i}
                className="weather-raindrop absolute top-0 h-6 w-0.5 rounded-full bg-sky-300/60"
                style={{
                  left: `${6 + i * 7}%`,
                  animationDelay: `${(i % 5) * 0.22}s`,
                  animationDuration: `${0.85 + (i % 3) * 0.2}s`,
                }}
              />
            ))}

          {isStorm && <div className="weather-storm-flash absolute inset-0 bg-amber-100" />}
        </div>

        {/* Top Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-200">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              OpenWeatherMap Live + Open-Meteo ET₀
            </span>
            <span className="font-mono text-[11px] text-slate-300">
              {data?.stationName || activePlot.hubName} ({Number(activePlot?.lat ?? 13.2008).toFixed(2)}°N,{' '}
              {Number(activePlot?.lon ?? 78.7458).toFixed(2)}°E)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['Clear', 'Clouds', 'Rain', 'Thunderstorm'] as const).map((scene) => {
              const active = (simulatedScene ?? data?.current?.conditionMain) === scene;
              return (
                <button
                  key={scene}
                  type="button"
                  onClick={() => setSimulatedScene((prev) => (prev === scene ? null : scene))}
                  className={`cursor-pointer rounded px-2 py-0.5 font-mono text-[10px] transition-colors ${
                    active ? 'bg-white text-slate-950 font-semibold' : 'bg-white/10 text-slate-300 hover:bg-white/20'
                  }`}
                  title="Preview live sky state animation"
                >
                  {scene}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setSimulatedScene(null);
                void loadWeather();
              }}
              disabled={loading}
              className="inline-flex cursor-pointer items-center gap-1 rounded bg-white/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-white hover:bg-white/25"
            >
              <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Syncing' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* Main Current Weather + Agronomic Metrics */}
        <div className="relative z-10 mt-5 grid gap-5 lg:grid-cols-12 lg:items-center">
          <div className="flex items-center gap-4 lg:col-span-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 backdrop-blur-sm">
              <ConditionGlyph main={activeMain} className="h-9 w-9" />
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-4xl font-semibold tracking-tight tabular-nums">
                  {data?.current ? `${data.current.tempC}°C` : '--°C'}
                </span>
                <span className="font-mono text-xs text-slate-300 tabular-nums">
                  {isTe ? 'అనిపించే ఉష్ణోగ్రత' : 'Feels'} {data?.current?.feelsLikeC ?? '--'}°C
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                <span className="capitalize font-medium text-sky-200">
                  {simulatedScene ? `${simulatedScene} (Preview)` : data?.current?.description || 'Live Atmosphere'}
                </span>
                <span className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${verdictBadge}`}>
                  {verdict === 'OPTIMAL' ? <ShieldCheck className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                  {isTe ? 'స్ప్రే స్థితి:' : 'Spray:'} {verdict}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 lg:col-span-7">
            <div className="rounded-xl border border-white/10 bg-white/5 p-2.5">
              <div className="flex items-center gap-1 text-[10px] text-slate-300">
                <Droplets className="h-3 w-3 text-sky-300" />
                <span>Humidity</span>
              </div>
              <div className="mt-1 font-mono text-sm font-semibold tabular-nums">
                {data?.current?.humidityPct ?? '--'}%
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-2.5">
              <div className="flex items-center gap-1 text-[10px] text-slate-300">
                <Wind className="h-3 w-3 text-emerald-300" />
                <span>Wind</span>
              </div>
              <div className="mt-1 flex items-center gap-1 font-mono text-sm font-semibold tabular-nums">
                <span>{data?.current?.windKmh ?? '--'} km/h</span>
                <Compass
                  className="h-3.5 w-3.5 text-amber-300 transition-transform duration-700"
                  style={{ transform: `rotate(${data?.current?.windDeg ?? 0}deg)` }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-2.5">
              <div className="flex items-center gap-1 text-[10px] text-slate-300">
                <Gauge className="h-3 w-3 text-amber-300" />
                <span>VPD / Dew</span>
              </div>
              <div className="mt-1 font-mono text-sm font-semibold tabular-nums">
                {data?.current?.vpdKpa ?? '--'} kPa
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-2.5">
              <div className="text-[10px] text-slate-300">FAO-56 ET₀</div>
              <div className="mt-1 font-mono text-sm font-semibold text-emerald-300 tabular-nums">
                {data?.current?.et0MmDay ?? '--'} mm/d
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-2.5">
              <div className="text-[10px] text-slate-300">Soil Moist</div>
              <div className="mt-1 font-mono text-sm font-semibold text-sky-300 tabular-nums">
                {data?.current?.soilMoisturePct ?? '--'}%
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-2.5">
              <div className="flex items-center gap-1 text-[10px] text-slate-300">
                <Eye className="h-3 w-3 text-slate-300" />
                <span>Pressure</span>
              </div>
              <div className="mt-1 font-mono text-sm font-semibold tabular-nums">
                {data?.current?.pressureHpa ?? '--'} hPa
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Telemetry Strip: 3-Hour Slots + 5-Day Outlook */}
      <div className="grid gap-6 p-5 lg:grid-cols-12">
        {/* Next 24h (3-hr slices) */}
        <div className="lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              {isTe ? 'తదుపరి 24 గంటల సూచన (3-గంటల స్లైసులు)' : 'Next 24h OpenWeather Pulse (Temp & Rain Risk)'}
            </span>
            <div className="flex items-center gap-3 font-mono text-[10px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Sunrise className="h-3 w-3 text-amber-600" />
                {data?.current?.sunriseTime ?? '06:12'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Sunset className="h-3 w-3 text-orange-600" />
                {data?.current?.sunsetTime ?? '18:08'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
            {(data?.hourlySlots ?? []).map((slot) => (
              <div
                key={slot.timeLabel}
                className="flex flex-col items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-2 text-center transition-colors hover:border-emerald-300 hover:bg-emerald-50/40"
              >
                <span className="font-mono text-[9px] text-slate-500">{slot.timeLabel}</span>
                <div className="my-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900">
                  <ConditionGlyph main={slot.conditionMain} className="h-3.5 w-3.5" />
                </div>
                <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">{slot.tempC}°</span>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-sky-600 transition-all duration-500"
                    style={{ width: `${Math.max(8, slot.rainProbPct)}%` }}
                  />
                </div>
                <span className="mt-0.5 font-mono text-[9px] text-sky-700 tabular-nums">{slot.rainProbPct}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* 5-Day Outlook */}
        <div className="lg:col-span-5">
          <div className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            {isTe ? '5-రోజుల వాతావరణ అంచనా' : '5-Day Field Outlook'}
          </div>
          <div className="space-y-1.5">
            {(data?.daily5d ?? []).map((d) => (
              <div
                key={d.date}
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/60 px-3 py-1.5 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-9 font-mono font-semibold text-slate-800">{d.dayLabel}</span>
                  <div className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-900">
                    <ConditionGlyph main={d.conditionMain} className="h-3.5 w-3.5" />
                  </div>
                  <span className="capitalize text-slate-600">{d.description}</span>
                </div>
                <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums">
                  <span className="text-sky-700">{d.rainProbPct}%</span>
                  <span className="font-semibold text-slate-900">
                    {d.tempMinC}°–{d.tempMaxC}°C
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  if (compact) return content;

  return (
    <section id="weather-dashboard" className="border-b border-slate-200 bg-slate-50/50 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-sky-700">
              {isTe ? 'లైవ్ ఓపెన్‌వెదర్ & ET₀ స్టేషన్' : 'Live OpenWeather & Agronomic Sky Engine'}
            </div>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              {isTe
                ? 'ప్రస్తుత పంట భూమి వద్ద యానిమేటెడ్ వాతావరణ & స్ప్రే విశ్లేషణ.'
                : 'Animated field micro-climate & spray verdict for your active plot.'}
            </h2>
          </div>
          <span className="font-mono text-xs text-slate-500">
            Synced automatically to {activePlot.hubName} · {activePlot.crop}
          </span>
        </div>
        {content}
      </div>
    </section>
  );
}
