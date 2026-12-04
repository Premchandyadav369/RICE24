'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Bug,
  Upload,
  ShieldAlert,
  Sparkles,
  Loader2,
  Droplets,
  AlertCircle,
  Wind,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useRiceOs } from '@/context/rice-os-context';
import {
  PLANT_PATHOLOGY_CATALOG,
  matchPathologyEntry,
  type PathologyCategory,
} from '@/lib/plant-pathology-catalog';
import type { SharedPlotContext } from '@/types/rice-context';

interface DiagnosisResult {
  pathogen: string;
  category: string;
  severity: string;
  biological: string;
  organic: string;
  threshold: string;
  chemicalFallback: string;
  phiDays: number;
  lookAlikeConfusion: string;
  model?: string;
  plotDoseSummary?: string;
  weather?: {
    stationName: string;
    tempC: number;
    humidityPct: number;
    windKmh: number;
    spraySafe: boolean;
    blightFavoring: boolean;
    note: string;
  } | null;
}

const CATEGORIES: Array<'All' | PathologyCategory> = [
  'All',
  'Fungal',
  'Insect Pest',
  'Viral / Vector',
  'Bacterial',
];

export default function LeafPestTriagePanel({ sharedPlot }: { sharedPlot?: SharedPlotContext }) {
  const { lang, activePlot } = useRiceOs();
  const isTe = lang === 'te';
  const plot = sharedPlot || activePlot;

  const [categoryFilter, setCategoryFilter] = useState<'All' | PathologyCategory>('All');
  const [selectedId, setSelectedId] = useState<string>(() => matchPathologyEntry('', plot.crop).id);
  const [customCrop, setCustomCrop] = useState<string>(plot.crop);
  const [customSymptom, setCustomSymptom] = useState<string>('');
  const [leafPreview, setLeafPreview] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [aiDiag, setAiDiag] = useState<DiagnosisResult | null>(null);

  useEffect(() => {
    setCustomCrop(plot.crop);
    const matched = matchPathologyEntry('', plot.crop);
    setSelectedId(matched.id);
    setAiDiag(null);
  }, [plot.crop]);

  const filteredCatalog = useMemo(() => {
    if (categoryFilter === 'All') return PLANT_PATHOLOGY_CATALOG;
    return PLANT_PATHOLOGY_CATALOG.filter((item) => item.category === categoryFilter);
  }, [categoryFilter]);

  const activeCatalogItem = useMemo(
    () => PLANT_PATHOLOGY_CATALOG.find((x) => x.id === selectedId) ?? PLANT_PATHOLOGY_CATALOG[0],
    [selectedId]
  );

  const runLiveDiagnosis = async (imageBase64?: string, symptomOverride?: string, idOverride?: string) => {
    setAnalyzing(true);
    try {
      const res = await fetch('/api/leaf-diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imageBase64 ?? leafPreview ?? undefined,
          crop: customCrop.trim() || plot.crop,
          symptomKey: idOverride ?? selectedId,
          customSymptom: symptomOverride ?? customSymptom,
          acres: plot.acres,
          lat: plot.lat,
          lon: plot.lon,
          lang,
        }),
      });
      const data = await res.json();
      if (res.ok && data?.diagnosis) {
        setAiDiag({
          ...data.diagnosis,
          model: data.model,
          plotDoseSummary: data.plotDoseSummary,
          weather: data.weather,
        });
      }
    } finally {
      setAnalyzing(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = String(reader.result);
      setLeafPreview(base64);
      void runLiveDiagnosis(base64);
    };
    reader.readAsDataURL(file);
  };

  const displayed: DiagnosisResult = aiDiag ?? {
    pathogen: activeCatalogItem.pathogen,
    category: activeCatalogItem.category,
    severity: activeCatalogItem.severityDefault,
    biological: activeCatalogItem.biological,
    organic: activeCatalogItem.organic,
    threshold: activeCatalogItem.threshold,
    chemicalFallback: activeCatalogItem.chemicalFallback,
    phiDays: activeCatalogItem.phiDays,
    lookAlikeConfusion: activeCatalogItem.lookAlikeConfusion,
    plotDoseSummary: `${plot.acres} ac plot: ${Math.round(activeCatalogItem.waterLitersPerAc * plot.acres).toLocaleString('en-IN')} L water (~${Math.max(1, Math.ceil((activeCatalogItem.waterLitersPerAc * plot.acres) / 16))} × 16L tanks) · ${activeCatalogItem.doseSummaryPerAc}`,
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F5132]">
            <Bug className="h-4 w-4" />
            <span>
              {isTe
                ? 'ఆకు తెగుళ్ళు & పురుగుల AI నిర్ధారణ (ICAR + Groq LPU)'
                : 'Leaf Disease & Pest Pathology Triage (16 Protocols + Any Crop AI)'}
            </span>
          </div>
          <h3 className="mt-1 text-base font-semibold text-slate-900">
            {isTe
              ? 'ఫోటో అప్‌లోడ్ చేయండి లేదా మీ పంట లక్షణాలను వివరించండి'
              : 'Upload leaf/pest photo or query ANY crop symptom'}
          </h3>
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap gap-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`cursor-pointer rounded-md px-2 py-1 font-mono text-[10px] font-medium transition-colors ${
                categoryFilter === cat
                  ? 'bg-[#0F5132] text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Controls: Photo Upload + Atlas Selector + Free-Text Any-Crop Symptom Query */}
      <div className="mt-4 flex flex-col gap-4 sm:flex-row">
        <label className="flex h-36 w-full shrink-0 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500 hover:bg-slate-100 sm:w-36">
          {leafPreview ? (
            <img src={leafPreview} alt="Uploaded crop specimen" className="h-full w-full object-cover" />
          ) : (
            <>
              <Upload className="mb-1.5 h-5 w-5 text-slate-400" />
              <span className="px-2 text-center font-medium">Upload leaf / pest photo</span>
              <span className="mt-0.5 text-[10px] text-slate-400">JPG / PNG</span>
            </>
          )}
          <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
        </label>

        <div className="flex-1 space-y-2.5 text-xs">
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Select
                value={selectedId}
                onValueChange={(val) => {
                  setSelectedId(val);
                  const found = PLANT_PATHOLOGY_CATALOG.find((x) => x.id === val);
                  if (found) setCustomCrop(found.crop);
                  void runLiveDiagnosis(undefined, '', val);
                }}
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {filteredCatalog.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {isTe ? item.symptomLabelTe : item.symptomLabel}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Input
              value={customCrop}
              onChange={(e) => setCustomCrop(e.target.value)}
              placeholder="Crop (e.g. Maize, Okra)"
              aria-label="Crop name"
              className="h-9 text-xs font-medium"
            />
          </div>

          <div className="flex gap-2">
            <Input
              value={customSymptom}
              onChange={(e) => setCustomSymptom(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void runLiveDiagnosis();
                }
              }}
              placeholder={
                isTe
                  ? 'లేదా ఏదైనా లక్షణం టైప్ చేయండి (ఉదా. ఆకుల క్రింద తెల్ల దోమ, కాయలో పురుగు)...'
                  : 'Or describe ANY pest/leaf symptom (e.g. white powder on mango panicles, holes in maize whorl)...'
              }
              className="h-9 text-xs"
            />
            <Button
              type="button"
              onClick={() => void runLiveDiagnosis()}
              disabled={analyzing}
              className="h-9 shrink-0 cursor-pointer bg-[#0A3B1E] px-3 text-xs font-semibold text-white hover:bg-[#082d17]"
            >
              {analyzing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  Diagnose AI
                </span>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Diagnostic Output & 3-Step IPM Ladder */}
      <div className="mt-4 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/75 p-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-slate-950 text-sm">
                {analyzing ? 'Running ICAR / Groq Pathology Reasoning...' : displayed.pathogen}
              </span>
              <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-900">
                {displayed.category}
              </span>
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                  displayed.severity === 'High'
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {displayed.severity} Risk
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="rounded bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700 ring-1 ring-slate-200">
              PHI: {displayed.phiDays}d
            </span>
            {displayed.model && (
              <span className="rounded bg-sky-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-900">
                {displayed.model}
              </span>
            )}
          </div>
        </div>

        {/* 3-Step IPM Escalation */}
        <div className="grid gap-2 md:grid-cols-3">
          <div className="rounded-lg border border-emerald-200 bg-white p-2.5">
            <div className="font-mono text-[10px] font-semibold uppercase text-emerald-800">
              1 · Biological Shield
            </div>
            <p className="mt-1 leading-snug text-slate-700">{displayed.biological}</p>
          </div>
          <div className="rounded-lg border border-sky-200 bg-white p-2.5">
            <div className="font-mono text-[10px] font-semibold uppercase text-sky-800">
              2 · Organic / Botanical
            </div>
            <p className="mt-1 leading-snug text-slate-700">{displayed.organic}</p>
          </div>
          <div className="rounded-lg border border-amber-200 bg-white p-2.5">
            <div className="font-mono text-[10px] font-semibold uppercase text-amber-800">
              3 · CIBRC Escalation Threshold
            </div>
            <p className="mt-1 leading-snug text-slate-700">
              {displayed.threshold} ({displayed.chemicalFallback})
            </p>
          </div>
        </div>

        {/* Plot Tank Dosage + Weather Advisory + Look-Alike Alert */}
        <div className="grid gap-2 sm:grid-cols-2">
          {displayed.plotDoseSummary && (
            <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-700">
              <Droplets className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-700" />
              <span>
                <strong className="text-slate-900">Plot Mix ({plot.acres} ac):</strong> {displayed.plotDoseSummary}
              </span>
            </div>
          )}

          {displayed.weather ? (
            <div
              className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-[11px] ${
                displayed.weather.spraySafe
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-rose-200 bg-rose-50 text-rose-900'
              }`}
            >
              {displayed.weather.spraySafe ? (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              ) : (
                <Wind className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              )}
              <span>{displayed.weather.note}</span>
            </div>
          ) : (
            <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-600">
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
              <span>
                <strong className="text-slate-800">Trigger:</strong> {activeCatalogItem.weatherTrigger}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-950">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
          <span>
            <strong>Field Look-Alike Check:</strong> {displayed.lookAlikeConfusion}
          </span>
        </div>
      </div>
    </div>
  );
}
