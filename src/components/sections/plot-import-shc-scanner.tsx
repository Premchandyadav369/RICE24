'use client';

import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  FileCode2,
  FlaskConical,
  Loader2,
  MapPin,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';
import {
  parsePlotBoundary,
  parseSoilHealthCard,
  type ParsedPlotBoundary,
  type ParsedSoilHealthCard,
} from '@/lib/geo-shc-parser';

const SAMPLE_KML = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Placemark>
    <name>Nashik Block Survey #412</name>
    <Polygon><outerBoundaryIs><LinearRing><coordinates>
      73.7880,19.9960,0 73.7902,19.9960,0 73.7902,19.9978,0 73.7880,19.9978,0 73.7880,19.9960,0
    </coordinates></LinearRing></outerBoundaryIs></Polygon>
  </Placemark>
</kml>`;

const SAMPLE_SHC_TEXT = `ICAR Soil Health Card #SHC-IN-2026-8841
pH: 7.4 | EC (dS/m): 0.44 | Organic Carbon (OC): 0.42%
Available Nitrogen (N): 182 kg/ha | Phosphorus (P): 18 kg/ha | Potassium (K): 210 kg/ha
Zinc (Zn): 0.48 ppm | Boron (B): 0.39 ppm`;

export function PlotImportShcScanner() {
  const { activePlot, updatePlotFields } = useRiceOs();

  const [boundaryText, setBoundaryText] = useState<string>(SAMPLE_KML);
  const [parsedBoundary, setParsedBoundary] = useState<ParsedPlotBoundary | null>(null);
  const [boundaryError, setBoundaryError] = useState<string | null>(null);

  const [shcText, setShcText] = useState<string>(SAMPLE_SHC_TEXT);
  const [parsedShc, setParsedShc] = useState<ParsedSoilHealthCard | null>(null);
  const [fertPlan, setFertPlan] = useState<string | null>(null);
  const [scanningShc, setScanningShc] = useState<boolean>(false);
  const [ocrLoading, setOcrLoading] = useState<boolean>(false);
  const [ocrStatus, setOcrStatus] = useState<string | null>(null);

  const handleBoundaryParse = (txt = boundaryText) => {
    setBoundaryError(null);
    try {
      const res = parsePlotBoundary(txt);
      setParsedBoundary(res);
      updatePlotFields({
        acres: res.areaAcres,
        lat: res.centroidLat,
        lon: res.centroidLon,
      });
    } catch (err) {
      setBoundaryError(err instanceof Error ? err.message : 'Unable to parse parcel boundary');
    }
  };

  const handleKmlUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const txt = String(reader.result || '');
      setBoundaryText(txt);
      handleBoundaryParse(txt);
    };
    reader.readAsText(file);
  };

  const handleScanShc = async (overrideText?: string) => {
    setScanningShc(true);
    try {
      const card = parseSoilHealthCard(overrideText ?? shcText);
      setParsedShc(card);
      updatePlotFields({ soilPh: card.ph });

      const supportedCrops = ['tomato', 'paddy', 'mango', 'chilli', 'cotton', 'groundnut', 'maize', 'banana', 'turmeric', 'sugarcane', 'coffee', 'black pepper'];
      const matchedCrop =
        supportedCrops.find((c) => activePlot.crop.toLowerCase().includes(c)) || 'tomato';

      const res = await fetch('/api/rice-mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'calculate_fertilizer',
          args: {
            crop: matchedCrop,
            area_acres: parsedBoundary?.areaAcres ?? activePlot.acres,
            soil_n_kg_ha: card.nitrogenKgHa,
            soil_p_kg_ha: card.phosphorusKgHa,
            soil_k_kg_ha: card.potassiumKgHa,
          },
        }),
      });
      if (res.ok) {
        const j = await res.json();
        const products = j?.envelope?.data?.commercial_products as Array<{ product: string; bags_50kg: number }> | undefined;
        if (Array.isArray(products)) {
          setFertPlan(products.map((p) => `${p.product}: ${p.bags_50kg} bags (50kg)`).join(' · '));
        }
      }
    } finally {
      setScanningShc(false);
    }
  };

  const handleShcImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOcrLoading(true);
    setOcrStatus('Reading SHC photo with AP Indic-OCR / Gemma-4...');
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Unable to read image file'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/ap-living-labs/inference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'ocr',
          docType: 'shc',
          imageDataUrl: dataUrl,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok && data.answer) {
        const extracted = String(data.answer).trim();
        setShcText(extracted);
        setOcrStatus(`Extracted via ${data.model} (${data.latencyMs} ms)`);
        await handleScanShc(extracted);
      } else {
        setOcrStatus(data.error || 'OCR could not extract text; paste values below.');
      }
    } catch (err) {
      setOcrStatus(err instanceof Error ? err.message : 'OCR upload failed');
    } finally {
      setOcrLoading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Left: BhuNaksha KML / GeoJSON Plot Importer */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A3B1E]">
            <FileCode2 className="h-4 w-4" />
            <span>BhuNaksha .KML / GeoJSON Parcel Importer</span>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100">
            <Upload className="h-3.5 w-3.5" />
            <span>Upload .kml / .geojson</span>
            <input type="file" accept=".kml,.geojson,.json" onChange={handleKmlUpload} className="hidden" />
          </label>
        </div>

        <textarea
          rows={4}
          value={boundaryText}
          onChange={(e) => setBoundaryText(e.target.value)}
          aria-label="KML or GeoJSON coordinates"
          className="w-full rounded-xl border border-slate-200 bg-white p-2.5 font-mono text-[11px] text-slate-800 focus:border-emerald-600 focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleBoundaryParse()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A3B1E] px-4 py-2 text-xs font-bold text-white hover:bg-[#082d17]"
          >
            <MapPin className="h-3.5 w-3.5 text-amber-300" />
            Parse Polygon &amp; Sync Active Plot
          </button>
          {parsedBoundary && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {parsedBoundary.format}: {parsedBoundary.areaAcres} ac ({parsedBoundary.areaHectares} ha) · Centroid {parsedBoundary.centroidLat}, {parsedBoundary.centroidLon}
            </span>
          )}
        </div>

        {boundaryError && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs text-rose-800">
            {boundaryError}
          </div>
        )}
      </div>

      {/* Right: ICAR Soil Health Card (SHC) Parser + Fertilizer Calibration */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-900">
            <FlaskConical className="h-4 w-4" />
            <span>ICAR Soil Health Card (SHC) Scanner &amp; Calibration</span>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-sky-300 bg-white px-2.5 py-1 text-[11px] font-bold text-sky-900 hover:bg-sky-50">
            {ocrLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
            <span>{ocrLoading ? 'Indic OCR...' : 'Upload SHC Photo (Indic OCR)'}</span>
            <input
              type="file"
              accept="image/*"
              disabled={ocrLoading}
              onChange={(e) => void handleShcImageUpload(e)}
              className="hidden"
            />
          </label>
        </div>

        {ocrStatus && (
          <div className="rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 font-mono text-[10px] text-sky-900">
            {ocrStatus}
          </div>
        )}

        <textarea
          rows={4}
          value={shcText}
          onChange={(e) => setShcText(e.target.value)}
          aria-label="Soil Health Card text"
          className="w-full rounded-xl border border-slate-200 bg-white p-2.5 font-mono text-[11px] text-slate-800 focus:border-sky-600 focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            disabled={scanningShc}
            onClick={() => void handleScanShc()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-700 px-4 py-2 text-xs font-bold text-white hover:bg-sky-800 disabled:opacity-60"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {scanningShc ? 'Calibrating Soil...' : 'Scan Soil Card & Calibrate NPK'}
          </button>

          {parsedShc && (
            <span className="font-mono text-[11px] font-bold text-sky-900">
              pH {parsedShc.ph} · OC {parsedShc.organicCarbonPct}% · NPK {parsedShc.nitrogenKgHa}/{parsedShc.phosphorusKgHa}/{parsedShc.potassiumKgHa}
            </span>
          )}
        </div>

        {parsedShc && (
          <div className="rounded-xl border border-sky-200 bg-white p-3 text-xs text-slate-700 space-y-1">
            <div>
              <strong className="text-slate-900">Diagnostics:</strong> {parsedShc.statusNote} (Zn {parsedShc.zincPpm} ppm · B {parsedShc.boronPpm} ppm)
            </div>
            {fertPlan && (
              <div className="text-emerald-800 font-semibold">
                MCP Bag Calibration ({activePlot.crop}, {activePlot.acres} ac): {fertPlan}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
