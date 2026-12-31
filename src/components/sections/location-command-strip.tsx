'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Landmark,
  Languages,
  Loader2,
  MapPin,
  Navigation,
  ShieldAlert,
  Snowflake,
  Volume2,
} from 'lucide-react';
import { ALL_PLOT_HUBS, useRiceOs } from '@/context/rice-os-context';
import { resolveBestBrowserLocation, type ResolvedBrowserLocation } from '@/lib/browser-location';
import { LANG_META, LOCATION_COPY } from '@/lib/i18n';
import {
  findNearestHub,
  getRecommendedLangForState,
  getRegionalSchemesForState,
  haversineKm,
} from '@/lib/location-intel';

export function LocationCommandStrip() {
  const { activePlot, lang, setLang, selectHubById, telemetry } = useRiceOs();
  const copy = LOCATION_COPY[lang];

  const [locating, setLocating] = useState(false);
  const [detectedFix, setDetectedFix] = useState<ResolvedBrowserLocation | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const recommendedLang = useMemo(
    () => getRecommendedLangForState(activePlot.state),
    [activePlot.state]
  );

  const schemes = useMemo(
    () => getRegionalSchemesForState(activePlot.state),
    [activePlot.state]
  );

  const distanceToHubKm = useMemo(() => {
    if (!detectedFix) return 0;
    return haversineKm(detectedFix.lat, detectedFix.lon, activePlot.lat, activePlot.lon);
  }, [detectedFix, activePlot.lat, activePlot.lon]);

  const spraySafe = activePlot.rain5dMm < 12 && telemetry.humidityPct < 88;

  const handleLocateFarm = async () => {
    setLocating(true);
    setStatusNote(null);
    try {
      const fix = await resolveBestBrowserLocation();
      const nearest = findNearestHub(fix.lat, fix.lon, ALL_PLOT_HUBS);
      setDetectedFix(fix);
      selectHubById(nearest.hub.hubId);
      setStatusNote(
        `${nearest.hub.hubName} · ±${fix.accuracyM >= 1000 ? `${(fix.accuracyM / 1000).toFixed(1)} km` : `${fix.accuracyM} m`} (${nearest.distanceKm} km away)`
      );
    } catch {
      setStatusNote('Location lookup unavailable — choose your nearest district hub below.');
    } finally {
      setLocating(false);
    }
  };

  const handleSpeakLocalBrief = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const sprayState = spraySafe ? copy.spraySafe : copy.sprayCaution;
    const text = `${activePlot.hubName}. ${activePlot.crop}, ${activePlot.modalPricePerQ} rupees per quintal at ${activePlot.mandiName}. ${sprayState}.`;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = LANG_META[lang].speechLocale;
    u.rate = 0.94;
    window.speechSynthesis.speak(u);
  };

  const sprayBadge = spraySafe ? (
    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900">
      <CheckCircle2 className="h-3 w-3 text-emerald-700" aria-hidden="true" />
      <span>{copy.spraySafe}</span>
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-950">
      <ShieldAlert className="h-3 w-3 text-amber-700" aria-hidden="true" />
      <span>{copy.sprayCaution}</span>
    </span>
  );

  return (
    <section
      aria-label={copy.badge}
      className="border-b border-amber-200/80 bg-gradient-to-r from-[#FAF8F2] via-white to-[#F4F9F5] py-4"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 rounded-2xl border border-emerald-200/90 bg-white p-3.5 shadow-xs sm:p-4">
          {/* Top action & hub status row */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0A3B1E] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                <Compass className="h-3 w-3" aria-hidden="true" />
                <span>{copy.badge}</span>
              </span>

              <button
                type="button"
                onClick={handleLocateFarm}
                disabled={locating}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#DF9F26] px-3.5 py-1.5 text-xs font-bold text-slate-950 shadow-2xs transition-colors hover:bg-amber-400 disabled:opacity-60"
              >
                {locating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{locating ? copy.locatingBtn : copy.locateBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleSpeakLocalBrief}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-[#0A3B1E] transition-colors hover:bg-emerald-100"
              >
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.readSummaryBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('rice:switch-tab', { detail: 'living-labs' }));
                  document.getElementById('platform')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-950 transition-colors hover:bg-amber-100"
              >
                <Landmark className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                <span>AP Living Labs (28)</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {sprayBadge}
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-900">
                <Snowflake className="h-3 w-3 text-sky-700" aria-hidden="true" />
                <span>{copy.coldVaultLabel}</span>
              </span>
            </div>
          </div>

          {/* Hub telemetry + coordinates + auto-language hint */}
          <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-100 bg-[#FAF8F2]/80 p-2.5 sm:grid-cols-3">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0A3B1E]" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {copy.nearestHubLabel}
                </div>
                <div className="truncate text-xs font-bold text-slate-950">
                  {activePlot.hubName}
                  {detectedFix ? (
                    <span className="ml-1.5 font-mono text-[10px] font-semibold text-emerald-700">
                      ({distanceToHubKm} {copy.distanceSuffix})
                    </span>
                  ) : null}
                </div>
                <div className="font-mono text-[10px] text-slate-600">
                  {detectedFix
                    ? `${detectedFix.mode === 'gps-high' ? copy.gpsActive : copy.ipActive}: ${detectedFix.lat.toFixed(3)}, ${detectedFix.lon.toFixed(3)}`
                    : `${copy.hubActive}: ${activePlot.lat.toFixed(3)}, ${activePlot.lon.toFixed(3)}`}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Landmark className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {copy.mandiLabel} · {activePlot.crop}
                </div>
                <div className="font-mono text-xs font-bold text-slate-950">
                  ₹{activePlot.modalPricePerQ.toLocaleString('en-IN')}/q
                </div>
                <div className="text-[10px] text-slate-600">
                  {activePlot.mandiName} · {telemetry.temperatureC.toFixed(0)}°C · {activePlot.rain5dMm.toFixed(1)} mm (5d)
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-center">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200/80 bg-white px-2.5 py-1.5">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-700">
                  <Languages className="h-3.5 w-3.5 text-[#0A3B1E]" aria-hidden="true" />
                  <span>
                    {recommendedLang !== lang
                      ? `${copy.switchLangPrompt} ${LANG_META[recommendedLang].nativeLabel}`
                      : `${LANG_META[lang].nativeLabel} (${activePlot.state})`}
                  </span>
                </div>
                {recommendedLang !== lang && (
                  <button
                    type="button"
                    onClick={() => setLang(recommendedLang)}
                    className="cursor-pointer rounded-md bg-[#0A3B1E] px-2 py-1 text-[10px] font-bold text-white hover:bg-[#082d17]"
                  >
                    {LANG_META[recommendedLang].nativeLabel}
                  </button>
                )}
              </div>
              {statusNote && (
                <p className="mt-1 font-mono text-[10px] text-emerald-800">{statusNote}</p>
              )}
            </div>
          </div>

          {/* Regional Govt Schemes matching current detected/selected state */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              {copy.schemesLabel}:
            </span>
            {schemes.map((s) => (
              <div
                key={s.id}
                title={`${s.benefit} — ${s.eligibility}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px]"
              >
                <span
                  className={`rounded px-1 py-0.5 font-mono text-[9px] font-bold ${
                    s.scope === 'State'
                      ? 'bg-emerald-100 text-emerald-900'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {s.scope}
                </span>
                <span className="font-semibold text-slate-900">{s.title}</span>
                <span className="hidden text-slate-600 md:inline">· {s.benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
