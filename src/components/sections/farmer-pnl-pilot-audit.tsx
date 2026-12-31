'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ClipboardCheck,
  Copy,
  IndianRupee,
  Loader2,
  MapPin,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import {
  CROP_PICTOGRAM_SPECS,
  CibrcSafetyStamp,
  ColdThermometerBadge,
  DripEmitterIcon,
  FertilizerBagIcon,
  PattaTitleLockSeal,
} from '@/components/icons/agri-pictograms';
import { ExplainPopover } from '@/components/ui/explain-popover';
import { useRiceOs } from '@/context/rice-os-context';

interface CropAgriBaseline {
  yieldQPerAcre: number;
  fallbackModalPerQ: number;
  pumpPerAcre: number;
  sprayCount: number;
  sprayCostPerAc: number;
  spoilagePct: number;
  targetColdPct: number;
  loanPerAcre: number;
}

const CROP_BASELINES: Record<string, CropAgriBaseline> = {
  Tomato: {
    yieldQPerAcre: 85,
    fallbackModalPerQ: 2450,
    pumpPerAcre: 9000,
    sprayCount: 7,
    sprayCostPerAc: 820,
    spoilagePct: 22,
    targetColdPct: 4,
    loanPerAcre: 22500,
  },
  Chilli: {
    yieldQPerAcre: 22,
    fallbackModalPerQ: 15800,
    pumpPerAcre: 7200,
    sprayCount: 9,
    sprayCostPerAc: 950,
    spoilagePct: 10,
    targetColdPct: 2,
    loanPerAcre: 25000,
  },
  Mango: {
    yieldQPerAcre: 42,
    fallbackModalPerQ: 4200,
    pumpPerAcre: 4500,
    sprayCount: 5,
    sprayCostPerAc: 900,
    spoilagePct: 18,
    targetColdPct: 4,
    loanPerAcre: 18000,
  },
  Turmeric: {
    yieldQPerAcre: 28,
    fallbackModalPerQ: 13400,
    pumpPerAcre: 7800,
    sprayCount: 4,
    sprayCostPerAc: 750,
    spoilagePct: 9,
    targetColdPct: 2,
    loanPerAcre: 24000,
  },
  Paddy: {
    yieldQPerAcre: 26,
    fallbackModalPerQ: 2320,
    pumpPerAcre: 6200,
    sprayCount: 4,
    sprayCostPerAc: 650,
    spoilagePct: 7,
    targetColdPct: 1.5,
    loanPerAcre: 15000,
  },
};

function getBaseline(cropName: string): CropAgriBaseline {
  const key = Object.keys(CROP_BASELINES).find(
    (k) => k.toLowerCase() === cropName.trim().toLowerCase()
  );
  return CROP_BASELINES[key || 'Tomato'];
}

interface LiveEstimateMeta {
  modalPerQ: number;
  marketLabel: string;
  sourceTag: string;
  mspPerQ: number | null;
  bagsSummary: string;
  mcpFertMrpInr: number;
}

export function FarmerPnlPilotAudit() {
  const { activePlot } = useRiceOs();

  const [farmerOrFpo, setFarmerOrFpo] = useState('Palamaner Vegetable FPO (Pilot Block A)');
  const [district, setDistrict] = useState(`${activePlot.hubName}, ${activePlot.state}`);
  const [crop, setCrop] = useState('Tomato');
  const [acres, setAcres] = useState(2.0);
  const [grossRevenue, setGrossRevenue] = useState(208250);
  const [pumpingSpend, setPumpingSpend] = useState(18000);
  const [fertilizerSpend, setFertilizerSpend] = useState(14500);
  const [pesticideSpend, setPesticideSpend] = useState(11480);
  const [spoilagePct, setSpoilagePct] = useState(22);
  const [loanPrincipal, setLoanPrincipal] = useState(45000);
  const [loanApr, setLoanApr] = useState(36);

  const [fetchingLive, setFetchingLive] = useState(false);
  const [autoEstimateOn, setAutoEstimateOn] = useState(true);
  const [manualEdits, setManualEdits] = useState<Record<string, boolean>>({});
  const [liveMeta, setLiveMeta] = useState<LiveEstimateMeta>({
    modalPerQ: activePlot.modalPricePerQ || 2450,
    marketLabel: activePlot.mandiName || activePlot.hubName,
    sourceTag: 'Hub Reference',
    mspPerQ: null,
    bagsSummary: 'ICAR NPK bags syncing...',
    mcpFertMrpInr: 11200,
  });
  const [copiedLoi, setCopiedLoi] = useState(false);
  const [auditPhone, setAuditPhone] = useState('');
  const [savingAudit, setSavingAudit] = useState(false);
  const [savedAuditRef, setSavedAuditRef] = useState<string | null>(null);
  const [discoveryStats, setDiscoveryStats] = useState<{
    count: number;
    persistenceMode: string;
  }>({ count: 0, persistenceMode: 'Checking Supabase...' });

  useEffect(() => {
    fetch('/api/pilot')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j?.ok) {
          setDiscoveryStats({
            count: Number(j.discoveryAuditsCount ?? j.loggedInquiries ?? 0),
            persistenceMode: String(j.persistenceMode || 'Supabase'),
          });
        }
      })
      .catch(() => null);
  }, []);

  const handleLogDiscoveryAudit = async () => {
    const cleanPhone = auditPhone.trim();
    if (cleanPhone.length < 8) return;
    setSavingAudit(true);
    try {
      const res = await fetch('/api/pilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'pilot',
          name: farmerOrFpo,
          organization: farmerOrFpo,
          phone: cleanPhone,
          district,
          details: `12-Mo P&L Discovery | ${crop} ${acres} ac | Baseline ₹${audit.baselinePerAcre}/ac -> Projected ₹${audit.projectedPerAcre}/ac (+₹${audit.upliftPerAcre}/ac)`,
        }),
      });
      const j = await res.json();
      if (res.ok && j.ok) {
        setSavedAuditRef(j.referenceId);
        setAuditPhone('');
        setDiscoveryStats((prev) => ({
          ...prev,
          count: prev.count + 1,
        }));
      }
    } finally {
      setSavingAudit(false);
    }
  };

  const abortRef = useRef<AbortController | null>(null);

  const fetchAndApplyLiveEstimates = useCallback(
    async (
      targetCrop: string,
      targetAcres: number,
      targetState: string,
      targetHub: string,
      targetMandi: string,
      forceApply = false
    ) => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;

      setFetchingLive(true);
      const base = getBaseline(targetCrop);
      const safeAcres = Math.max(0.25, targetAcres);

      let resolvedModal =
        activePlot.crop.toLowerCase().includes(targetCrop.toLowerCase()) && activePlot.modalPricePerQ > 0
          ? activePlot.modalPricePerQ
          : base.fallbackModalPerQ;
      let resolvedMarket = targetMandi || targetHub;
      let resolvedSource = 'ICAR / Hub Benchmark';
      let resolvedMsp: number | null = null;
      let resolvedFertMrp = Math.round(safeAcres * 5600);
      let resolvedBags = 'Loading ICAR 50 kg bags...';

      try {
        const [mandiStateRes, fertRes] = await Promise.allSettled([
          fetch(
            `/api/india-mandi?commodity=${encodeURIComponent(targetCrop)}&state=${encodeURIComponent(targetState)}&limit=30`,
            { signal: ctrl.signal }
          ),
          fetch('/api/rice-mcp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              tool: 'calculate_fertilizer',
              args: { crop: targetCrop.toLowerCase(), area_acres: safeAcres },
            }),
            signal: ctrl.signal,
          }),
        ]);

        if (ctrl.signal.aborted) return;

        let matchedMandi = null as null | {
          modalPerQ: number;
          market: string;
          state: string;
          mspPerQ: number | null;
        };
        let feedStatus = 'reference_fallback';

        if (mandiStateRes.status === 'fulfilled' && mandiStateRes.value.ok) {
          const j = await mandiStateRes.value.json();
          feedStatus = j.status || feedStatus;
          if (Array.isArray(j.mandis) && j.mandis.length > 0) {
            matchedMandi = j.mandis[0];
          }
        }

        // Pan-India fallback if selected state has no arrival row for that commodity
        if (!matchedMandi) {
          const panRes = await fetch(
            `/api/india-mandi?commodity=${encodeURIComponent(targetCrop)}&limit=30`,
            { signal: ctrl.signal }
          );
          if (panRes.ok) {
            const j2 = await panRes.json();
            feedStatus = j2.status || feedStatus;
            if (Array.isArray(j2.mandis) && j2.mandis.length > 0) {
              matchedMandi = j2.mandis[0];
            }
          }
        }

        if (matchedMandi && Number(matchedMandi.modalPerQ) > 0) {
          resolvedModal = Number(matchedMandi.modalPerQ);
          resolvedMarket = `${matchedMandi.market}, ${matchedMandi.state}`;
          resolvedMsp = matchedMandi.mspPerQ ?? null;
          resolvedSource =
            feedStatus === 'live' ? 'LIVE AGMARKNET' : 'AGMARKNET / CACP Benchmark';
        }

        if (fertRes.status === 'fulfilled' && fertRes.value.ok) {
          const fj = await fertRes.value.json();
          const fData = fj?.envelope?.data;
          if (fData && typeof fData.total_estimated_cost_inr === 'number') {
            resolvedFertMrp = Math.round(fData.total_estimated_cost_inr);
          }
          if (Array.isArray(fData?.commercial_products) && fData.commercial_products.length > 0) {
            resolvedBags = fData.commercial_products
              .map(
                (p: { product: string; bags_50kg: number }) =>
                  `${p.bags_50kg}× ${p.product.split(' ')[0]}`
              )
              .join(' + ');
          }
        }
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return;
      } finally {
        if (!ctrl.signal.aborted) setFetchingLive(false);
      }

      if (ctrl.signal.aborted) return;

      const estGross = Math.round(base.yieldQPerAcre * safeAcres * resolvedModal);
      const estPump = Math.round(base.pumpPerAcre * safeAcres);
      // Typical farmer pays ~1.3x GoI MRP due to retail/credit bundles & excess basal bags
      const estFert = Math.max(resolvedFertMrp, Math.round(resolvedFertMrp * 1.3));
      const estSpray = Math.round(base.sprayCount * base.sprayCostPerAc * safeAcres);
      const estLoan = Math.round(base.loanPerAcre * safeAcres);

      setLiveMeta({
        modalPerQ: resolvedModal,
        marketLabel: resolvedMarket,
        sourceTag: resolvedSource,
        mspPerQ: resolvedMsp,
        bagsSummary: resolvedBags,
        mcpFertMrpInr: resolvedFertMrp,
      });

      if (forceApply || autoEstimateOn) {
        if (forceApply || !manualEdits.gross) setGrossRevenue(estGross);
        if (forceApply || !manualEdits.pump) setPumpingSpend(estPump);
        if (forceApply || !manualEdits.fert) setFertilizerSpend(estFert);
        if (forceApply || !manualEdits.spray) setPesticideSpend(estSpray);
        if (forceApply || !manualEdits.spoilage) setSpoilagePct(base.spoilagePct);
        if (forceApply || !manualEdits.loan) setLoanPrincipal(estLoan);
      }
    },
    [activePlot.crop, activePlot.modalPricePerQ, autoEstimateOn, manualEdits]
  );

  // Sync district & live estimates when active hub or selected crop or acres changes
  useEffect(() => {
    setDistrict(`${activePlot.hubName}, ${activePlot.state}`);
    void fetchAndApplyLiveEstimates(
      crop,
      acres,
      activePlot.state,
      activePlot.hubName,
      activePlot.mandiName,
      false
    );
    // Intentionally sync on plot / crop / acres changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePlot.hubId, activePlot.state, activePlot.hubName, activePlot.mandiName, crop, acres]);

  const handleSelectCrop = (nextCrop: string) => {
    setCrop(nextCrop);
    setManualEdits({});
    setAutoEstimateOn(true);
    void fetchAndApplyLiveEstimates(
      nextCrop,
      acres,
      activePlot.state,
      activePlot.hubName,
      activePlot.mandiName,
      true
    );
  };

  const handleResetToLiveEstimate = () => {
    setManualEdits({});
    setAutoEstimateOn(true);
    void fetchAndApplyLiveEstimates(
      crop,
      acres,
      activePlot.state,
      activePlot.hubName,
      activePlot.mandiName,
      true
    );
  };

  const base = getBaseline(crop);

  const audit = useMemo(() => {
    const ac = Math.max(0.25, acres);
    const interestPaid = Math.round(loanPrincipal * (loanApr / 100) * 0.5);
    const enwrInterest = Math.round(loanPrincipal * 0.07 * 0.5); // 7% KCC / e-NWR 6-mo cost
    const spoilageLost = Math.round(grossRevenue * (spoilagePct / 100));
    const cashCost = Math.round(pumpingSpend + fertilizerSpend + pesticideSpend + interestPaid);
    const baselineNet = Math.round(grossRevenue - spoilageLost - cashCost);
    const baselinePerAcre = Math.round(baselineNet / ac);

    const waterSaving = Math.round(pumpingSpend * 0.35);
    const inputSaving = Math.round((fertilizerSpend + pesticideSpend) * 0.28);
    const targetColdFraction = base.targetColdPct / 100;
    const coldRecovery = Math.round(Math.max(0, spoilageLost - grossRevenue * targetColdFraction));
    const interestSaving = Math.round(Math.max(0, interestPaid - enwrInterest));
    const totalRecovery = waterSaving + inputSaving + coldRecovery + interestSaving;
    const projectedPerAcre = Math.round((baselineNet + totalRecovery) / ac);

    const estimatedQTotal = Math.round(base.yieldQPerAcre * ac);
    const spoiledQuintals = Number(((estimatedQTotal * spoilagePct) / 100).toFixed(1));
    const autoGrossRef = Math.round(base.yieldQPerAcre * ac * liveMeta.modalPerQ);

    return {
      interestPaid,
      enwrInterest,
      spoilageLost,
      cashCost,
      baselineNet,
      baselinePerAcre,
      waterSaving,
      inputSaving,
      coldRecovery,
      interestSaving,
      totalRecovery,
      projectedPerAcre,
      upliftPerAcre: projectedPerAcre - baselinePerAcre,
      estimatedQTotal,
      spoiledQuintals,
      autoGrossRef,
      pumpHoursEst: Math.max(1, Math.round(pumpingSpend / 160)),
    };
  }, [
    acres,
    grossRevenue,
    pumpingSpend,
    fertilizerSpend,
    pesticideSpend,
    spoilagePct,
    loanPrincipal,
    loanApr,
    base.yieldQPerAcre,
    base.targetColdPct,
    liveMeta.modalPerQ,
  ]);

  const loiText = [
    'RICE BHARAT — NON-DILUTIVE 30-ACRE FPO PILOT LOI & BASELINE P&L BRIEF',
    `FPO / Grower: ${farmerOrFpo}`,
    `District: ${district} | Primary Crop: ${crop} | Plot Sampled: ${acres} acres`,
    `Mandi Price Basis: Rs ${liveMeta.modalPerQ.toLocaleString('en-IN')}/q (${liveMeta.marketLabel} · ${liveMeta.sourceTag})`,
    `Audited 12-Mo Baseline Net: Rs ${audit.baselinePerAcre.toLocaleString('en-IN')}/acre (Spoilage leak: Rs ${audit.spoilageLost.toLocaleString('en-IN')}, Informal interest leak: Rs ${audit.interestPaid.toLocaleString('en-IN')})`,
    `Projected Post-Pilot Net (FAO-56 + 10km Solar Cold + e-NWR): Rs ${audit.projectedPerAcre.toLocaleString('en-IN')}/acre (+Rs ${audit.upliftPerAcre.toLocaleString('en-IN')}/acre uplift)`,
    'Governance Guarantee: 100% Patta Land Ownership Retained by Farmers; Zero Land Title Transfer.',
  ].join('\n');

  const copyLoi = async () => {
    try {
      await navigator.clipboard.writeText(loiText);
      setCopiedLoi(true);
      setTimeout(() => setCopiedLoi(false), 1800);
    } catch {}
  };

  return (
    <div className="mb-12 rounded-3xl border border-emerald-200/80 bg-white p-6 shadow-xs sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A3B1E]">
            <ClipboardCheck className="h-3 w-3" />
            Field Discovery Tool · Real 12-Month Cost Audit
          </div>
          <h3 className="mt-2 text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
            12-Month Farmer P&amp;L Baseline Auditor &amp; Zero-Title FPO Pilot LOI
          </h3>
          <p className="mt-1 max-w-2xl text-xs text-slate-600 sm:text-sm">
            Auto-estimated from live regional mandi quotes and ICAR 50 kg fertilizer bags. Edit any row with a farmer&apos;s actual spend to check exact ₹/acre margin leaks before signing a 30–50 acre pilot.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleResetToLiveEstimate}
            disabled={fetchingLive}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-[#0A3B1E] hover:bg-emerald-100 disabled:opacity-60"
          >
            {fetchingLive ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RotateCcw className="h-3.5 w-3.5" />
            )}
            <span>Auto-Fill Live Mandi Rates</span>
          </button>
          <button
            type="button"
            onClick={copyLoi}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0A3B1E] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#082d17]"
          >
            {copiedLoi ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedLoi ? 'LOI Brief Copied ✓' : 'Copy FPO Pilot LOI Draft'}</span>
          </button>
        </div>
      </div>

      {/* Live Price Grounding Telemetry Strip */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200/80 bg-[#FAF8F2] px-3.5 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#0A3B1E] px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-200">
            {fetchingLive ? (
              <RefreshCw className="h-3 w-3 animate-spin" />
            ) : (
              <MapPin className="h-3 w-3" />
            )}
            {liveMeta.sourceTag}
          </span>
          <span className="font-semibold text-slate-900">
            {crop} @ {liveMeta.marketLabel}:
          </span>
          <span className="font-mono font-bold text-[#0A3B1E]">
            ₹{liveMeta.modalPerQ.toLocaleString('en-IN')}/q modal
          </span>
          {liveMeta.mspPerQ ? (
            <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-900">
              MSP ₹{liveMeta.mspPerQ.toLocaleString('en-IN')}/q
            </span>
          ) : null}
        </div>
        <div className="font-mono text-[10px] text-slate-600">
          Est. Yield: {base.yieldQPerAcre} q/ac × {acres} ac = {audit.estimatedQTotal} q · MCP NPK: {liveMeta.bagsSummary}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 font-mono text-[10px] font-bold uppercase text-slate-500">Quick Crop Select:</span>
        {CROP_PICTOGRAM_SPECS.map((c) => {
          const active = crop.toLowerCase() === c.name.toLowerCase();
          return (
            <button
              key={c.name}
              type="button"
              onClick={() => handleSelectCrop(c.name)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold transition ${
                active
                  ? `${c.color} ring-1 ring-slate-900/20 shadow-2xs`
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {c.renderIcon()}
              <span>{c.name}</span>
              <span className="text-[10px] font-normal opacity-75">({c.labelTe})</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
          <label className="block sm:col-span-2">
            <span className="font-semibold text-slate-700">Farmer / FPO Collective Name</span>
            <input
              value={farmerOrFpo}
              onChange={(e) => setFarmerOrFpo(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAF8F2] px-3 py-2 font-medium text-slate-900"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-slate-700">District &amp; Crop</span>
            <input
              value={`${district} (${crop})`}
              onChange={(e) => {
                setDistrict(e.target.value.split('(')[0].trim());
              }}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAF8F2] px-3 py-2 font-medium text-slate-900"
            />
            <span className="mt-1 block font-mono text-[10px] text-slate-500">
              Synced to active hub · Market: {liveMeta.marketLabel}
            </span>
          </label>
          <label className="block">
            <span className="font-semibold text-slate-700">Cultivated Acres</span>
            <input
              type="number"
              min={0.5}
              step={0.5}
              value={acres}
              onChange={(e) => setAcres(Math.max(0.5, Number(e.target.value) || 1))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAF8F2] px-3 py-2 font-mono font-bold text-slate-900"
            />
            <span className="mt-1 block font-mono text-[10px] text-slate-500">
              Output: {base.yieldQPerAcre} q/ac × {acres} ac = {audit.estimatedQTotal} q harvest
            </span>
          </label>
          <label className="block">
            <div className="flex items-center justify-between gap-1">
              <span className="font-semibold text-slate-700">Gross Harvest Value (₹/yr)</span>
              {manualEdits.gross && (
                <span className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-900">
                  Custom
                </span>
              )}
            </div>
            <input
              type="number"
              step={2000}
              value={grossRevenue}
              onChange={(e) => {
                setManualEdits((m) => ({ ...m, gross: true }));
                setGrossRevenue(Number(e.target.value) || 0);
              }}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono font-bold text-slate-900"
            />
            <span className="mt-1 block font-mono text-[10px] text-emerald-800">
              Est: {audit.estimatedQTotal} q × ₹{liveMeta.modalPerQ.toLocaleString('en-IN')}/q = ₹{audit.autoGrossRef.toLocaleString('en-IN')}
            </span>
          </label>
          <label className="block">
            <div className="flex items-center justify-between gap-1">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                <DripEmitterIcon className="h-4 w-4 text-sky-600" />
                <span>Pumping / Diesel / Borewell (₹)</span>
              </span>
              {manualEdits.pump && (
                <span className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-900">
                  Custom
                </span>
              )}
            </div>
            <input
              type="number"
              step={500}
              value={pumpingSpend}
              onChange={(e) => {
                setManualEdits((m) => ({ ...m, pump: true }));
                setPumpingSpend(Number(e.target.value) || 0);
              }}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono font-bold text-slate-900"
            />
            <span className="mt-1 block font-mono text-[10px] text-slate-600">
              Est: ₹{base.pumpPerAcre.toLocaleString('en-IN')}/ac × {acres} ac (~{audit.pumpHoursEst} diesel/pump hrs)
            </span>
          </label>
          <label className="block">
            <div className="flex items-center justify-between gap-1">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                <FertilizerBagIcon className="h-4 w-4 text-emerald-700" />
                <span>Urea / DAP / MOP Bags Spend (₹)</span>
              </span>
              {manualEdits.fert && (
                <span className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-900">
                  Custom
                </span>
              )}
            </div>
            <input
              type="number"
              step={500}
              value={fertilizerSpend}
              onChange={(e) => {
                setManualEdits((m) => ({ ...m, fert: true }));
                setFertilizerSpend(Number(e.target.value) || 0);
              }}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono font-bold text-slate-900"
            />
            <span className="mt-1 block font-mono text-[10px] text-emerald-800">
              MCP NPK MRP: {liveMeta.bagsSummary} = ₹{liveMeta.mcpFertMrpInr.toLocaleString('en-IN')} (+retail overspend)
            </span>
          </label>
          <label className="block">
            <div className="flex items-center justify-between gap-1">
              <span className="font-semibold text-slate-700">Pesticide / Chemical Sprays (₹)</span>
              {manualEdits.spray && (
                <span className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-900">
                  Custom
                </span>
              )}
            </div>
            <input
              type="number"
              step={500}
              value={pesticideSpend}
              onChange={(e) => {
                setManualEdits((m) => ({ ...m, spray: true }));
                setPesticideSpend(Number(e.target.value) || 0);
              }}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono font-bold text-slate-900"
            />
            <span className="mt-1 block font-mono text-[10px] text-slate-600">
              Est: {base.sprayCount} sprays × ₹{base.sprayCostPerAc}/ac × {acres} ac (-28% bio-IPM target)
            </span>
          </label>
          <label className="block">
            <span className="font-semibold text-slate-700">Post-Harvest Spoilage ({spoilagePct}%)</span>
            <input
              type="range"
              min={2}
              max={45}
              value={spoilagePct}
              onChange={(e) => {
                setManualEdits((m) => ({ ...m, spoilage: true }));
                setSpoilagePct(Number(e.target.value));
              }}
              className="mt-2.5 w-full accent-rose-600"
            />
            <span className="mt-1 block font-mono text-[10px] text-rose-700">
              Loss: ~{audit.spoiledQuintals} q = -₹{audit.spoilageLost.toLocaleString('en-IN')} ({crop} baseline: {base.spoilagePct}% → {base.targetColdPct}% cold)
            </span>
          </label>
          <label className="block">
            <span className="font-semibold text-slate-700">Loan Principal / APR ({loanApr}%)</span>
            <div className="mt-1 flex gap-2">
              <input
                type="number"
                step={2500}
                value={loanPrincipal}
                onChange={(e) => {
                  setManualEdits((m) => ({ ...m, loan: true }));
                  setLoanPrincipal(Number(e.target.value) || 0);
                }}
                className="w-2/3 rounded-xl border border-slate-200 bg-white px-2.5 py-2 font-mono font-bold text-slate-900"
              />
              <input
                type="number"
                min={0}
                max={100}
                value={loanApr}
                onChange={(e) => setLoanApr(Number(e.target.value) || 0)}
                className="w-1/3 rounded-xl border border-slate-200 bg-white px-2.5 py-2 font-mono font-bold text-rose-700"
              />
            </div>
            <span className="mt-1 block font-mono text-[10px] text-slate-600">
              6-mo interest: -₹{audit.interestPaid.toLocaleString('en-IN')} vs ₹{audit.enwrInterest.toLocaleString('en-IN')} @ 7% KCC/e-NWR
            </span>
          </label>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#071D12] p-5 text-white">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-emerald-300">
              <span>Audited Baseline vs RICE Pilot</span>
              <div className="flex items-center gap-1.5">
                <span className="rounded bg-white/10 px-2 py-0.5 text-amber-300">{crop} · {acres} ac</span>
                <ExplainPopover
                  tone="dark"
                  align="right"
                  buttonLabel="Math"
                  title="P&L Recovery & Leakage Math"
                  confidence="ICAR / Govt Formula"
                  meaning="Each rupee recovered isolates four measurable farm leaks: cold storage spoilage cut, variable-rate bio-NPK (-28%), FAO-56 pump diesel cut (-35%), and formal 7%/11.5% e-NWR credit vs 36% informal APR."
                  formula="Uplift = (Gross × (Spoil% - Cold%) + 0.28 × (Fert + Spray) + 0.35 × Pump + Credit Spread) / Acres"
                  inputs={[
                    { label: 'Modal Ref', value: `₹${liveMeta.modalPerQ.toLocaleString('en-IN')}/q` },
                    { label: 'Harvest Est', value: `${audit.estimatedQTotal} q` },
                    { label: 'MCP Fert MRP', value: `₹${liveMeta.mcpFertMrpInr.toLocaleString('en-IN')}` },
                    { label: 'Interest Diff', value: `${loanApr}% -> 7%` },
                  ]}
                  source={`${liveMeta.sourceTag} + calculate_fertilizer MCP Tool`}
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-rose-400/30 bg-rose-950/40 p-3">
                <div className="text-[10px] text-rose-200">CURRENT NET / ACRE</div>
                <div className="mt-1 flex items-center gap-1 font-mono text-xl font-extrabold text-white">
                  <IndianRupee className="h-4 w-4 text-rose-300" />
                  {audit.baselinePerAcre.toLocaleString('en-IN')}
                </div>
                <div className="mt-1 flex flex-wrap gap-x-1 text-[10px] text-rose-200/80">
                  <span className="whitespace-nowrap">Spoilage -₹{audit.spoilageLost.toLocaleString('en-IN')}</span>
                  <span>·</span>
                  <span className="whitespace-nowrap">Debt -₹{audit.interestPaid.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/50 p-3">
                <div className="text-[10px] text-emerald-200">PROJECTED RICE / ACRE</div>
                <div className="mt-1 flex items-center gap-1 font-mono text-xl font-extrabold text-emerald-300">
                  <IndianRupee className="h-4 w-4 text-emerald-300" />
                  {audit.projectedPerAcre.toLocaleString('en-IN')}
                </div>
                <div className="mt-1 text-[10px] font-bold text-amber-300">
                  +₹{audit.upliftPerAcre.toLocaleString('en-IN')}/ac recovered
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-1.5 text-xs text-slate-200">
              <div className="flex justify-between border-b border-white/10 pb-1">
                <span>10 km Cold Chain ({spoilagePct}% → {base.targetColdPct}% loss)</span>
                <span className="font-mono font-bold text-emerald-300">+₹{audit.coldRecovery.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-1">
                <span>VRA Bio-NPK + IPM (-28% on ₹{(fertilizerSpend + pesticideSpend).toLocaleString('en-IN')})</span>
                <span className="font-mono font-bold text-emerald-300">+₹{audit.inputSaving.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-1">
                <span>FAO-56 Pump (-35%) + 7% e-NWR Credit</span>
                <span className="font-mono font-bold text-emerald-300">+₹{(audit.waterSaving + audit.interestSaving).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            <div className="rounded-xl border border-white/15 bg-black/35 p-3 text-[11px] space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[10px]">
                <span className="font-bold uppercase tracking-wider text-amber-300">
                  Live Field Discovery Gate: {Math.min(10, discoveryStats.count)} / 10 Logged
                </span>
                <span className="text-emerald-200">{discoveryStats.persistenceMode}</span>
              </div>
              <div className="flex gap-1.5">
                <input
                  type="tel"
                  value={auditPhone}
                  onChange={(e) => setAuditPhone(e.target.value)}
                  placeholder="Farmer / FPO WhatsApp (+91...)"
                  aria-label="Farmer or FPO phone for discovery log"
                  className="min-w-0 flex-1 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 font-mono text-[11px] text-white placeholder:text-slate-300 focus:border-amber-400 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={savingAudit || auditPhone.trim().length < 8}
                  onClick={() => void handleLogDiscoveryAudit()}
                  className="shrink-0 cursor-pointer rounded-lg bg-[#DF9F26] px-2.5 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
                >
                  {savingAudit ? 'Saving...' : 'Log Interview'}
                </button>
              </div>
              {savedAuditRef && (
                <div className="font-mono text-[10px] text-emerald-300">
                  Saved to Supabase Pilot Ledger · Ref {savedAuditRef}
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <ColdThermometerBadge ambientC={38} coldC={12.5} />
              <CibrcSafetyStamp safe />
            </div>
            <PattaTitleLockSeal compact />
          </div>
        </div>
      </div>
    </div>
  );
}
