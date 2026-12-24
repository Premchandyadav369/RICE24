'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Download,
  FileText,
  PackagePlus,
  Scale,
  Sprout,
  ThermometerSnowflake,
  Tractor,
  Truck,
  Users,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';
import { enqueueOfflineMutation } from '@/lib/offline-queue';

type CustomerPersona = 'farmer' | 'fpo' | 'buyer';

interface OperationLog {
  id: string;
  action: string;
  actorRole: string;
  hubName: string;
  crop: string;
  summary: string;
  amountInr: number;
  createdAt: string;
}

interface ColdChamber {
  id: string;
  name: string;
  capacityCrates: number;
  occupiedCrates: number;
  vacantCrates: number;
  solarBackupPct: number;
  ratePerCrateDay: number;
}

interface ChcAsset {
  id: string;
  name: string;
  unit: string;
  fpoRateInr: number;
  openMarketRateInr: number;
  nextSlot: string;
}

function inr(v: number): string {
  return `₹${Math.round(v).toLocaleString('en-IN')}`;
}

export function CustomerOperationsSuite() {
  const { lang, activePlot } = useRiceOs();
  const isTe = lang === 'te';

  const [persona, setPersona] = useState<CustomerPersona>('farmer');
  const [chambers, setChambers] = useState<ColdChamber[]>([]);
  const [fleet, setFleet] = useState<ChcAsset[]>([]);
  const [recentOps, setRecentOps] = useState<OperationLog[]>([]);
  const [persistenceMode, setPersistenceMode] = useState<string>('runtime-ledger');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Farmer state (Cold, CHC, Sowing Intent Lock, Shared Truck)
  const [bookingMode, setBookingMode] = useState<'cold' | 'chc' | 'sowing' | 'truck'>('cold');
  const [selectedChamberId, setSelectedChamberId] = useState('chamber-palamaner-1');
  const [crates, setCrates] = useState(80);
  const [holdDays, setHoldDays] = useState(14);
  const [selectedFleetId, setSelectedFleetId] = useState('chc-tractor-45');
  const [chcUnits, setChcUnits] = useState(4);
  const [sowCropId, setSowCropId] = useState('groundnut');
  const [sowAcres, setSowAcres] = useState(3);
  const [sowWindow, setSowWindow] = useState<'W0_Early' | 'W1_Mid' | 'W2_Late'>('W2_Late');
  const [sowB2bCollar, setSowB2bCollar] = useState(true);
  const [truckDest, setTruckDest] = useState('Bengaluru APMC Yeshwanthpur');
  const [truckQtl, setTruckQtl] = useState(25);
  const [truckKm, setTruckKm] = useState(175);
  const [bookingResult, setBookingResult] = useState<Record<string, unknown> | null>(null);

  // FPO Manager state (Bulk Indent + Dividend Audit)
  const [fpoSubMode, setFpoSubMode] = useState<'indent' | 'dividend'>('indent');
  const [indentFarmers, setIndentFarmers] = useState(160);
  const [ureaBags, setUreaBags] = useState(4);
  const [dapBags, setDapBags] = useState(2);
  const [bioKits, setBioKits] = useState(2);
  const [escrowCredit, setEscrowCredit] = useState(true);
  const [activeMembers, setActiveMembers] = useState(280);
  const [dbtLinkedPct, setDbtLinkedPct] = useState(94);
  const [annualSurplusInr, setAnnualSurplusInr] = useState(1850000);
  const [fpoResult, setFpoResult] = useState<Record<string, unknown> | null>(null);

  // B2B Buyer state (Assay + Weighbridge + E-Way Bill + Upside Collar)
  const [buyerName, setBuyerName] = useState('Reliance Fresh FPO Desk');
  const [grossKg, setGrossKg] = useState(4200);
  const [tareKg, setTareKg] = useState(200);
  const [moisturePct, setMoisturePct] = useState(91.5);
  const [defectPct, setDefectPct] = useState(2.2);
  const [transportKm, setTransportKm] = useState(115);
  const [spotSpikePerQ, setSpotSpikePerQ] = useState(2950);
  const [collarUpsidePct, setCollarUpsidePct] = useState(65);
  const [buyerResult, setBuyerResult] = useState<Record<string, unknown> | null>(null);

  const refreshOpsState = useCallback(async () => {
    try {
      const r = await fetch('/api/operations/execute');
      if (!r.ok) return;
      const data = await r.json();
      if (Array.isArray(data.coldChambers)) setChambers(data.coldChambers);
      if (Array.isArray(data.chcFleet)) setFleet(data.chcFleet);
      if (Array.isArray(data.recentOperations)) setRecentOps(data.recentOperations);
      if (typeof data.persistenceMode === 'string') setPersistenceMode(data.persistenceMode);
    } catch {
      // ignore offline
    }
  }, []);

  useEffect(() => {
    void refreshOpsState();
  }, [refreshOpsState]);

  const executeOperation = async (
    payload: Record<string, unknown>,
    setter: (res: Record<string, unknown>) => void
  ) => {
    setBusy(true);
    setErrorMsg(null);
    const bodyPayload = {
      hubName: activePlot.hubName,
      crop: activePlot.crop,
      ...payload,
    };
    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        await enqueueOfflineMutation('/api/operations/execute', bodyPayload);
        window.dispatchEvent(new Event('rice:offline-queued'));
        setErrorMsg('Offline detected: saved transaction to IndexedDB sync queue.');
        return;
      }
      const res = await fetch('/api/operations/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as Record<string, unknown>;
      setter(json);
      void refreshOpsState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Operation execution failed');
    } finally {
      setBusy(false);
    }
  };

  const downloadSlip = (filename: string, obj: Record<string, unknown>) => {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
      {/* Header & Role Selector */}
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-800">
            <ClipboardCheck className="h-3.5 w-3.5" />
            {isTe ? 'నిజమైన కస్టమర్ ఆపరేషన్స్ OS' : 'Multi-Customer Field Operations Desk'}
          </div>
          <h3 className="mt-2 text-xl font-extrabold text-slate-900">
            {isTe
              ? 'రైతు, FPO & B2B కొనుగోలుదారు రోజువారీ వర్క్‌ఫ్లోలు'
              : 'Live Workflows for Farmers, FPO Managers & B2B Processors'}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            {isTe
              ? `${activePlot.hubName} • ${activePlot.crop}: కోల్డ్ స్టోరేజ్ బుకింగ్, బల్క్ ఇన్‌పుట్ పూలింగ్ & E-Way బిల్`
              : `Synced to ${activePlot.hubName} (${activePlot.crop}) via POST /api/operations/execute`}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            {
              id: 'farmer' as CustomerPersona,
              labelEn: '1. Farmer (Cold & CHC)',
              labelTe: '1. రైతు (కోల్డ్ & CHC)',
              icon: Sprout,
            },
            {
              id: 'fpo' as CustomerPersona,
              labelEn: '2. FPO (Bulk Pool & Dividend)',
              labelTe: '2. FPO (బల్క్ & డివిడెండ్)',
              icon: Users,
            },
            {
              id: 'buyer' as CustomerPersona,
              labelEn: '3. Buyer (Assay & E-Way Bill)',
              labelTe: '3. కొనుగోలుదారు (గ్రేడింగ్ & E-Way)',
              icon: Building2,
            },
          ].map((item) => {
            const Icon = item.icon;
            const active = persona === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPersona(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {isTe ? item.labelTe : item.labelEn}
              </button>
            );
          })}
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* PERSONA 1: FARMER */}
      {persona === 'farmer' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setBookingMode('cold')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
                bookingMode === 'cold' ? 'bg-sky-700 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              <ThermometerSnowflake className="h-3.5 w-3.5" />
              {isTe ? 'సోలార్ కోల్డ్ చాంబర్ & e-NWR బుకింగ్' : 'Book Solar Micro-Cold Crates (e-NWR)'}
            </button>
            <button
              type="button"
              onClick={() => setBookingMode('chc')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
                bookingMode === 'chc' ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              <Tractor className="h-3.5 w-3.5" />
              {isTe ? 'ట్రాక్టర్ / డ్రోన్ స్లాట్ బుకింగ్' : 'Book CHC Tractor / Drone Slot'}
            </button>
            <button
              type="button"
              onClick={() => setBookingMode('sowing')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
                bookingMode === 'sowing' ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              <Sprout className="h-3.5 w-3.5" />
              {isTe ? 'విత్తన ప్రణాళిక & ధర కవచం' : 'Lock Sowing Window & Price Collar'}
            </button>
            <button
              type="button"
              onClick={() => setBookingMode('truck')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
                bookingMode === 'truck' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              <Truck className="h-3.5 w-3.5" />
              {isTe ? 'షేర్డ్ రవాణా ట్రక్' : 'FPO Shared Truck Pool'}
            </button>
          </div>

          {bookingMode === 'cold' ? (
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Live Cluster Cold Chamber Vacancies
                </div>
                <div className="grid gap-2.5">
                  {chambers.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedChamberId(c.id)}
                      className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                        selectedChamberId === c.id
                          ? 'border-sky-500 bg-sky-50'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-900">{c.name}</div>
                        <div className="text-[11px] text-slate-600">
                          {c.vacantCrates} crates free / {c.capacityCrates} cap • Solar Backup {c.solarBackupPct}%
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold text-sky-700">₹{c.ratePerCrateDay}/crate/d</span>
                    </button>
                  ))}
                </div>

                <div className="grid gap-3 sm:grid-cols-2 pt-2">
                  <label className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span>Crates (~22 kg each)</span>
                      <span className="font-mono font-bold text-sky-700">{crates}</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={300}
                      step={10}
                      value={crates}
                      onChange={(e) => setCrates(Number(e.target.value))}
                      className="mt-2 w-full accent-sky-600"
                    />
                  </label>
                  <label className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span>Hold Duration (Days)</span>
                      <span className="font-mono font-bold text-sky-700">{holdDays}d</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={60}
                      step={1}
                      value={holdDays}
                      onChange={(e) => setHoldDays(Number(e.target.value))}
                      className="mt-2 w-full accent-sky-600"
                    />
                  </label>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void executeOperation(
                      {
                        action: 'book_cold_or_chc',
                        bookingType: 'cold',
                        chamberId: selectedChamberId,
                        crates,
                        holdDays,
                      },
                      setBookingResult
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-sky-800 disabled:opacity-60"
                >
                  <ThermometerSnowflake className="h-4 w-4" />
                  {busy ? 'Reserving Crates...' : 'Reserve Cold Slot & Issue e-NWR'}
                </button>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-sky-200 bg-sky-50/60 p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-sky-800">
                  Digital Cold-Room Pass &amp; Liquidity
                </div>
                {bookingResult && bookingResult.bookingType === 'cold' ? (
                  <div className="mt-3 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between rounded-xl bg-white p-3 border border-sky-200">
                      <span className="text-slate-600">e-NWR Receipt</span>
                      <span className="font-mono font-extrabold text-sky-800">
                        {String(bookingResult.enwrReceiptId)}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-white p-3 border border-slate-200">
                        <div className="text-slate-500">Storage Tariff</div>
                        <div className="text-base font-extrabold text-slate-900">
                          {inr(Number(bookingResult.storageFeeInr ?? 0))}
                        </div>
                      </div>
                      <div className="rounded-xl bg-white p-3 border border-emerald-200">
                        <div className="text-slate-500">70% WHR Advance</div>
                        <div className="text-base font-extrabold text-emerald-700">
                          {inr(Number(bookingResult.whrAdvanceEligibleInr ?? 0))}
                        </div>
                      </div>
                    </div>
                    <div className="rounded-xl bg-white p-3 border border-slate-200 text-slate-700">
                      Setpoint: <strong>{String(bookingResult.targetTempC)}°C</strong> /{' '}
                      <strong>{String(bookingResult.targetRhPct)}% RH</strong> • {String(bookingResult.alertRule)}
                    </div>
                    {Boolean(bookingResult.collateralTrack) && (
                      <div className="rounded-xl bg-emerald-50 p-3 border border-emerald-200 text-[11px] font-semibold text-emerald-900">
                        Collateral Rail: {String(bookingResult.collateralTrack)}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-600">
                    Select crate count and chamber to issue a guaranteed e-NWR storage slip with instant 70% loan eligibility and automated thermal spoilage alerts.
                  </p>
                )}
              </div>
            </div>
          ) : bookingMode === 'chc' ? (
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Verified FPO Custom Hiring Center (CHC) Fleet
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {fleet.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSelectedFleetId(f.id)}
                      className={`rounded-xl border p-3 text-left transition ${
                        selectedFleetId === f.id
                          ? 'border-amber-500 bg-amber-50'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-900">{f.name}</div>
                      <div className="mt-1 font-mono text-xs text-emerald-700 font-bold">
                        ₹{f.fpoRateInr}/{f.unit}{' '}
                        <span className="line-through text-slate-400 font-normal">₹{f.openMarketRateInr}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">{f.nextSlot}</div>
                    </button>
                  ))}
                </div>
                <label className="block rounded-xl border border-slate-200 bg-white p-3">
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span>Booking Quantity (Hours / Acres / Trips)</span>
                    <span className="font-mono font-bold text-amber-700">{chcUnits}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={25}
                    step={1}
                    value={chcUnits}
                    onChange={(e) => setChcUnits(Number(e.target.value))}
                    className="mt-2 w-full accent-amber-600"
                  />
                </label>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void executeOperation(
                      {
                        action: 'book_cold_or_chc',
                        bookingType: 'chc',
                        fleetId: selectedFleetId,
                        units: chcUnits,
                      },
                      setBookingResult
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-amber-700 disabled:opacity-60"
                >
                  <Tractor className="h-4 w-4" />
                  {busy ? 'Assigning Operator...' : 'Lock CHC Slot & Tariff'}
                </button>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-900">
                  Verified Machinery Dispatch Slip
                </div>
                {bookingResult && bookingResult.bookingType === 'chc' ? (
                  <div className="mt-3 space-y-2.5 text-xs">
                    <div className="flex justify-between rounded-xl bg-white p-3 border border-amber-200">
                      <span>Dispatch ID</span>
                      <span className="font-mono font-extrabold text-amber-800">
                        {String(bookingResult.bookingSlipId)}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-white p-3 border border-slate-200">
                        <div className="text-slate-500">FPO Member Cost</div>
                        <div className="text-base font-extrabold text-slate-900">
                          {inr(Number(bookingResult.fpoTotalInr ?? 0))}
                        </div>
                      </div>
                      <div className="rounded-xl bg-white p-3 border border-emerald-200">
                        <div className="text-slate-500">Saved vs Private</div>
                        <div className="text-base font-extrabold text-emerald-700">
                          {inr(Number(bookingResult.savedInr ?? 0))}
                        </div>
                      </div>
                    </div>
                    <div className="rounded-xl bg-white p-3 border border-slate-200 text-slate-700">
                      Window: <strong>{String(bookingResult.scheduledSlot)}</strong> • {String(bookingResult.settlementMode)}
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-600">
                    Eliminates last-minute private operator cancellations: lock upfront member tariffs payable directly via post-harvest FPO Khata or UPI QR.
                  </p>
                )}
              </div>
            </div>
          ) : bookingMode === 'sowing' ? (
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  Cluster Anti-Glut Sowing Window &amp; Price Collar Lock
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="text-[11px] font-semibold text-slate-500">Target Crop</div>
                    <select
                      value={sowCropId}
                      onChange={(e) => setSowCropId(e.target.value)}
                      className="mt-1 w-full text-xs font-bold text-slate-900 focus:outline-none"
                    >
                      <option value="groundnut">Groundnut (Kadiri-6 + Red Gram)</option>
                      <option value="chilli">Dry Red Chilli (Teja / Guntur)</option>
                      <option value="tomato">Tomato (Staggered / Processing)</option>
                      <option value="mango">Mango (Orchard Care)</option>
                      <option value="paddy">Paddy (AWD Low-Methane)</option>
                      <option value="maize">Maize (Corn + Silage)</option>
                    </select>
                  </label>
                  <label className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="text-[11px] font-semibold text-slate-500">Staggered Nursery / Harvest Slot</div>
                    <select
                      value={sowWindow}
                      onChange={(e) => setSowWindow(e.target.value as 'W0_Early' | 'W1_Mid' | 'W2_Late')}
                      className="mt-1 w-full text-xs font-bold text-slate-900 focus:outline-none"
                    >
                      <option value="W0_Early">W0 Early (Week 1–2 Harvest)</option>
                      <option value="W1_Mid">W+2 Mid (+14 Day Offset)</option>
                      <option value="W2_Late">W+4 Late (+28 Day Anti-Glut Slot)</option>
                    </select>
                  </label>
                  <label className="sm:col-span-2 rounded-xl border border-slate-200 bg-white p-3">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Plot Acres to Lock</span>
                      <span className="font-mono font-bold text-emerald-700">{sowAcres} ac</span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={25}
                      step={0.5}
                      value={sowAcres}
                      onChange={(e) => setSowAcres(Number(e.target.value))}
                      className="mt-2 w-full accent-emerald-600"
                    />
                  </label>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={sowB2bCollar}
                    onChange={(e) => setSowB2bCollar(e.target.checked)}
                    className="rounded accent-emerald-600"
                  />
                  Enable B2B Floor + 65% Spot-Spike Upside Collar (unlocks 20% BNPL &amp; Cold Priority)
                </label>
                <div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void executeOperation(
                        {
                          action: 'lock_sowing_intent',
                          cropId: sowCropId,
                          acres: sowAcres,
                          harvestWindow: sowWindow,
                          b2bFloorRequested: sowB2bCollar,
                        },
                        setBookingResult
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-800 disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {busy ? 'Committing to Cluster Ledger...' : 'Commit Sowing Slot & Unlock Buyer Collar'}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                  Cluster Intent Lock &amp; Perks Certificate
                </div>
                {bookingResult && bookingResult.action === 'lock_sowing_intent' ? (
                  <div className="mt-3 space-y-2.5 text-xs">
                    <div className="flex justify-between rounded-xl bg-white p-3 border border-emerald-200">
                      <span>Lock Token</span>
                      <span className="font-mono font-extrabold text-emerald-800">{String(bookingResult.intentLockId)}</span>
                    </div>
                    <div className="rounded-xl bg-white p-3 border border-slate-200 text-slate-700">
                      <strong>Collar Contract:</strong> {String(bookingResult.b2bCollarRule)}
                    </div>
                    <div className="rounded-xl bg-white p-3 border border-slate-200 text-slate-700">
                      <strong>Anti-Glut MCP Factor:</strong> ×{String(bookingResult.congestionMultiplier)} · Best open window:{' '}
                      <strong>{String(bookingResult.recommendedAlternativeWindow)}</strong>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-600">
                    Locks your staggered nursery window into the live cluster ledger (feeding MCP `recommend_crop`) and reserves B2B floor + upside-sharing collar perks.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Collective FPO Shared Reefer / Truck Logistics Pool
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="sm:col-span-2 rounded-xl border border-slate-200 bg-white p-3">
                    <div className="text-[11px] font-semibold text-slate-500">Destination High-Net Mandi</div>
                    <input
                      type="text"
                      value={truckDest}
                      onChange={(e) => setTruckDest(e.target.value)}
                      className="mt-1 w-full text-xs font-bold text-slate-900 focus:outline-none"
                    />
                  </label>
                  <label className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Your Harvest Load (qtl)</span>
                      <span className="font-mono font-bold text-emerald-700">{truckQtl} q</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={80}
                      step={5}
                      value={truckQtl}
                      onChange={(e) => setTruckQtl(Number(e.target.value))}
                      className="mt-2 w-full accent-emerald-600"
                    />
                  </label>
                  <label className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Road Distance (km)</span>
                      <span className="font-mono font-bold text-sky-700">{truckKm} km</span>
                    </div>
                    <input
                      type="range"
                      min={30}
                      max={700}
                      step={15}
                      value={truckKm}
                      onChange={(e) => setTruckKm(Number(e.target.value))}
                      className="mt-2 w-full accent-sky-600"
                    />
                  </label>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void executeOperation(
                      {
                        action: 'post_shared_truck',
                        destinationMandi: truckDest,
                        quantityQtl: truckQtl,
                        distanceKm: truckKm,
                      },
                      setBookingResult
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  <Truck className="h-4 w-4" />
                  {busy ? 'Matching Neighbor Loads...' : 'Join Shared FPO Truck & Cut Freight'}
                </button>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Shared Dispatch Manifest
                </div>
                {bookingResult && bookingResult.action === 'post_shared_truck' ? (
                  <div className="mt-3 space-y-2.5 text-xs">
                    <div className="flex justify-between rounded-xl bg-white p-3 border border-slate-200">
                      <span>Pool Manifest ID</span>
                      <span className="font-mono font-extrabold text-slate-900">{String(bookingResult.sharedTruckId)}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-white p-3 border border-slate-200">
                        <div className="text-slate-500">Pooled Freight</div>
                        <div className="text-base font-extrabold text-slate-900">
                          {inr(Number(bookingResult.farmerFreightInr ?? 0))}
                        </div>
                      </div>
                      <div className="rounded-xl bg-white p-3 border border-emerald-200">
                        <div className="text-slate-500">Saved vs Solo Mini-Truck</div>
                        <div className="text-base font-extrabold text-emerald-700">
                          {inr(Number(bookingResult.freightSavedInr ?? 0))}
                        </div>
                      </div>
                    </div>
                    <div className="rounded-xl bg-white p-3 border border-slate-200 text-slate-700">
                      Truck Fill: <strong>{String(bookingResult.fillUtilizationPct)}%</strong> · Freight:{' '}
                      <strong>₹{String(bookingResult.freightPerQtlInr)}/q</strong>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-600">
                    Pool 1–3 ton smallholder harvests into a single 9-ton FPO reefer/truck to cut per-quintal freight by 35%–55% to out-of-state deficit mandis.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* PERSONA 2: FPO MANAGER */}
      {persona === 'fpo' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFpoSubMode('indent')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
                fpoSubMode === 'indent' ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              <PackagePlus className="h-3.5 w-3.5" />
              {isTe ? 'బల్క్ ఇన్‌పుట్ ఇండెంట్ పూలింగ్' : 'Collective Bulk Input Indent Pooler'}
            </button>
            <button
              type="button"
              onClick={() => setFpoSubMode('dividend')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
                fpoSubMode === 'dividend' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              <BadgeCheck className="h-3.5 w-3.5" />
              {isTe ? 'డివిడెండ్ & MCA/FCO కంప్లయన్స్' : 'Patronage Dividend & Statutory Compliance'}
            </button>
          </div>

          {fpoSubMode === 'indent' ? (
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-7 grid gap-3 sm:grid-cols-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <label className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Participating Farmers</span>
                    <span className="font-mono font-bold text-emerald-700">{indentFarmers}</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={600}
                    step={10}
                    value={indentFarmers}
                    onChange={(e) => setIndentFarmers(Number(e.target.value))}
                    className="mt-2 w-full accent-emerald-600"
                  />
                </label>

                <label className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Urea Bags / Farm</span>
                    <span className="font-mono font-bold text-emerald-700">{ureaBags}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={15}
                    step={1}
                    value={ureaBags}
                    onChange={(e) => setUreaBags(Number(e.target.value))}
                    className="mt-2 w-full accent-emerald-600"
                  />
                </label>

                <label className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>DAP / Complex Bags / Farm</span>
                    <span className="font-mono font-bold text-emerald-700">{dapBags}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={1}
                    value={dapBags}
                    onChange={(e) => setDapBags(Number(e.target.value))}
                    className="mt-2 w-full accent-emerald-600"
                  />
                </label>

                <label className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Bio-Fert / Bio-Pest Kits</span>
                    <span className="font-mono font-bold text-emerald-700">{bioKits}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={8}
                    step={1}
                    value={bioKits}
                    onChange={(e) => setBioKits(Number(e.target.value))}
                    className="mt-2 w-full accent-emerald-600"
                  />
                </label>

                <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={escrowCredit}
                      onChange={(e) => setEscrowCredit(e.target.checked)}
                      className="rounded accent-emerald-600"
                    />
                    Auto-offset via Harvest Escrow (eliminate informal input debt)
                  </label>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void executeOperation(
                        {
                          action: 'indent_pool',
                          farmersCount: indentFarmers,
                          ureaBagsPerFarm: ureaBags,
                          dapBagsPerFarm: dapBags,
                          bioKitsPerFarm: bioKits,
                          creditDeductFromHarvest: escrowCredit,
                        },
                        setFpoResult
                      )
                    }
                    className="rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-800 disabled:opacity-60"
                  >
                    {busy ? 'Pooling Indent...' : 'Generate Factory Bulk Indent'}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  Bulk Procurement &amp; FCO Reconciliation
                </div>
                {fpoResult && fpoResult.action === 'indent_pool' ? (
                  <div className="mt-3 space-y-2.5 text-xs">
                    <div className="flex justify-between rounded-xl bg-white p-3 border border-emerald-200">
                      <span>Indent Reference</span>
                      <span className="font-mono font-extrabold text-emerald-800">
                        {String(fpoResult.indentId)} ({String(fpoResult.bulkDiscountPct)}% Bulk Rebate)
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-white p-3 border border-slate-200">
                        <div className="text-slate-500">Cluster Savings</div>
                        <div className="text-base font-extrabold text-emerald-700">
                          {inr(Number(fpoResult.totalClusterSavingsInr ?? 0))}
                        </div>
                      </div>
                      <div className="rounded-xl bg-white p-3 border border-slate-200">
                        <div className="text-slate-500">Savings / Farmer</div>
                        <div className="text-base font-extrabold text-slate-900">
                          {inr(Number(fpoResult.savingsPerFarmerInr ?? 0))}
                        </div>
                      </div>
                    </div>
                    <div className="rounded-xl bg-white p-3 border border-slate-200 text-slate-700">
                      {String(fpoResult.repaymentMode)} • {String(fpoResult.licenseCompliance)}
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-600">
                    Replaces paper khata chaos: pools member orders into direct factory purchase, tracks FCO Form-O license balance, and settles credit automatically on sale.
                  </p>
                )}
              </div>
            </div>
          ) : bookingMode === 'chc' ? (
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-7 grid gap-3 sm:grid-cols-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <label className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>FPO Shareholders</span>
                    <span className="font-mono font-bold text-slate-900">{activeMembers}</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={2000}
                    step={10}
                    value={activeMembers}
                    onChange={(e) => setActiveMembers(Number(e.target.value))}
                    className="mt-2 w-full accent-slate-800"
                  />
                </label>

                <label className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>NPCI / DBT Active %</span>
                    <span className="font-mono font-bold text-emerald-700">{dbtLinkedPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={65}
                    max={100}
                    step={1}
                    value={dbtLinkedPct}
                    onChange={(e) => setDbtLinkedPct(Number(e.target.value))}
                    className="mt-2 w-full accent-emerald-600"
                  />
                </label>

                <label className="sm:col-span-2 rounded-xl border border-slate-200 bg-white p-3">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Annual Trading Surplus (₹)</span>
                    <span className="font-mono font-bold text-emerald-700">{inr(annualSurplusInr)}</span>
                  </div>
                  <input
                    type="range"
                    min={300000}
                    max={10000000}
                    step={100000}
                    value={annualSurplusInr}
                    onChange={(e) => setAnnualSurplusInr(Number(e.target.value))}
                    className="mt-2 w-full accent-emerald-600"
                  />
                </label>

                <div className="sm:col-span-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void executeOperation(
                        {
                          action: 'fpo_dividend_audit',
                          activeMembers,
                          dbtLinkedPct,
                          annualSurplusInr,
                        },
                        setFpoResult
                      )
                    }
                    className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-slate-800 disabled:opacity-60"
                  >
                    {busy ? 'Auditing Ledger...' : 'Compute Patronage Bonus & MCA Readiness'}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-slate-900 p-4 text-white">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  Shareholder Dividend &amp; Statutory Matrix
                </div>
                {fpoResult && fpoResult.action === 'fpo_dividend_audit' ? (
                  <div className="mt-3 space-y-2.5 text-xs">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-white/10 p-3">
                        <div className="text-slate-300">Patronage Bonus Pool</div>
                        <div className="text-base font-extrabold text-emerald-300">
                          {inr(Number(fpoResult.patronageBonusPoolInr ?? 0))}
                        </div>
                      </div>
                      <div className="rounded-xl bg-white/10 p-3">
                        <div className="text-slate-300">Avg Member Payout</div>
                        <div className="text-base font-extrabold text-white">
                          {inr(Number(fpoResult.avgPayoutPerMemberInr ?? 0))}
                        </div>
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/10 p-2.5 text-slate-200">
                      DBT Cleared: <strong>{String(fpoResult.dbtClearedCount)}</strong> • Unclaimed Suspense:{' '}
                      <strong className="text-amber-300">
                        {inr(Number(fpoResult.unclaimedSuspenseInr ?? 0))}
                      </strong>
                    </div>
                    <div className="space-y-1">
                      {Array.isArray(fpoResult.complianceChecklist) &&
                        (fpoResult.complianceChecklist as Array<{ code: string; title: string; ready: boolean }>).map(
                          (item) => (
                            <div key={item.code} className="flex items-center gap-2 text-[11px] text-slate-200">
                              <CheckCircle2
                                className={`h-3.5 w-3.5 shrink-0 ${
                                  item.ready ? 'text-emerald-400' : 'text-amber-400'
                                }`}
                              />
                              <span>
                                <strong>{item.code}:</strong> {item.title}
                              </span>
                            </div>
                          )
                        )}
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-300">
                    Calculates Producer Company statutory reserve (25%), patronage bonus vs share dividend, and flags failed DBT bank links before payout batches fail.
                  </p>
                )}
              </div>
            </div>
          ) : bookingMode === 'sowing' ? (
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  Cluster Anti-Glut Sowing Window &amp; Price Collar Lock
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="text-[11px] font-semibold text-slate-500">Target Crop</div>
                    <select
                      value={sowCropId}
                      onChange={(e) => setSowCropId(e.target.value)}
                      className="mt-1 w-full text-xs font-bold text-slate-900 focus:outline-none"
                    >
                      <option value="groundnut">Groundnut (Kadiri-6 + Red Gram)</option>
                      <option value="chilli">Dry Red Chilli (Teja / Guntur)</option>
                      <option value="tomato">Tomato (Staggered / Processing)</option>
                      <option value="mango">Mango (Orchard Care)</option>
                      <option value="paddy">Paddy (AWD Low-Methane)</option>
                      <option value="maize">Maize (Corn + Silage)</option>
                    </select>
                  </label>
                  <label className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="text-[11px] font-semibold text-slate-500">Staggered Nursery / Harvest Slot</div>
                    <select
                      value={sowWindow}
                      onChange={(e) => setSowWindow(e.target.value as 'W0_Early' | 'W1_Mid' | 'W2_Late')}
                      className="mt-1 w-full text-xs font-bold text-slate-900 focus:outline-none"
                    >
                      <option value="W0_Early">W0 Early (Week 1–2 Harvest)</option>
                      <option value="W1_Mid">W+2 Mid (+14 Day Offset)</option>
                      <option value="W2_Late">W+4 Late (+28 Day Anti-Glut Slot)</option>
                    </select>
                  </label>
                  <label className="sm:col-span-2 rounded-xl border border-slate-200 bg-white p-3">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Plot Acres to Lock</span>
                      <span className="font-mono font-bold text-emerald-700">{sowAcres} ac</span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={25}
                      step={0.5}
                      value={sowAcres}
                      onChange={(e) => setSowAcres(Number(e.target.value))}
                      className="mt-2 w-full accent-emerald-600"
                    />
                  </label>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={sowB2bCollar}
                    onChange={(e) => setSowB2bCollar(e.target.checked)}
                    className="rounded accent-emerald-600"
                  />
                  Enable B2B Floor + 65% Spot-Spike Upside Collar (unlocks 20% BNPL &amp; Cold Priority)
                </label>
                <div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void executeOperation(
                        {
                          action: 'lock_sowing_intent',
                          cropId: sowCropId,
                          acres: sowAcres,
                          harvestWindow: sowWindow,
                          b2bFloorRequested: sowB2bCollar,
                        },
                        setBookingResult
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-800 disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {busy ? 'Committing to Cluster Ledger...' : 'Commit Sowing Slot & Unlock Buyer Collar'}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                  Cluster Intent Lock &amp; Perks Certificate
                </div>
                {bookingResult && bookingResult.action === 'lock_sowing_intent' ? (
                  <div className="mt-3 space-y-2.5 text-xs">
                    <div className="flex justify-between rounded-xl bg-white p-3 border border-emerald-200">
                      <span>Lock Token</span>
                      <span className="font-mono font-extrabold text-emerald-800">{String(bookingResult.intentLockId)}</span>
                    </div>
                    <div className="rounded-xl bg-white p-3 border border-slate-200 text-slate-700">
                      <strong>Collar Contract:</strong> {String(bookingResult.b2bCollarRule)}
                    </div>
                    <div className="rounded-xl bg-white p-3 border border-slate-200 text-slate-700">
                      <strong>Anti-Glut MCP Factor:</strong> ×{String(bookingResult.congestionMultiplier)} · Best open window:{' '}
                      <strong>{String(bookingResult.recommendedAlternativeWindow)}</strong>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-600">
                    Locks your staggered nursery window into the live cluster ledger (feeding MCP `recommend_crop`) and reserves B2B floor + upside-sharing collar perks.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Collective FPO Shared Reefer / Truck Logistics Pool
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="sm:col-span-2 rounded-xl border border-slate-200 bg-white p-3">
                    <div className="text-[11px] font-semibold text-slate-500">Destination High-Net Mandi</div>
                    <input
                      type="text"
                      value={truckDest}
                      onChange={(e) => setTruckDest(e.target.value)}
                      className="mt-1 w-full text-xs font-bold text-slate-900 focus:outline-none"
                    />
                  </label>
                  <label className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Your Harvest Load (qtl)</span>
                      <span className="font-mono font-bold text-emerald-700">{truckQtl} q</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={80}
                      step={5}
                      value={truckQtl}
                      onChange={(e) => setTruckQtl(Number(e.target.value))}
                      className="mt-2 w-full accent-emerald-600"
                    />
                  </label>
                  <label className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Road Distance (km)</span>
                      <span className="font-mono font-bold text-sky-700">{truckKm} km</span>
                    </div>
                    <input
                      type="range"
                      min={30}
                      max={700}
                      step={15}
                      value={truckKm}
                      onChange={(e) => setTruckKm(Number(e.target.value))}
                      className="mt-2 w-full accent-sky-600"
                    />
                  </label>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void executeOperation(
                      {
                        action: 'post_shared_truck',
                        destinationMandi: truckDest,
                        quantityQtl: truckQtl,
                        distanceKm: truckKm,
                      },
                      setBookingResult
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  <Truck className="h-4 w-4" />
                  {busy ? 'Matching Neighbor Loads...' : 'Join Shared FPO Truck & Cut Freight'}
                </button>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Shared Dispatch Manifest
                </div>
                {bookingResult && bookingResult.action === 'post_shared_truck' ? (
                  <div className="mt-3 space-y-2.5 text-xs">
                    <div className="flex justify-between rounded-xl bg-white p-3 border border-slate-200">
                      <span>Pool Manifest ID</span>
                      <span className="font-mono font-extrabold text-slate-900">{String(bookingResult.sharedTruckId)}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-white p-3 border border-slate-200">
                        <div className="text-slate-500">Pooled Freight</div>
                        <div className="text-base font-extrabold text-slate-900">
                          {inr(Number(bookingResult.farmerFreightInr ?? 0))}
                        </div>
                      </div>
                      <div className="rounded-xl bg-white p-3 border border-emerald-200">
                        <div className="text-slate-500">Saved vs Solo Mini-Truck</div>
                        <div className="text-base font-extrabold text-emerald-700">
                          {inr(Number(bookingResult.freightSavedInr ?? 0))}
                        </div>
                      </div>
                    </div>
                    <div className="rounded-xl bg-white p-3 border border-slate-200 text-slate-700">
                      Truck Fill: <strong>{String(bookingResult.fillUtilizationPct)}%</strong> · Freight:{' '}
                      <strong>₹{String(bookingResult.freightPerQtlInr)}/q</strong>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-600">
                    Pool 1–3 ton smallholder harvests into a single 9-ton FPO reefer/truck to cut per-quintal freight by 35%–55% to out-of-state deficit mandis.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* PERSONA 3: B2B BUYER / PROCESSOR */}
      {persona === 'buyer' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
              <Scale className="h-4 w-4 text-emerald-700" />
              Collection-Gate Weighbridge + Digital Assay Input
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="sm:col-span-2 rounded-xl border border-slate-200 bg-white p-2.5">
                <div className="text-[11px] font-semibold text-slate-500">Processor / Institutional Buyer</div>
                <input
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="mt-1 w-full text-xs font-bold text-slate-900 focus:outline-none"
                />
              </label>

              <label className="rounded-xl border border-slate-200 bg-white p-2.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Gross Weight (kg)</span>
                  <span className="font-mono text-emerald-700">{grossKg}</span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={25000}
                  step={100}
                  value={grossKg}
                  onChange={(e) => setGrossKg(Number(e.target.value))}
                  className="mt-1.5 w-full accent-emerald-600"
                />
              </label>

              <label className="rounded-xl border border-slate-200 bg-white p-2.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Tare Weight (kg)</span>
                  <span className="font-mono text-slate-700">{tareKg}</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={2000}
                  step={25}
                  value={tareKg}
                  onChange={(e) => setTareKg(Number(e.target.value))}
                  className="mt-1.5 w-full accent-slate-600"
                />
              </label>

              <label className="rounded-xl border border-slate-200 bg-white p-2.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Assayed Moisture %</span>
                  <span className="font-mono text-sky-700">{moisturePct}%</span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={96}
                  step={0.5}
                  value={moisturePct}
                  onChange={(e) => setMoisturePct(Number(e.target.value))}
                  className="mt-1.5 w-full accent-sky-600"
                />
              </label>

              <label className="rounded-xl border border-slate-200 bg-white p-2.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Foreign Matter / Defect %</span>
                  <span className="font-mono text-amber-700">{defectPct}%</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={15}
                  step={0.5}
                  value={defectPct}
                  onChange={(e) => setDefectPct(Number(e.target.value))}
                  className="mt-1.5 w-full accent-amber-600"
                />
              </label>

              <label className="rounded-xl border border-slate-200 bg-white p-2.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Dispatch Distance (km for E-Way Validity)</span>
                  <span className="font-mono text-slate-800">{transportKm} km</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={900}
                  step={10}
                  value={transportKm}
                  onChange={(e) => setTransportKm(Number(e.target.value))}
                  className="mt-1.5 w-full accent-slate-700"
                />
              </label>

              <label className="rounded-xl border border-slate-200 bg-white p-2.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Spot Mandi Price (Collar Check ₹/q)</span>
                  <span className="font-mono text-emerald-700">₹{spotSpikePerQ}/q · {collarUpsidePct}% Share</span>
                </div>
                <input
                  type="range"
                  min={1200}
                  max={18000}
                  step={150}
                  value={spotSpikePerQ}
                  onChange={(e) => setSpotSpikePerQ(Number(e.target.value))}
                  className="mt-1.5 w-full accent-emerald-600"
                />
              </label>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={() =>
                void executeOperation(
                  {
                    action: 'assay_and_eway',
                    buyerName,
                    grossWeightKg: grossKg,
                    tareWeightKg: tareKg,
                    moisturePct,
                    defectPct,
                    transportKm,
                    spotMandiPricePerQ: spotSpikePerQ,
                    collarUpsideSharePct: collarUpsidePct,
                  },
                  setBuyerResult
                )
              }
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              <Truck className="h-4 w-4" />
              {busy ? 'Grading & Clearing...' : 'Run Assay, Weighbridge & Issue E-Way Pass'}
            </button>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-900">
                <FileText className="h-4 w-4" />
                Assay Certificate + GST E-Way Gate Pass
              </div>
              {buyerResult && (
                <button
                  type="button"
                  onClick={() =>
                    downloadSlip(`${String(buyerResult.weighbridgeSlipId ?? 'slip')}.json`, buyerResult)
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Slip JSON
                </button>
              )}
            </div>

            {buyerResult ? (
              <div className="mt-3 space-y-2.5 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-white p-3 border border-slate-200">
                    <div className="text-slate-500">Weighbridge &amp; HSN</div>
                    <div className="font-mono font-bold text-slate-900">
                      {String(buyerResult.weighbridgeSlipId)} • HSN {String(buyerResult.hsnCode)}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white p-3 border border-emerald-200">
                    <div className="text-slate-500">E-Way Gate Reference</div>
                    <div className="font-mono font-bold text-emerald-800">{String(buyerResult.ewayNumber)}</div>
                  </div>
                </div>

                <div className="rounded-xl bg-white p-3 border border-slate-200">
                  <div className="font-bold text-slate-900">
                    {String(buyerResult.grade)} • Net {String(buyerResult.netQuintals)} q ({String(buyerResult.netWeightKg)} kg)
                  </div>
                  <div className="mt-1 text-slate-600">
                    Assayed Rate: <strong>{inr(Number(buyerResult.assayedPricePerQ ?? 0))}/q</strong>
                    {Number(buyerResult.collarBonusPerQ ?? 0) > 0 && (
                      <span className="ml-1 font-semibold text-emerald-700">
                        (+₹{String(buyerResult.collarBonusPerQ)}/q Collar Bonus)
                      </span>
                    )}{' '}
                    • Gross Invoice: <strong>{inr(Number(buyerResult.grossInvoiceInr ?? 0))}</strong>
                  </div>
                  {Boolean(buyerResult.dispatchQcSeal) && (
                    <div className="mt-1 text-[11px] font-semibold text-sky-800">
                      QC Gate Seal: {String(buyerResult.dispatchQcSeal)} — {String(buyerResult.preDispatchQcRule)}
                    </div>
                  )}
                </div>

                <div className="rounded-xl bg-slate-900 p-3 text-white">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Net T+0 UPI Payout to Grower</span>
                    <span className="font-extrabold text-emerald-300">
                      {inr(Number(buyerResult.netFarmerUpiPayoutInr ?? 0))}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-300">
                    APMC Cess (1%): {inr(Number(buyerResult.apmcCessInr ?? 0))} • FPO Patronage (1.5%):{' '}
                    {inr(Number(buyerResult.fpoPatronageRetentionInr ?? 0))}
                  </div>
                  <div className="mt-1 text-[11px] text-sky-300">{String(buyerResult.ewayTaxNote)}</div>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-xs text-slate-600">
                Eliminates subjective mandi wastage deductions and truck dispatch delays: measures standardized moisture/defect grade, splits T+0 escrow cleanly, and generates an E-Way movement pass.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Persistent Audit Ledger Strip */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
            <Database className="h-3.5 w-3.5 text-emerald-700" />
            <span>Saved Cluster Audit Ledger ({recentOps.length})</span>
          </div>
          <span className="font-mono text-[10px] font-semibold text-emerald-800">{persistenceMode}</span>
        </div>
        {recentOps.length === 0 ? (
          <p className="mt-2.5 text-xs text-slate-500">
            Run any Farmer, FPO, or Buyer transaction above to commit live records into the cluster ledger.
          </p>
        ) : (
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {recentOps.slice(0, 6).map((op) => (
              <div key={`${op.id}-${op.createdAt}`} className="rounded-xl border border-slate-200 bg-white p-2.5 text-[11px]">
                <div className="flex items-center justify-between font-mono font-bold text-[#0A3B1E]">
                  <span>{op.id}</span>
                  <span>{inr(op.amountInr)}</span>
                </div>
                <div className="mt-0.5 font-semibold text-slate-800 truncate">{op.actorRole} · {op.hubName}</div>
                <div className="text-slate-600 truncate">{op.summary}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
