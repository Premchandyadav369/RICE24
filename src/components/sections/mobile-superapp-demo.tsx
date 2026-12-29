'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BatteryFull,
  BookOpen,
  Building2,
  Camera,
  CheckCircle2,
  CloudSun,
  Coins,
  Cpu,
  Droplets,
  FileCheck2,
  IndianRupee,
  Landmark,
  Layers,
  Leaf,
  Loader2,
  MapPin,
  Mic,
  PackageCheck,
  Plus,
  QrCode,
  Radio,
  RefreshCw,
  Scale,
  ScanLine,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Snowflake,
  Sparkles,
  Sprout,
  Sun,
  Tractor,
  TrendingUp,
  Truck,
  Users,
  Wallet,
  Wifi,
} from 'lucide-react';
import { useRiceOs, ALL_PLOT_HUBS } from '@/context/rice-os-context';
import { solveClusterGameEquilibrium } from '@/lib/game-theory-engine';

type AppPersona = 'farmer' | 'b2b';
type FarmerTab = 'home' | 'scan' | 'khata' | 'finance' | 'services';
type B2bTab = 'rfq' | 'antiglut' | 'fleet' | 'esg' | 'settlement';

interface ApiTelemetryEvent {
  id: string;
  ts: string;
  persona: AppPersona;
  endpoint: string;
  action: string;
  ok: boolean;
  latencyMs: number;
  receiptId: string;
  summary: string;
}

interface ActiveRfq {
  id: string;
  buyer: string;
  crop: string;
  qtyMt: number;
  offerPerQ: number;
  collarPct: number;
  settlement: string;
  committedQuintals: number;
  assayed: boolean;
  weighbridgeId?: string;
  ewayNumber?: string;
  qcSeal?: string;
  netPayoutInr?: number;
}

interface KhataItem {
  id: string;
  type: 'expense' | 'income';
  label: string;
  amount: number;
  date: string;
}

interface LeafScanOutput {
  pathogen: string;
  category: string;
  severity: string;
  biological: string;
  organic: string;
  chemicalFallback: string;
  phiDays: number;
  plotDoseSummary?: string;
  weatherNote?: string;
  spraySafe?: boolean;
}

interface UnderwriteSnapshot {
  whrCreditLimitInr: number;
  kccAnchorLimitInr: number;
  interestSavedInr: number;
  netFarmerGainInr: number;
  riskGrade: string;
  collateralTrack: string;
  saasArrInr: number;
  totalFintechTakeInr: number;
  fintechMultiplier: number;
  effectiveTakeRatePct: number;
  ltvToCacRatio: number;
  cacPaybackMonths: number;
}

const INITIAL_RFQS: ActiveRfq[] = [
  {
    id: 'rfq-itc',
    buyer: 'ITC Agri Business',
    crop: 'Tomato (Hybrid)',
    qtyMt: 60,
    offerPerQ: 2740,
    collarPct: 65,
    settlement: 'T+0 UPI Escrow',
    committedQuintals: 28,
    assayed: false,
  },
  {
    id: 'rfq-rel',
    buyer: 'Reliance Fresh Retail',
    crop: 'Onion',
    qtyMt: 45,
    offerPerQ: 2950,
    collarPct: 65,
    settlement: '24h Bank Escrow',
    committedQuintals: 15,
    assayed: false,
  },
  {
    id: 'rfq-spice',
    buyer: 'Spices Board Export',
    crop: 'Red Chilli',
    qtyMt: 20,
    offerPerQ: 17450,
    collarPct: 70,
    settlement: 'e-NWR + Export LC',
    committedQuintals: 12,
    assayed: false,
  },
];

const QUICK_SCANS = [
  { key: 'tomato-early-blight', crop: 'Tomato', label: 'Tomato Early Blight' },
  { key: 'paddy-leaf-blast', crop: 'Paddy', label: 'Paddy Leaf Blast' },
  { key: 'cotton-pink-bollworm', crop: 'Cotton', label: 'Cotton Pink Bollworm' },
  { key: 'wheat-yellow-rust', crop: 'Wheat', label: 'Wheat Yellow Rust' },
];

export function MobileSuperAppDemo({ variant = 'section' }: { variant?: 'section' | 'page' }) {
  const { activePlot: sharedPlot, selectHubById, lang, setLang } = useRiceOs();
  const isTe = lang === 'te';

  const [persona, setPersona] = useState<AppPersona>('farmer');
  const [farmerTab, setFarmerTab] = useState<FarmerTab>('home');
  const [b2bTab, setB2bTab] = useState<B2bTab>('rfq');
  const [activeWalkthroughStep, setActiveWalkthroughStep] = useState<number>(0);

  // Shared live state connecting Farmer Phone <-> B2B Enterprise Terminal
  const [rfqs, setRfqs] = useState<ActiveRfq[]>(INITIAL_RFQS);
  const [newRfqBuyer, setNewRfqBuyer] = useState('BigBasket FPO Direct');
  const [newRfqPrice, setNewRfqPrice] = useState('2890');
  const [newRfqMt, setNewRfqMt] = useState('35');

  const [khataEntries, setKhataEntries] = useState<KhataItem[]>([
    { id: 'k-init-1', type: 'expense', label: 'Bio-Trichoderma + Drip NPK', amount: 6400, date: '2026-12-18' },
    { id: 'k-init-2', type: 'income', label: 'Grade-A Harvest Lot (18 q)', amount: 52200, date: '2026-12-24' },
  ]);
  const [khataLabel, setKhataLabel] = useState('');
  const [khataAmount, setKhataAmount] = useState('');
  const [khataType, setKhataType] = useState<'expense' | 'income'>('expense');
  const [khataCloudSynced, setKhataCloudSynced] = useState(false);

  const [scanOutput, setScanOutput] = useState<LeafScanOutput | null>(null);
  const [scanning, setScanning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [storedQuintals, setStoredQuintals] = useState(80);
  const [holdDays, setHoldDays] = useState(35);
  const [underwriting, setUnderwriting] = useState<UnderwriteSnapshot | null>(null);
  const [underwritingLoading, setUnderwritingLoading] = useState(false);

  const [coldBookingReceipt, setColdBookingReceipt] = useState<{
    receiptId: string;
    chamberName: string;
    advanceInr: number;
    crates: number;
  } | null>(null);

  const [chcReceipt, setChcReceipt] = useState<{
    slipId: string;
    assetName: string;
    slot: string;
    savedInr: number;
  } | null>(null);

  const [b2bForwardPct, setB2bForwardPct] = useState(35);
  const [coldChambersActive, setColdChambersActive] = useState(2);
  const [sowingLockReceipt, setSowingLockReceipt] = useState<string | null>(null);

  const [dividendAudit, setDividendAudit] = useState<{
    fpoEntity: string;
    avgPayoutPerMemberInr: number;
    dbtClearedCount: number;
    activeMembers: number;
  } | null>(null);

  const [telemetryFeed, setTelemetryFeed] = useState<ApiTelemetryEvent[]>([]);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const pushTelemetry = useCallback((ev: Omit<ApiTelemetryEvent, 'id' | 'ts'>) => {
    const now = new Date();
    const ts = now.toTimeString().slice(0, 8);
    setTelemetryFeed((prev) => [
      { ...ev, id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, ts },
      ...prev.slice(0, 9),
    ]);
  }, []);

  // Hydrate Khata from Supabase/API on hub switch
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/khata?hubId=${encodeURIComponent(sharedPlot.hubId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (data.synced) setKhataCloudSynced(true);
        if (Array.isArray(data.entries) && data.entries.length > 0) {
          setKhataEntries(data.entries);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [sharedPlot.hubId]);

  // Run real underwriting calculation
  const runUnderwrite = useCallback(
    async (quintalsVal: number, holdVal: number, sourcePersona: AppPersona = persona) => {
      setUnderwritingLoading(true);
      const t0 = performance.now();
      try {
        const res = await fetch('/api/fintech/underwrite', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            crop: sharedPlot.crop,
            acres: sharedPlot.acres,
            storedQuintals: quintalsVal,
            modalPricePerQ: sharedPlot.modalPricePerQ,
            holdDays: holdVal,
            inputBnplInr: 18500,
            clusterFarmers: 280,
            avgGmvPerFarmerInr: 360000,
            whrAdoptionPct: 62,
            coldAdoptionPct: 75,
          }),
        });
        const data = await res.json();
        const ms = Math.round(performance.now() - t0);
        const takeModel = data?.takeRateModel || data?.fintechMultiplierModel;
        if (res.ok && data?.underwriting && takeModel) {
          setUnderwriting({
            whrCreditLimitInr: data.underwriting.whrCreditLimitInr,
            kccAnchorLimitInr: data.underwriting.kccAnchorLimitInr,
            interestSavedInr: data.underwriting.interestSavedInr,
            netFarmerGainInr: data.underwriting.netFarmerGainInr,
            riskGrade: data.underwriting.riskGrade,
            collateralTrack: data.underwriting.collateralTrack,
            saasArrInr: takeModel.saasArrInr,
            totalFintechTakeInr: takeModel.totalFintechTakeInr,
            fintechMultiplier: takeModel.fintechMultiplier,
            effectiveTakeRatePct: takeModel.effectiveTakeRatePct,
            ltvToCacRatio: takeModel.ltvToCacRatio,
            cacPaybackMonths: takeModel.cacPaybackMonths,
          });
          pushTelemetry({
            persona: sourcePersona,
            endpoint: 'POST /api/fintech/underwrite',
            action: 'WHR + Take-Rate Model',
            ok: true,
            latencyMs: ms,
            receiptId: `WHR-${quintalsVal}Q-${holdVal}D`,
            summary: `70% credit ₹${data.underwriting.whrCreditLimitInr.toLocaleString('en-IN')} · ${takeModel.fintechMultiplier}x take-rate`,
          });
        }
      } catch {
        // fail silent on transient network interruption
      } finally {
        setUnderwritingLoading(false);
      }
    },
    [persona, pushTelemetry, sharedPlot.acres, sharedPlot.crop, sharedPlot.modalPricePerQ]
  );

  useEffect(() => {
    runUnderwrite(storedQuintals, holdDays, 'farmer');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sharedPlot.hubId]);

  const khataSummary = useMemo(() => {
    const income = khataEntries.filter((e) => e.type === 'income').reduce((acc, e) => acc + e.amount, 0);
    const expense = khataEntries.filter((e) => e.type === 'expense').reduce((acc, e) => acc + e.amount, 0);
    return { income, expense, net: income - expense };
  }, [khataEntries]);

  const equilibrium = useMemo(
    () =>
      solveClusterGameEquilibrium({
        hubName: sharedPlot.hubName,
        season: 'kharif',
        totalClusterAcres: 600,
        farmerCount: 280,
        coldChambersActive,
        staggeredWeeks: 3,
        b2bForwardLockPct: b2bForwardPct,
        processingDiversionPct: 18,
        soilPh: sharedPlot.soilPh,
      }),
    [b2bForwardPct, coldChambersActive, sharedPlot.hubName, sharedPlot.soilPh]
  );

  // Farmer Action: Run Leaf Scan
  const handleRunLeafScan = async (symptomKey: string, cropName: string, imageBase64?: string) => {
    setScanning(true);
    const t0 = performance.now();
    try {
      const res = await fetch('/api/leaf-diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop: cropName,
          symptomKey,
          acres: sharedPlot.acres,
          lat: sharedPlot.lat,
          lon: sharedPlot.lon,
          lang,
          imageBase64,
        }),
      });
      const data = await res.json();
      const ms = Math.round(performance.now() - t0);
      if (res.ok && data?.diagnosis) {
        setScanOutput({
          pathogen: data.diagnosis.pathogen,
          category: data.diagnosis.category,
          severity: data.diagnosis.severity,
          biological: data.diagnosis.biological,
          organic: data.diagnosis.organic,
          chemicalFallback: data.diagnosis.chemicalFallback,
          phiDays: data.diagnosis.phiDays ?? 5,
          plotDoseSummary: data.plotDoseSummary,
          weatherNote: data.weather?.note,
          spraySafe: data.weather?.spraySafe,
        });
        pushTelemetry({
          persona: 'farmer',
          endpoint: 'POST /api/leaf-diagnose',
          action: imageBase64 ? 'Camera Vision Triage' : 'Preset Leaf Triage',
          ok: true,
          latencyMs: ms,
          receiptId: data.datasetTag || 'ICAR-CIBRC',
          summary: `${data.diagnosis.pathogen} (${data.diagnosis.severity}) · ${cropName}`,
        });
      }
    } catch {
      // ignore transient error
    } finally {
      setScanning(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : undefined;
      if (dataUrl) {
        handleRunLeafScan('', sharedPlot.crop, dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  // Farmer Action: Add Khata Entry
  const handleAddKhata = async (type: 'expense' | 'income', label: string, amountNum: number) => {
    if (!label.trim() || !Number.isFinite(amountNum) || amountNum <= 0) return;
    setBusyAction('khata');
    const t0 = performance.now();
    const entry: KhataItem = {
      id: `k-${Date.now()}`,
      type,
      label: label.trim(),
      amount: Math.round(amountNum),
      date: new Date().toISOString().slice(0, 10),
    };
    setKhataEntries((prev) => [entry, ...prev]);
    setKhataLabel('');
    setKhataAmount('');
    try {
      const res = await fetch('/api/khata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...entry, hubId: sharedPlot.hubId }),
      });
      const data = await res.json();
      const ms = Math.round(performance.now() - t0);
      if (data?.synced) setKhataCloudSynced(true);
      pushTelemetry({
        persona: 'farmer',
        endpoint: 'POST /api/khata',
        action: type === 'income' ? 'Log Harvest Income' : 'Log Farm Expense',
        ok: res.ok,
        latencyMs: ms,
        receiptId: entry.id,
        summary: `${type === 'income' ? '+' : '-'}₹${entry.amount.toLocaleString('en-IN')} · ${entry.label}`,
      });
    } finally {
      setBusyAction(null);
    }
  };

  // Farmer Action: Reserve Solar Micro-Cold Crates
  const handleReserveCold = async () => {
    setBusyAction('cold');
    const t0 = performance.now();
    try {
      const crates = Math.max(20, Math.round(storedQuintals * 4.5));
      const res = await fetch('/api/operations/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'book_cold_or_chc',
          bookingType: 'cold',
          hubName: sharedPlot.hubName,
          crop: sharedPlot.crop,
          crates,
          holdDays,
        }),
      });
      const data = await res.json();
      const ms = Math.round(performance.now() - t0);
      if (res.ok && data?.enwrReceiptId) {
        setColdBookingReceipt({
          receiptId: data.enwrReceiptId,
          chamberName: data.chamberName,
          advanceInr: data.whrAdvanceEligibleInr,
          crates: data.crates,
        });
        pushTelemetry({
          persona: 'farmer',
          endpoint: 'POST /api/operations/execute',
          action: 'book_cold (e-NWR)',
          ok: true,
          latencyMs: ms,
          receiptId: data.enwrReceiptId,
          summary: `${data.crates} crates × ${holdDays}d · 70% WHR ₹${Number(data.whrAdvanceEligibleInr).toLocaleString('en-IN')}`,
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  // Farmer Action: Dispatch Drone / Tractor CHC
  const handleDispatchChc = async (fleetId: string) => {
    setBusyAction('chc');
    const t0 = performance.now();
    try {
      const res = await fetch('/api/operations/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'book_cold_or_chc',
          bookingType: 'chc',
          hubName: sharedPlot.hubName,
          crop: sharedPlot.crop,
          fleetId,
          units: Math.max(1, Math.round(sharedPlot.acres)),
        }),
      });
      const data = await res.json();
      const ms = Math.round(performance.now() - t0);
      if (res.ok && data?.bookingSlipId) {
        setChcReceipt({
          slipId: data.bookingSlipId,
          assetName: data.assetName,
          slot: data.scheduledSlot,
          savedInr: data.savedInr,
        });
        pushTelemetry({
          persona: 'farmer',
          endpoint: 'POST /api/operations/execute',
          action: 'book_chc (Fleet Dispatch)',
          ok: true,
          latencyMs: ms,
          receiptId: data.bookingSlipId,
          summary: `${data.assetName} · Saved ₹${data.savedInr} vs market`,
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  // Farmer -> B2B Sync Action: Commit Harvest Lot to Corporate RFQ
  const handleCommitToRfq = (rfqId: string, addQuintals = 24) => {
    setRfqs((prev) =>
      prev.map((r) =>
        r.id === rfqId
          ? { ...r, committedQuintals: r.committedQuintals + addQuintals, assayed: false }
          : r
      )
    );
    const target = rfqs.find((r) => r.id === rfqId);
    pushTelemetry({
      persona: 'farmer',
      endpoint: 'SYNC Farmer -> B2B',
      action: 'Commit Harvest Lot',
      ok: true,
      latencyMs: 12,
      receiptId: `LOT-${rfqId.toUpperCase()}`,
      summary: `+${addQuintals} q queued for ${target?.buyer ?? 'Buyer'} (synced live to B2B Terminal)`,
    });
  };

  // B2B Buyer Action: Broadcast New RFQ (appears immediately in Farmer App)
  const handleCreateRfq = () => {
    const price = Math.max(500, Number(newRfqPrice) || 2800);
    const mt = Math.max(5, Number(newRfqMt) || 25);
    const id = `rfq-${Date.now().toString(36)}`;
    const newItem: ActiveRfq = {
      id,
      buyer: newRfqBuyer.trim() || 'Metro Cash & Carry B2B',
      crop: sharedPlot.crop,
      qtyMt: mt,
      offerPerQ: price,
      collarPct: 65,
      settlement: 'T+0 UPI Escrow',
      committedQuintals: 0,
      assayed: false,
    };
    setRfqs((prev) => [newItem, ...prev]);
    pushTelemetry({
      persona: 'b2b',
      endpoint: 'SYNC B2B -> Farmer',
      action: 'Broadcast Buyer RFQ',
      ok: true,
      latencyMs: 9,
      receiptId: id.toUpperCase(),
      summary: `${newItem.buyer} · ${mt} MT ${sharedPlot.crop} @ ₹${price}/q live on Farmer phones`,
    });
  };

  // B2B Buyer Action: Pre-Dispatch QC Assay + E-Way + T+0 Payout
  const handleAssayAndClear = async (rfq: ActiveRfq) => {
    setBusyAction(`assay-${rfq.id}`);
    const t0 = performance.now();
    const qtyQ = Math.max(10, rfq.committedQuintals);
    try {
      const res = await fetch('/api/operations/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'assay_and_eway',
          hubName: sharedPlot.hubName,
          buyerName: rfq.buyer,
          crop: rfq.crop,
          grossWeightKg: qtyQ * 100 + 220,
          tareWeightKg: 220,
          defectPct: 1.8,
          transportKm: 115,
          baseOfferPerQ: rfq.offerPerQ,
          spotMandiPricePerQ: Math.max(rfq.offerPerQ, sharedPlot.modalPricePerQ + 120),
          collarUpsideSharePct: rfq.collarPct,
        }),
      });
      const data = await res.json();
      const ms = Math.round(performance.now() - t0);
      if (res.ok && data?.weighbridgeSlipId) {
        setRfqs((prev) =>
          prev.map((item) =>
            item.id === rfq.id
              ? {
                  ...item,
                  assayed: true,
                  weighbridgeId: data.weighbridgeSlipId,
                  ewayNumber: data.ewayNumber,
                  qcSeal: data.dispatchQcSeal,
                  netPayoutInr: data.netFarmerUpiPayoutInr,
                }
              : item
          )
        );
        pushTelemetry({
          persona: 'b2b',
          endpoint: 'POST /api/operations/execute',
          action: 'assay_and_eway (T+0 UPI)',
          ok: true,
          latencyMs: ms,
          receiptId: `${data.weighbridgeSlipId} / ${data.ewayNumber}`,
          summary: `${rfq.buyer} cleared ${qtyQ}q · Net ₹${Number(data.netFarmerUpiPayoutInr).toLocaleString('en-IN')} T+0`,
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  // B2B FPO Action: Lock Sowing Intent (Anti-Glut)
  const handleLockClusterSowing = async () => {
    setBusyAction('sow');
    const t0 = performance.now();
    try {
      const res = await fetch('/api/operations/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'lock_sowing_intent',
          hubName: sharedPlot.hubName,
          cropId: sharedPlot.crop.toLowerCase().split(' ')[0],
          acres: 45,
          harvestWindow: 'W2_Late',
          b2bFloorRequested: true,
        }),
      });
      const data = await res.json();
      const ms = Math.round(performance.now() - t0);
      if (res.ok && data?.intentLockId) {
        setSowingLockReceipt(`${data.intentLockId} · ${data.b2bCollarRule}`);
        pushTelemetry({
          persona: 'b2b',
          endpoint: 'POST /api/operations/execute',
          action: 'lock_sowing_intent',
          ok: true,
          latencyMs: ms,
          receiptId: data.intentLockId,
          summary: `45 ac staggered W2_Late · ${data.b2bCollarRule}`,
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  // B2B FPO Action: Run Dividend & DBT Audit
  const handleDividendAudit = async () => {
    setBusyAction('dividend');
    const t0 = performance.now();
    try {
      const res = await fetch('/api/operations/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'fpo_dividend_audit',
          hubName: sharedPlot.hubName,
          crop: sharedPlot.crop,
          activeMembers: 280,
          dbtLinkedPct: 96,
          annualSurplusInr: 2240000,
        }),
      });
      const data = await res.json();
      const ms = Math.round(performance.now() - t0);
      if (res.ok && data?.fpoEntity) {
        setDividendAudit({
          fpoEntity: data.fpoEntity,
          avgPayoutPerMemberInr: data.avgPayoutPerMemberInr,
          dbtClearedCount: data.dbtClearedCount,
          activeMembers: data.activeMembers,
        });
        pushTelemetry({
          persona: 'b2b',
          endpoint: 'POST /api/operations/execute',
          action: 'fpo_dividend_audit',
          ok: true,
          latencyMs: ms,
          receiptId: 'NPCI-DBT-96%',
          summary: `${data.dbtClearedCount}/${data.activeMembers} farmers cleared · Avg ₹${data.avgPayoutPerMemberInr.toLocaleString('en-IN')}`,
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  // 1-Click Guided Investor Walkthrough
  const runWalkthroughStep = async (step: number) => {
    setActiveWalkthroughStep(step);
    if (step === 1) {
      setPersona('farmer');
      setFarmerTab('scan');
      await handleRunLeafScan('tomato-early-blight', sharedPlot.crop);
    } else if (step === 2) {
      setPersona('farmer');
      setFarmerTab('finance');
      await runUnderwrite(95, 42, 'farmer');
      await handleReserveCold();
    } else if (step === 3) {
      setPersona('farmer');
      setFarmerTab('services');
      handleCommitToRfq(rfqs[0].id, 24);
      setPersona('b2b');
      setB2bTab('rfq');
      await handleAssayAndClear({ ...rfqs[0], committedQuintals: rfqs[0].committedQuintals + 24 });
    } else if (step === 4) {
      setPersona('b2b');
      setB2bTab('settlement');
      await runUnderwrite(140, 45, 'b2b');
    }
  };

  const totalClearedPayoutInr = useMemo(
    () => rfqs.reduce((acc, r) => acc + (r.assayed && r.netPayoutInr ? r.netPayoutInr : 0), 0),
    [rfqs]
  );

  return (
    <section
      id="superapp"
      className={
        variant === 'page'
          ? 'scroll-mt-16 py-8 sm:py-10'
          : 'scroll-mt-16 border-b border-slate-200 bg-[#FAF8F2] py-12 sm:py-16'
      }
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Top Header */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-700/20 bg-emerald-50 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0A3B1E]">
              <Smartphone className="h-3.5 w-3.5 text-emerald-700" />
              <span>{isTe ? 'B2B & అగ్రిటెక్ సూపర్-యాప్ సిమ్యులేటర్' : 'Live Mobile SuperApp & B2B Enterprise Terminal'}</span>
            </div>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
              {isTe
                ? 'ఒక్క ఫోన్ యాప్: రైతు పాకెట్ సూపర్-యాప్ ↔ B2B ఎంటర్‌ప్రైజ్ టెర్మినల్'
                : 'One Pocket App, Two Operating Modes: Farmer SuperApp ↔ B2B FPO & Buyer OS'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {isTe
                ? 'డిజైన్ మాకప్ కాదు — ప్రతి బటన్ నిజమైన APIలు (/api/leaf-diagnose, /api/khata, /api/fintech/underwrite, /api/operations/execute) తో పనిచేస్తుంది.'
                : 'Interactive end-to-end mobile demo wired directly to RICE backend APIs. Scan a leaf, log Khata, unlock 70% WHR credit, commit harvest lots, and switch to B2B Mode to issue an instant E-Way Bill + T+0 UPI Escrow payout.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Persona Toggle */}
            <div
              role="group"
              aria-label="Mobile Demo Mode Switch"
              className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs"
            >
              <button
                type="button"
                onClick={() => setPersona('farmer')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  persona === 'farmer'
                    ? 'bg-[#0A3B1E] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <Sprout className="h-3.5 w-3.5" />
                <span>{isTe ? 'రైతు సూపర్-యాప్' : 'Farmer SuperApp'}</span>
              </button>
              <button
                type="button"
                onClick={() => setPersona('b2b')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  persona === 'b2b'
                    ? 'bg-slate-900 text-amber-300 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <Building2 className="h-3.5 w-3.5" />
                <span>{isTe ? 'B2B & FPO టెర్మినల్' : 'B2B FPO & Buyer OS'}</span>
              </button>
            </div>

            <select
              aria-label="Active Cluster Hub in Mobile Demo"
              value={sharedPlot.hubId}
              onChange={(e) => selectHubById(e.target.value)}
              className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 shadow-xs focus:border-emerald-600 focus:outline-none"
            >
              {ALL_PLOT_HUBS.map((h) => (
                <option key={h.hubId} value={h.hubId}>
                  {h.hubName} · {h.crop}
                </option>
              ))}
            </select>

            {variant === 'section' && (
              <Link
                href="/app"
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-emerald-700/25 bg-emerald-50 px-3 text-xs font-semibold text-[#0A3B1E] hover:bg-emerald-100"
              >
                <span>Open Full /app</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* 1-Click Guided E2E Walkthrough Strip */}
        <div className="mt-5 rounded-2xl border border-amber-200/80 bg-white p-3 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-900">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              {isTe ? '60-సెకన్ల ఎండ్-టు-ఎండ్ లైవ్ డెమో:' : '60-Second Guided End-to-End Walkthrough (Hits Live APIs):'}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { n: 1, label: '1. Leaf Scan AI' },
                { n: 2, label: '2. Solar Cold + 70% WHR' },
                { n: 3, label: '3. Commit Lot -> B2B E-Way' },
                { n: 4, label: '4. B2B Take-Rate (3.4x+)' },
              ].map((step) => (
                <button
                  key={step.n}
                  type="button"
                  onClick={() => runWalkthroughStep(step.n)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                    activeWalkthroughStep === step.n
                      ? 'border-[#0A3B1E] bg-[#0A3B1E] text-white shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50'
                  }`}
                >
                  {step.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main 2-Column Stage: Mobile Phone Shell + Live Backend Counterparty Console */}
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-12">
          {/* LEFT: Authentic Interactive Mobile Phone Frame */}
          <div className="flex justify-center lg:col-span-5">
            <div className="relative w-full max-w-[375px] rounded-[42px] border-[8px] border-slate-900 bg-slate-950 p-2 shadow-2xl ring-1 ring-slate-800/40">
              {/* Dynamic Island */}
              <div className="mx-auto mb-1.5 flex h-5 w-28 items-center justify-between rounded-full bg-black px-3">
                <span className="h-2 w-2 rounded-full bg-slate-800" />
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </div>

              {/* Inner Phone Screen */}
              <div
                className={`flex h-[640px] flex-col overflow-hidden rounded-[30px] ${
                  persona === 'farmer' ? 'bg-[#F8FAF7] text-slate-900' : 'bg-[#0B1220] text-slate-100'
                }`}
              >
                {/* Mobile Status Bar */}
                <div
                  className={`flex items-center justify-between px-4 py-2 text-[10px] font-mono ${
                    persona === 'farmer'
                      ? 'bg-[#0A3B1E] text-emerald-100'
                      : 'border-b border-slate-800 bg-slate-950 text-amber-300'
                  }`}
                >
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <Radio className="h-2.5 w-2.5 animate-pulse" />
                    {persona === 'farmer' ? 'RICE Pocket v2.4' : 'RICE B2B Enterprise'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setLang(isTe ? 'en' : 'te')}
                      className="cursor-pointer rounded bg-white/15 px-1.5 py-0.5 text-[9px] font-bold hover:bg-white/25"
                    >
                      {isTe ? 'EN' : 'తెలుగు'}
                    </button>
                    <Wifi className="h-3 w-3" />
                    <BatteryFull className="h-3.5 w-3.5" />
                  </div>
                </div>

                {/* App Sub-Header */}
                <div
                  className={`flex items-center justify-between border-b px-3.5 py-2.5 ${
                    persona === 'farmer'
                      ? 'border-emerald-100 bg-white'
                      : 'border-slate-800 bg-slate-900/90'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold">
                      {persona === 'farmer'
                        ? `${sharedPlot.hubName} · ${sharedPlot.crop}`
                        : `FPO Cluster: ${sharedPlot.hubName}`}
                    </div>
                    <div
                      className={`truncate font-mono text-[10px] ${
                        persona === 'farmer' ? 'text-slate-500' : 'text-slate-400'
                      }`}
                    >
                      {persona === 'farmer'
                        ? `${sharedPlot.acres} ac · pH ${sharedPlot.soilPh} · ₹${sharedPlot.modalPricePerQ.toLocaleString('en-IN')}/q`
                        : `280 Farmers · 600 ac · B2B Lock ${b2bForwardPct}%`}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPersona(persona === 'farmer' ? 'b2b' : 'farmer')}
                    className={`shrink-0 cursor-pointer rounded-full px-2 py-1 font-mono text-[9px] font-bold transition-colors ${
                      persona === 'farmer'
                        ? 'bg-slate-900 text-amber-300 hover:bg-slate-800'
                        : 'bg-emerald-600 text-white hover:bg-emerald-500'
                    }`}
                  >
                    {persona === 'farmer' ? 'Switch B2B ⇄' : 'Farmer App ⇄'}
                  </button>
                </div>

                {/* Scrollable Mobile Viewport */}
                <div className="flex-1 space-y-3 overflow-y-auto p-3.5">
                  {/* ================= FARMER SUPERAPP SCREENS ================= */}
                  {persona === 'farmer' && farmerTab === 'home' && (
                    <>
                      {/* 4-Cashflow Wallet Card */}
                      <div className="rounded-2xl bg-gradient-to-br from-[#0A3B1E] to-[#115E32] p-3.5 text-white shadow-sm">
                        <div className="flex items-center justify-between text-[10px] font-mono text-emerald-200">
                          <span>{isTe ? '4-క్యాష్‌ఫ్లో ఎకరా వాలెట్' : '4-Cashflow Acre Passport'}</span>
                          <span className="rounded bg-emerald-400/20 px-1.5 py-0.5 text-amber-200">
                            {khataCloudSynced ? 'Supabase Synced' : 'Offline-Ready'}
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-baseline justify-between">
                          <div>
                            <div className="text-[11px] text-emerald-100">
                              {isTe ? 'నికర లాభం (Khata + Escrow)' : 'Net Plot Balance + Cleared T+0'}
                            </div>
                            <div className="font-mono text-xl font-bold tabular-nums">
                              ₹{(khataSummary.net + totalClearedPayoutInr).toLocaleString('en-IN')}
                            </div>
                          </div>
                          <QrCode className="h-8 w-8 rounded-lg bg-white/10 p-1 text-amber-300" />
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-1.5 text-[10px]">
                          <div className="rounded-lg bg-black/25 px-2 py-1.5">
                            <div className="text-emerald-200">Crop Realization</div>
                            <div className="font-mono font-bold">₹{sharedPlot.modalPricePerQ.toLocaleString('en-IN')}/q</div>
                          </div>
                          <div className="rounded-lg bg-black/25 px-2 py-1.5">
                            <div className="text-amber-200">Solar + Cold Arbitrage</div>
                            <div className="font-mono font-bold">+₹24,400/ac</div>
                          </div>
                        </div>
                      </div>

                      {/* Weather & Spray Alert Strip */}
                      <div className="flex items-center justify-between rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-[11px]">
                        <div className="flex items-center gap-2">
                          <CloudSun className="h-4 w-4 text-sky-700" />
                          <div>
                            <div className="font-semibold text-sky-950">
                              ET₀ {sharedPlot.et0MmDay} mm/d · 5d Rain {sharedPlot.rain5dMm} mm
                            </div>
                            <div className="text-[10px] text-sky-800">
                              {sharedPlot.rain5dMm > 20 ? 'High humidity — delay urea, watch fungal spots' : 'Calm spray window today 17:00 IST'}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Quick Action SuperApp Tiles */}
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setFarmerTab('scan')}
                          className="flex cursor-pointer flex-col items-start gap-1 rounded-xl border border-emerald-200 bg-white p-2.5 text-left shadow-2xs hover:border-emerald-400"
                        >
                          <Camera className="h-4 w-4 text-emerald-700" />
                          <div className="text-xs font-bold text-slate-900">
                            {isTe ? 'ఆకు AI స్కాన్' : 'Leaf AI Doctor'}
                          </div>
                          <div className="text-[10px] text-slate-500">ICAR + CIBRC safe spray</div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFarmerTab('khata')}
                          className="flex cursor-pointer flex-col items-start gap-1 rounded-xl border border-amber-200 bg-white p-2.5 text-left shadow-2xs hover:border-amber-400"
                        >
                          <BookOpen className="h-4 w-4 text-amber-600" />
                          <div className="text-xs font-bold text-slate-900">
                            {isTe ? 'ఖాతా లెడ్జర్' : 'Plot Khata'}
                          </div>
                          <div className="text-[10px] text-slate-500">Voice & instant P&L</div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFarmerTab('finance')}
                          className="flex cursor-pointer flex-col items-start gap-1 rounded-xl border border-indigo-200 bg-white p-2.5 text-left shadow-2xs hover:border-indigo-400"
                        >
                          <Landmark className="h-4 w-4 text-indigo-700" />
                          <div className="text-xs font-bold text-slate-900">
                            {isTe ? '70% WHR రుణం' : '70% WHR Cash'}
                          </div>
                          <div className="text-[10px] text-slate-500">Avoid 36% sahukar debt</div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFarmerTab('services')}
                          className="flex cursor-pointer flex-col items-start gap-1 rounded-xl border border-sky-200 bg-white p-2.5 text-left shadow-2xs hover:border-sky-400"
                        >
                          <ShoppingBag className="h-4 w-4 text-sky-700" />
                          <div className="text-xs font-bold text-slate-900">
                            {isTe ? 'B2B అమ్మకం & డ్రోన్' : 'Sell B2B & Drone'}
                          </div>
                          <div className="text-[10px] text-slate-500">{rfqs.length} live corporate RFQs</div>
                        </button>
                      </div>

                      {/* Incoming B2B Floor Notice */}
                      <div className="rounded-xl border border-slate-200 bg-white p-3">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-800">
                          <span>Live B2B Floor Offer Nearby</span>
                          <span className="font-mono text-emerald-700">₹{rfqs[0]?.offerPerQ.toLocaleString('en-IN')}/q</span>
                        </div>
                        <div className="mt-1 text-[10px] text-slate-500">
                          {rfqs[0]?.buyer} · {rfqs[0]?.qtyMt} MT · {rfqs[0]?.settlement}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            handleCommitToRfq(rfqs[0].id, 20);
                            setFarmerTab('services');
                          }}
                          className="mt-2 w-full cursor-pointer rounded-lg bg-[#0A3B1E] py-1.5 text-[11px] font-semibold text-white hover:bg-[#082d17]"
                        >
                          Commit 20 q Lot (Syncs to B2B Buyer)
                        </button>
                      </div>
                    </>
                  )}

                  {persona === 'farmer' && farmerTab === 'scan' && (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-emerald-200 bg-white p-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">Pocket Leaf &amp; Pest Triage</span>
                          <span className="font-mono text-[10px] text-emerald-700">/api/leaf-diagnose</span>
                        </div>
                        <p className="mt-1 text-[10px] text-slate-500">
                          Tap a preset field specimen or upload any real leaf photo for CIBRC-scrubbed dosing.
                        </p>
                        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                          {QUICK_SCANS.map((q) => (
                            <button
                              key={q.key}
                              type="button"
                              onClick={() => handleRunLeafScan(q.key, q.crop)}
                              disabled={scanning}
                              className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-left text-[10px] font-semibold text-slate-800 hover:border-emerald-400 hover:bg-emerald-50"
                            >
                              {q.label}
                            </button>
                          ))}
                        </div>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={scanning}
                          className="mt-2 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-emerald-500 bg-emerald-50/70 py-2 text-[11px] font-semibold text-[#0A3B1E] hover:bg-emerald-100"
                        >
                          {scanning ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Running Plant Pathology AI...
                            </>
                          ) : (
                            <>
                              <Camera className="h-3.5 w-3.5" /> Upload Real Leaf Photo
                            </>
                          )}
                        </button>
                      </div>

                      {scanOutput && (
                        <div className="space-y-2 rounded-xl border border-emerald-300 bg-white p-3 text-[11px] shadow-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-bold text-slate-950">{scanOutput.pathogen}</div>
                              <div className="text-[10px] text-slate-500">{scanOutput.category} · PHI {scanOutput.phiDays} days</div>
                            </div>
                            <span
                              className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold ${
                                scanOutput.severity === 'High'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {scanOutput.severity}
                            </span>
                          </div>
                          {scanOutput.weatherNote && (
                            <div className="rounded-lg bg-sky-50 p-2 text-[10px] text-sky-900">
                              <strong>Live Weather:</strong> {scanOutput.weatherNote}
                            </div>
                          )}
                          <div className="rounded-lg bg-emerald-50 p-2 text-[10px] text-emerald-950">
                            <div><strong>Bio-First:</strong> {scanOutput.biological}</div>
                            <div className="mt-1"><strong>Organic:</strong> {scanOutput.organic}</div>
                          </div>
                          {scanOutput.plotDoseSummary && (
                            <div className="font-mono text-[10px] text-slate-600">{scanOutput.plotDoseSummary}</div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {persona === 'farmer' && farmerTab === 'khata' && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-slate-200 bg-white p-2.5 text-center">
                        <div>
                          <div className="text-[9px] text-slate-500">{isTe ? 'ఆదాయం' : 'INCOME'}</div>
                          <div className="font-mono text-xs font-bold text-emerald-700">
                            ₹{khataSummary.income.toLocaleString('en-IN')}
                          </div>
                        </div>
                        <div>
                          <div className="text-[9px] text-slate-500">{isTe ? 'ఖర్చు' : 'EXPENSE'}</div>
                          <div className="font-mono text-xs font-bold text-rose-700">
                            ₹{khataSummary.expense.toLocaleString('en-IN')}
                          </div>
                        </div>
                        <div>
                          <div className="text-[9px] text-slate-500">{isTe ? 'నికర లాభం' : 'NET PROFIT'}</div>
                          <div className="font-mono text-xs font-bold text-slate-950">
                            ₹{khataSummary.net.toLocaleString('en-IN')}
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-900">
                          <span>Add Voice / Quick Khata</span>
                          <Mic className="h-3.5 w-3.5 text-emerald-700" />
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleAddKhata('expense', 'Solar Bio-NPK 19:19:19', 4200)}
                            className="cursor-pointer rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[10px] font-semibold text-rose-800 hover:bg-rose-100"
                          >
                            + Bio-NPK (₹4,200)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddKhata('income', `Grade-A ${sharedPlot.crop} Sale`, 28500)}
                            className="cursor-pointer rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-800 hover:bg-emerald-100"
                          >
                            + Lot Sale (₹28,500)
                          </button>
                        </div>
                        <div className="flex gap-1.5 pt-1">
                          <select
                            aria-label="Khata entry type"
                            value={khataType}
                            onChange={(e) => setKhataType(e.target.value as 'expense' | 'income')}
                            className="rounded-lg border border-slate-200 px-2 text-[10px] font-semibold"
                          >
                            <option value="expense">Exp</option>
                            <option value="income">Inc</option>
                          </select>
                          <input
                            type="text"
                            placeholder="Item (e.g. Drip mulch)"
                            value={khataLabel}
                            onChange={(e) => setKhataLabel(e.target.value)}
                            className="min-w-0 flex-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px]"
                          />
                          <input
                            type="number"
                            placeholder="₹"
                            value={khataAmount}
                            onChange={(e) => setKhataAmount(e.target.value)}
                            className="w-16 rounded-lg border border-slate-200 px-2 py-1 font-mono text-[11px]"
                          />
                          <button
                            type="button"
                            disabled={busyAction === 'khata'}
                            onClick={() => handleAddKhata(khataType, khataLabel, Number(khataAmount))}
                            className="cursor-pointer rounded-lg bg-[#0A3B1E] px-2.5 text-white hover:bg-[#082d17]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        {khataEntries.slice(0, 5).map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px]"
                          >
                            <div className="min-w-0">
                              <div className="truncate font-semibold text-slate-800">{item.label}</div>
                              <div className="font-mono text-[9px] text-slate-400">{item.date}</div>
                            </div>
                            <span
                              className={`shrink-0 font-mono font-bold ${
                                item.type === 'income' ? 'text-emerald-700' : 'text-rose-700'
                              }`}
                            >
                              {item.type === 'income' ? '+' : '-'}₹{item.amount.toLocaleString('en-IN')}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {persona === 'farmer' && farmerTab === 'finance' && (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-indigo-200 bg-white p-3 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">Instant 70% WHR &amp; Solar Cold</span>
                          {underwritingLoading && <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-700" />}
                        </div>
                        <label className="block text-[10px] font-medium text-slate-600">
                          Stored Harvest: <span className="font-mono font-bold text-slate-900">{storedQuintals} q</span>
                          <input
                            type="range"
                            min={15}
                            max={250}
                            step={5}
                            value={storedQuintals}
                            onChange={(e) => setStoredQuintals(Number(e.target.value))}
                            className="mt-1 w-full accent-[#0A3B1E]"
                          />
                        </label>
                        <label className="block text-[10px] font-medium text-slate-600">
                          Off-Peak Cold Hold: <span className="font-mono font-bold text-slate-900">{holdDays} days</span>
                          <input
                            type="range"
                            min={10}
                            max={90}
                            step={5}
                            value={holdDays}
                            onChange={(e) => setHoldDays(Number(e.target.value))}
                            className="mt-1 w-full accent-[#0A3B1E]"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => runUnderwrite(storedQuintals, holdDays, 'farmer')}
                          className="w-full cursor-pointer rounded-lg border border-indigo-200 bg-indigo-50 py-1.5 text-[11px] font-semibold text-indigo-900 hover:bg-indigo-100"
                        >
                          Recalculate Live Credit Limit
                        </button>
                      </div>

                      {underwriting && (
                        <div className="rounded-xl border border-emerald-200 bg-white p-3 space-y-2">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-semibold text-slate-500">CREDIT GRADE</span>
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono font-bold text-emerald-900">
                              {underwriting.riskGrade}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="rounded-lg bg-slate-50 p-2">
                              <div className="text-[9px] text-slate-500">70% WHR ADVANCE</div>
                              <div className="font-mono text-sm font-bold text-[#0A3B1E]">
                                ₹{underwriting.whrCreditLimitInr.toLocaleString('en-IN')}
                              </div>
                            </div>
                            <div className="rounded-lg bg-slate-50 p-2">
                              <div className="text-[9px] text-slate-500">NET ARBITRAGE GAIN</div>
                              <div className="font-mono text-sm font-bold text-emerald-700">
                                +₹{underwriting.netFarmerGainInr.toLocaleString('en-IN')}
                              </div>
                            </div>
                          </div>
                          <div className="text-[10px] text-slate-600">{underwriting.collateralTrack}</div>
                          <button
                            type="button"
                            disabled={busyAction === 'cold'}
                            onClick={handleReserveCold}
                            className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0A3B1E] py-2 text-[11px] font-semibold text-white hover:bg-[#082d17]"
                          >
                            <Snowflake className="h-3.5 w-3.5" />
                            <span>{busyAction === 'cold' ? 'Reserving Crates...' : 'Lock Solar Micro-Cold + e-NWR'}</span>
                          </button>
                        </div>
                      )}

                      {coldBookingReceipt && (
                        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-2.5 text-[10px] text-emerald-950">
                          <div className="font-bold">Confirmed: {coldBookingReceipt.receiptId}</div>
                          <div>{coldBookingReceipt.chamberName}</div>
                          <div className="font-mono">
                            {coldBookingReceipt.crates} crates · Eligible ₹{coldBookingReceipt.advanceInr.toLocaleString('en-IN')}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {persona === 'farmer' && farmerTab === 'services' && (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
                        <div className="text-xs font-bold text-slate-900">1-Tap CHC Drone &amp; Tractor Dispatch</div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            disabled={busyAction === 'chc'}
                            onClick={() => handleDispatchChc('chc-drone-10l')}
                            className="cursor-pointer rounded-lg border border-sky-200 bg-sky-50 p-2 text-left text-[10px] font-semibold text-sky-950 hover:bg-sky-100"
                          >
                            <div>10L Bio-Drone</div>
                            <div className="font-mono text-sky-700">₹380/ac</div>
                          </button>
                          <button
                            type="button"
                            disabled={busyAction === 'chc'}
                            onClick={() => handleDispatchChc('chc-tractor-45')}
                            className="cursor-pointer rounded-lg border border-amber-200 bg-amber-50 p-2 text-left text-[10px] font-semibold text-amber-950 hover:bg-amber-100"
                          >
                            <div>45HP Tractor</div>
                            <div className="font-mono text-amber-700">₹620/hr</div>
                          </button>
                        </div>
                        {chcReceipt && (
                          <div className="rounded-lg bg-emerald-50 p-2 text-[10px] text-emerald-950">
                            <strong>{chcReceipt.slipId}</strong> · {chcReceipt.assetName} ({chcReceipt.slot}) · Saved ₹{chcReceipt.savedInr}
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <div className="text-xs font-bold text-slate-900">Commit Lot to B2B Buyers (Live Sync)</div>
                        {rfqs.map((r) => (
                          <div key={r.id} className="rounded-xl border border-slate-200 bg-white p-2.5 text-[11px]">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-900">{r.buyer}</span>
                              <span className="font-mono font-bold text-emerald-700">₹{r.offerPerQ.toLocaleString('en-IN')}/q</span>
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {r.crop} · Committed {r.committedQuintals} q · {r.collarPct}% upside collar
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCommitToRfq(r.id, 24)}
                              className="mt-2 w-full cursor-pointer rounded-lg bg-[#0A3B1E] py-1.5 text-[10px] font-semibold text-white hover:bg-[#082d17]"
                            >
                              + Commit 24 q Harvest Lot
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ================= B2B FPO & ENTERPRISE SCREENS ================= */}
                  {persona === 'b2b' && b2bTab === 'rfq' && (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-slate-800 bg-slate-900 p-3 space-y-2">
                        <div className="text-xs font-bold text-amber-300">Broadcast New B2B Buyer RFQ</div>
                        <div className="grid grid-cols-3 gap-1.5">
                          <input
                            type="text"
                            value={newRfqBuyer}
                            onChange={(e) => setNewRfqBuyer(e.target.value)}
                            placeholder="Buyer"
                            className="col-span-3 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] text-white"
                          />
                          <input
                            type="number"
                            value={newRfqPrice}
                            onChange={(e) => setNewRfqPrice(e.target.value)}
                            placeholder="₹/q"
                            className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-[11px] text-white"
                          />
                          <input
                            type="number"
                            value={newRfqMt}
                            onChange={(e) => setNewRfqMt(e.target.value)}
                            placeholder="MT"
                            className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-[11px] text-white"
                          />
                          <button
                            type="button"
                            onClick={handleCreateRfq}
                            className="cursor-pointer rounded-lg bg-amber-400 px-2 py-1 text-[10px] font-bold text-slate-950 hover:bg-amber-300"
                          >
                            + Post RFQ
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
                          <span>Active Cluster RFQs &amp; QC Dispatch</span>
                          <span className="font-mono text-emerald-400">{rfqs.filter((r) => r.assayed).length} Cleared</span>
                        </div>
                        {rfqs.map((r) => (
                          <div key={r.id} className="rounded-xl border border-slate-800 bg-slate-900/90 p-3 text-[11px]">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-white">{r.buyer}</span>
                              <span className="font-mono text-amber-300">₹{r.offerPerQ.toLocaleString('en-IN')}/q</span>
                            </div>
                            <div className="mt-0.5 text-[10px] text-slate-400">
                              {r.crop} · Farmer Lots Committed: <strong className="text-emerald-300">{r.committedQuintals} q</strong>
                            </div>
                            {r.assayed ? (
                              <div className="mt-2 rounded-lg border border-emerald-500/40 bg-emerald-950/60 p-2 font-mono text-[10px] text-emerald-200">
                                <div>QC Cleared · {r.weighbridgeId} · {r.ewayNumber}</div>
                                <div className="font-bold text-white">
                                  T+0 UPI Released: ₹{Number(r.netPayoutInr || 0).toLocaleString('en-IN')}
                                </div>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={busyAction === `assay-${r.id}`}
                                onClick={() => handleAssayAndClear(r)}
                                className="mt-2 w-full cursor-pointer rounded-lg bg-emerald-500 py-1.5 text-[10px] font-bold text-slate-950 hover:bg-emerald-400"
                              >
                                {busyAction === `assay-${r.id}`
                                  ? 'Generating E-Way & Assay...'
                                  : 'Assay QC + Issue E-Way + Pay T+0'}
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {persona === 'b2b' && b2bTab === 'antiglut' && (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-slate-800 bg-slate-900 p-3 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-amber-300">Cluster Anti-Glut Game Theory</span>
                          <span className="font-mono text-[10px] text-emerald-400">PoA {equilibrium.summary.priceOfAnarchy}x</span>
                        </div>
                        <p className="text-[10px] text-slate-400">
                          Prevents regional mandi crashes when neighboring farmers plant the same crop.
                        </p>
                        <label className="block text-[10px] text-slate-300">
                          B2B Forward Lock: <span className="font-mono font-bold text-amber-300">{b2bForwardPct}%</span>
                          <input
                            type="range"
                            min={0}
                            max={60}
                            step={5}
                            value={b2bForwardPct}
                            onChange={(e) => setB2bForwardPct(Number(e.target.value))}
                            className="mt-1 w-full accent-amber-400"
                          />
                        </label>
                        <label className="block text-[10px] text-slate-300">
                          Solar Cold Chambers Active: <span className="font-mono font-bold text-emerald-300">{coldChambersActive}</span>
                          <input
                            type="range"
                            min={0}
                            max={4}
                            step={1}
                            value={coldChambersActive}
                            onChange={(e) => setColdChambersActive(Number(e.target.value))}
                            className="mt-1 w-full accent-emerald-400"
                          />
                        </label>
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <div className="rounded-lg bg-slate-950 p-2">
                            <div className="text-[9px] text-slate-400">AVG FARMER INCOME</div>
                            <div className="font-mono text-xs font-bold text-emerald-300">
                              ₹{equilibrium.summary.stackelbergAvgFarmerIncomeInr.toLocaleString('en-IN')}
                            </div>
                          </div>
                          <div className="rounded-lg bg-slate-950 p-2">
                            <div className="text-[9px] text-slate-400">ANTI-GLUT UPLIFT</div>
                            <div className="font-mono text-xs font-bold text-amber-300">
                              +{equilibrium.summary.antiGlutUpliftPct}%
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={busyAction === 'sow'}
                          onClick={handleLockClusterSowing}
                          className="w-full cursor-pointer rounded-lg bg-amber-400 py-2 text-[10px] font-bold text-slate-950 hover:bg-amber-300"
                        >
                          {busyAction === 'sow' ? 'Locking Cluster Window...' : 'Lock 45 ac W2_Late Sowing Intent'}
                        </button>
                        {sowingLockReceipt && (
                          <div className="rounded-lg bg-emerald-950/70 p-2 font-mono text-[10px] text-emerald-200">
                            {sowingLockReceipt}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {persona === 'b2b' && b2bTab === 'fleet' && (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-slate-800 bg-slate-900 p-3 space-y-2.5">
                        <div className="text-xs font-bold text-cyan-300">Solar Cold Grid &amp; Shared Reefer Fleet</div>
                        <div className="space-y-2 text-[10px]">
                          {[
                            { name: 'Palamaner Solar Cold A1', used: 740, cap: 1200, solar: '94% Solar' },
                            { name: 'Lasalgaon CA Onion Vault', used: 1640, cap: 2600, solar: '91% Solar' },
                            { name: 'Karnal WDRA Grain Silo', used: 1720, cap: 3000, solar: '89% Solar' },
                          ].map((ch) => {
                            const pct = Math.round((ch.used / ch.cap) * 100);
                            return (
                              <div key={ch.name} className="rounded-lg bg-slate-950 p-2">
                                <div className="flex justify-between font-semibold text-slate-200">
                                  <span>{ch.name}</span>
                                  <span className="font-mono text-emerald-300">{ch.solar}</span>
                                </div>
                                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                                  <div className="h-full bg-cyan-400" style={{ width: `${pct}%` }} />
                                </div>
                                <div className="mt-1 font-mono text-[9px] text-slate-400">
                                  {ch.used}/{ch.cap} crates ({pct}% full)
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          disabled={busyAction === 'chc'}
                          onClick={() => handleDispatchChc('chc-reefer-mini')}
                          className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-cyan-400 py-2 text-[10px] font-bold text-slate-950 hover:bg-cyan-300"
                        >
                          <Truck className="h-3.5 w-3.5" />
                          <span>Dispatch 2.5 MT Solar EV Reefer</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {persona === 'b2b' && b2bTab === 'esg' && (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-slate-800 bg-slate-900 p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-emerald-300">APEDA Traceability + Carbon MRV</span>
                          <ShieldCheck className="h-4 w-4 text-emerald-400" />
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[10px]">
                          <div className="rounded-lg bg-slate-950 p-2">
                            <div className="text-slate-400">VERRA VM0042</div>
                            <div className="font-mono text-xs font-bold text-emerald-300">4.2 tCO₂e / ac</div>
                          </div>
                          <div className="rounded-lg bg-slate-950 p-2">
                            <div className="text-slate-400">AGRIVOLTAIC SOLAR</div>
                            <div className="font-mono text-xs font-bold text-amber-300">6 MW Feeder</div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={busyAction === 'dividend'}
                          onClick={handleDividendAudit}
                          className="w-full cursor-pointer rounded-lg bg-emerald-500 py-2 text-[10px] font-bold text-slate-950 hover:bg-emerald-400"
                        >
                          {busyAction === 'dividend' ? 'Auditing NPCI DBT...' : 'Run FPO Dividend & NPCI DBT Audit'}
                        </button>
                        {dividendAudit && (
                          <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/60 p-2 text-[10px] text-emerald-200">
                            <div className="font-bold text-white">{dividendAudit.fpoEntity}</div>
                            <div className="font-mono">
                              {dividendAudit.dbtClearedCount}/{dividendAudit.activeMembers} DBT verified · ₹
                              {dividendAudit.avgPayoutPerMemberInr.toLocaleString('en-IN')}/member
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {persona === 'b2b' && b2bTab === 'settlement' && (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-slate-800 bg-slate-900 p-3 space-y-2.5">
                        <div className="text-xs font-bold text-amber-300">B2B SaaS + Embedded Fintech Take-Rate</div>
                        {underwriting ? (
                          <>
                            <div className="grid grid-cols-2 gap-2 text-[10px]">
                              <div className="rounded-lg bg-slate-950 p-2">
                                <div className="text-slate-400">PURE SAAS ARR</div>
                                <div className="font-mono text-xs font-bold text-white">
                                  ₹{underwriting.saasArrInr.toLocaleString('en-IN')}
                                </div>
                              </div>
                              <div className="rounded-lg bg-slate-950 p-2">
                                <div className="text-slate-400">FINTECH TAKE-RATE</div>
                                <div className="font-mono text-xs font-bold text-emerald-300">
                                  ₹{underwriting.totalFintechTakeInr.toLocaleString('en-IN')}
                                </div>
                              </div>
                              <div className="rounded-lg bg-slate-950 p-2">
                                <div className="text-slate-400">REVENUE MULTIPLIER</div>
                                <div className="font-mono text-sm font-bold text-amber-300">
                                  {underwriting.fintechMultiplier}x
                                </div>
                              </div>
                              <div className="rounded-lg bg-slate-950 p-2">
                                <div className="text-slate-400">LTV : CAC</div>
                                <div className="font-mono text-sm font-bold text-cyan-300">
                                  {underwriting.ltvToCacRatio}x ({underwriting.cacPaybackMonths}m)
                                </div>
                              </div>
                            </div>
                            <div className="rounded-lg bg-slate-950 p-2 font-mono text-[10px] text-slate-300">
                              Blended GMV Take-Rate: <strong className="text-white">{underwriting.effectiveTakeRatePct}%</strong> (2.5% BNPL + 1.5% WHR + 1.4% Escrow)
                            </div>
                          </>
                        ) : (
                          <div className="text-[11px] text-slate-400">Loading underwriting model...</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Sticky Mobile Bottom Tab Navigation */}
                <nav
                  aria-label="Mobile Demo Navigation"
                  className={`grid grid-cols-5 border-t px-1 py-1.5 ${
                    persona === 'farmer'
                      ? 'border-slate-200 bg-white text-slate-500'
                      : 'border-slate-800 bg-slate-950 text-slate-400'
                  }`}
                >
                  {persona === 'farmer'
                    ? (
                        [
                          { id: 'home', label: 'Home', icon: Sprout },
                          { id: 'scan', label: 'Scan AI', icon: ScanLine },
                          { id: 'khata', label: 'Khata', icon: BookOpen },
                          { id: 'finance', label: 'WHR 70%', icon: Landmark },
                          { id: 'services', label: 'B2B/CHC', icon: ShoppingBag },
                        ] as const
                      ).map((tab) => {
                        const Icon = tab.icon;
                        const active = farmerTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setFarmerTab(tab.id)}
                            className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-lg py-1 text-[9px] font-semibold transition-colors ${
                              active ? 'bg-emerald-50 text-[#0A3B1E]' : 'hover:text-slate-900'
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5" />
                            <span>{tab.label}</span>
                          </button>
                        );
                      })
                    : (
                        [
                          { id: 'rfq', label: 'RFQ Desk', icon: ShoppingBag },
                          { id: 'antiglut', label: 'Anti-Glut', icon: Scale },
                          { id: 'fleet', label: 'Cold/EV', icon: Truck },
                          { id: 'esg', label: 'FPO/ESG', icon: ShieldCheck },
                          { id: 'settlement', label: 'Take-Rate', icon: Coins },
                        ] as const
                      ).map((tab) => {
                        const Icon = tab.icon;
                        const active = b2bTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setB2bTab(tab.id)}
                            className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-lg py-1 text-[9px] font-semibold transition-colors ${
                              active ? 'bg-slate-800 text-amber-300' : 'hover:text-white'
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5" />
                            <span>{tab.label}</span>
                          </button>
                        );
                      })}
                </nav>
              </div>
            </div>
          </div>

          {/* RIGHT: Real-Time Counterparty Sync + End-to-End API Telemetry Console */}
          <div className="space-y-4 lg:col-span-7">
            {/* Counterparty Live Mirror Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <Activity className="h-4 w-4 text-emerald-700" />
                  <span>Live Farmer ↔ B2B Counterparty Sync</span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Shared OS Bus Connected
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
                  <div className="font-mono text-[10px] uppercase text-emerald-800">Farmer Side (Pocket)</div>
                  <div className="mt-1 font-mono text-lg font-bold text-slate-950">
                    ₹{(khataSummary.net + totalClearedPayoutInr).toLocaleString('en-IN')}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-600">
                    Net Khata + T+0 B2B Escrows
                  </div>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3">
                  <div className="font-mono text-[10px] uppercase text-amber-900">B2B Queue (Buyer)</div>
                  <div className="mt-1 font-mono text-lg font-bold text-slate-950">
                    {rfqs.reduce((a, r) => a + r.committedQuintals, 0)} q
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-600">
                    Across {rfqs.length} live RFQs ({rfqs.filter((r) => r.assayed).length} assayed)
                  </div>
                </div>
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3">
                  <div className="font-mono text-[10px] uppercase text-indigo-900">Platform Take-Rate</div>
                  <div className="mt-1 font-mono text-lg font-bold text-slate-950">
                    {underwriting ? `${underwriting.fintechMultiplier}x` : '3.8x'}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-600">
                    SaaS + BNPL + WHR + T+0 Escrow
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
                <Link
                  href="/investors#game-theory"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-800 hover:bg-slate-100"
                >
                  <Scale className="h-3.5 w-3.5 text-emerald-700" />
                  <span>Open Anti-Glut Game Theory Simulator</span>
                </Link>
                <Link
                  href="/digital-twin"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-800 hover:bg-slate-100"
                >
                  <Layers className="h-3.5 w-3.5 text-sky-700" />
                  <span>6-Reality Digital Twin</span>
                </Link>
                <Link
                  href="/mcp"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-800 hover:bg-slate-100"
                >
                  <Cpu className="h-3.5 w-3.5 text-indigo-700" />
                  <span>57-Tool RICE MCP Studio</span>
                </Link>
              </div>
            </div>

            {/* Live End-to-End API Telemetry Console */}
            <div className="rounded-2xl border border-slate-900 bg-[#07110D] p-5 text-slate-100 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold text-emerald-300">
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  <span>Live Backend Receipt &amp; API Execution Log</span>
                </div>
                <span className="font-mono text-[10px] text-slate-400">
                  {telemetryFeed.length} events captured
                </span>
              </div>

              <div className="mt-3 max-h-[290px] space-y-2 overflow-y-auto pr-1 font-mono text-[11px]">
                {telemetryFeed.length === 0 ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-center text-slate-400">
                    Tap any action inside the phone shell (or click a Walkthrough button above) to inspect live HTTP endpoints, latency, and generated E-Way / e-NWR / Khata receipts.
                  </div>
                ) : (
                  telemetryFeed.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex flex-col gap-1 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                              ev.persona === 'farmer'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-amber-400/20 text-amber-300'
                            }`}
                          >
                            {ev.persona}
                          </span>
                          <span className="font-bold text-white">{ev.endpoint}</span>
                          <span className="text-[10px] text-cyan-300">{ev.receiptId}</span>
                        </div>
                        <div className="mt-0.5 truncate text-[10px] text-slate-300">{ev.summary}</div>
                      </div>
                      <div className="shrink-0 text-right text-[10px] text-slate-400">
                        <span className="text-emerald-400">200 OK</span> · {ev.latencyMs} ms · {ev.ts}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Why B2B + SuperApp Wedge Wins */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <Sprout className="h-4 w-4 text-emerald-700" />
                  <span>Farmer Retention Wedge</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Voice Khata, instant leaf scan, and 70% WHR advance bring daily plot usage without complex training—capturing verified farm supply.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <Building2 className="h-4 w-4 text-amber-600" />
                  <span>B2B &amp; Fintech Monetization</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  FPOs &amp; corporate buyers pay for assured grade-A lots, pre-dispatch QC seals, E-Way compliance, and T+0 escrow—expanding SaaS ARR by 3.4x+.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
export default MobileSuperAppDemo;
