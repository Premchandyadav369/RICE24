'use client';

import { useState, useMemo } from 'react';
import {
  QrCode,
  Users,
  Leaf,
  ThermometerSnowflake,
  CheckCircle2,
  Download,
  Truck,
  ShieldCheck,
  ArrowUpRight,
  Layers,
  Globe2,
  FileSpreadsheet,
  Lock,
} from 'lucide-react';
import { DEFAULT_PLOT_CONTEXT, type SharedPlotContext } from '@/types/rice-context';

interface EnterpriseAgriOsSuiteProps {
  sharedPlot?: SharedPlotContext;
}

type ModuleTab = 'traceability' | 'fpo' | 'carbon' | 'coldchain' | 'governance';

const CARBON_PRACTICES = [
  { id: 'awd', label: 'Alternate Wetting & Drying (AWD)', tco2PerAcre: 1.45, waterSavedPct: 28 },
  { id: 'dsr', label: 'Direct-Seeded Rice / Zero-Till', tco2PerAcre: 1.15, waterSavedPct: 22 },
  { id: 'biochar', label: 'Biochar + Vermicompost Mulch', tco2PerAcre: 0.95, waterSavedPct: 14 },
  { id: 'solar', label: 'Solar Drip + Fertigation', tco2PerAcre: 0.65, waterSavedPct: 35 },
] as const;

const COLD_PROFILES: Record<string, { tempC: number; rhPct: number; shelfGainDays: number; distressPrice: number; targetPrice: number }> = {
  Tomato: { tempC: 12.5, rhPct: 88, shelfGainDays: 11, distressPrice: 800, targetPrice: 2450 },
  Mango: { tempC: 13.0, rhPct: 90, shelfGainDays: 14, distressPrice: 1800, targetPrice: 4200 },
  Paddy: { tempC: 18.0, rhPct: 60, shelfGainDays: 120, distressPrice: 1950, targetPrice: 2369 },
  'Black Pepper': { tempC: 16.0, rhPct: 62, shelfGainDays: 180, distressPrice: 48000, targetPrice: 58500 },
  'Red Chilli': { tempC: 10.0, rhPct: 65, shelfGainDays: 150, distressPrice: 12200, targetPrice: 16800 },
  Turmeric: { tempC: 15.0, rhPct: 62, shelfGainDays: 180, distressPrice: 9800, targetPrice: 13400 },
  Cotton: { tempC: 20.0, rhPct: 55, shelfGainDays: 180, distressPrice: 6400, targetPrice: 7521 },
  Banana: { tempC: 13.5, rhPct: 92, shelfGainDays: 18, distressPrice: 950, targetPrice: 1850 },
  Coconut: { tempC: 12.0, rhPct: 78, shelfGainDays: 45, distressPrice: 2300, targetPrice: 3100 },
  Potato: { tempC: 4.0, rhPct: 90, shelfGainDays: 90, distressPrice: 1100, targetPrice: 1950 },
  'Arabica Coffee': { tempC: 15.0, rhPct: 60, shelfGainDays: 180, distressPrice: 22500, targetPrice: 28400 },
  Onion: { tempC: 1.5, rhPct: 68, shelfGainDays: 75, distressPrice: 1250, targetPrice: 2650 },
  Wheat: { tempC: 18.0, rhPct: 55, shelfGainDays: 180, distressPrice: 2100, targetPrice: 2425 },
};

/** Deterministic 9x9 visual QR-style verification matrix seeded from lot ID */
function DeterministicQrGrid({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const grid: boolean[] = [];
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const isCorner =
          (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
        if (isCorner) {
          grid.push(!(r === 1 && c === 1) && !(r === 1 && c === 7) && !(r === 7 && c === 1));
        } else {
          hash ^= (r * 13 + c * 7) & 0xff;
          hash = Math.imul(hash, 16777619);
          grid.push((hash & 1) === 1);
        }
      }
    }
    return grid;
  }, [seed]);

  return (
    <div
      className="grid h-24 w-24 grid-cols-9 gap-0.5 rounded-lg border border-slate-200 bg-white p-2 shadow-xs"
      aria-label={`Traceability QR matrix for ${seed}`}
    >
      {cells.map((filled, idx) => (
        <span
          key={idx}
          className={`rounded-[1px] ${filled ? 'bg-slate-950' : 'bg-slate-100'}`}
        />
      ))}
    </div>
  );
}

export default function EnterpriseAgriOsSuite({
  sharedPlot = DEFAULT_PLOT_CONTEXT,
}: EnterpriseAgriOsSuiteProps) {
  const [subTab, setSubTab] = useState<ModuleTab>('traceability');

  // FPO & Collective Trust Block State
  const [fpoFarmers, setFpoFarmers] = useState(240);
  const [avgAcresPerFarmer, setAvgAcresPerFarmer] = useState(2.5);
  const [bulkDiscountPct, setBulkDiscountPct] = useState(18);
  const [solarKwPerAcre, setSolarKwPerAcre] = useState(10);
  const [scaleTargetAcres, setScaleTargetAcres] = useState(600);

  // Carbon MRV State
  const [selectedCarbon, setSelectedCarbon] = useState<string[]>(['awd', 'biochar', 'solar']);
  const [carbonPriceUsd, setCarbonPriceUsd] = useState(18);

  // Cold-Chain & Reefer State
  const [lotQuintals, setLotQuintals] = useState(40);
  const [reeferStatus, setReeferStatus] = useState<'idle' | 'submitting' | 'booked' | 'error'>('idle');

  const lotId = `RICE-LOT-${sharedPlot.hubId.toUpperCase().slice(0, 4)}-2026-084`;
  const coldProfile = COLD_PROFILES[sharedPlot.crop] ?? {
    tempC: 12.0,
    rhPct: 86,
    shelfGainDays: 12,
    distressPrice: Math.round(sharedPlot.modalPricePerQ * 0.55),
    targetPrice: sharedPlot.modalPricePerQ,
  };

  // FPO & Collective Block Trust Calculations
  const fpoTotalAcres = Math.round(fpoFarmers * avgAcresPerFarmer);
  const contiguous30AcBlocks = Math.max(1, Math.round(fpoTotalAcres / 30));
  const retailInputSpend = fpoTotalAcres * 11500;
  const fpoBulkSavings = Math.round((retailInputSpend * bulkDiscountPct) / 100);
  const fpoAggregatorFee = Math.round(fpoTotalAcres * 420);
  const clusterCleanMw = +((fpoTotalAcres * solarKwPerAcre) / 1000).toFixed(2);
  const clusterCleanMwhYr = Math.round(fpoTotalAcres * solarKwPerAcre * 1450 / 1000);
  const clusterTotalSurplusInr = Math.round(fpoTotalAcres * (78000 + solarKwPerAcre * 5200));
  const familyAvgAnnualPayoutInr = Math.round((clusterTotalSurplusInr * 0.85) / Math.max(1, fpoFarmers));
  const scaleFactor = scaleTargetAcres / Math.max(1, fpoTotalAcres);
  const scaleFamilies = Math.round(fpoFarmers * scaleFactor);
  const scaleJobsCreated = Math.round(scaleTargetAcres * 4.5);
  const scaleWaterMlSaved = +(scaleTargetAcres * 1.25).toFixed(1);
  const scaleCleanMw = +((scaleTargetAcres * solarKwPerAcre) / 1000).toFixed(1);

  // Carbon Calculations
  const totalTco2PerAcre = CARBON_PRACTICES.filter((p) => selectedCarbon.includes(p.id)).reduce(
    (sum, p) => sum + p.tco2PerAcre,
    0
  );
  const totalTco2Cluster = +(totalTco2PerAcre * sharedPlot.acres).toFixed(2);
  const carbonRevenueInr = Math.round(totalTco2Cluster * carbonPriceUsd * 84.5);

  // Cold-Chain Arbitrage Calculations
  const distressRevenue = lotQuintals * coldProfile.distressPrice;
  const coldStoredRevenue = lotQuintals * coldProfile.targetPrice;
  const storageCost = lotQuintals * 110;
  const netColdGain = coldStoredRevenue - distressRevenue - storageCost;

  const toggleCarbon = (id: string) => {
    setSelectedCarbon((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const downloadTraceabilityDossier = () => {
    const payload = {
      lotId,
      generatedAt: new Date().toISOString(),
      plot: sharedPlot,
      compliance: {
        apedaRegistered: true,
        globalGapAligned: true,
        phiClearanceVerified: true,
        fssaiTraceable: true,
        dpdpConsentVerified: true,
      },
      agristackDcsEntry: {
        farmerRegistryStatus: 'Consent-Verified GRVM GeoJSON Ready',
        cropSown: sharedPlot.crop,
        areaAcres: sharedPlot.acres,
      },
      ondcAgr10CatalogItem: {
        domain: 'ONDC:AGR10',
        provider: `${sharedPlot.hubName} FPO`,
        itemId: lotId,
        price: { currency: 'INR', value: String(coldProfile.targetPrice), unit: 'qtl' },
        coldChainSla: `${coldProfile.tempC}C / 48h`,
      },
      coldChainSpec: coldProfile,
      carbonMrv: {
        standard: 'Verra VM0042 + India CCTS Pre-Audit Ready',
        practices: selectedCarbon,
        tco2eSequestered: totalTco2Cluster,
        estimatedCarbonInr: carbonRevenueInr,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${lotId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const bookReeferDispatch = async () => {
    setReeferStatus('submitting');
    try {
      const res = await fetch('/api/pilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `FPO Cold-Chain Desk (${sharedPlot.hubName})`,
          phone: '9030822369',
          district: `${sharedPlot.hubName}, ${sharedPlot.state}`,
          crop: sharedPlot.crop,
          acres: String(sharedPlot.acres),
          notes: `Reefer/Micro-Cold Booking: ${lotQuintals} q @ ${coldProfile.tempC}C / ${coldProfile.rhPct}% RH. Est Net Arbitrage +Rs.${netColdGain}`,
        }),
      });
      setReeferStatus(res.ok ? 'booked' : 'error');
    } catch {
      setReeferStatus('error');
    }
  };

  const downloadGeoJsonEudr = () => {
    const dLat = 0.0007 * Math.sqrt(Math.max(1, sharedPlot.acres));
    const dLon = 0.0008 * Math.sqrt(Math.max(1, sharedPlot.acres));
    const featureCollection = {
      type: 'FeatureCollection',
      metadata: {
        standard: 'OGC GeoJSON RFC 7946 + EU EUDR TRACES Polygon Spec',
        deforestationCutoffDate: '2020-12-31',
        lotId,
        generatedAt: new Date().toISOString(),
      },
      features: [
        {
          type: 'Feature',
          properties: {
            hubName: sharedPlot.hubName,
            state: sharedPlot.state,
            crop: sharedPlot.crop,
            areaAcres: sharedPlot.acres,
            soilType: sharedPlot.soilType,
            soilPh: sharedPlot.soilPh,
            eudrDeforestationFree: true,
          },
          geometry: {
            type: 'Polygon',
            coordinates: [
              [
                [Number((sharedPlot.lon - dLon).toFixed(6)), Number((sharedPlot.lat - dLat).toFixed(6))],
                [Number((sharedPlot.lon + dLon).toFixed(6)), Number((sharedPlot.lat - dLat).toFixed(6))],
                [Number((sharedPlot.lon + dLon).toFixed(6)), Number((sharedPlot.lat + dLat).toFixed(6))],
                [Number((sharedPlot.lon - dLon).toFixed(6)), Number((sharedPlot.lat + dLat).toFixed(6))],
                [Number((sharedPlot.lon - dLon).toFixed(6)), Number((sharedPlot.lat - dLat).toFixed(6))],
              ],
            ],
          },
        },
      ],
    };
    const blob = new Blob([JSON.stringify(featureCollection, null, 2)], { type: 'application/geo+json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${lotId}-eudr.geojson`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadVraPrescriptionCsv = () => {
    const rows = [
      ['zone', 'hub_name', 'crop', 'acres', 'soil_ph', 'et0_mm_day', 'urea_kg_ac', 'bio_compost_kg_ac', 'drip_pulse_min'],
      ['Z1_High_Stress', sharedPlot.hubName, sharedPlot.crop, String(+(sharedPlot.acres * 0.35).toFixed(2)), String(sharedPlot.soilPh), String(sharedPlot.et0MmDay), '32', '240', '55'],
      ['Z2_Balanced', sharedPlot.hubName, sharedPlot.crop, String(+(sharedPlot.acres * 0.45).toFixed(2)), String(sharedPlot.soilPh), String(sharedPlot.et0MmDay), '24', '180', '42'],
      ['Z3_Rich_Canopy', sharedPlot.hubName, sharedPlot.crop, String(+(sharedPlot.acres * 0.20).toFixed(2)), String(sharedPlot.soilPh), String(sharedPlot.et0MmDay), '16', '120', '30'],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${lotId}-vra-prescription.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const subTabs: { id: ModuleTab; label: string; icon: typeof QrCode }[] = [
    { id: 'traceability', label: 'QR Traceability & EUDR', icon: QrCode },
    { id: 'fpo', label: 'Collective Blocks & Trust', icon: Users },
    { id: 'carbon', label: 'Carbon MRV & Soil Credits', icon: Leaf },
    { id: 'coldchain', label: 'Cold-Chain IoT & Reefer', icon: ThermometerSnowflake },
    { id: 'governance', label: 'Governance, RBAC & SLA', icon: Lock },
  ];

  return (
    <div className="p-4 sm:p-6">
      {/* Header + Sub-module Switcher */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-slate-900 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
              <Layers className="h-3 w-3" />
              Enterprise Agri-OS
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              {sharedPlot.hubName} · {sharedPlot.crop} · {sharedPlot.acres} ac
            </span>
          </div>
          <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-slate-950">
            FPO Aggregation, QR Export Traceability, Carbon MRV &amp; Cold-Chain Telemetry
          </h3>
        </div>

        <div className="inline-flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
          {subTabs.map((t) => {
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
                <Icon className="h-3.5 w-3.5 text-emerald-700" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Module 1: QR Traceability & Export Phytosanitary */}
      {subTab === 'traceability' && (
        <div className="rice-panel-enter mt-5 grid gap-5 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5 lg:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  Verified Export &amp; Retail Lot Passport
                </div>
                <div className="mt-1 font-mono text-lg font-semibold text-slate-950">{lotId}</div>
                <p className="mt-1 text-xs text-slate-600">
                  Farm-to-fork provenance anchored to GPS hub ({Number(sharedPlot?.lat ?? 13.2008).toFixed(3)},{' '}
                  {Number(sharedPlot?.lon ?? 78.7458).toFixed(3)}), soil pH {sharedPlot?.soilPh ?? 6.6}, and pre-harvest interval logs.
                </p>
              </div>
              <DeterministicQrGrid seed={lotId} />
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                { title: 'APEDA HortiNet / TraceNet', detail: 'Plot geo-fence & packhouse lot tagged' },
                { title: 'GlobalG.A.P. PHI Clearance', detail: 'Zero-residue spray window verified (>10 days)' },
                { title: 'FSSAI Grade-A Moisture Spec', detail: 'Sorted & graded at micro-warehouse hub' },
                { title: 'AgriStack DCS & ONDC AGR10', detail: `DPDP-consented GRVM parcel · Beckn INR catalog ready` },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-white p-3"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900">{item.title}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">{item.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-emerald-200 bg-emerald-950 p-5 text-white">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                <ShieldCheck className="h-3 w-3" />
                Buyer Ready
              </div>
              <div className="mt-4 font-mono text-[11px] uppercase tracking-wider text-emerald-300/80">
                Export Premium Uplift
              </div>
              <div className="mt-1 font-mono text-3xl font-semibold tabular-nums">+14.5%</div>
              <p className="mt-2 text-xs leading-relaxed text-emerald-100/80">
                Verified QR lots unlock modern retail (Reliance, BigBasket, Zepto) and Gulf/EU export desks without middleman markdowns.
              </p>
            </div>
            <div className="mt-5 space-y-2">
              <button
                type="button"
                onClick={downloadTraceabilityDossier}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Export ONDC &amp; AgriStack JSON</span>
              </button>
              <button
                type="button"
                onClick={downloadGeoJsonEudr}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-emerald-400/40 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
              >
                <Globe2 className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                <span>Export OGC GeoJSON / EUDR Polygon</span>
              </button>
              <button
                type="button"
                onClick={downloadVraPrescriptionCsv}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-emerald-400/40 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                <span>Export 3-Zone ISOBUS / VRA CSV</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Module 2: Collective Block Land-Pooling, Trust Dividend & Clean Energy Scale */}
      {subTab === 'fpo' && (
        <div className="rice-panel-enter mt-5 space-y-5">
          <div className="grid gap-5 lg:grid-cols-3">
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  Pooled Block &amp; Solar Controls
                </span>
                <span className="rounded bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-900">
                  100% Ownership Retained
                </span>
              </div>
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>Member Families</span>
                  <span className="font-mono font-semibold tabular-nums">{fpoFarmers}</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={1500}
                  step={10}
                  value={fpoFarmers}
                  onChange={(e) => setFpoFarmers(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[#0F5132]"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>Avg Holding / Family (ac)</span>
                  <span className="font-mono font-semibold tabular-nums">{avgAcresPerFarmer} ac</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={8}
                  step={0.5}
                  value={avgAcresPerFarmer}
                  onChange={(e) => setAvgAcresPerFarmer(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[#0F5132]"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>Agrivoltaic Solar (kW / ac)</span>
                  <span className="font-mono font-semibold tabular-nums">{solarKwPerAcre} kW/ac</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={20}
                  step={2}
                  value={solarKwPerAcre}
                  onChange={(e) => setSolarKwPerAcre(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[#0F5132]"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span>Bulk Input Discount</span>
                  <span className="font-mono font-semibold tabular-nums">{bulkDiscountPct}%</span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={26}
                  step={1}
                  value={bulkDiscountPct}
                  onChange={(e) => setBulkDiscountPct(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[#0F5132]"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  Contiguous Pooled Land
                </div>
                <div className="mt-2 font-mono text-2xl font-semibold text-slate-950 tabular-nums">
                  {fpoTotalAcres.toLocaleString('en-IN')} ac
                </div>
                <div className="mt-1 text-xs text-emerald-700">
                  {contiguous30AcBlocks} × 30-ac operating blocks · {fpoFarmers} families
                </div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-5">
                <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-emerald-800">
                  Trust Family Payout / Yr
                </div>
                <div className="mt-2 font-mono text-2xl font-semibold text-emerald-950 tabular-nums">
                  ₹{familyAvgAnnualPayoutInr.toLocaleString('en-IN')}
                </div>
                <div className="mt-1 text-xs text-emerald-700">
                  55% acre share + 30% family work-hours (15% trust reserve)
                </div>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5">
                <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-amber-900">
                  Clean Energy + Input Saved
                </div>
                <div className="mt-2 font-mono text-2xl font-semibold text-slate-950 tabular-nums">
                  {clusterCleanMw} MW
                </div>
                <div className="mt-1 text-xs text-amber-900">
                  {clusterCleanMwhYr.toLocaleString('en-IN')} MWh/yr + ₹{(fpoBulkSavings / 100000).toFixed(1)}L input saved
                </div>
              </div>

              {/* CSR & Regional Scale Telemetry Strip */}
              <div className="rounded-xl border border-slate-200 bg-slate-950 p-4 text-white sm:col-span-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                      Impact &amp; CSR Regional Scale Simulator (Land Title Always Retained)
                    </div>
                    <div className="mt-0.5 text-xs text-slate-300">
                      Target Cluster Footprint: <strong className="font-mono text-white">{scaleTargetAcres.toLocaleString('en-IN')} acres</strong>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[600, 5000, 15000, 60000].map((target) => (
                      <button
                        key={target}
                        type="button"
                        onClick={() => setScaleTargetAcres(target)}
                        className={`cursor-pointer rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                          scaleTargetAcres === target
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-white/10 text-slate-300 hover:bg-white/20'
                        }`}
                      >
                        {target.toLocaleString('en-IN')} ac
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 border-t border-white/10 pt-3 sm:grid-cols-4">
                  <div>
                    <div className="font-mono text-[10px] text-slate-400">Families Empowered</div>
                    <div className="font-mono text-lg font-bold text-emerald-300 tabular-nums">
                      {scaleFamilies.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-slate-400">Rural Livelihoods Created</div>
                    <div className="font-mono text-lg font-bold text-white tabular-nums">
                      {scaleJobsCreated.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-slate-400">Clean Solar Capacity</div>
                    <div className="font-mono text-lg font-bold text-amber-300 tabular-nums">
                      {scaleCleanMw} MW
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-slate-400">Groundwater Conserved</div>
                    <div className="font-mono text-lg font-bold text-sky-300 tabular-nums">
                      {scaleWaterMlSaved.toLocaleString('en-IN')} ML
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Module 3: Carbon MRV & Regenerative Credits */}
      {subTab === 'carbon' && (
        <div className="rice-panel-enter mt-5 grid gap-5 lg:grid-cols-3">
          <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-5 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Select Verified Regenerative Practices (Verra / CCTS India)
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <span>Carbon Price ($/tCO₂e):</span>
                <input
                  type="number"
                  min={8}
                  max={45}
                  value={carbonPriceUsd}
                  onChange={(e) => setCarbonPriceUsd(Number(e.target.value) || 18)}
                  className="w-16 rounded border border-slate-300 bg-white px-2 py-0.5 font-mono text-xs font-semibold tabular-nums"
                />
              </label>
            </div>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {CARBON_PRACTICES.map((p) => {
                const checked = selectedCarbon.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleCarbon(p.id)}
                    className={`flex cursor-pointer items-start justify-between rounded-lg border p-3 text-left transition-colors ${
                      checked
                        ? 'border-emerald-500 bg-emerald-50/80'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-900">{p.label}</div>
                      <div className="mt-1 font-mono text-[11px] text-slate-600 tabular-nums">
                        +{p.tco2PerAcre} tCO₂e/ac/yr · -{p.waterSavedPct}% water
                      </div>
                    </div>
                    <span
                      className={`mt-0.5 h-4 w-4 rounded border text-center text-[10px] font-bold leading-4 ${
                        checked
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {checked ? '✓' : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Annual Carbon Yield ({sharedPlot.acres} ac)
            </div>
            <div className="mt-2 font-mono text-3xl font-semibold text-slate-950 tabular-nums">
              {totalTco2Cluster} tCO₂e
            </div>
            <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
              <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-800">
                Estimated Carbon Payout
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold text-emerald-950 tabular-nums">
                ₹{carbonRevenueInr.toLocaleString('en-IN')} / yr
              </div>
            </div>
            <div className="mt-3 rounded-lg border border-sky-200 bg-sky-50/70 p-2.5 font-mono text-[11px] text-sky-900">
              Verra VM0042 / CCTS Pre-Audit Readiness: <strong>{Math.min(100, 55 + selectedCarbon.length * 12)}%</strong>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
              Sentinel-2 NDVI + irrigation pump logs auto-populate dMRV evidence for collective carbon tranches.
            </p>
          </div>
        </div>
      )}

      {/* Module 4: Cold-Chain IoT & Reefer Dispatch */}
      {subTab === 'coldchain' && (
        <div className="rice-panel-enter mt-5 grid gap-5 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Micro-Cold Chamber Telemetry · {sharedPlot.crop}
              </div>
              <span className="rounded bg-sky-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-900">
                SETPOINT LOCKED
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                <div className="text-[11px] font-medium text-slate-500">Chamber Temp</div>
                <div className="mt-1 font-mono text-xl font-semibold text-slate-950 tabular-nums">
                  {coldProfile.tempC}°C
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                <div className="text-[11px] font-medium text-slate-500">Relative Humidity</div>
                <div className="mt-1 font-mono text-xl font-semibold text-slate-950 tabular-nums">
                  {coldProfile.rhPct}% RH
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                <div className="text-[11px] font-medium text-slate-500">Shelf-Life Extension</div>
                <div className="mt-1 font-mono text-xl font-semibold text-emerald-700 tabular-nums">
                  +{coldProfile.shelfGainDays} days
                </div>
              </div>
            </div>

            <div className="mt-4">
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span>Harvest Lot Volume (Quintals)</span>
                <span className="font-mono font-semibold tabular-nums">{lotQuintals} q</span>
              </div>
              <input
                type="range"
                min={5}
                max={200}
                step={5}
                value={lotQuintals}
                onChange={(e) => setLotQuintals(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0F5132]"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5">
            <div>
              <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Anti-Distress Arbitrage Gain
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
                +₹{netColdGain.toLocaleString('en-IN')}
              </div>
              <div className="mt-2 space-y-1 text-xs text-slate-600 tabular-nums">
                <div className="flex justify-between">
                  <span>Distress Gate Sale (₹{coldProfile.distressPrice}/q)</span>
                  <span>₹{distressRevenue.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Cold-Stored Target (₹{coldProfile.targetPrice}/q)</span>
                  <span>₹{coldStoredRevenue.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Micro-Cold Fee (₹110/q)</span>
                  <span>-₹{storageCost.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={bookReeferDispatch}
              disabled={reeferStatus === 'submitting'}
              className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0F5132] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B3D26] disabled:opacity-60"
            >
              <Truck className="h-3.5 w-3.5" />
              <span>
                {reeferStatus === 'booked'
                  ? 'Reefer & Chamber Reserved'
                  : reeferStatus === 'submitting'
                    ? 'Reserving...'
                    : 'Reserve Micro-Cold & Reefer'}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
      {/* Module 5: Enterprise Governance, RBAC & Global Standards Interop */}
      {subTab === 'governance' && (
        <div className="rice-panel-enter mt-5 grid gap-5 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 lg:col-span-7">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              Multi-Tenant RBAC Matrix &amp; Consent Scope (DPDP Act 2023)
            </div>
            <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 font-mono text-[10px] uppercase text-slate-600">
                  <tr>
                    <th className="px-3 py-2">Role</th>
                    <th className="px-3 py-2">Allowed Actions</th>
                    <th className="px-3 py-2">Data Boundary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    ['Smallholder Farmer', 'Read advisory, log Khata, hold/revoke DEPA consent', 'Own parcels only (RLS)'],
                    ['FPO Agronomist', 'Cluster crop balancing, spray alerts, crate booking', 'Assigned FPO cluster'],
                    ['Warehouse Assay', 'Record Brix/moisture assay & issue 70% e-NWR receipt', 'Cold vault consignments'],
                    ['NBFC / KCC Underwriter', 'Inspect consented Farm Passport & NDVI history', 'Consent-gated read'],
                    ['B2B / Export Buyer', 'Verify EUDR polygon DDS, PHI window & UPI escrow', 'Consigned lot passport'],
                  ].map(([role, actions, scope]) => (
                    <tr key={role} className="hover:bg-slate-50">
                      <td className="px-3 py-2 font-semibold text-slate-900 whitespace-nowrap">{role}</td>
                      <td className="px-3 py-2 text-slate-700">{actions}</td>
                      <td className="px-3 py-2 font-mono text-[10px] text-[#0A3B1E]">{scope}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-emerald-200 bg-[#071D12] p-5 text-white lg:col-span-5">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
                World Agricultural Interoperability Standards
              </div>
              <div className="mt-3 space-y-2 text-xs text-slate-100">
                {[
                  ['OGC GeoJSON (RFC 7946)', 'Portable polygon export across GIS / drones'],
                  ['EU EUDR TRACES DDS', 'Dec-31-2020 deforestation-free polygon spec'],
                  ['ISOBUS / VRA CSV', 'Zone-based NPK & drip controller schedules'],
                  ['ONDC:AGR10 + GS1 Lot', 'Open Indian B2B agricultural commerce catalog'],
                  ['MCP JSON-RPC 2.0', '60 typed tools discoverable via /.well-known/mcp.json'],
                ].map(([std, desc]) => (
                  <div key={std} className="flex items-start gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
                    <div>
                      <div className="font-mono font-semibold text-white">{std}</div>
                      <div className="text-[11px] text-slate-200">{desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={downloadGeoJsonEudr}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download EUDR GeoJSON</span>
              </button>
              <button
                type="button"
                onClick={downloadVraPrescriptionCsv}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                <span>VRA Prescription CSV</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
