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
  ScanEye,
  Cpu,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useRiceOs } from '@/context/rice-os-context';
import {
  PLANT_PATHOLOGY_CATALOG,
  matchPathologyEntry,
  type PathologyCategory,
  type VisionPixelHints,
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
  datasetTag?: string;
  differentials?: string[];
  visionHints?: VisionPixelHints | null;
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

const QUICK_SPECIMENS = [
  { id: 'tomato-spots', crop: 'Tomato', label: 'Tomato Early Blight', tint: 'necrosis' as const },
  { id: 'wheat-yellow-rust', crop: 'Wheat', label: 'Wheat Yellow Rust', tint: 'rust' as const },
  { id: 'paddy-blast', crop: 'Paddy', label: 'Paddy Leaf Blast', tint: 'necrosis' as const },
  { id: 'cotton-pink-bollworm', crop: 'Cotton', label: 'Cotton Pink Bollworm', tint: 'insect' as const },
  { id: 'maize-faw', crop: 'Maize', label: 'Maize Fall Armyworm', tint: 'chlorosis' as const },
];

/** Extracts deterministic RGB lesion/pest color signatures via offscreen HTML5 Canvas */
async function analyzeImagePixels(dataUrl: string): Promise<VisionPixelHints | undefined> {
  if (typeof document === 'undefined') return undefined;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const size = 96;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(undefined);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);
        let leafPixels = 0;
        let necrosis = 0;
        let chlorosis = 0;
        let rustOrange = 0;
        let powderyWhite = 0;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          // Exclude pure dark background or transparent borders
          if (r + g + b < 45) continue;
          leafPixels++;
          if (g > r + 15 && g > b + 15) {
            continue; // healthy chlorophyll
          }
          if (r > 195 && g > 195 && b > 195) {
            powderyWhite++;
          } else if (r > 165 && g > 85 && g < 155 && b < 75) {
            rustOrange++;
          } else if (r > 155 && g > 145 && b < 95) {
            chlorosis++;
          } else if (r < 120 && g < 95 && b < 80) {
            necrosis++;
          }
        }
        const denom = Math.max(1, leafPixels);
        const necrosisPct = Number(((necrosis / denom) * 100).toFixed(1));
        const chlorosisPct = Number(((chlorosis / denom) * 100).toFixed(1));
        const rustOrangePct = Number(((rustOrange / denom) * 100).toFixed(1));
        const powderyWhitePct = Number(((powderyWhite / denom) * 100).toFixed(1));
        const lesionAreaPct = Number(
          Math.min(100, necrosisPct + chlorosisPct + rustOrangePct + powderyWhitePct).toFixed(1)
        );
        resolve({
          lesionAreaPct,
          necrosisPct,
          chlorosisPct,
          rustOrangePct,
          powderyWhitePct,
        });
      } catch {
        resolve(undefined);
      }
    };
    img.onerror = () => resolve(undefined);
    img.src = dataUrl;
  });
}

function buildSpecimenCanvasDataUrl(tint: 'necrosis' | 'rust' | 'insect' | 'chlorosis', label: string): string {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = 240;
  canvas.height = 180;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = '#0B2E1E';
  ctx.fillRect(0, 0, 240, 180);

  // Leaf silhouette
  ctx.fillStyle = tint === 'chlorosis' ? '#84CC16' : '#22C55E';
  ctx.beginPath();
  ctx.ellipse(120, 92, 82, 48, -0.18, 0, Math.PI * 2);
  ctx.fill();

  // Midrib vein
  ctx.strokeStyle = '#DCFCE7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(45, 106);
  ctx.lineTo(195, 78);
  ctx.stroke();

  // Synthetic lesion/pustule signature
  if (tint === 'necrosis') {
    ctx.fillStyle = '#451A03';
    for (const [x, y, rad] of [[95, 78, 12], [134, 104, 15], [156, 75, 9], [82, 106, 8]]) {
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (tint === 'rust') {
    ctx.fillStyle = '#EA580C';
    for (let x = 68; x <= 172; x += 14) {
      ctx.fillRect(x, 82, 9, 4);
      ctx.fillRect(x + 4, 98, 9, 4);
    }
  } else if (tint === 'chlorosis') {
    ctx.fillStyle = '#FACC15';
    for (const [x, y, rad] of [[105, 84, 18], [148, 96, 16]]) {
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#7C2D12';
    ctx.beginPath();
    ctx.ellipse(128, 92, 20, 9, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#F8FAFC';
  ctx.font = 'bold 11px monospace';
  ctx.fillText(label.slice(0, 26), 12, 168);
  return canvas.toDataURL('image/png');
}

export default function LeafPestTriagePanel({ sharedPlot }: { sharedPlot?: SharedPlotContext }) {
  const { lang, activePlot } = useRiceOs();
  const isTe = lang === 'te';
  const plot = sharedPlot || activePlot;

  const [categoryFilter, setCategoryFilter] = useState<'All' | PathologyCategory>('All');
  const [selectedId, setSelectedId] = useState<string>(() => matchPathologyEntry('', plot.crop).id);
  const [customCrop, setCustomCrop] = useState<string>(plot.crop);
  const [customSymptom, setCustomSymptom] = useState<string>('');
  const [leafPreview, setLeafPreview] = useState<string | null>(null);
  const [visionHints, setVisionHints] = useState<VisionPixelHints | null>(null);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [aiDiag, setAiDiag] = useState<DiagnosisResult | null>(null);
  const [mcpVerifiedBadge, setMcpVerifiedBadge] = useState<string | null>(null);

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

  const runLiveDiagnosis = async (
    imageBase64?: string,
    symptomOverride?: string,
    idOverride?: string,
    cropOverride?: string
  ) => {
    setAnalyzing(true);
    setMcpVerifiedBadge(null);
    try {
      const activeImg = imageBase64 ?? leafPreview ?? undefined;
      let hints = visionHints ?? undefined;
      if (imageBase64) {
        const computed = await analyzeImagePixels(imageBase64);
        if (computed) {
          hints = computed;
          setVisionHints(computed);
        }
      }

      const targetCrop = cropOverride || customCrop.trim() || plot.crop;
      const targetKey = idOverride ?? selectedId;
      const targetSym = symptomOverride ?? customSymptom;

      const [res, mcpRes] = await Promise.all([
        fetch('/api/leaf-diagnose', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: activeImg,
            crop: targetCrop,
            symptomKey: targetKey,
            customSymptom: targetSym,
            visionHints: hints,
            acres: plot.acres,
            lat: plot.lat,
            lon: plot.lon,
            lang,
          }),
        }),
        fetch('/api/rice-mcp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tool: 'detect_pest_and_disease',
            args: {
              crop: targetCrop,
              symptom_or_pest: targetSym || targetKey,
              acres: plot.acres,
              visual_lesion_pct: hints?.lesionAreaPct ?? 14,
              language: lang,
            },
          }),
        }).catch(() => null),
      ]);

      const data = await res.json();
      if (res.ok && data?.diagnosis) {
        setAiDiag({
          ...data.diagnosis,
          model: data.model,
          datasetTag: data.datasetTag,
          differentials: data.differentials,
          visionHints: data.visionHints ?? hints ?? null,
          plotDoseSummary: data.plotDoseSummary,
          weather: data.weather,
        });
      }

      if (mcpRes?.ok) {
        const mcpJson = await mcpRes.json();
        const tag = mcpJson?.envelope?.data?.dataset_tag;
        if (tag) setMcpVerifiedBadge(`MCP detect_pest_and_disease ✓ (${tag})`);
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

  const handleQuickSpecimen = (spec: (typeof QUICK_SPECIMENS)[number]) => {
    setSelectedId(spec.id);
    setCustomCrop(spec.crop);
    setCustomSymptom(spec.label);
    const dataUrl = buildSpecimenCanvasDataUrl(spec.tint, spec.label);
    if (dataUrl) setLeafPreview(dataUrl);
    void runLiveDiagnosis(dataUrl || undefined, spec.label, spec.id, spec.crop);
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
    datasetTag: activeCatalogItem.datasetTag,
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
                ? `ఆకు తెగుళ్ళు & పురుగుల AI స్కానర్ (${PLANT_PATHOLOGY_CATALOG.length} PlantVillage + IP102 నియమాలు)`
                : `Leaf Disease & Pest Vision Lab (${PLANT_PATHOLOGY_CATALOG.length} PlantVillage + IP102 Protocols)`}
            </span>
          </div>
          <h3 className="mt-1 text-base font-semibold text-slate-900">
            {isTe
              ? 'ఆకు/పురుగు ఫోటో అప్‌లోడ్ చేయండి లేదా నమూనాను 1-క్లిక్‌లో పరీక్షించండి'
              : 'Upload leaf/pest photo, click a specimen sample, or query ANY Indian crop'}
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

      {/* Quick PlantVillage & IP102 Specimen Cards */}
      <div className="mt-3 flex min-w-0 flex-wrap items-center gap-1.5 overflow-x-auto pb-0.5">
        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] font-bold uppercase text-slate-500 mr-1">
          <ScanEye className="h-3.5 w-3.5 text-emerald-700" />
          1-Click Scan:
        </span>
        {QUICK_SPECIMENS.map((spec) => (
          <button
            key={spec.id}
            type="button"
            onClick={() => handleQuickSpecimen(spec)}
            className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
              selectedId === spec.id
                ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {spec.label}
          </button>
        ))}
      </div>

      {/* Controls: Photo Upload + Atlas Selector + Free-Text Any-Crop Symptom Query */}
      <div className="mt-4 flex flex-col gap-4 sm:flex-row">
        <label className="flex h-36 w-full shrink-0 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500 hover:bg-slate-100 sm:w-40">
          {leafPreview ? (
            <img src={leafPreview} alt="Uploaded crop specimen" className="h-full w-full object-cover" />
          ) : (
            <>
              <Upload className="mb-1.5 h-5 w-5 text-slate-400" />
              <span className="px-2 text-center font-medium">Upload leaf / pest photo</span>
              <span className="mt-0.5 text-[10px] text-slate-400">JPG / PNG · Canvas CV</span>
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
                  void runLiveDiagnosis(undefined, '', val, found?.crop);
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
              placeholder="Crop (e.g. Wheat, Cotton)"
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
                  : 'Or describe ANY pest/leaf symptom (e.g. yellow rust on wheat, fall armyworm whorl, apple scab)...'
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
                  Diagnose &amp; Scan
                </span>
              )}
            </Button>
          </div>

          {/* Live Canvas Vision Telemetry + MCP Sync Ribbon */}
          {(displayed.visionHints || mcpVerifiedBadge || displayed.datasetTag) && (
            <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-mono">
              {displayed.datasetTag && (
                <span className="rounded bg-slate-900 px-2 py-0.5 font-bold text-amber-300">
                  {displayed.datasetTag}
                </span>
              )}
              {displayed.visionHints && typeof displayed.visionHints.lesionAreaPct === 'number' && (
                <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-emerald-900">
                  Canvas Lesion Area: {displayed.visionHints.lesionAreaPct}% (Necrosis {displayed.visionHints.necrosisPct ?? 0}% · Chlorosis {displayed.visionHints.chlorosisPct ?? 0}% · Rust {displayed.visionHints.rustOrangePct ?? 0}%)
                </span>
              )}
              {mcpVerifiedBadge && (
                <span className="inline-flex items-center gap-1 rounded border border-sky-200 bg-sky-50 px-2 py-0.5 font-bold text-sky-900">
                  <Cpu className="h-3 w-3" />
                  {mcpVerifiedBadge}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Diagnostic Output & 3-Step IPM Ladder */}
      <div className="mt-4 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/75 p-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-slate-950 text-sm">
                {analyzing ? 'Running PlantVillage + IP102 + ICAR Diagnostics...' : displayed.pathogen}
              </span>
              <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-900">
                {displayed.category}
              </span>
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                  displayed.severity === 'High'
                    ? 'bg-rose-100 text-rose-800'
                    : displayed.severity === 'Moderate'
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-emerald-100 text-emerald-800'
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

        {displayed.differentials && displayed.differentials.length > 1 && (
          <div className="text-[11px] text-slate-600">
            <strong className="text-slate-800">Top Differentials:</strong> {displayed.differentials.join('  •  ')}
          </div>
        )}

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
