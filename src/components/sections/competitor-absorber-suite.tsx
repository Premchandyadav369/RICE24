'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  Check,
  CheckCircle2,
  CloudLightning,
  Cpu,
  Download,
  FileCheck2,
  Globe2,
  Layers,
  Minus,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Thermometer,
  Zap,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';
import {
  computeIotVpdAndVra,
  evaluateDpiCreditAndOndcCheckout,
  evaluateParametricInsurance,
  verifyEudrAndMrlExport,
  verifySeedQrAndBasket,
  type ParametricTriggerId,
} from '@/lib/agritech-absorber-engine';

export type AbsorberTabId = 'iot' | 'eudr' | 'parametric' | 'inputs' | 'dpi_ondc';

interface CompetitorRow {
  competitor: string;
  archetype: string;
  valuationOrScale: string;
  singleWedgeLimit: string;
  absorbedIntoTab: AbsorberTabId;
  absorbedLabel: string;
  capabilities: {
    advisory: boolean;
    inputs: boolean;
    iotVra: boolean;
    satelliteEudr: boolean;
    coldWhr: boolean;
    ondcLogistics: boolean;
    fintechEscrow: boolean;
    parametric: boolean;
    antiGlut: boolean;
    cleanEnergy: boolean;
  };
}

const COMPETITOR_MATRIX: CompetitorRow[] = [
  {
    competitor: 'DeHaat',
    archetype: 'Full-Stack Input + Output Franchise',
    valuationOrScale: '~$700M peak · 2M+ farmers',
    singleWedgeLimit: 'Offline agent capex heavy; no agrivoltaics or solar micro-cold moat',
    absorbedIntoTab: 'inputs',
    absorbedLabel: 'FPO Bulk + Output',
    capabilities: { advisory: true, inputs: true, iotVra: false, satelliteEudr: false, coldWhr: false, ondcLogistics: true, fintechEscrow: true, parametric: false, antiGlut: false, cleanEnergy: false },
  },
  {
    competitor: 'AgroStar / BigHaat',
    archetype: 'Agri-Input E-Commerce',
    valuationOrScale: '$100M+ raised · Input retail',
    singleWedgeLimit: 'Incentivized to upsell chemical baskets; stops before harvest',
    absorbedIntoTab: 'inputs',
    absorbedLabel: 'QR Seed Shield',
    capabilities: { advisory: true, inputs: true, iotVra: false, satelliteEudr: false, coldWhr: false, ondcLogistics: false, fintechEscrow: false, parametric: false, antiGlut: false, cleanEnergy: false },
  },
  {
    competitor: 'Fasal',
    archetype: 'IoT Micro-Climate Hardware + SaaS',
    valuationOrScale: '$12M+ · Horticulture sensors',
    singleWedgeLimit: 'Hardware capex friction per farm; zero cold-room, WHR, or buyer escrow',
    absorbedIntoTab: 'iot',
    absorbedLabel: 'IoT VPD & VRA',
    capabilities: { advisory: true, inputs: false, iotVra: true, satelliteEudr: false, coldWhr: false, ondcLogistics: false, fintechEscrow: false, parametric: false, antiGlut: false, cleanEnergy: false },
  },
  {
    competitor: 'Climate FieldView',
    archetype: 'Global Precision VRA & Mapping',
    valuationOrScale: 'Bayer global precision leader',
    singleWedgeLimit: 'Built for 500-acre Western machinery; misses 2-ac Indian FPO + UPI rails',
    absorbedIntoTab: 'iot',
    absorbedLabel: '3-Zone VRA',
    capabilities: { advisory: true, inputs: false, iotVra: true, satelliteEudr: true, coldWhr: false, ondcLogistics: false, fintechEscrow: false, parametric: false, antiGlut: false, cleanEnergy: false },
  },
  {
    competitor: 'Cropin Cloud',
    archetype: 'Enterprise SaaS & EUDR Compliance',
    valuationOrScale: '$30M+ · B2B enterprise SaaS',
    singleWedgeLimit: 'Pure B2B SaaS ceiling (~$2/ac); no village micro-cold or T+0 farmer fintech',
    absorbedIntoTab: 'eudr',
    absorbedLabel: 'EUDR Polygon Gate',
    capabilities: { advisory: true, inputs: false, iotVra: false, satelliteEudr: true, coldWhr: false, ondcLogistics: false, fintechEscrow: false, parametric: false, antiGlut: false, cleanEnergy: false },
  },
  {
    competitor: 'SatSure',
    archetype: 'Space-Tech Underwriting & Risk',
    valuationOrScale: '$20M+ · Bank & Insurer API',
    singleWedgeLimit: 'Data pipe sold to banks only; does not execute field cooling or buyer sale',
    absorbedIntoTab: 'parametric',
    absorbedLabel: 'Parametric Claims',
    capabilities: { advisory: false, inputs: false, iotVra: false, satelliteEudr: true, coldWhr: false, ondcLogistics: false, fintechEscrow: false, parametric: true, antiGlut: false, cleanEnergy: false },
  },
  {
    competitor: 'Arya.ag',
    archetype: 'Warehouse Receipt & Grain Storage',
    valuationOrScale: 'Profitable leader · Grain WHR',
    singleWedgeLimit: 'Grain warehouse centric; lacks perishable solar cold, agrivoltaics & VRA',
    absorbedIntoTab: 'dpi_ondc',
    absorbedLabel: '70% e-NWR WHR',
    capabilities: { advisory: false, inputs: false, iotVra: false, satelliteEudr: false, coldWhr: true, ondcLogistics: true, fintechEscrow: true, parametric: false, antiGlut: false, cleanEnergy: false },
  },
  {
    competitor: 'Ninjacart / WayCool',
    archetype: 'B2B Fresh Produce Logistics',
    valuationOrScale: '$1B+ GMV · Fresh supply chain',
    singleWedgeLimit: 'Thin 3–5% logistics spread; high spoilage without pre-cooling or agronomic control',
    absorbedIntoTab: 'dpi_ondc',
    absorbedLabel: 'ONDC & B2B Escrow',
    capabilities: { advisory: false, inputs: false, iotVra: false, satelliteEudr: false, coldWhr: true, ondcLogistics: true, fintechEscrow: true, parametric: false, antiGlut: false, cleanEnergy: false },
  },
  {
    competitor: 'Samunnati',
    archetype: 'FPO Value-Chain Finance',
    valuationOrScale: 'Leading FPO NBFC network',
    singleWedgeLimit: 'NBFC balance-sheet lender without telemetry, solar micro-cold, or anti-glut coordination',
    absorbedIntoTab: 'dpi_ondc',
    absorbedLabel: 'AgriStack + KCC',
    capabilities: { advisory: false, inputs: false, iotVra: false, satelliteEudr: false, coldWhr: false, ondcLogistics: false, fintechEscrow: true, parametric: false, antiGlut: false, cleanEnergy: false },
  },
  {
    competitor: 'Plantix',
    archetype: 'AI Leaf Doctor App',
    valuationOrScale: '30M+ downloads · Vision AI',
    singleWedgeLimit: 'Monetization bottleneck; high DAU, zero harvest escrow or cold-room capture',
    absorbedIntoTab: 'iot',
    absorbedLabel: 'PlantVillage+IP102',
    capabilities: { advisory: true, inputs: false, iotVra: false, satelliteEudr: false, coldWhr: false, ondcLogistics: false, fintechEscrow: false, parametric: false, antiGlut: false, cleanEnergy: false },
  },
];

function MatrixMark({ on }: { on: boolean }) {
  return on ? (
    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
      <Check className="h-3.5 w-3.5" />
    </span>
  ) : (
    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-slate-400">
      <Minus className="h-3 w-3" />
    </span>
  );
}

function formatInr(v: number): string {
  return `₹${Math.round(v).toLocaleString('en-IN')}`;
}

export function CompetitorAbsorberSuite({
  variant = 'workspace',
}: {
  variant?: 'investor' | 'workspace';
}) {
  const { activePlot, lang } = useRiceOs();
  const isTe = lang === 'te';

  const [tab, setTab] = useState<AbsorberTabId>('iot');
  const [serverVerified, setServerVerified] = useState<boolean>(false);

  // Module 1: IoT VPD + VRA State (Fasal + Climate FieldView)
  const [canopyTempC, setCanopyTempC] = useState<number>(27.5);
  const [rhPct, setRhPct] = useState<number>(82);
  const [leafWetHrs, setLeafWetHrs] = useState<number>(8);
  const [soil15Pct, setSoil15Pct] = useState<number>(26);

  // Module 2: EUDR + MRL Gate State (Cropin Cloud)
  const [eudrCommodity, setEudrCommodity] = useState<string>(activePlot.crop || 'Arabica Coffee');
  const [lastSprayDate, setLastSprayDate] = useState<string>('2026-12-10');
  const [harvestDate, setHarvestDate] = useState<string>('2026-12-24');
  const [phiDays, setPhiDays] = useState<number>(7);

  // Module 3: Parametric Weather/NDVI Insurance (SatSure + Skymet)
  const [triggerId, setTriggerId] = useState<ParametricTriggerId>('dry_spell_12d');
  const [observedVal, setObservedVal] = useState<number>(16);
  const [sumInsuredPerAcre, setSumInsuredPerAcre] = useState<number>(50000);

  // Module 4: Genuine Seed QR + FPO Bulk Basket (AgroStar + DeHaat)
  const [batchCode, setBatchCode] = useState<string>('CIBRC-2026-TM84');
  const [preferBioFirst, setPreferBioFirst] = useState<boolean>(true);

  // Module 5: AgriStack UFSI + 70% WHR + ONDC AGR10 (Arya.ag + Samunnati + Ninjacart)
  const [lotQuintals, setLotQuintals] = useState<number>(48);
  const [fpoScore, setFpoScore] = useState<number>(91);

  useEffect(() => {
    setEudrCommodity(activePlot.crop || 'Arabica Coffee');
  }, [activePlot.crop]);

  // Ping backend absorber route to keep live API verification true
  useEffect(() => {
    let alive = true;
    fetch('/api/agritech/absorber', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        module: 'iot',
        payload: { crop: activePlot.crop, acres: activePlot.acres, canopyTempC, relativeHumidityPct: rhPct, leafWetnessHours: leafWetHrs, soilMoisture15CmPct: soil15Pct },
      }),
    })
      .then((r) => (r.ok ? setServerVerified(true) : null))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [activePlot.crop, activePlot.acres, canopyTempC, rhPct, leafWetHrs, soil15Pct]);

  const iotResult = useMemo(
    () =>
      computeIotVpdAndVra({
        crop: activePlot.crop,
        acres: activePlot.acres,
        canopyTempC,
        relativeHumidityPct: rhPct,
        leafWetnessHours: leafWetHrs,
        soilMoisture15CmPct: soil15Pct,
        soilMoisture45CmPct: Math.min(55, soil15Pct + 5),
      }),
    [activePlot.crop, activePlot.acres, canopyTempC, rhPct, leafWetHrs, soil15Pct]
  );

  const eudrResult = useMemo(() => {
    const lat = activePlot.lat || 13.204;
    const lon = activePlot.lon || 78.748;
    return verifyEudrAndMrlExport({
      hubName: activePlot.hubName,
      crop: eudrCommodity,
      acres: activePlot.acres,
      farmerId: 'FPO-IND-2026-084',
      lastSprayDate,
      harvestDate,
      phiDays,
      polygonCoords: [
        [lat, lon],
        [lat, lon + 0.002],
        [lat + 0.0016, lon + 0.002],
        [lat + 0.0016, lon],
      ],
    });
  }, [activePlot.hubName, activePlot.acres, activePlot.lat, activePlot.lon, eudrCommodity, lastSprayDate, harvestDate, phiDays]);

  const parametricResult = useMemo(
    () =>
      evaluateParametricInsurance({
        hubName: activePlot.hubName,
        crop: activePlot.crop,
        acres: activePlot.acres,
        sumInsuredPerAcreInr: sumInsuredPerAcre,
        triggerId,
        observedValue: observedVal,
      }),
    [activePlot.hubName, activePlot.crop, activePlot.acres, sumInsuredPerAcre, triggerId, observedVal]
  );

  const inputsResult = useMemo(
    () =>
      verifySeedQrAndBasket({
        batchCode,
        crop: activePlot.crop,
        acres: activePlot.acres,
        preferBioFirst,
      }),
    [batchCode, activePlot.crop, activePlot.acres, preferBioFirst]
  );

  const dpiOndcResult = useMemo(
    () =>
      evaluateDpiCreditAndOndcCheckout({
        farmerName: 'Cluster Member Block #04',
        hubName: activePlot.hubName,
        crop: activePlot.crop,
        acres: activePlot.acres,
        quintals: lotQuintals,
        modalPricePerQInr: activePlot.modalPricePerQ || 3120,
        fpoScore,
      }),
    [activePlot.hubName, activePlot.crop, activePlot.acres, activePlot.modalPricePerQ, lotQuintals, fpoScore]
  );

  const downloadEudrDds = () => {
    const blob = new Blob([JSON.stringify(eudrResult.geojsonFeature, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${eudrResult.ddsReferenceId}.geojson`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* 1. Category Killer Competitor Absorption Scorecard */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#0A3B1E]">
              <Layers className="h-3.5 w-3.5" />
              {isTe
                ? '10 ప్రధాన అగ్రిటెక్ పోటీదారులను మించిన సమగ్ర OS'
                : 'Category Killer Matrix • 10 Competitors Absorbed Into 1 Operating System'}
            </div>
            <h3 className="mt-2 text-xl sm:text-2xl font-extrabold text-slate-900">
              {variant === 'investor'
                ? 'Every Single-Wedge Agritech Startup Becomes One Feature Inside RICE Bharat'
                : 'Full-Stack Agritech Super-OS: IoT VPD/VRA, EUDR Export, Parametric Claims & DPI/ONDC'}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 max-w-3xl">
              {variant === 'investor'
                ? 'Indian & global agritech peers monetize 1–2 isolated layers (input retail, IoT sticks, SaaS, grain warehousing, or B2B trucking). Click any row badge below to test RICE’s live working equivalent for '
                : 'All modules below sync automatically with your selected plot '}
              <strong className="text-[#0A3B1E]">
                {activePlot.hubName} • {activePlot.crop} • {activePlot.acres} ac
              </strong>
              .
            </p>
          </div>
          <div className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 font-mono text-[11px] font-bold text-emerald-900">
            <Activity className="h-3.5 w-3.5 text-emerald-700" />
            {serverVerified ? 'LIVE API /api/agritech/absorber ACTIVE' : 'DETERMINISTIC ENGINE READY'}
          </div>
        </div>

        <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full min-w-[980px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 font-mono text-[10px] uppercase tracking-wider text-slate-600">
                <th className="whitespace-nowrap px-3.5 py-3 font-bold">Platform</th>
                <th className="whitespace-nowrap px-2 py-3 text-center">AI/Leaf</th>
                <th className="whitespace-nowrap px-2 py-3 text-center">Inputs</th>
                <th className="whitespace-nowrap px-2 py-3 text-center">IoT/VRA</th>
                <th className="whitespace-nowrap px-2 py-3 text-center">EUDR/Sat</th>
                <th className="whitespace-nowrap px-2 py-3 text-center">Cold/WHR</th>
                <th className="whitespace-nowrap px-2 py-3 text-center">ONDC/B2B</th>
                <th className="whitespace-nowrap px-2 py-3 text-center">T+0 Fin</th>
                <th className="whitespace-nowrap px-2 py-3 text-center">Parametric</th>
                <th className="whitespace-nowrap px-2 py-3 text-center">Anti-Glut</th>
                <th className="whitespace-nowrap px-2 py-3 text-center">Solar MW</th>
                <th className="whitespace-nowrap px-3.5 py-3 text-right">Test in RICE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {/* Highlighted RICE Row */}
              <tr className="bg-emerald-50/70 font-semibold">
                <td className="px-3.5 py-3">
                  <div className="font-extrabold text-[#0A3B1E]">RICE Bharat OS (Ours)</div>
                  <div className="text-[10px] font-normal text-emerald-800">
                    52 MCP Tools · 4 Compounding Cashflows / Acre
                  </div>
                </td>
                {Array.from({ length: 10 }).map((_, idx) => (
                  <td key={idx} className="px-2.5 py-3 text-center">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#0A3B1E] text-white">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  </td>
                ))}
                <td className="px-3.5 py-3 text-right font-mono text-[10px] font-bold text-[#0A3B1E]">
                  10 / 10 ALL-IN-ONE
                </td>
              </tr>

              {COMPETITOR_MATRIX.map((row) => (
                <tr key={row.competitor} className="hover:bg-slate-50/70">
                  <td className="px-3.5 py-2.5">
                    <div className="font-bold text-slate-900">{row.competitor}</div>
                    <div className="text-[10px] text-slate-500">{row.singleWedgeLimit}</div>
                  </td>
                  <td className="px-2.5 py-2.5 text-center"><MatrixMark on={row.capabilities.advisory} /></td>
                  <td className="px-2.5 py-2.5 text-center"><MatrixMark on={row.capabilities.inputs} /></td>
                  <td className="px-2.5 py-2.5 text-center"><MatrixMark on={row.capabilities.iotVra} /></td>
                  <td className="px-2.5 py-2.5 text-center"><MatrixMark on={row.capabilities.satelliteEudr} /></td>
                  <td className="px-2.5 py-2.5 text-center"><MatrixMark on={row.capabilities.coldWhr} /></td>
                  <td className="px-2.5 py-2.5 text-center"><MatrixMark on={row.capabilities.ondcLogistics} /></td>
                  <td className="px-2.5 py-2.5 text-center"><MatrixMark on={row.capabilities.fintechEscrow} /></td>
                  <td className="px-2.5 py-2.5 text-center"><MatrixMark on={row.capabilities.parametric} /></td>
                  <td className="px-2.5 py-2.5 text-center"><MatrixMark on={row.capabilities.antiGlut} /></td>
                  <td className="px-2.5 py-2.5 text-center"><MatrixMark on={row.capabilities.cleanEnergy} /></td>
                  <td className="px-3.5 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => setTab(row.absorbedIntoTab)}
                      className="whitespace-nowrap rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-[10px] font-bold text-[#0A3B1E] hover:bg-emerald-100 transition"
                    >
                      {row.absorbedLabel} ↓
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Interactive Live Competitor-Killer Sandboxes */}
      <div className="rounded-3xl border border-slate-200 bg-slate-50/60 p-5 sm:p-6">
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
          {[
            { id: 'iot' as AbsorberTabId, label: '1. Fasal IoT VPD & FieldView 3-Zone VRA', icon: Thermometer },
            { id: 'eudr' as AbsorberTabId, label: '2. Cropin EUDR Polygon & MRL Export Gate', icon: Globe2 },
            { id: 'parametric' as AbsorberTabId, label: '3. SatSure Parametric Auto-Payout', icon: CloudLightning },
            { id: 'inputs' as AbsorberTabId, label: '4. AgroStar QR Seed Shield & DeHaat Bulk', icon: QrCode },
            { id: 'dpi_ondc' as AbsorberTabId, label: '5. AgriStack UFSI + Arya WHR + ONDC Escrow', icon: Zap },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold ${
                  active
                    ? 'border-[#0A3B1E] bg-[#0A3B1E] text-white shadow-xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* SANDBOX 1: Fasal + Climate FieldView IoT VPD & 3-Zone VRA */}
        {tab === 'iot' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0A3B1E]">
                Micro-Climate Node + Variable-Rate Telemetry
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="block">
                  <span className="font-semibold text-slate-700">Canopy Temp: {canopyTempC}°C</span>
                  <input type="range" min={14} max={44} step={0.5} value={canopyTempC} onChange={(e) => setCanopyTempC(Number(e.target.value))} className="mt-1.5 w-full accent-emerald-700" />
                </label>
                <label className="block">
                  <span className="font-semibold text-slate-700">Canopy RH: {rhPct}%</span>
                  <input type="range" min={25} max={96} step={1} value={rhPct} onChange={(e) => setRhPct(Number(e.target.value))} className="mt-1.5 w-full accent-emerald-700" />
                </label>
                <label className="block">
                  <span className="font-semibold text-slate-700">Leaf Wetness: {leafWetHrs}h/day</span>
                  <input type="range" min={0} max={18} step={1} value={leafWetHrs} onChange={(e) => setLeafWetHrs(Number(e.target.value))} className="mt-1.5 w-full accent-amber-600" />
                </label>
                <label className="block">
                  <span className="font-semibold text-slate-700">15cm Moisture: {soil15Pct}%</span>
                  <input type="range" min={10} max={50} step={1} value={soil15Pct} onChange={(e) => setSoil15Pct(Number(e.target.value))} className="mt-1.5 w-full accent-sky-600" />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[10px] font-mono uppercase text-slate-500">Tetens VPD</div>
                  <div className="mt-0.5 text-lg font-extrabold text-slate-900">{iotResult.vpdKpa} kPa</div>
                  <div className="text-[10px] text-slate-600">Dew Pt {iotResult.dewPointC}°C</div>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                  <div className="text-[10px] font-mono uppercase text-amber-800">Fungal Risk</div>
                  <div className="mt-0.5 text-lg font-extrabold text-amber-900">{iotResult.fungalRiskScore}/100</div>
                  <div className="text-[10px] font-bold text-amber-800">{iotResult.fungalRiskLevel}</div>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                  <div className="text-[10px] font-mono uppercase text-emerald-800">VRA Savings</div>
                  <div className="mt-0.5 text-lg font-extrabold text-emerald-900">{formatInr(iotResult.annualInputSavingsInr)}</div>
                  <div className="text-[10px] text-emerald-800">-{iotResult.waterSavedPct}% H2O · -{iotResult.fertilizerSavedPct}% N</div>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 text-xs text-slate-800">
                <div className="font-bold text-[#0A3B1E]">{iotResult.stomatalStatus}</div>
                <p className="mt-1 text-slate-700">{iotResult.recommendedAction}</p>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Climate FieldView-Class Variable-Rate Prescription
                  </div>
                  <h4 className="text-base font-bold text-slate-900">
                    NDVI Management Zones: Blanket Urea vs Precision VRA ({activePlot.acres} ac)
                  </h4>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 font-mono text-[11px] font-bold text-emerald-900">
                  -{iotResult.fertilizerSavedPct}% Fertilizer
                </span>
              </div>
              <div className="mt-4 h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={iotResult.vraZones} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="zone" tick={{ fontSize: 11, fill: '#334155' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="blanketNkgPerAc" name="Conventional Blanket (kg N/ac)" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="vraNkgPerAc" name="RICE VRA Dose (kg N/ac)" fill="#0F5132" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-3 text-xs">
                {iotResult.vraZones.map((z) => (
                  <div key={z.zone} className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                    <div className="font-bold text-slate-900">{z.zone}</div>
                    <div className="font-mono text-[11px] text-slate-600">
                      NDVI {z.ndvi} · Drip {z.dripMinutesPerDay} min/day
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SANDBOX 2: Cropin EUDR Polygon & MRL Export Gate */}
        {tab === 'eudr' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0A3B1E]">
                EU Regulation (EU) 2023/1115 + APEDA MRL Verifier
              </div>
              <div className="grid gap-3 text-xs">
                <label className="block">
                  <span className="font-semibold text-slate-700">Export Commodity</span>
                  <select
                    value={eudrCommodity}
                    onChange={(e) => setEudrCommodity(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-medium text-slate-900"
                  >
                    {['Arabica Coffee', 'Black Pepper', 'Mango', 'Red Chilli', 'Turmeric', 'Tomato', 'Soybean / Cocoa'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="font-semibold text-slate-700">Last Spray Date</span>
                    <input type="date" value={lastSprayDate} onChange={(e) => setLastSprayDate(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-slate-700">Harvest Date</span>
                    <input type="date" value={harvestDate} onChange={(e) => setHarvestDate(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" />
                  </label>
                </div>
                <label className="block">
                  <span className="font-semibold text-slate-700">Molecule PHI Safety Window: {phiDays} days</span>
                  <input type="range" min={0} max={21} step={1} value={phiDays} onChange={(e) => setPhiDays(Number(e.target.value))} className="mt-1 w-full accent-emerald-700" />
                </label>
              </div>
              <button
                type="button"
                onClick={downloadEudrDds}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0A3B1E] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#082d17]"
              >
                <Download className="h-4 w-4" />
                Download EU TRACES GeoJSON DDS ({eudrResult.ddsReferenceId})
              </button>
            </div>

            <div className="lg:col-span-7 space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                  <div className="text-[10px] font-mono uppercase text-emerald-800">Post-2020 Tree Loss</div>
                  <div className="mt-1 text-xs sm:text-sm font-extrabold text-emerald-900 break-words">
                    {eudrResult.deforestationStatus === 'COMPLIANT_ZERO_LOSS' ? 'COMPLIANT · ZERO LOSS' : 'NEEDS POLYGON REVIEW'}
                  </div>
                  <div className="text-[11px] text-emerald-800">{eudrResult.computedHectares} ha closed ring</div>
                </div>
                <div className={`rounded-xl border p-3.5 ${eudrResult.mrlExportGate === 'EXPORT_CLEARED' ? 'border-emerald-200 bg-emerald-50/70' : 'border-amber-200 bg-amber-50/70'}`}>
                  <div className="text-[10px] font-mono uppercase text-slate-600">MRL / PHI Clearance</div>
                  <div className="mt-1 text-sm font-extrabold text-slate-900">{eudrResult.mrlExportGate}</div>
                  <div className="text-[11px] text-slate-700">
                    {eudrResult.phiDaysRemaining === 0 ? 'Zero residue risk window met' : `Wait ${eudrResult.phiDaysRemaining} more days`}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="text-[10px] font-mono uppercase text-slate-500">EU TRACES / APEDA</div>
                  <div className="mt-1 text-sm font-extrabold text-slate-900">
                    {eudrResult.euTracesReady ? 'READY TO SHIP' : 'HOLD FOR PHI'}
                  </div>
                  <div className="text-[11px] text-slate-600">{eudrResult.vertexCount} GPS polygon vertices</div>
                </div>
              </div>
              <pre className="max-h-52 overflow-auto rounded-xl bg-slate-950 p-4 font-mono text-[11px] text-emerald-300">
                {JSON.stringify(eudrResult.geojsonFeature, null, 2)}
              </pre>
            </div>
          </div>
        )}

        {/* SANDBOX 3: SatSure Parametric Weather & NDVI Insurance Auto-Payout */}
        {tab === 'parametric' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0A3B1E]">
                Parametric Satellite & Weather Index Stress-Test
              </div>
              <div className="space-y-3 text-xs">
                <label className="block">
                  <span className="font-semibold text-slate-700">Index Trigger</span>
                  <select
                    value={triggerId}
                    onChange={(e) => {
                      const next = e.target.value as ParametricTriggerId;
                      setTriggerId(next);
                      setObservedVal(next === 'heatwave_41c_72h' ? 84 : next === 'cloudburst_85mm' ? 105 : next === 'ndvi_drop_22pct' ? 28 : 16);
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-medium text-slate-900"
                  >
                    <option value="dry_spell_12d">12-Day Monsoon Dry Spell (IMD/Open-Meteo)</option>
                    <option value="heatwave_41c_72h">Flowering Heatwave &gt;41°C Hours (NASA POWER)</option>
                    <option value="cloudburst_85mm">24h Excess Cloudburst Rainfall (IMD Radar)</option>
                    <option value="ndvi_drop_22pct">Sentinel-2 Canopy NDVI Drop % (ESA STAC)</option>
                  </select>
                </label>
                <label className="block">
                  <span className="font-semibold text-slate-700">Observed Telemetry Reading: {observedVal}</span>
                  <input type="range" min={0} max={triggerId === 'cloudburst_85mm' ? 160 : triggerId === 'heatwave_41c_72h' ? 120 : 40} step={1} value={observedVal} onChange={(e) => setObservedVal(Number(e.target.value))} className="mt-1 w-full accent-emerald-700" />
                </label>
                <label className="block">
                  <span className="font-semibold text-slate-700">Coverage Sum Insured: {formatInr(sumInsuredPerAcre)} / acre</span>
                  <input type="range" min={20000} max={120000} step={5000} value={sumInsuredPerAcre} onChange={(e) => setSumInsuredPerAcre(Number(e.target.value))} className="mt-1 w-full accent-slate-800" />
                </label>
              </div>
            </div>

            <div className="lg:col-span-7 grid gap-3 sm:grid-cols-2 rounded-2xl border border-slate-200 bg-white p-5">
              <div className={`sm:col-span-2 flex items-center justify-between rounded-xl border p-4 ${parametricResult.triggered ? 'border-emerald-300 bg-emerald-50/70' : 'border-slate-200 bg-slate-50'}`}>
                <div>
                  <div className="font-mono text-[11px] font-bold uppercase text-slate-600">{parametricResult.dataSource}</div>
                  <div className="mt-0.5 text-base font-extrabold text-slate-900">
                    {parametricResult.triggered ? 'PARAMETRIC CLAIM AUTO-TRIGGERED' : 'BELOW STRIKE THRESHOLD (NO LOSS)'}
                  </div>
                  <div className="text-xs text-slate-600">Strike Rule: {parametricResult.strikeThreshold}</div>
                </div>
                <span className={`rounded-full px-3 py-1 font-mono text-xs font-extrabold ${parametricResult.triggered ? 'bg-[#0A3B1E] text-white' : 'bg-slate-200 text-slate-700'}`}>
                  {parametricResult.payoutPct}% Payout
                </span>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-[11px] font-mono uppercase text-slate-500">Auto UPI Escrow Claim ({activePlot.acres} ac)</div>
                <div className="mt-1 text-2xl font-extrabold text-[#0A3B1E]">{formatInr(parametricResult.totalClaimPayoutInr)}</div>
                <div className="text-xs text-slate-600">{formatInr(parametricResult.payoutPerAcreInr)} / acre · Premium {formatInr(parametricResult.actuarialPremiumPerAcreInr)}/ac</div>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                <div className="text-[11px] font-mono uppercase text-amber-800">Disbursement Speed Advantage</div>
                <div className="mt-1 text-2xl font-extrabold text-slate-900">&lt;{parametricResult.riceSettlementHours} Hours</div>
                <div className="text-xs text-slate-700">vs {parametricResult.traditionalSettlementDays} days manual CCE survey</div>
              </div>
            </div>
          </div>
        )}

        {/* SANDBOX 4: AgroStar + DeHaat Genuine Seed QR Shield & FPO Bulk Basket */}
        {tab === 'inputs' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0A3B1E]">
                SeedTrace & CIB&amp;RC Anti-Counterfeit Scanner
              </div>
              <div className="space-y-3 text-xs">
                <label className="block">
                  <span className="font-semibold text-slate-700">Select or Test Seed / Bio-Input QR Batch</span>
                  <select
                    value={batchCode}
                    onChange={(e) => setBatchCode(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono font-semibold text-slate-900"
                  >
                    <option value="CIBRC-2026-TM84">CIBRC-2026-TM84 (Verified IIHR Hybrid Lot)</option>
                    <option value="NFSM-HYB-312">NFSM-HYB-312 (APSSDC Foundation Seed)</option>
                    <option value="BIO-TRICHO-09">BIO-TRICHO-09 (NBAIR Bio-Control Strain)</option>
                    <option value="SPURIOUS-FAKE-00">SPURIOUS-FAKE-00 (Test Counterfeit Detection!)</option>
                  </select>
                </label>
                <label className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 cursor-pointer">
                  <input type="checkbox" checked={preferBioFirst} onChange={(e) => setPreferBioFirst(e.target.checked)} className="h-4 w-4 accent-emerald-700" />
                  <span className="font-semibold text-emerald-950">Enable Bio-First IPM Protocol (-48% chemical spend)</span>
                </label>
              </div>
              <div className={`rounded-xl border p-4 text-xs ${inputsResult.authentic ? 'border-emerald-200 bg-emerald-50/70' : 'border-rose-300 bg-rose-50'}`}>
                <div className="flex items-center gap-2 font-extrabold">
                  {inputsResult.authentic ? <ShieldCheck className="h-4 w-4 text-emerald-700" /> : <ShieldAlert className="h-4 w-4 text-rose-700" />}
                  <span className={inputsResult.authentic ? 'text-emerald-900' : 'text-rose-900'}>{inputsResult.cibrcOrIstaStatus}</span>
                </div>
                <div className="mt-1.5 text-slate-700">{inputsResult.manufacturer}</div>
                <div className="mt-1 font-mono text-[11px] text-slate-600">
                  Germination: {inputsResult.germinationPct}% · Expiry: {inputsResult.expiryDate}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-base font-bold text-slate-900">
                  FPO Collective Bulk Basket vs Village Retail ({activePlot.acres} ac)
                </h4>
                <span className="rounded-full bg-emerald-100 px-3 py-1 font-mono text-xs font-extrabold text-emerald-900">
                  Farmer Saves {formatInr(inputsResult.cashSavedInr)}
                </span>
              </div>
              <div className="space-y-2">
                {inputsResult.lines.map((line) => (
                  <div key={line.item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{line.item}</div>
                      {line.bioAlternative && <div className="text-[11px] text-emerald-700">{line.bioAlternative}</div>}
                    </div>
                    <div className="flex items-center gap-3 shrink-0 font-mono">
                      <span className="line-through text-slate-400">{formatInr(line.retailMrpInr)}</span>
                      <span className="font-extrabold text-[#0A3B1E]">{formatInr(line.riceFpoInr)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SANDBOX 5: AgriStack UFSI + 70% WHR + ONDC AGR10 T+0 Checkout */}
        {tab === 'dpi_ondc' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0A3B1E]">
                AgriStack UFSI + 70% WHR + ONDC AGR10 Checkout
              </div>
              <div className="space-y-3 text-xs">
                <label className="block">
                  <span className="font-semibold text-slate-700">Harvest Lot Volume: {lotQuintals} quintals</span>
                  <input type="range" min={10} max={250} step={5} value={lotQuintals} onChange={(e) => setLotQuintals(Number(e.target.value))} className="mt-1 w-full accent-emerald-700" />
                </label>
                <label className="block">
                  <span className="font-semibold text-slate-700">FPO Telemetry Trust Score: {fpoScore}/100</span>
                  <input type="range" min={55} max={98} step={1} value={fpoScore} onChange={(e) => setFpoScore(Number(e.target.value))} className="mt-1 w-full accent-slate-800" />
                </label>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-950 p-4 font-mono text-[11px] text-slate-200 space-y-1">
                <div className="text-amber-300 font-bold">VERIFIED DPI CREDENTIALS</div>
                <div>Farmer UFSI: <span className="text-emerald-300">{dpiOndcResult.agristackUfsiId}</span></div>
                <div>DCS Survey: <span className="text-sky-300">{dpiOndcResult.dcsSurveyId}</span></div>
                <div>Rail: {dpiOndcResult.settlementRail}</div>
              </div>
            </div>

            <div className="lg:col-span-7 grid gap-3 sm:grid-cols-2 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="text-[11px] font-mono uppercase text-emerald-800">Instant 70% e-NWR WHR Credit</div>
                <div className="mt-1 text-2xl font-extrabold text-emerald-950">{formatInr(dpiOndcResult.whr70CreditInr)}</div>
                <div className="text-xs text-slate-700">KCC Eligible Ceiling: {formatInr(dpiOndcResult.kccInstantLimitInr)}</div>
              </div>
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4">
                <div className="text-[11px] font-mono uppercase text-sky-900">ONDC Farmer T+0 Payout (92%)</div>
                <div className="mt-1 text-2xl font-extrabold text-slate-900">{formatInr(dpiOndcResult.ondcEscrowNetToFarmerInr)}</div>
                <div className="text-xs text-slate-700">Gross Lot {formatInr(dpiOndcResult.grossLotValueInr)}</div>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                <div className="text-[11px] font-mono uppercase text-amber-800">Middlemen Leakage Saved (14%)</div>
                <div className="mt-1 text-xl font-extrabold text-slate-900">{formatInr(dpiOndcResult.mandiMiddlemanLeakageSavedInr)}</div>
                <div className="text-xs text-slate-600">Zero arhatiya commission or weighbridge haircut</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-[11px] font-mono uppercase text-slate-600">RICE Platform Capture (3.6%)</div>
                <div className="mt-1 text-xl font-extrabold text-[#0A3B1E]">{formatInr(dpiOndcResult.ricePlatformTakeInr)}</div>
                <div className="text-xs text-slate-600">Auto-split at NPCI T+0 escrow settlement</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
