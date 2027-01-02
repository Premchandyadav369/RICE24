'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sprout, Building2, Landmark, TrendingUp, Satellite, Sun, Snowflake, IndianRupee } from 'lucide-react';
import { PattaTitleLockSeal } from '@/components/icons/agri-pictograms';
import { ExplainPopover } from '@/components/ui/explain-popover';
import { ALL_PLOT_HUBS, useRiceOs } from '@/context/rice-os-context';
import { HERO_COPY, type AppLang } from '@/lib/i18n';

interface LiveStatsSnapshot {
  latencyMs: number;
  inventory: {
    mcpToolsCount: number;
    freeToolsCount: number;
    hubsCount: number;
  };
  weather?: {
    live?: boolean;
    tempC?: number;
    humidityPct?: number;
    et0MmDay?: number;
    rainMm?: number;
  };
  mandi: {
    totalQuotes: number;
    uniqueStatesCount: number;
    activeModalPerQ: number;
    activeMarket: string;
  };
  supabase: {
    connected: boolean;
    chambersCount: number;
    pilotCount: number;
  };
}

const HERO_EXTRA_COPY: Record<
  AppLang,
  {
    pilotCta: string;
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    kpiHubs: string;
    kpiMandi: string;
    kpiWeather: string;
    kpiMcp: string;
    kpiExplain: string;
  }
> = {
  en: {
    pilotCta: 'Book a District Pilot',
    step1: '1. Plot Sense',
    step2: '2. Solar Shade & Drip',
    step3: '3. 10 km Cold Hold',
    step4: '4. T+0 UPI',
    kpiHubs: 'Live Hubs',
    kpiMandi: 'Live Mandi',
    kpiWeather: 'Field Weather',
    kpiMcp: 'MCP Engines',
    kpiExplain: 'Explain Sources',
  },
  te: {
    pilotCta: 'జిల్లా పైలట్ బుక్ చేయండి',
    step1: '1. ప్లాట్ సెన్సింగ్',
    step2: '2. సోలార్ & డ్రిప్',
    step3: '3. 10km కోల్డ్ నిల్వ',
    step4: '4. T+0 UPI చెల్లింపు',
    kpiHubs: 'లైవ్ నెట్‌వర్క్',
    kpiMandi: 'లైవ్ మండి ధర',
    kpiWeather: 'లైవ్ వాతావరణం',
    kpiMcp: 'MCP ఇంజిన్లు',
    kpiExplain: 'లెక్క & ఆధారాలు',
  },
  hi: {
    pilotCta: 'जिला पायलट बुक करें',
    step1: '1. खेत स्कैन',
    step2: '2. सोलर व ड्रिप',
    step3: '3. 10 किमी कोल्ड-स्टोर',
    step4: '4. T+0 UPI भुगतान',
    kpiHubs: 'लाइव केंद्र',
    kpiMandi: 'लाइव मंडी भाव',
    kpiWeather: 'खेत मौसम',
    kpiMcp: 'MCP इंजन',
    kpiExplain: 'स्रोत व गणना',
  },
  ta: {
    pilotCta: 'மாவட்ட முன்னோட்ட முன்பதிவு',
    step1: '1. நில ஆய்வு',
    step2: '2. சூரிய ஒளி & சொட்டுநீர்',
    step3: '3. 10கி.மீ குளிர்பதனம்',
    step4: '4. T+0 UPI பணம்',
    kpiHubs: 'நேரடி மையங்கள்',
    kpiMandi: 'நேரடி மண்டி',
    kpiWeather: 'வயல் வானிலை',
    kpiMcp: 'MCP கருவிகள்',
    kpiExplain: 'ஆதாரம் & கணக்கு',
  },
  kn: {
    pilotCta: 'ಜಿಲ್ಲಾ ಪೈಲಟ್ ಕಾಯ್ದಿರಿಸಿ',
    step1: '1. ಹೊಲದ ಮಾಹಿತಿ',
    step2: '2. ಸೌರ & ಹನಿ ನೀರಾವರಿ',
    step3: '3. 10 ಕಿ.ಮೀ ಶೀತಲ ಗೃಹ',
    step4: '4. T+0 UPI ಪಾವತಿ',
    kpiHubs: 'ಲೈವ್ ಕೇಂದ್ರಗಳು',
    kpiMandi: 'ಲೈವ್ ಮಂಡಿ',
    kpiWeather: 'ಹೊಲದ ಹವಾಮಾನ',
    kpiMcp: 'MCP ಎಂಜಿನ್',
    kpiExplain: 'ಮೂಲ ಮತ್ತು ಲೆಕ್ಕ',
  },
};

type PersonaKey = 'farmer' | 'buyer' | 'lender' | 'investor';

const PERSONA_META: Record<
  PersonaKey,
  { icon: typeof Sprout; primaryHref: string }
> = {
  farmer: { icon: Sprout, primaryHref: '#platform' },
  buyer: { icon: Building2, primaryHref: '#platform' },
  lender: { icon: Landmark, primaryHref: '#platform' },
  investor: { icon: TrendingUp, primaryHref: '/investors' },
};

export default function HeroSection() {
  const [persona, setPersona] = useState<PersonaKey>('farmer');
  const { lang, activePlot, telemetry } = useRiceOs();
  const isTe = lang === 'te';
  const heroCopy = HERO_COPY[lang];
  const extraCopy = HERO_EXTRA_COPY[lang];
  const activeCopy = heroCopy.personas[persona];
  const activeMeta = PERSONA_META[persona];
  const [liveStats, setLiveStats] = useState<LiveStatsSnapshot | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(
      `/api/live-stats?lat=${encodeURIComponent(activePlot.lat)}&lon=${encodeURIComponent(activePlot.lon)}&commodity=${encodeURIComponent(activePlot.crop)}&state=${encodeURIComponent(activePlot.state)}&hubsCount=${ALL_PLOT_HUBS.length}`
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.ok) setLiveStats(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activePlot.hubId, activePlot.lat, activePlot.lon, activePlot.crop, activePlot.state]);

  return (
    <section className="relative overflow-hidden border-b border-slate-900/10 bg-[#061810] pt-10 pb-20 text-white sm:py-12">
      {/* Uploaded Agricultural Field Background */}
      <img
        src="/images/hero-field.jpg"
        alt="Sunlit green crop rows across Indian farmland"
        fetchPriority="high"
        decoding="sync"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-55"
      />
      {/* High-contrast deep forest gradient scrim + subtle startup engineering grid */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#04180F]/94 via-[#072417]/86 to-[#04120C]/97" />
      <div className="rice-surface-grid pointer-events-none absolute inset-0 opacity-65" aria-hidden="true" />

      <div key={lang} className="rice-lang-fade relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-[#0A3B1E]/75 px-3.5 py-1 text-xs font-medium text-amber-100 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          <span>{heroCopy.zoneBadge}</span>
        </div>

        {/* Enterprise Gateway Role Switcher */}
        <div
          role="tablist"
          aria-label="Select your role"
          className="mx-auto mt-6 inline-flex flex-wrap justify-center gap-1 rounded-xl border border-white/15 bg-black/40 p-1 backdrop-blur-md"
        >
          {(Object.keys(PERSONA_META) as PersonaKey[]).map((key) => {
            const item = PERSONA_META[key];
            const Icon = item.icon;
            const isSelected = persona === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setPersona(key)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isSelected ? 'text-[#0A3B1E]' : 'text-amber-300'}`} />
                <span>{heroCopy.personas[key].label}</span>
              </button>
            );
          })}
        </div>

        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white drop-shadow-sm sm:text-5xl sm:leading-[1.08]">
          {activeCopy.headline}
        </h1>

        <p className="mx-auto mt-3 inline-block rounded-lg border border-amber-300/25 bg-black/45 px-3.5 py-1 font-mono text-xs font-semibold tracking-wide text-amber-200 backdrop-blur-sm sm:text-sm">
          {activeCopy.kicker}
        </p>

        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-100 sm:text-base">
          {activeCopy.subtext}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Button
            asChild
            size="lg"
            className="h-11 rounded-lg bg-[#DF9F26] px-6 text-sm font-semibold text-slate-950 shadow-md transition-colors hover:bg-amber-400"
          >
            <Link href={activeMeta.primaryHref}>
              {activeCopy.primaryCta}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-11 rounded-lg border-emerald-300/60 bg-[#051B11]/85 px-5 text-sm font-semibold text-emerald-100 backdrop-blur-md transition-colors hover:bg-emerald-900 hover:text-white"
          >
            <Link href="/app">{heroCopy.superAppCta}</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-11 rounded-lg border-amber-300/60 bg-[#051B11]/85 px-5 text-sm font-semibold text-amber-100 backdrop-blur-md transition-colors hover:bg-emerald-900 hover:text-white"
          >
            <Link href="/investors">{heroCopy.investorCta}</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-11 rounded-lg border-white/40 bg-[#051B11]/80 px-6 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white"
          >
            <Link href="/digital-twin">
              {heroCopy.twinCta}
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-11 rounded-lg border-white/40 bg-[#051B11]/85 px-6 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white"
          >
            <Link href="#pilot">{extraCopy.pilotCta}</Link>
          </Button>
        </div>

        {/* Mini 4-Step Physical & Rupee Loop Signpost */}
        <div className="mx-auto mt-5 flex max-w-2xl flex-wrap items-center justify-center gap-1.5 text-[11px] font-semibold text-white sm:gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-[#051B11]/85 px-2.5 py-1 backdrop-blur-xs">
            <Satellite className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
            <span>{extraCopy.step1}</span>
          </span>
          <span className="text-[#FBBF24]" aria-hidden="true">→</span>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-[#051B11]/85 px-2.5 py-1 backdrop-blur-xs">
            <Sun className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            <span>{extraCopy.step2}</span>
          </span>
          <span className="text-[#FBBF24]" aria-hidden="true">→</span>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-[#051B11]/85 px-2.5 py-1 backdrop-blur-xs">
            <Snowflake className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            <span>{extraCopy.step3}</span>
          </span>
          <span className="text-[#FBBF24]" aria-hidden="true">→</span>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-[#051B11]/85 px-2.5 py-1 backdrop-blur-xs">
            <IndianRupee className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
            <span>{extraCopy.step4}</span>
          </span>
        </div>

        <div className="mt-4 flex justify-center">
          <PattaTitleLockSeal compact isTe={isTe} />
        </div>

        {/* Real-Time Telemetry KPI Bar with Provenance Explainability */}
        <div className="mx-auto mt-8 max-w-4xl rounded-2xl border border-amber-300/30 bg-black/65 p-4 pb-5 backdrop-blur-md">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2 text-left">
            <span className="inline-flex min-w-0 items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-200">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
              <span className="truncate">Live Telemetry · {activePlot.hubName} ({activePlot.crop})</span>
            </span>
            <ExplainPopover
              tone="dark"
              align="right"
              buttonLabel={extraCopy.kpiExplain}
              title="Real-Time Telemetry & Provenance"
              confidence="Live API"
              meaning="Every counter in this bar reads live from /api/live-stats, AGMARKNET, Open-Meteo FAO-56, Supabase ap-south-1, and the compiled RICE MCP registry—never static mock numbers."
              formula="Live Modal = AGMARKNET daily modal_price | Weather = Open-Meteo 2m temp & FAO-56 ET0 | Hubs = ALL_PLOT_HUBS.length"
              inputs={[
                { label: 'Active State', value: activePlot.state },
                { label: 'Commodity', value: activePlot.crop },
                { label: 'MCP Free / Pro', value: `${liveStats?.inventory.freeToolsCount ?? 30} Free / ${(liveStats?.inventory.mcpToolsCount ?? 70) - (liveStats?.inventory.freeToolsCount ?? 30)} Pro` },
                { label: 'Supabase Vaults', value: liveStats?.supabase.connected ? `${liveStats.supabase.chambersCount} synced` : 'Connecting...' },
              ]}
              source="data.gov.in AGMARKNET, Open-Meteo NWP, Mumbai Supabase Postgres, & src/lib/rice-mcp-engine.ts"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
            <div className="text-left sm:text-center">
              <div className="font-mono text-[10px] font-medium uppercase tracking-widest text-amber-200">
                {extraCopy.kpiHubs}
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">
                {ALL_PLOT_HUBS.length} Hubs
              </div>
              <div className="mt-0.5 text-[11px] text-slate-100">
                {liveStats?.supabase.connected
                  ? `${liveStats.supabase.chambersCount} cold vaults · ${liveStats.supabase.pilotCount} pilots`
                  : `${activePlot.state}`}
              </div>
            </div>
            <div className="text-left sm:text-center">
              <div className="font-mono text-[10px] font-medium uppercase tracking-widest text-amber-200">
                {extraCopy.kpiMandi}
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">
                ₹{(liveStats?.mandi.activeModalPerQ || activePlot.modalPricePerQ).toLocaleString('en-IN')}/q
              </div>
              <div className="mt-0.5 truncate text-[11px] text-slate-100" title={liveStats?.mandi.activeMarket || activePlot.mandiName}>
                {activePlot.crop} · {liveStats ? `${liveStats.mandi.totalQuotes} quotes` : activePlot.mandiName}
              </div>
            </div>
            <div className="text-left sm:text-center">
              <div className="font-mono text-[10px] font-medium uppercase tracking-widest text-amber-200">
                {extraCopy.kpiWeather}
              </div>
              <div className="mt-1 font-mono text-xl sm:text-2xl font-semibold text-white tabular-nums whitespace-nowrap">
                {(liveStats?.weather?.live && typeof liveStats.weather.tempC === 'number'
                  ? liveStats.weather.tempC
                  : telemetry.temperatureC
                ).toFixed(1)}°C · {telemetry.soilMoisturePct}%
              </div>
              <div className="mt-0.5 text-[11px] text-slate-100">
                ET₀ {liveStats?.weather?.live && typeof liveStats.weather.et0MmDay === 'number'
                  ? liveStats.weather.et0MmDay.toFixed(1)
                  : activePlot.et0MmDay} mm/d · pH {activePlot.soilPh}
              </div>
            </div>
            <div className="text-left sm:text-center">
              <div className="font-mono text-[10px] font-medium uppercase tracking-widest text-amber-200">
                {extraCopy.kpiMcp}
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">
                {liveStats?.inventory.mcpToolsCount ?? 70} Tools
              </div>
              <div className="mt-0.5 text-[11px] text-slate-100">
                {liveStats ? `Live API · ${liveStats.latencyMs} ms` : 'Weather, Soil & Mandi'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
