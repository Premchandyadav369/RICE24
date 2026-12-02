'use client';

import { useState, useMemo } from 'react';
import {
  Satellite,
  Droplets,
  AlertTriangle,
  Award,
  Download,
  CheckCircle2,
  XCircle,
  Waves,
  Gauge,
} from 'lucide-react';
import { DEFAULT_PLOT_CONTEXT, type SharedPlotContext } from '@/types/rice-context';

interface SatelliteIrrigationSuiteProps {
  sharedPlot?: SharedPlotContext;
}

type SubModule = 'ndvi' | 'irrigation' | 'alerts' | 'assay';

const PEST_ALERTS_BY_CROP: Record<
  string,
  { pest: string; trigger: string; severity: 'High' | 'Moderate' | 'Low'; action: string; phiDays: number }[]
> = {
  Tomato: [
    {
      pest: 'Tuta absoluta (Pinworm) & Leaf Miner',
      trigger: 'Night temp > 19°C + dry spell',
      severity: 'High',
      action: 'Install 12 pheromone traps/ac + Azadirachtin 10000 ppm (2 ml/L)',
      phiDays: 3,
    },
    {
      pest: 'Early Blight (Alternaria solani)',
      trigger: 'RH > 78% for 48h + leaf wetness',
      severity: 'Moderate',
      action: 'Preventive Trichoderma viride foliar or Copper Oxychloride 2.5 g/L',
      phiDays: 7,
    },
  ],
  Paddy: [
    {
      pest: 'Brown Planthopper (BPH)',
      trigger: 'Dense canopy + stagnant water + RH > 82%',
      severity: 'High',
      action: 'Drain field for 3 days (AWD) + Neem seed kernel extract 5%',
      phiDays: 5,
    },
    {
      pest: 'Neck Blast (Magnaporthe oryzae)',
      trigger: 'Morning dew + N-excess > 120 kg/ha',
      severity: 'Moderate',
      action: 'Split-stop urea top-dress + Pseudomonas fluorescens 5 g/L',
      phiDays: 7,
    },
  ],
  Mango: [
    {
      pest: 'Mango Hopper & Powdery Mildew',
      trigger: 'Panicle emergence + cool misty mornings',
      severity: 'High',
      action: 'Wettable Sulphur 2 g/L + sticky yellow traps',
      phiDays: 10,
    },
  ],
  'Black Pepper': [
    {
      pest: 'Quick Wilt (Phytophthora capsici)',
      trigger: '5-day rain > 50 mm + poor drainage',
      severity: 'High',
      action: 'Clear trench drains + Trichoderma-enriched neem cake basin drench',
      phiDays: 0,
    },
  ],
  'Red Chilli': [
    {
      pest: 'Chilli Thrips & Mite Complex',
      trigger: 'Dry heat > 33°C + low afternoon RH',
      severity: 'High',
      action: 'Install blue sticky traps (15/ac) + Spinosad 45 SC or Neem oil 3 ml/L',
      phiDays: 5,
    },
  ],
  Turmeric: [
    {
      pest: 'Rhizome Rot (Pythium aphanidermatum)',
      trigger: 'Waterlogging in clay-loam beds',
      severity: 'High',
      action: 'Raised-bed drainage + Trichoderma harzianum drench (2 kg/ac)',
      phiDays: 0,
    },
  ],
  Cotton: [
    {
      pest: 'Pink Bollworm (Pectinophora gossypiella)',
      trigger: 'Square/boll formation + pheromone trap > 8 moths/night',
      severity: 'High',
      action: 'Mass trapping + Neem-based Azadirachtin spray on rosette flowers',
      phiDays: 7,
    },
  ],
  Banana: [
    {
      pest: 'Sigatoka Leaf Spot & Panama Wilt',
      trigger: 'High dew + humid canopy > 85% RH',
      severity: 'Moderate',
      action: 'De-leaf infected lower leaves + Bacillus subtilis foliar spray',
      phiDays: 3,
    },
  ],
  Coconut: [
    {
      pest: 'Rhinoceros Beetle & Rugose Spiraling Whitefly',
      trigger: 'Dry coastal breeze + young palm fronds',
      severity: 'Moderate',
      action: 'Metarhizium anisopliae pit treatment + yellow sticky bands',
      phiDays: 0,
    },
  ],
  Potato: [
    {
      pest: 'Late Blight (Phytophthora infestans)',
      trigger: 'Cool foggy mornings (12–18°C) + RH > 85%',
      severity: 'High',
      action: 'Preventive Copper Hydroxide + earthing-up ridge seal',
      phiDays: 7,
    },
  ],
  'Arabica Coffee': [
    {
      pest: 'White Stem Borer & Coffee Berry Borer',
      trigger: 'Bright shade gaps + pre-monsoon warmth',
      severity: 'High',
      action: 'Maintain 40% dadap shade + Broca traps + bark scrubbing',
      phiDays: 0,
    },
  ],
  Onion: [
    {
      pest: 'Purple Blotch & Stemphylium Blight',
      trigger: 'Morning dew + 24–28°C mild days',
      severity: 'Moderate',
      action: 'Drip-fertigated Potassium + Trichoderma foliar guard',
      phiDays: 5,
    },
  ],
  Wheat: [
    {
      pest: 'Yellow Rust (Puccinia striiformis)',
      trigger: 'Cool nights < 12°C + morning fog',
      severity: 'High',
      action: 'Spot-scout field borders + Propiconazole 1 ml/L at first pustule',
      phiDays: 14,
    },
  ],
};

export default function SatelliteIrrigationSuite({
  sharedPlot = DEFAULT_PLOT_CONTEXT,
}: SatelliteIrrigationSuiteProps) {
  const [subTab, setSubTab] = useState<SubModule>('ndvi');

  // Irrigation Scheduler state
  const [cropKc, setCropKc] = useState(0.95);
  const [dripEfficiency, setDripEfficiency] = useState(90);
  const [flowLphPerAcre, setFlowLphPerAcre] = useState(12000);

  // e-NAM FAQ Assaying state
  const [moisturePct, setMoisturePct] = useState(12.5);
  const [foreignMatterPct, setForeignMatterPct] = useState(0.8);
  const [grade, setGrade] = useState<'A' | 'B' | 'C'>('A');

  // 8-week deterministic NDVI + NDWI curve anchored to soilPh & rain
  const ndviTimeline = useMemo(() => {
    const rainBoost = Math.min(0.08, sharedPlot.rain5dMm / 400);
    const base = [0.28, 0.36, 0.45, 0.54, 0.63, 0.71, 0.76, 0.74];
    return base.map((val, idx) => {
      const ndvi = +Math.min(0.92, val + rainBoost * (idx / 7)).toFixed(2);
      const ndwi = +Math.min(0.65, ndvi * 0.58 - (sharedPlot.et0MmDay > 5 ? 0.04 : 0)).toFixed(2);
      return { week: `W${idx + 1}`, ndvi, ndwi };
    });
  }, [sharedPlot.rain5dMm, sharedPlot.et0MmDay]);

  const latestNdvi = ndviTimeline[ndviTimeline.length - 1].ndvi;
  const latestNdwi = ndviTimeline[ndviTimeline.length - 1].ndwi;

  // Smart Drip Calculation (1 mm/day over 1 acre = 4,046.86 liters)
  const effectiveRainDayMm = +(sharedPlot.rain5dMm / 5) * 0.75;
  const netEtcMmDay = Math.max(0, sharedPlot.et0MmDay * cropKc - effectiveRainDayMm);
  const grossLitersPerAcre = Math.round((netEtcMmDay * 4046.86) / (dripEfficiency / 100));
  const totalPlotLiters = Math.round(grossLitersPerAcre * sharedPlot.acres);
  const pumpMinutesPerDay = Math.round((grossLitersPerAcre / flowLphPerAcre) * 60);

  // Pest alerts
  const alerts = PEST_ALERTS_BY_CROP[sharedPlot.crop] ?? PEST_ALERTS_BY_CROP.Tomato;

  // e-NAM Assaying Calculation
  const faqPassed = moisturePct <= 14.0 && foreignMatterPct <= 1.5 && grade !== 'C';
  const gradePremiumPct = grade === 'A' ? 12 : grade === 'B' ? 4 : -8;
  const assayedPricePerQ = Math.round(sharedPlot.modalPricePerQ * (1 + gradePremiumPct / 100));

  const downloadAssayCert = () => {
    const cert = {
      certificateId: `ENAM-ASSAY-${sharedPlot.hubId.toUpperCase()}-2026`,
      timestamp: new Date().toISOString(),
      hub: sharedPlot.hubName,
      state: sharedPlot.state,
      crop: sharedPlot.crop,
      metrics: {
        moisturePct,
        foreignMatterPct,
        grade,
        faqCompliant: faqPassed,
        assayedPricePerQ,
      },
    };
    const blob = new Blob([JSON.stringify(cert, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cert.certificateId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: { id: SubModule; label: string; icon: typeof Satellite }[] = [
    { id: 'ndvi', label: 'NDVI & Canopy Moisture', icon: Satellite },
    { id: 'irrigation', label: 'ET₀ Smart Drip Scheduler', icon: Droplets },
    { id: 'alerts', label: 'Pest & Weather Alerts', icon: AlertTriangle },
    { id: 'assay', label: 'e-NAM Quality Assaying', icon: Award },
  ];

  return (
    <div className="p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-sky-950 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-200">
              <Satellite className="h-3 w-3" />
              Precision Telemetry
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              ET₀ {sharedPlot.et0MmDay} mm/d · 5d Rain {sharedPlot.rain5dMm} mm
            </span>
          </div>
          <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-slate-950">
            Sentinel-2 NDVI, Smart Drip Scheduling, Pest Early-Warning &amp; e-NAM Assaying
          </h3>
        </div>

        <div className="inline-flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-200'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <Icon className="h-3.5 w-3.5 text-sky-700" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. NDVI & NDWI */}
      {subTab === 'ndvi' && (
        <div className="rice-panel-enter mt-5 grid gap-5 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5 lg:col-span-2">
            <div className="flex items-center justify-between">
              <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
                8-Week Vegetative Vigor (NDVI) &amp; Water Index (NDWI)
              </div>
              <span className="rounded bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-900">
                VIGOR OPTIMAL
              </span>
            </div>

            <div className="mt-5 grid grid-cols-8 items-end gap-2 sm:gap-3">
              {ndviTimeline.map((pt) => (
                <div key={pt.week} className="flex flex-col items-center gap-1.5">
                  <div className="font-mono text-[10px] font-semibold text-slate-700 tabular-nums">
                    {pt.ndvi}
                  </div>
                  <div className="flex h-32 w-full items-end justify-center gap-1 rounded-md bg-white p-1 border border-slate-200/80">
                    <div
                      className="w-2.5 rounded-t bg-emerald-600"
                      style={{ height: `${Math.round(pt.ndvi * 100)}%` }}
                      title={`NDVI: ${pt.ndvi}`}
                    />
                    <div
                      className="w-2 rounded-t bg-sky-500"
                      style={{ height: `${Math.round(pt.ndwi * 100)}%` }}
                      title={`NDWI: ${pt.ndwi}`}
                    />
                  </div>
                  <div className="font-mono text-[10px] text-slate-500">{pt.week}</div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-4 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" />
                NDVI (Chlorophyll &amp; Biomass)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-sky-500" />
                NDWI (Canopy Moisture)
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Current Plot NDVI
              </div>
              <div className="mt-1 font-mono text-3xl font-semibold text-emerald-700 tabular-nums">
                {latestNdvi}
              </div>
              <div className="mt-1 text-xs text-slate-600">
                Peak vegetative canopy across {sharedPlot.acres} ac
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Canopy Moisture (NDWI)
              </div>
              <div className="mt-1 font-mono text-3xl font-semibold text-sky-700 tabular-nums">
                {latestNdwi}
              </div>
              <div className="mt-1 text-xs text-slate-600">
                {latestNdwi < 0.35 ? 'Schedule light drip pulse' : 'No water stress detected'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. ET0 Smart Drip Scheduler */}
      {subTab === 'irrigation' && (
        <div className="rice-panel-enter mt-5 grid gap-5 lg:grid-cols-3">
          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-5">
            <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
              FAO-56 Penman-Monteith Inputs
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span>Crop Coefficient (Kc)</span>
                <span className="font-mono font-semibold tabular-nums">{cropKc}</span>
              </div>
              <input
                type="range"
                min={0.45}
                max={1.2}
                step={0.05}
                value={cropKc}
                onChange={(e) => setCropKc(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0F5132]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span>Drip Application Efficiency</span>
                <span className="font-mono font-semibold tabular-nums">{dripEfficiency}%</span>
              </div>
              <input
                type="range"
                min={65}
                max={95}
                step={5}
                value={dripEfficiency}
                onChange={(e) => setDripEfficiency(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0F5132]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span>Emitter Flow (L/hr/ac)</span>
                <span className="font-mono font-semibold tabular-nums">
                  {flowLphPerAcre.toLocaleString('en-IN')} L/h
                </span>
              </div>
              <input
                type="range"
                min={6000}
                max={20000}
                step={1000}
                value={flowLphPerAcre}
                onChange={(e) => setFlowLphPerAcre(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0F5132]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-2">
            <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-sky-900">
                <Waves className="h-3.5 w-3.5" />
                Net Crop Need
              </div>
              <div className="mt-2 font-mono text-2xl font-semibold text-slate-950 tabular-nums">
                {netEtcMmDay.toFixed(1)} mm/d
              </div>
              <div className="mt-1 text-xs text-sky-800">
                After {effectiveRainDayMm.toFixed(1)} mm/d effective rain
              </div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-5">
              <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-emerald-800">
                Daily Plot Volume
              </div>
              <div className="mt-2 font-mono text-2xl font-semibold text-emerald-950 tabular-nums">
                {totalPlotLiters.toLocaleString('en-IN')} L
              </div>
              <div className="mt-1 text-xs text-emerald-700">
                {grossLitersPerAcre.toLocaleString('en-IN')} L/ac/day
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
                <Gauge className="h-3.5 w-3.5" />
                Pump Runtime
              </div>
              <div className="mt-2 font-mono text-2xl font-semibold text-slate-950 tabular-nums">
                {pumpMinutesPerDay} mins
              </div>
              <div className="mt-1 text-xs text-slate-600">
                Exact borewell timer per day
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Pest & Weather Alerts */}
      {subTab === 'alerts' && (
        <div className="rice-panel-enter mt-5 grid gap-4 md:grid-cols-2">
          {alerts.map((a) => (
            <div
              key={a.pest}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-950">{a.pest}</span>
                <span
                  className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                    a.severity === 'High'
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-sky-100 text-sky-900'
                  }`}
                >
                  {a.severity} Risk
                </span>
              </div>
              <div className="mt-2 text-xs text-slate-500">
                <strong className="text-slate-700">Trigger:</strong> {a.trigger}
              </div>
              <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950">
                <strong>Recommended IPM Protocol:</strong> {a.action}
              </div>
              <div className="mt-2 font-mono text-[11px] text-slate-500">
                Pre-Harvest Interval (PHI): {a.phiDays} days
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. e-NAM Quality Assaying */}
      {subTab === 'assay' && (
        <div className="rice-panel-enter mt-5 grid gap-5 lg:grid-cols-3">
          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-5 lg:col-span-2">
            <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
              e-NAM Digital Assaying Parameters · {sharedPlot.crop}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>Moisture Content (%)</span>
                  <span className="font-mono font-semibold tabular-nums">{moisturePct}%</span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={22}
                  step={0.5}
                  value={moisturePct}
                  onChange={(e) => setMoisturePct(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[#0F5132]"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>Foreign Matter (%)</span>
                  <span className="font-mono font-semibold tabular-nums">{foreignMatterPct}%</span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={4}
                  step={0.2}
                  value={foreignMatterPct}
                  onChange={(e) => setForeignMatterPct(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[#0F5132]"
                />
              </div>
            </div>
            <div>
              <div className="mb-1.5 text-xs font-medium text-slate-700">Optical Size &amp; Blemish Grade</div>
              <div className="inline-flex gap-2">
                {(['A', 'B', 'C'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGrade(g)}
                    className={`cursor-pointer rounded-lg border px-4 py-1.5 font-mono text-xs font-semibold transition-colors ${
                      grade === g
                        ? 'border-[#0F5132] bg-[#0F5132] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    Grade {g}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  e-NAM FAQ Status
                </span>
                {faqPassed ? (
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-900">
                    <CheckCircle2 className="h-3 w-3" />
                    FAQ PASS
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded bg-rose-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-rose-900">
                    <XCircle className="h-3 w-3" />
                    RE-CLEAN
                  </span>
                )}
              </div>

              <div className="mt-3 font-mono text-3xl font-semibold text-slate-950 tabular-nums">
                ₹{assayedPricePerQ.toLocaleString('en-IN')}/q
              </div>
              <div className="mt-1 text-xs text-slate-600">
                {gradePremiumPct >= 0 ? `+${gradePremiumPct}%` : `${gradePremiumPct}%`} vs modal mandi price
              </div>
            </div>

            <button
              type="button"
              onClick={downloadAssayCert}
              className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0F5132] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B3D26]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export e-NAM Assay Cert</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
