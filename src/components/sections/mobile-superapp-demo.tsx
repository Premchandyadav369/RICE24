'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowUpRight,
  BatteryFull,
  Bell,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  CloudSun,
  Coins,
  Cpu,
  Download,
  Droplets,
  FlaskConical,
  Gauge,
  Landmark,
  Layers,
  Loader2,
  LocateFixed,
  MessageCircle,
  Mic,
  Package,
  Plus,
  QrCode,
  Radio,
  RefreshCw,
  RotateCcw,
  Scale,
  ScanLine,
  Send,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Signal,
  Smartphone,
  Snowflake,
  Sparkles,
  Sprout,
  StepForward,
  Sun,
  Truck,
  UserCheck,
  Users,
  Wifi,
  WifiOff,
  X,
  Building2,
} from 'lucide-react';
import { useRiceOs, ALL_PLOT_HUBS } from '@/context/rice-os-context';
import { solveClusterGameEquilibrium } from '@/lib/game-theory-engine';
import { resetFarmEnv, type FarmEnvState } from '@/lib/openenv-farm';
import {
  simulateColdChainThermal,
  simulateDripHydraulicsSolar,
  simulateMandiArbitrageMonteCarlo,
  simulateRegenerativeTransition,
  simulateRegionalValueChainRupee,
  simulateSoilCarbonMonteCarlo,
} from '@/lib/rice-simulations-engine';
import {
  buildKhataCsv,
  buildWhatsAppShareUrl,
  DEFAULT_FIELD_CHECKLIST,
  findNearestHub,
  formatIstClock,
  generatePassportQrMatrix,
  MOBILE_STORAGE_KEYS,
  type FarmerProfile,
  type FieldChecklistItem,
  type SavedScanRecord,
} from '@/lib/mobile-field-kit';
import { resolveBestBrowserLocation } from '@/lib/browser-location';
import { enqueueOfflineMutation, flushOfflineQueue, getOfflineQueue } from '@/lib/offline-queue';
import { LANG_META, MOBILE_APP_COPY, SUPPORTED_LANGS, isAppLang } from '@/lib/i18n';
import { useSovereignVoice } from '@/hooks/use-sovereign-voice';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type AppPersona = 'farmer' | 'fpo' | 'b2b';
export type FarmerTab = 'home' | 'scan' | 'khata' | 'finance' | 'services' | 'sim';
export type FpoTab = 'sowing' | 'pool' | 'fleet' | 'dividend' | 'members' | 'sim';
export type B2bTab = 'rfq' | 'trace' | 'logistics' | 'esg' | 'settlement' | 'sim';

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
  phiDays: number;
  plotDoseSummary?: string;
  weatherNote?: string;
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

const TANK_DOSES = [
  { id: 'neem', name: 'Azadirachtin Neem 1500 ppm', ml15: 45, ml200: 600, unit: 'ml', note: 'Spray post 17:00 IST' },
  { id: 'tricho', name: 'Trichoderma viride Bio', ml15: 75, ml200: 1000, unit: 'g', note: 'Drip root-zone wilt guard' },
  { id: 'npk', name: 'Water-Soluble 19:19:19', ml15: 75, ml200: 1000, unit: 'g', note: 'Fertigation vegetative shift' },
];

export function MobileSuperAppDemo({ variant = 'page' }: { variant?: 'section' | 'page' }) {
  const { activePlot: sharedPlot, selectHubById, lang, setLang } = useRiceOs();
  const isTe = lang === 'te';
  const appCopy = MOBILE_APP_COPY[lang];

  const [persona, setPersona] = useState<AppPersona>('farmer');
  const [farmerTab, setFarmerTab] = useState<FarmerTab>('home');
  const [fpoTab, setFpoTab] = useState<FpoTab>('sowing');
  const [b2bTab, setB2bTab] = useState<B2bTab>('rfq');
  const [activeWalkthroughStep, setActiveWalkthroughStep] = useState<number>(0);

  // Farmer state
  const [farmerKhataSubTab, setFarmerKhataSubTab] = useState<'ledger' | 'tank'>('ledger');
  const [selectedTankId, setSelectedTankId] = useState('neem');
  const [tankSize, setTankSize] = useState<15 | 200>(15);
  const [solarHp, setSolarHp] = useState(5);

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
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [lastScanPreview, setLastScanPreview] = useState<string | null>(null);
  const [scanHistory, setScanHistory] = useState<SavedScanRecord[]>([]);

  // Real-World Field App State (PWA Standalone, Offline Outbox, GPS, Live Mandi, Digital Passport)
  const [appLayoutMode, setAppLayoutMode] = useState<'showcase' | 'field'>('showcase');
  const [istClock, setIstClock] = useState<string>('--:--');
  const [isOffline, setIsOffline] = useState(false);
  const [simulatedOffline, setSimulatedOffline] = useState(false);
  const [offlineQueueCount, setOfflineQueueCount] = useState(0);
  const [installPromptEvent, setInstallPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [activeDrawer, setActiveDrawer] = useState<'none' | 'passport' | 'notifications'>('none');
  const [gpsStatus, setGpsStatus] = useState<{
    locked: boolean;
    loading: boolean;
    lat?: number;
    lon?: number;
    accuracyM?: number;
    mode?: string;
    distanceKm?: number;
  }>({ locked: false, loading: false });
  const [liveMandiSpot, setLiveMandiSpot] = useState<{
    modalPerQ: number;
    market: string;
    signal: string;
    quotesCount: number;
    live: boolean;
  } | null>(null);
  const [whatsappDispatchStatus, setWhatsappDispatchStatus] = useState<string | null>(null);
  const [farmerProfile, setFarmerProfile] = useState<FarmerProfile>(() => ({
    farmerName: 'Ramesh Reddy',
    village: sharedPlot.hubName.split(',')[0],
    surveyNo: 'SY-142/2B',
    phone: '+91 98480 12345',
    priceTargetInrQ: sharedPlot.modalPricePerQ + 300,
  }));
  const [checklist, setChecklist] = useState<FieldChecklistItem[]>(DEFAULT_FIELD_CHECKLIST);

  const [storedQuintals, setStoredQuintals] = useState(80);
  const [holdDays, setHoldDays] = useState(35);
  const [underwriting, setUnderwriting] = useState<UnderwriteSnapshot | null>(null);
  const [underwritingLoading, setUnderwritingLoading] = useState(false);
  const {
    recording: pocketVoiceRecording,
    processing: pocketVoiceProcessing,
    error: pocketVoiceError,
    lastResult: pocketVoiceResult,
    startVoiceQuery: startPocketVoice,
    clearVoiceResult: clearPocketVoice,
  } = useSovereignVoice();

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

  // FPO & Cluster state
  const [b2bForwardPct, setB2bForwardPct] = useState(35);
  const [coldChambersActive, setColdChambersActive] = useState(2);
  const [sowingLockReceipt, setSowingLockReceipt] = useState<string | null>(null);
  const [fpoCleanRoomCap, setFpoCleanRoomCap] = useState<{
    ceilingAc: number;
    stress: number;
    altCrop: string;
  } | null>(null);
  const [poolFarmsCount, setPoolFarmsCount] = useState(145);
  const [poolReceipt, setPoolReceipt] = useState<{
    indentId: string;
    discountPct: number;
    savedInr: number;
    perFarmerInr: number;
  } | null>(null);
  const [sharedTruckReceipt, setSharedTruckReceipt] = useState<{
    truckId: string;
    savedInr: number;
    fillPct: number;
  } | null>(null);
  const [dividendAudit, setDividendAudit] = useState<{
    fpoEntity: string;
    avgPayoutPerMemberInr: number;
    dbtClearedCount: number;
    activeMembers: number;
  } | null>(null);

  const [telemetryFeed, setTelemetryFeed] = useState<ApiTelemetryEvent[]>([]);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  // End-to-End Pocket Simulation Hub state (RL OpenEnv + Multi-Physics + Game Theory)
  const [simSubMode, setSimSubMode] = useState<'rl' | 'cold_drip' | 'soil_price' | 'antiglut'>('rl');
  const [pocketRlEnv, setPocketRlEnv] = useState<FarmEnvState>(() =>
    resetFarmEnv({
      seed: 2026,
      crop: sharedPlot.crop,
      acres: sharedPlot.acres,
      soilPh: sharedPlot.soilPh,
      modalPricePerQ: sharedPlot.modalPricePerQ,
      et0MmDay: sharedPlot.et0MmDay,
      regime: 'stochastic',
    })
  );
  const [pocketRlNote, setPocketRlNote] = useState<string>('');
  const [simBatchQtl, setSimBatchQtl] = useState<number>(80);
  const [simBorewellM, setSimBorewellM] = useState<number>(32);
  const [simBioNpkPct, setSimBioNpkPct] = useState<number>(85);
  const [simVolatilityPct, setSimVolatilityPct] = useState<number>(24);
  const [simCrowdPct, setSimCrowdPct] = useState<number>(70);

  const pocketColdSim = useMemo(
    () => simulateColdChainThermal({ crop: sharedPlot.crop, lotQuintals: simBatchQtl }),
    [sharedPlot.crop, simBatchQtl]
  );
  const pocketDripSim = useMemo(
    () => simulateDripHydraulicsSolar({ acres: sharedPlot.acres, borewellDepthM: simBorewellM }),
    [sharedPlot.acres, simBorewellM]
  );
  const pocketSoilSim = useMemo(
    () =>
      simulateRegenerativeTransition({
        hubName: sharedPlot.hubName,
        state: sharedPlot.state,
        crop: sharedPlot.crop,
        soilPh: sharedPlot.soilPh,
        bioNpkPct: simBioNpkPct,
      }),
    [sharedPlot.hubName, sharedPlot.state, sharedPlot.crop, sharedPlot.soilPh, simBioNpkPct]
  );
  const pocketCarbonSim = useMemo(
    () => simulateSoilCarbonMonteCarlo({ acres: Math.max(10, Math.round(sharedPlot.acres * 5)) }),
    [sharedPlot.acres]
  );
  const pocketMandiSim = useMemo(
    () =>
      simulateMandiArbitrageMonteCarlo({
        crop: sharedPlot.crop,
        lotQuintals: simBatchQtl,
        spotPricePerQ: sharedPlot.modalPricePerQ,
        volatilityPct: simVolatilityPct,
      }),
    [sharedPlot.crop, simBatchQtl, sharedPlot.modalPricePerQ, simVolatilityPct]
  );
  const pocketRupeeSim = useMemo(
    () =>
      simulateRegionalValueChainRupee({
        hubName: sharedPlot.hubName,
        crop: sharedPlot.crop,
        modalPricePerQ: sharedPlot.modalPricePerQ,
      }),
    [sharedPlot.hubName, sharedPlot.crop, sharedPlot.modalPricePerQ]
  );
  const pocketGameSim = useMemo(
    () =>
      solveClusterGameEquilibrium({
        hubName: sharedPlot.hubName,
        season: 'kharif',
        totalClusterAcres: 600,
        farmerCount: 280,
        coldChambersActive: Math.max(1, Math.min(4, coldChambersActive)),
        staggeredWeeks: simCrowdPct >= 75 ? 1 : simCrowdPct >= 50 ? 2 : 3,
        b2bForwardLockPct: Math.max(5, Math.min(60, Math.round(b2bForwardPct * (1 - simCrowdPct / 200)))),
        processingDiversionPct: 18,
        soilPh: sharedPlot.soilPh,
      }),
    [b2bForwardPct, coldChambersActive, sharedPlot.hubName, sharedPlot.soilPh, simCrowdPct]
  );

  const pushTelemetry = useCallback((ev: Omit<ApiTelemetryEvent, 'id' | 'ts'>) => {
    const now = new Date();
    const ts = now.toTimeString().slice(0, 8);
    setTelemetryFeed((prev) => [
      { ...ev, id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, ts },
      ...prev.slice(0, 11),
    ]);
  }, []);

  // Real-World Lifecycle: IST Clock, PWA Install Prompt, URL/Storage Hydration, Offline Outbox & Live AGMARKNET
  useEffect(() => {
    setIstClock(formatIstClock());
    const id = window.setInterval(() => setIstClock(formatIstClock()), 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const standaloneMatch =
        window.matchMedia('(display-mode: standalone)').matches || sp.get('standalone') === '1';
      if (standaloneMatch) setAppLayoutMode('field');
      const qpTab = sp.get('tab');
      if (qpTab === 'scan' || qpTab === 'khata' || qpTab === 'finance' || qpTab === 'services' || qpTab === 'sim') {
        setPersona('farmer');
        setFarmerTab(qpTab);
      }

      const rawProf = localStorage.getItem(MOBILE_STORAGE_KEYS.profile);
      if (rawProf) setFarmerProfile((prev) => ({ ...prev, ...JSON.parse(rawProf) }));
      const rawChk = localStorage.getItem(MOBILE_STORAGE_KEYS.checklist);
      if (rawChk) setChecklist(JSON.parse(rawChk));
      const rawScans = localStorage.getItem(MOBILE_STORAGE_KEYS.scans);
      if (rawScans) setScanHistory(JSON.parse(rawScans));
      const savedPersona = localStorage.getItem(MOBILE_STORAGE_KEYS.persona);
      if (savedPersona === 'farmer' || savedPersona === 'fpo' || savedPersona === 'b2b') {
        setPersona(savedPersona);
      }
    } catch {}

    const onInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPromptEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onInstallPrompt);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(MOBILE_STORAGE_KEYS.profile, JSON.stringify(farmerProfile));
    } catch {}
  }, [farmerProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(MOBILE_STORAGE_KEYS.checklist, JSON.stringify(checklist));
    } catch {}
  }, [checklist]);

  useEffect(() => {
    try {
      localStorage.setItem(MOBILE_STORAGE_KEYS.persona, persona);
    } catch {}
  }, [persona]);

  useEffect(() => {
    const syncNetworkAndQueue = () => {
      setIsOffline(!navigator.onLine);
      void getOfflineQueue().then((q) => setOfflineQueueCount(q.length));
    };
    syncNetworkAndQueue();
    window.addEventListener('online', syncNetworkAndQueue);
    window.addEventListener('offline', syncNetworkAndQueue);
    window.addEventListener('rice:offline-queued', syncNetworkAndQueue);
    return () => {
      window.removeEventListener('online', syncNetworkAndQueue);
      window.removeEventListener('offline', syncNetworkAndQueue);
      window.removeEventListener('rice:offline-queued', syncNetworkAndQueue);
    };
  }, []);

  const effectiveOffline = isOffline || simulatedOffline;

  // Fetch Live AGMARKNET spot rate for active hub & crop
  useEffect(() => {
    let cancelled = false;
    const commodity = sharedPlot.crop.split(' ')[0].replace(/\(.*\)/, '').trim();
    fetch(`/api/india-mandi?state=${encodeURIComponent(sharedPlot.state)}&commodity=${encodeURIComponent(commodity)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        const first = Array.isArray(data.records) && data.records.length > 0 ? data.records[0] : null;
        if (first) {
          setLiveMandiSpot({
            modalPerQ: Number(first.modalPerQ) || sharedPlot.modalPricePerQ,
            market: `${first.market}, ${first.state}`,
            signal: first.signal || 'Hold Cold-Store',
            quotesCount: Number(data.totalQuotes ?? data.records.length) || 1,
            live: Boolean(data.live),
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [sharedPlot.crop, sharedPlot.modalPricePerQ, sharedPlot.state]);

  const handleInstallPwa = async () => {
    if (!installPromptEvent) return;
    await installPromptEvent.prompt();
    const res = await installPromptEvent.userChoice;
    if (res.outcome === 'accepted') setInstallPromptEvent(null);
  };

  const handleSyncOfflineNow = async () => {
    if (simulatedOffline) setSimulatedOffline(false);
    setBusyAction('sync-offline');
    try {
      const synced = await flushOfflineQueue();
      const rem = await getOfflineQueue();
      setOfflineQueueCount(rem.length);
      window.dispatchEvent(new Event('rice:offline-queued'));
      if (synced > 0) setKhataCloudSynced(true);
      pushTelemetry({
        persona,
        endpoint: 'IndexedDB -> Supabase Sync',
        action: 'flushOfflineQueue',
        ok: true,
        latencyMs: 38,
        receiptId: `SYNC-${synced}`,
        summary: `Replayed ${synced} queued field mutation(s) · ${rem.length} remaining`,
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleLocateGps = async () => {
    setGpsStatus((prev) => ({ ...prev, loading: true }));
    const t0 = performance.now();
    try {
      const loc = await resolveBestBrowserLocation();
      const nearest = findNearestHub(loc.lat, loc.lon, ALL_PLOT_HUBS);
      selectHubById(nearest.hub.hubId);
      setFarmerProfile((prev) => ({ ...prev, village: nearest.hub.hubName.split(',')[0] }));
      setGpsStatus({
        locked: true,
        loading: false,
        lat: loc.lat,
        lon: loc.lon,
        accuracyM: loc.accuracyM,
        mode: loc.mode,
        distanceKm: nearest.distanceKm,
      });
      pushTelemetry({
        persona,
        endpoint: 'Hardware GPS / Geo',
        action: `Snap Nearest Hub (${loc.mode})`,
        ok: true,
        latencyMs: Math.round(performance.now() - t0),
        receiptId: `${loc.lat.toFixed(3)},${loc.lon.toFixed(3)}`,
        summary: `Matched ${nearest.hub.hubName} (${nearest.distanceKm} km, ±${loc.accuracyM}m)`,
      });
    } catch {
      setGpsStatus((prev) => ({ ...prev, loading: false }));
    }
  };

  const handleExportKhataCsv = () => {
    const csv = buildKhataCsv(khataEntries, {
      farmerName: farmerProfile.farmerName,
      hubName: sharedPlot.hubName,
      crop: sharedPlot.crop,
      acres: sharedPlot.acres,
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RICE-Khata-${sharedPlot.hubId}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushTelemetry({
      persona: 'farmer',
      endpoint: 'CSV Statement Export',
      action: 'KCC Bank Ledger Export',
      ok: true,
      latencyMs: 4,
      receiptId: `CSV-${khataEntries.length}ROWS`,
      summary: `Downloaded ${khataEntries.length} Khata rows for ${farmerProfile.farmerName}`,
    });
  };

  const handleDispatchWhatsappBrief = async () => {
    setBusyAction('wa-brief');
    const t0 = performance.now();
    try {
      const res = await fetch('/api/whatsapp/morning-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hubName: sharedPlot.hubName,
          district: sharedPlot.state,
          mandal: farmerProfile.village,
          crop: sharedPlot.crop,
          acres: sharedPlot.acres,
          lat: sharedPlot.lat,
          lon: sharedPlot.lon,
          lang,
        }),
      });
      const data = await res.json();
      if (res.ok && data?.message) {
        setWhatsappDispatchStatus(data.message);
        pushTelemetry({
          persona: 'farmer',
          endpoint: 'POST /api/whatsapp/morning-brief',
          action: '06:00 AM Farmer Dispatch',
          ok: true,
          latencyMs: Math.round(performance.now() - t0),
          receiptId: `WA-${lang.toUpperCase()}`,
          summary: `Generated localized ${lang.toUpperCase()} dispatch for ${sharedPlot.hubName}`,
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  const toggleChecklistItem = (id: string) => {
    setChecklist((prev) => prev.map((c) => (c.id === id ? { ...c, done: !c.done } : c)));
  };

  const passportQrGrid = useMemo(
    () => generatePassportQrMatrix(`${farmerProfile.farmerName}|${farmerProfile.surveyNo}|${sharedPlot.hubId}|${sharedPlot.acres}`),
    [farmerProfile.farmerName, farmerProfile.surveyNo, sharedPlot.acres, sharedPlot.hubId]
  );

  // Switch persona/tab dynamically when triggered by RICE Groq AI Navigator
  const applyAppMode = useCallback((nextPersona?: AppPersona, nextTab?: string) => {
    if (nextPersona) setPersona(nextPersona);
    if (!nextTab) return;
    if (nextPersona === 'farmer') setFarmerTab(nextTab as FarmerTab);
    else if (nextPersona === 'fpo') setFpoTab(nextTab as FpoTab);
    else if (nextPersona === 'b2b') setB2bTab(nextTab as B2bTab);
  }, []);

  useEffect(() => {
    try {
      const pendingRaw = sessionStorage.getItem('rice_pending_app_mode');
      if (pendingRaw) {
        sessionStorage.removeItem('rice_pending_app_mode');
        const parsed = JSON.parse(pendingRaw) as { persona?: AppPersona; tab?: string };
        applyAppMode(parsed.persona, parsed.tab);
      }
    } catch {}
    const onSwitchMode = (e: Event) => {
      const detail = (e as CustomEvent<{ persona?: AppPersona; tab?: string }>).detail;
      if (detail) applyAppMode(detail.persona, detail.tab);
    };
    window.addEventListener('rice:switch-app-mode', onSwitchMode);
    return () => window.removeEventListener('rice:switch-app-mode', onSwitchMode);
  }, [applyAppMode]);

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
        // transient error ignored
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

  const handleRunLeafScan = async (symptomKey: string, cropName: string, imageBase64?: string) => {
    setScanning(true);
    const t0 = performance.now();
    if (imageBase64) setLastScanPreview(imageBase64);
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
          phiDays: data.diagnosis.phiDays ?? 5,
          plotDoseSummary: data.plotDoseSummary,
          weatherNote: data.weather?.note,
        });
        const newScan: SavedScanRecord = {
          id: `scan-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
          crop: cropName,
          pathogen: data.diagnosis.pathogen,
          severity: data.diagnosis.severity,
          biological: data.diagnosis.biological,
          thumbnailDataUrl: imageBase64?.slice(0, 48000),
        };
        setScanHistory((prev) => {
          const next = [newScan, ...prev].slice(0, 6);
          try {
            localStorage.setItem(MOBILE_STORAGE_KEYS.scans, JSON.stringify(next));
          } catch {}
          return next;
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
      if (dataUrl) handleRunLeafScan('', sharedPlot.crop, dataUrl);
    };
    reader.readAsDataURL(file);
  };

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
    setKhataEntries((prev) => {
      const next = [entry, ...prev];
      try {
        localStorage.setItem(`${MOBILE_STORAGE_KEYS.khata}_${sharedPlot.hubId}`, JSON.stringify(next));
      } catch {}
      return next;
    });
    setKhataLabel('');
    setKhataAmount('');
    try {
      if (effectiveOffline) throw new Error('offline');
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
    } catch {
      await enqueueOfflineMutation('/api/khata', { ...entry, hubId: sharedPlot.hubId }).catch(() => null);
      const q = await getOfflineQueue();
      setOfflineQueueCount(q.length);
      window.dispatchEvent(new Event('rice:offline-queued'));
      pushTelemetry({
        persona: 'farmer',
        endpoint: 'IndexedDB Offline Outbox',
        action: 'Queued Khata Entry',
        ok: true,
        latencyMs: Math.round(performance.now() - t0),
        receiptId: `OFF-${entry.id.slice(-5)}`,
        summary: `Saved offline (${type}): ₹${entry.amount.toLocaleString('en-IN')} · auto-syncs on 4G`,
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleReserveCold = async () => {
    setBusyAction('cold');
    const t0 = performance.now();
    const crates = Math.max(20, Math.round(storedQuintals * 4.5));
    const payload = {
      action: 'book_cold_or_chc',
      bookingType: 'cold',
      hubName: sharedPlot.hubName,
      crop: sharedPlot.crop,
      crates,
      holdDays,
    };
    try {
      if (effectiveOffline) throw new Error('offline');
      const res = await fetch('/api/operations/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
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
    } catch {
      const queued = await enqueueOfflineMutation('/api/operations/execute', payload).catch(() => null);
      const q = await getOfflineQueue();
      setOfflineQueueCount(q.length);
      window.dispatchEvent(new Event('rice:offline-queued'));
      setColdBookingReceipt({
        receiptId: queued ? queued.id.toUpperCase() : 'OFFLINE-WHR-HOLD',
        chamberName: `${sharedPlot.hubName} Solar Pre-Cooler (Queued)`,
        advanceInr: Math.round(storedQuintals * sharedPlot.modalPricePerQ * 0.7),
        crates,
      });
      pushTelemetry({
        persona: 'farmer',
        endpoint: 'IndexedDB Offline Outbox',
        action: 'Queued Cold Lock (e-NWR)',
        ok: true,
        latencyMs: Math.round(performance.now() - t0),
        receiptId: queued?.id ?? 'IDB-COLD',
        summary: `${crates} crates saved locally · syncs to Supabase on reconnect`,
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleDispatchChc = async (fleetId: string, sourcePersona: AppPersona = persona) => {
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
          persona: sourcePersona,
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
      summary: `+${addQuintals} q queued for ${target?.buyer ?? 'Buyer'} (synced live to B2B OS)`,
    });
  };

  const handlePoolInputs = async () => {
    setBusyAction('pool');
    const t0 = performance.now();
    try {
      const res = await fetch('/api/operations/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'indent_pool',
          hubName: sharedPlot.hubName,
          crop: sharedPlot.crop,
          farmersCount: poolFarmsCount,
          ureaBagsPerFarm: 4,
          dapBagsPerFarm: 2,
          bioKitsPerFarm: 2,
          creditDeductFromHarvest: true,
        }),
      });
      const data = await res.json();
      const ms = Math.round(performance.now() - t0);
      if (res.ok && data?.indentId) {
        setPoolReceipt({
          indentId: data.indentId,
          discountPct: data.bulkDiscountPct,
          savedInr: data.totalClusterSavingsInr,
          perFarmerInr: data.savingsPerFarmerInr,
        });
        pushTelemetry({
          persona: 'fpo',
          endpoint: 'POST /api/operations/execute',
          action: 'indent_pool (FCO PoS)',
          ok: true,
          latencyMs: ms,
          receiptId: data.indentId,
          summary: `${poolFarmsCount} farms · ${data.bulkDiscountPct}% bulk rebate · Saved ₹${Number(data.totalClusterSavingsInr).toLocaleString('en-IN')}`,
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleSharedTruck = async (sourcePersona: AppPersona) => {
    setBusyAction('truck');
    const t0 = performance.now();
    try {
      const res = await fetch('/api/operations/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'post_shared_truck',
          hubName: sharedPlot.hubName,
          crop: sharedPlot.crop,
          destinationMandi: 'Bengaluru / Hyderabad Cold Hub',
          quantityQtl: 28,
          distanceKm: 185,
        }),
      });
      const data = await res.json();
      const ms = Math.round(performance.now() - t0);
      if (res.ok && data?.sharedTruckId) {
        setSharedTruckReceipt({
          truckId: data.sharedTruckId,
          savedInr: data.freightSavedInr,
          fillPct: data.fillUtilizationPct,
        });
        pushTelemetry({
          persona: sourcePersona,
          endpoint: 'POST /api/operations/execute',
          action: 'post_shared_truck',
          ok: true,
          latencyMs: ms,
          receiptId: data.sharedTruckId,
          summary: `${data.fillUtilizationPct}% load · Saved ₹${data.freightSavedInr} freight`,
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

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
          persona: 'fpo',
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
          persona: 'fpo',
          endpoint: 'POST /api/operations/execute',
          action: 'fpo_dividend_audit',
          ok: true,
          latencyMs: ms,
          receiptId: 'NPCI-DBT-96%',
          summary: `${data.dbtClearedCount}/${data.activeMembers} DBT verified · Avg ₹${data.avgPayoutPerMemberInr.toLocaleString('en-IN')}`,
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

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
      setPersona('fpo');
      setFpoTab('pool');
      await handlePoolInputs();
    } else if (step === 4) {
      setPersona('farmer');
      handleCommitToRfq(rfqs[0].id, 24);
      setPersona('b2b');
      setB2bTab('rfq');
      await handleAssayAndClear({ ...rfqs[0], committedQuintals: rfqs[0].committedQuintals + 24 });
    } else if (step === 5) {
      setPersona('b2b');
      setB2bTab('settlement');
      await runUnderwrite(140, 45, 'b2b');
    } else if (step === 6) {
      setFarmerTab('sim');
      setFpoTab('sim');
      setB2bTab('sim');
      setSimSubMode('rl');
      await handlePocketRlStep(true);
    }
  };

  const handlePocketRlReset = async () => {
    setBusyAction('pocket-rl-reset');
    const t0 = performance.now();
    try {
      const res = await fetch('/api/openenv/farm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          op: 'reset',
          seed: 2026,
          crop: sharedPlot.crop,
          acres: sharedPlot.acres,
          soilPh: sharedPlot.soilPh,
          modalPricePerQ: sharedPlot.modalPricePerQ,
          et0MmDay: sharedPlot.et0MmDay,
          regime: 'stochastic',
        }),
      });
      const data = await res.json();
      if (res.ok && data?.state) {
        setPocketRlEnv(data.state);
        setPocketRlNote('Reset fresh 12-tick OpenEnv season for ' + sharedPlot.crop);
        pushTelemetry({
          persona,
          endpoint: 'POST /api/openenv/farm',
          action: 'reset',
          ok: true,
          latencyMs: Math.round(performance.now() - t0),
          receiptId: data.state.episodeId,
          summary: `Reset ${sharedPlot.crop} (${sharedPlot.acres} ac) · Spot ₹${sharedPlot.modalPricePerQ}/q`,
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handlePocketRlStep = async (forceResetFirst = false) => {
    setBusyAction('pocket-rl-step');
    const t0 = performance.now();
    try {
      const stateToUse =
        forceResetFirst || pocketRlEnv.terminated
          ? resetFarmEnv({
              seed: 2026,
              crop: sharedPlot.crop,
              acres: sharedPlot.acres,
              soilPh: sharedPlot.soilPh,
              modalPricePerQ: sharedPlot.modalPricePerQ,
              et0MmDay: sharedPlot.et0MmDay,
              regime: 'stochastic',
            })
          : pocketRlEnv;

      const res = await fetch('/api/openenv/farm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ op: 'ai_step', state: stateToUse, lang }),
      });
      const data = await res.json();
      if (res.ok && data?.state) {
        setPocketRlEnv(data.state);
        setPocketRlNote(String(data.rationale || 'Groq OpenEnv step executed.'));
        pushTelemetry({
          persona,
          endpoint: 'POST /api/openenv/farm',
          action: 'ai_step',
          ok: true,
          latencyMs: Math.round(performance.now() - t0),
          receiptId: `STEP-${data.state.observation.step}/12`,
          summary: `${data.modelUsed || 'Groq'} · H2O ${data.state.observation.soilMoisturePct}% · NDVI ${data.state.observation.canopyNdvi} · r=${data.reward}`,
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  const runLiveSimApiProbe = async (tool: string, args: Record<string, unknown>, label: string) => {
    setBusyAction('pocket-sim-probe');
    const t0 = performance.now();
    try {
      const res = await fetch('/api/simulations/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tool, args }),
      });
      const data = await res.json();
      if (res.ok && data?.ok) {
        pushTelemetry({
          persona,
          endpoint: 'POST /api/simulations/run',
          action: tool,
          ok: true,
          latencyMs: Math.round(performance.now() - t0),
          receiptId: label,
          summary: `Verified ${tool} on ${sharedPlot.hubName} (${sharedPlot.crop})`,
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  const totalClearedPayoutInr = useMemo(
    () => rfqs.reduce((acc, r) => acc + (r.assayed && r.netPayoutInr ? r.netPayoutInr : 0), 0),
    [rfqs]
  );

  const selectedTank = TANK_DOSES.find((t) => t.id === selectedTankId) ?? TANK_DOSES[0];

  return (
    <section
      id="superapp"
      className={
        variant === 'page'
          ? 'scroll-mt-16 py-6 sm:py-9'
          : 'scroll-mt-16 border-b border-slate-200 bg-[#FAF8F2] py-12 sm:py-16'
      }
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Top Header */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-700/20 bg-emerald-50 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0A3B1E]">
              <Smartphone className="h-3.5 w-3.5 text-emerald-700" />
              <span>
                {isTe
                  ? 'iPhone 16 Pro డెమో · రైతు, FPO & B2B టెర్మినల్'
                  : 'Flagship Mobile SuperApp · Farmer · FPO Cluster · B2B Enterprise'}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
              {isTe
                ? 'ఒకే పాకెట్ ప్లాట్‌ఫామ్: సాధారణ రైతు యాప్ ↔ FPO క్లస్టర్ ↔ B2B కొనుగోలుదారు OS'
                : 'Three Pocket Apps, One Shared Backend: Farmer App ↔ FPO Cluster ↔ B2B Buyer OS'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {isTe
                ? 'ప్రతి స్క్రీన్ నిజమైన APIలు, Supabase ఖాతా, Leaf AI డాక్టర్, 70% WHR, FPO ఎరువుల పూల్ మరియు B2B E-Way బిల్లుతో ప్రత్యక్షంగా పనిచేస్తుంది.'
                : 'Switch seamlessly between Normal Farmer Mode (all field, weather, leaf AI, Khata, WHR & schemes), FPO Cluster OS (anti-glut lock, bulk fertilizer pool, DBT dividend audit), and B2B Buyer Terminal (live RFQs, E-Way QC assay, 4.05x take-rate).'}
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
            {/* Triple Persona Selector */}
            <div
              role="group"
              aria-label="Select Mobile Operating Mode"
              className="grid w-full grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-xs sm:inline-flex sm:w-auto"
            >
              <button
                type="button"
                onClick={() => setPersona('farmer')}
                className={`inline-flex cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors sm:px-3 sm:text-xs ${
                  persona === 'farmer'
                    ? 'bg-[#0A3B1E] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <Sprout className="h-3.5 w-3.5 shrink-0" />
                <span>{appCopy.personas.farmer}</span>
              </button>
              <button
                type="button"
                onClick={() => setPersona('fpo')}
                className={`inline-flex cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors sm:px-3 sm:text-xs ${
                  persona === 'fpo'
                    ? 'bg-emerald-900 text-amber-200 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <Users className="h-3.5 w-3.5 shrink-0" />
                <span>{appCopy.personas.fpo}</span>
              </button>
              <button
                type="button"
                onClick={() => setPersona('b2b')}
                className={`inline-flex cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors sm:px-3 sm:text-xs ${
                  persona === 'b2b'
                    ? 'bg-slate-950 text-amber-300 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <Building2 className="h-3.5 w-3.5 shrink-0" />
                <span>{appCopy.personas.b2b}</span>
              </button>
            </div>

            <select
              aria-label="Active Cluster Hub in Mobile Demo"
              value={sharedPlot.hubId}
              onChange={(e) => selectHubById(e.target.value)}
              className="h-9 w-full rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 shadow-xs focus:border-emerald-600 focus:outline-none sm:w-auto"
            >
              {ALL_PLOT_HUBS.map((h) => (
                <option key={h.hubId} value={h.hubId}>
                  {h.hubName} · {h.crop}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Real-World Field App Bar: Standalone Toggle, PWA Install, Offline Outbox & Sync */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-white/95 px-3.5 py-2.5 text-xs shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => setAppLayoutMode('showcase')}
                className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  appLayoutMode === 'showcase' ? 'bg-[#0A3B1E] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                3-App Showcase
              </button>
              <button
                type="button"
                onClick={() => setAppLayoutMode('field')}
                className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  appLayoutMode === 'field' ? 'bg-[#0A3B1E] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Full Field App Mode
              </button>
            </div>

            <button
              type="button"
              onClick={() => void handleLocateGps()}
              disabled={gpsStatus.loading}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-[#0A3B1E] hover:bg-emerald-100"
            >
              {gpsStatus.loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <LocateFixed className="h-3 w-3" />}
              <span>
                {gpsStatus.locked && gpsStatus.lat
                  ? `GPS Locked (${gpsStatus.distanceKm ?? 0} km · ±${gpsStatus.accuracyM}m)`
                  : 'Lock Live Field GPS'}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSimulatedOffline((prev) => !prev)}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-xl border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition ${
                effectiveOffline
                  ? 'border-amber-300 bg-amber-100 text-amber-950'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {effectiveOffline ? <WifiOff className="h-3 w-3 text-amber-700" /> : <Wifi className="h-3 w-3 text-emerald-700" />}
              <span>{effectiveOffline ? 'Offline Village 2G' : 'Online 4G/5G'}</span>
            </button>

            {offlineQueueCount > 0 && (
              <button
                type="button"
                disabled={busyAction === 'sync-offline'}
                onClick={() => void handleSyncOfflineNow()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-amber-500 px-2.5 py-1.5 font-mono text-[11px] font-bold text-slate-950 hover:bg-amber-400"
              >
                <RefreshCw className={`h-3 w-3 ${busyAction === 'sync-offline' ? 'animate-spin' : ''}`} />
                <span>Sync Outbox ({offlineQueueCount})</span>
              </button>
            )}

            {installPromptEvent && (
              <button
                type="button"
                onClick={() => void handleInstallPwa()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#0A3B1E] px-3 py-1.5 text-[11px] font-bold text-white shadow-xs hover:bg-[#082d17]"
              >
                <Download className="h-3 w-3" />
                <span>Install RICE App</span>
              </button>
            )}
          </div>
        </div>

        {/* 1-Click Guided E2E Walkthrough Strip */}
        <div className="mt-5 rounded-2xl border border-amber-200/80 bg-white p-3 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-900">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              {isTe ? 'ఎండ్-టు-ఎండ్ లైవ్ డెమో:' : 'Guided End-to-End Demo (All 3 Apps Synced Live):'}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { n: 1, label: '1. Leaf Scan AI' },
                { n: 2, label: '2. 70% WHR + Cold' },
                { n: 3, label: '3. FPO Bulk Pool' },
                { n: 4, label: '4. B2B E-Way + T+0' },
                { n: 5, label: '5. B2B Take-Rate' },
                { n: 6, label: '6. Live Sim Lab' },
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

        {/* Main Stage: Latest Flagship iPhone Frame (or Full Field App Shell) + Live Counterparty Telemetry */}
        <div className={appLayoutMode === 'field' ? 'mt-6 flex justify-center' : 'mt-6 grid items-start gap-8 lg:grid-cols-12'}>
          {/* LEFT: Adaptive Mobile App Chassis */}
          <div className={appLayoutMode === 'field' ? 'flex w-full justify-center' : 'flex justify-center overflow-hidden px-1 lg:col-span-5'}>
            <div
              className={
                appLayoutMode === 'field'
                  ? 'relative mx-auto w-full max-w-md select-none'
                  : 'relative mx-auto w-full max-w-[344px] select-none sm:max-w-[376px] sm:px-1.5'
              }
            >
              {/* Left Side Titanium Hardware Buttons (Action + Vol Up/Down) — hidden in Full Field Mode */}
              <div
                aria-hidden="true"
                className={appLayoutMode === 'field' ? 'hidden' : 'hidden sm:block absolute -left-[3px] top-28 h-7 w-[4px] rounded-l-sm bg-gradient-to-b from-zinc-300 via-zinc-500 to-zinc-700 shadow-xs'}
              />
              <div
                aria-hidden="true"
                className={appLayoutMode === 'field' ? 'hidden' : 'hidden sm:block absolute -left-[3px] top-40 h-12 w-[4px] rounded-l-sm bg-gradient-to-b from-zinc-300 via-zinc-500 to-zinc-700 shadow-xs'}
              />
              <div
                aria-hidden="true"
                className={appLayoutMode === 'field' ? 'hidden' : 'hidden sm:block absolute -left-[3px] top-56 h-12 w-[4px] rounded-l-sm bg-gradient-to-b from-zinc-300 via-zinc-500 to-zinc-700 shadow-xs'}
              />
              {/* Right Side Power + Camera Control Hardware Buttons */}
              <div
                aria-hidden="true"
                className={appLayoutMode === 'field' ? 'hidden' : 'hidden sm:block absolute -right-[3px] top-44 h-16 w-[4px] rounded-r-sm bg-gradient-to-b from-zinc-300 via-zinc-500 to-zinc-700 shadow-xs'}
              />
              <div
                aria-hidden="true"
                className={appLayoutMode === 'field' ? 'hidden' : 'hidden sm:block absolute -right-[2px] bottom-44 h-12 w-[3px] rounded-r-sm bg-gradient-to-b from-amber-200/80 via-zinc-400 to-zinc-600'}
              />

              {/* Outer Brushed Titanium Bezel Ring (edge-to-edge card on mobile & Field App Mode) */}
              <div
                className={
                  appLayoutMode === 'field'
                    ? 'w-full overflow-hidden rounded-3xl border border-slate-300 bg-white shadow-2xl'
                    : 'w-full rounded-[32px] p-[2px] shadow-[0_28px_70px_-15px_rgba(15,23,42,0.48)] sm:w-[372px] sm:rounded-[54px] sm:p-[3px]'
                }
                style={
                  appLayoutMode === 'field'
                    ? undefined
                    : {
                        background:
                          'linear-gradient(145deg, #d6d3cd 0%, #6b7280 22%, #e7e5e4 48%, #52525b 78%, #d6d3cd 100%)',
                      }
                }
              >
                {/* Ultra-Thin Ceramic Black Display Border */}
                <div
                  className={
                    appLayoutMode === 'field'
                      ? 'relative overflow-hidden'
                      : 'relative overflow-hidden rounded-[30px] bg-[#06080b] p-[5px] ring-1 ring-black/60 sm:rounded-[51px] sm:p-[9px]'
                  }
                >
                  {/* Top Speaker Slit Hairline */}
                  <div
                    aria-hidden="true"
                    className={appLayoutMode === 'field' ? 'hidden' : 'mx-auto mb-0.5 hidden h-[2px] w-12 rounded-full bg-zinc-800/90 sm:block'}
                  />

                  {/* OLED Display Surface */}
                  <div
                    className={`relative flex ${
                      appLayoutMode === 'field' ? 'min-h-[720px] rounded-3xl' : 'h-[690px] rounded-[26px] sm:rounded-[42px]'
                    } flex-col overflow-hidden ${
                      persona === 'farmer'
                        ? 'bg-[#F6F8F5] text-slate-900'
                        : persona === 'fpo'
                          ? 'bg-[#081510] text-slate-100'
                          : 'bg-[#090F1C] text-slate-100'
                    }`}
                  >
                    {/* Live IST Status Bar + Dynamic Island */}
                    <div
                      className={`relative flex items-center justify-between px-5 pt-3 pb-2 text-[11px] font-semibold ${
                        persona === 'farmer' ? 'text-slate-950' : 'text-white'
                      }`}
                    >
                      <span className="font-mono tracking-tight">{istClock} IST</span>

                      {/* Dynamic Island Pill */}
                      <div className="absolute left-1/2 top-2.5 flex h-[26px] w-[116px] -translate-x-1/2 items-center justify-between rounded-full bg-black px-2.5 shadow-md ring-1 ring-white/10">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            effectiveOffline ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'
                          }`}
                          title={effectiveOffline ? 'Offline Queue Mode' : 'Live OS Sync'}
                        />
                        <span className="font-mono text-[8px] font-bold tracking-wider text-zinc-300">
                          {offlineQueueCount > 0 ? `QUEUE:${offlineQueueCount}` : persona.toUpperCase()}
                        </span>
                        <span className="relative h-2.5 w-2.5 rounded-full bg-[#0f172a] ring-1 ring-zinc-700">
                          <span className="absolute right-0.5 top-0.5 h-1 w-1 rounded-full bg-sky-400/70" />
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Signal className="h-3 w-3" />
                        {effectiveOffline ? <WifiOff className="h-3 w-3 text-amber-500" /> : <Wifi className="h-3 w-3" />}
                        <BatteryFull className="h-4 w-4" />
                      </div>
                    </div>

                    {/* App Identity Header inside Phone */}
                    <div
                      className={`flex items-center justify-between border-b px-3.5 py-2 ${
                        persona === 'farmer'
                          ? 'border-emerald-950/10 bg-white/95 backdrop-blur-md'
                          : 'border-white/10 bg-white/5 backdrop-blur-md'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-xs font-bold">
                            {persona === 'farmer'
                              ? sharedPlot.hubName.split('(')[0].trim()
                              : persona === 'fpo'
                                ? `FPO: ${sharedPlot.hubName.split(',')[0]}`
                                : `B2B Desk: ${sharedPlot.crop}`}
                          </span>
                          <span
                            className={`rounded-full px-1.5 py-0.5 font-mono text-[8px] font-bold ${
                              persona === 'farmer'
                                ? 'bg-emerald-100 text-emerald-900'
                                : persona === 'fpo'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-amber-400/20 text-amber-300'
                            }`}
                          >
                            {persona === 'farmer' ? 'FARMER' : persona === 'fpo' ? 'FPO OS' : 'ENTERPRISE'}
                          </span>
                        </div>
                        <div
                          className={`truncate font-mono text-[9.5px] ${
                            persona === 'farmer' ? 'text-slate-500' : 'text-slate-400'
                          }`}
                        >
                          {sharedPlot.crop} · {sharedPlot.acres} ac · ₹{(liveMandiSpot?.modalPerQ || sharedPlot.modalPricePerQ).toLocaleString('en-IN')}/q
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void handleLocateGps()}
                          title="Lock GPS & Nearest Cluster"
                          className={`cursor-pointer rounded-lg p-1.5 transition ${
                            gpsStatus.locked
                              ? 'bg-emerald-600 text-white'
                              : persona === 'farmer'
                                ? 'bg-slate-100 text-slate-700 hover:bg-emerald-100'
                                : 'bg-white/10 text-slate-200 hover:bg-white/20'
                          }`}
                        >
                          <LocateFixed className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveDrawer((d) => (d === 'notifications' ? 'none' : 'notifications'))}
                          title="Field Alerts"
                          className={`relative cursor-pointer rounded-lg p-1.5 transition ${
                            persona === 'farmer' ? 'bg-slate-100 text-slate-700 hover:bg-amber-100' : 'bg-white/10 text-slate-200 hover:bg-white/20'
                          }`}
                        >
                          <Bell className="h-3.5 w-3.5" />
                          <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-rose-500" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveDrawer((d) => (d === 'passport' ? 'none' : 'passport'))}
                          title="Digital Farm Passport & QR"
                          className={`cursor-pointer rounded-lg p-1.5 transition ${
                            persona === 'farmer' ? 'bg-emerald-100 text-[#0A3B1E] hover:bg-emerald-200' : 'bg-amber-400/20 text-amber-300 hover:bg-amber-400/30'
                          }`}
                        >
                          <QrCode className="h-3.5 w-3.5" />
                        </button>
                        <select
                          aria-label="Mobile App Language"
                          value={lang}
                          onChange={(e) => {
                            if (isAppLang(e.target.value)) setLang(e.target.value);
                          }}
                          className={`cursor-pointer rounded-lg border px-1 py-0.5 font-mono text-[9px] font-bold focus:outline-none ${
                            persona === 'farmer'
                              ? 'border-slate-200 bg-slate-50 text-slate-800'
                              : 'border-white/15 bg-slate-900 text-white'
                          }`}
                        >
                          {SUPPORTED_LANGS.map((code) => (
                            <option key={code} value={code}>
                              {LANG_META[code].shortCode}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* In-Phone Sheet Overlays: Notifications OR Digital Farm Passport */}
                    {activeDrawer === 'notifications' && (
                      <div className="absolute inset-x-3 top-24 z-30 rounded-2xl border border-slate-200 bg-white p-3.5 text-slate-900 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                          <span className="text-xs font-bold text-slate-950">Live Farm &amp; Mandi Alerts</span>
                          <button type="button" onClick={() => setActiveDrawer('none')} className="cursor-pointer rounded p-1 hover:bg-slate-100">
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="mt-2.5 space-y-2 text-[10.5px]">
                          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2">
                            <div className="font-bold text-emerald-950">
                              {(liveMandiSpot?.modalPerQ || sharedPlot.modalPricePerQ) >= farmerProfile.priceTargetInrQ
                                ? `Price Target Reached: ₹${(liveMandiSpot?.modalPerQ || sharedPlot.modalPricePerQ).toLocaleString('en-IN')}/q`
                                : `Mandi Watch: ${liveMandiSpot?.signal || 'Hold Cold-Store'}`}
                            </div>
                            <div className="text-emerald-800">
                              Target ₹{farmerProfile.priceTargetInrQ.toLocaleString('en-IN')}/q · {liveMandiSpot?.market || sharedPlot.mandiName}
                            </div>
                          </div>
                          <div className="rounded-xl border border-sky-200 bg-sky-50 p-2">
                            <div className="font-bold text-sky-950">AWARE Microclimate Spray Advisory</div>
                            <div className="text-sky-800">ET₀ {sharedPlot.et0MmDay} mm/d · Safe calm spray after 17:00 IST.</div>
                          </div>
                          <div className="rounded-xl border border-amber-200 bg-amber-50 p-2">
                            <div className="font-bold text-amber-950">Offline Outbox Sync Status</div>
                            <div className="text-amber-800">
                              {offlineQueueCount > 0
                                ? `${offlineQueueCount} field transaction(s) queued in IndexedDB for 4G sync.`
                                : 'All Khata logs, cold reservations & scans synced cleanly.'}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeDrawer === 'passport' && (
                      <div className="absolute inset-x-3 top-20 z-30 max-h-[540px] overflow-y-auto rounded-2xl border border-emerald-300 bg-white p-3.5 text-slate-900 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0A3B1E]">
                            <UserCheck className="h-4 w-4" />
                            <span>Farmer Digital Passport &amp; KYC</span>
                          </div>
                          <button type="button" onClick={() => setActiveDrawer('none')} className="cursor-pointer rounded p-1 hover:bg-slate-100">
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center gap-3 rounded-xl bg-emerald-50/70 p-2.5">
                          <svg viewBox="0 0 11 11" className="h-16 w-16 shrink-0 rounded-lg border border-emerald-200 bg-white p-1" aria-label="Farmer QR Passport">
                            {passportQrGrid.map((row, r) =>
                              row.map((cell, c) =>
                                cell ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0A3B1E" /> : null
                              )
                            )}
                          </svg>
                          <div className="min-w-0 text-[10px]">
                            <div className="font-bold text-slate-950">{farmerProfile.farmerName}</div>
                            <div className="font-mono text-emerald-800">{farmerProfile.surveyNo} · {sharedPlot.acres} ac</div>
                            <div className="text-slate-600">100% Patta Land Title Kept</div>
                            <div className="mt-1 inline-block rounded bg-emerald-700 px-1.5 py-0.5 font-mono text-[8.5px] font-bold text-white">
                              e-NWR + NPCI DBT VERIFIED
                            </div>
                          </div>
                        </div>

                        <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-[10px]">
                          <label className="block">
                            <span className="text-slate-500">Farmer Name</span>
                            <input
                              type="text"
                              value={farmerProfile.farmerName}
                              onChange={(e) => setFarmerProfile((p) => ({ ...p, farmerName: e.target.value }))}
                              className="mt-0.5 w-full rounded-lg border border-slate-200 px-2 py-1 font-medium"
                            />
                          </label>
                          <label className="block">
                            <span className="text-slate-500">Survey No.</span>
                            <input
                              type="text"
                              value={farmerProfile.surveyNo}
                              onChange={(e) => setFarmerProfile((p) => ({ ...p, surveyNo: e.target.value }))}
                              className="mt-0.5 w-full rounded-lg border border-slate-200 px-2 py-1 font-mono"
                            />
                          </label>
                          <label className="block">
                            <span className="text-slate-500">WhatsApp Mobile</span>
                            <input
                              type="text"
                              value={farmerProfile.phone}
                              onChange={(e) => setFarmerProfile((p) => ({ ...p, phone: e.target.value }))}
                              className="mt-0.5 w-full rounded-lg border border-slate-200 px-2 py-1 font-mono"
                            />
                          </label>
                          <label className="block">
                            <span className="text-slate-500">Price Alert (₹/q)</span>
                            <input
                              type="number"
                              value={farmerProfile.priceTargetInrQ}
                              onChange={(e) => setFarmerProfile((p) => ({ ...p, priceTargetInrQ: Number(e.target.value) || 2000 }))}
                              className="mt-0.5 w-full rounded-lg border border-slate-200 px-2 py-1 font-mono"
                            />
                          </label>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-1.5 text-[10px]">
                          <button
                            type="button"
                            onClick={handleExportKhataCsv}
                            className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 py-1.5 font-semibold text-slate-800 hover:bg-slate-100"
                          >
                            <Download className="h-3 w-3" /> Export Khata CSV
                          </button>
                          <a
                            href={buildWhatsAppShareUrl(
                              `🌾 RICE Digital Farm Passport\nFarmer: ${farmerProfile.farmerName} (${farmerProfile.surveyNo})\nCluster: ${sharedPlot.hubName} · ${sharedPlot.acres} ac ${sharedPlot.crop}\nLive Mandi: ₹${(liveMandiSpot?.modalPerQ || sharedPlot.modalPricePerQ).toLocaleString('en-IN')}/q\nNet Khata: ₹${khataSummary.net.toLocaleString('en-IN')}`
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 py-1.5 font-semibold text-white hover:bg-emerald-700"
                          >
                            <Share2 className="h-3 w-3" /> Share Passport
                          </a>
                        </div>
                      </div>
                    )}

                    {/* In-Phone Quick Persona Switch Pill Row */}
                    <div
                      className={`grid grid-cols-3 gap-1 border-b px-3 py-1.5 text-[10px] font-semibold ${
                        persona === 'farmer'
                          ? 'border-slate-200/80 bg-slate-100/70'
                          : 'border-white/10 bg-black/30'
                      }`}
                    >
                      {(
                        [
                          { id: 'farmer', label: appCopy.personas.farmer },
                          { id: 'fpo', label: appCopy.personas.fpo },
                          { id: 'b2b', label: appCopy.personas.b2b },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPersona(m.id)}
                          className={`cursor-pointer rounded-lg py-1 transition-all ${
                            persona === m.id
                              ? persona === 'farmer'
                                ? 'bg-[#0A3B1E] text-white shadow-2xs'
                                : 'bg-amber-400 text-slate-950 shadow-2xs'
                              : persona === 'farmer'
                                ? 'text-slate-600 hover:bg-white'
                                : 'text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>

                    {/* Scrollable App Viewport */}
                    <div className="flex-1 space-y-3 overflow-y-auto px-3.5 py-3">
                      {/* ================= 1. NORMAL FARMER APP ================= */}
                      {persona === 'farmer' && farmerTab === 'home' && (
                        <>
                          {/* 4-Cashflow Wallet Card (tap QR -> Passport) */}
                          <div className="rounded-2xl bg-gradient-to-br from-[#0A3B1E] via-[#0F5132] to-[#13693f] p-3.5 text-white shadow-md">
                            <div className="flex items-center justify-between font-mono text-[9px] text-emerald-200">
                              <span>{isTe ? '4-క్యాష్‌ఫ్లో ఎకరా పాస్‌పోర్ట్' : `${farmerProfile.farmerName.toUpperCase()} · ${farmerProfile.surveyNo}`}</span>
                              <span className="rounded-full bg-white/15 px-2 py-0.5 text-amber-200">
                                {effectiveOffline
                                  ? `Offline Queue (${offlineQueueCount})`
                                  : khataCloudSynced
                                    ? 'Supabase Live'
                                    : 'PWA Ready'}
                              </span>
                            </div>
                            <div className="mt-1.5 flex items-baseline justify-between">
                              <div>
                                <div className="text-[10px] text-emerald-100">
                                  {isTe ? 'నికర ఖాతా + B2B T+0 Escrow' : 'Net Khata + Cleared B2B Escrow'}
                                </div>
                                <div className="font-mono text-2xl font-bold tracking-tight tabular-nums">
                                  ₹{(khataSummary.net + totalClearedPayoutInr).toLocaleString('en-IN')}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => setActiveDrawer('passport')}
                                title="Open Scannable Digital Farm Passport"
                                className="cursor-pointer rounded-lg bg-white/15 p-1.5 text-amber-300 transition hover:bg-white/25"
                              >
                                <QrCode className="h-6 w-6" />
                              </button>
                            </div>
                            <div className="mt-3 grid grid-cols-2 gap-1.5 text-[10px]">
                              <div className="rounded-xl bg-black/25 px-2.5 py-1.5">
                                <div className="text-emerald-200">
                                  {liveMandiSpot?.live ? 'AGMARKNET Live' : 'Hub Benchmark'}
                                </div>
                                <div className="font-mono font-bold">
                                  ₹{(liveMandiSpot?.modalPerQ || sharedPlot.modalPricePerQ).toLocaleString('en-IN')}/q
                                </div>
                              </div>
                              <div className="rounded-xl bg-black/25 px-2.5 py-1.5">
                                <div className="text-amber-200">Alert Target</div>
                                <div className="font-mono font-bold">
                                  ≥ ₹{farmerProfile.priceTargetInrQ.toLocaleString('en-IN')}/q
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Live AGMARKNET + WhatsApp Morning Brief Dispatch */}
                          <div className="rounded-2xl border border-amber-200 bg-amber-50/75 p-2.5 text-[10.5px]">
                            <div className="flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="truncate font-bold text-amber-950">
                                  {liveMandiSpot ? liveMandiSpot.market : sharedPlot.mandiName} · {liveMandiSpot?.signal || 'Hold Cold-Store'}
                                </div>
                                <div className="text-[9.5px] text-amber-800">
                                  {liveMandiSpot
                                    ? `${liveMandiSpot.quotesCount} APMC quotes tracked live`
                                    : 'Daily 06:00 AM WhatsApp voice/text brief'}
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={busyAction === 'wa-brief'}
                                onClick={() => void handleDispatchWhatsappBrief()}
                                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-1.5 text-[10px] font-bold text-white hover:bg-emerald-700"
                              >
                                <MessageCircle className="h-3 w-3" />
                                <span>{busyAction === 'wa-brief' ? 'Sending...' : 'WA Brief'}</span>
                              </button>
                            </div>
                            {whatsappDispatchStatus && (
                              <div className="mt-2 rounded-xl border border-emerald-200 bg-white p-2 text-[9.5px] text-slate-800 whitespace-pre-line">
                                {whatsappDispatchStatus}
                                <div className="mt-1.5 flex justify-end">
                                  <a
                                    href={buildWhatsAppShareUrl(whatsappDispatchStatus)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 font-bold text-emerald-700 underline"
                                  >
                                    <Send className="h-2.5 w-2.5" /> Open in WhatsApp
                                  </a>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Weather & Spray Strip */}
                          <div className="flex items-center gap-2.5 rounded-2xl border border-sky-200 bg-sky-50/90 p-3 text-[11px]">
                            <CloudSun className="h-5 w-5 shrink-0 text-sky-700" />
                            <div>
                              <div className="font-semibold text-sky-950">
                                ET₀ {sharedPlot.et0MmDay} mm/d · Rain {sharedPlot.rain5dMm} mm · Soil pH {sharedPlot.soilPh}
                              </div>
                              <div className="text-[10px] text-sky-800">
                                {sharedPlot.rain5dMm > 20 ? 'Rain window ahead — delay urea & guard fungal spots' : 'Calm spray window today 17:00 IST'}
                              </div>
                            </div>
                          </div>

                          {/* Daily Field Task Checklist (Persisted) */}
                          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-2xs">
                            <div className="flex items-center justify-between text-[11px] font-bold text-slate-900">
                              <span className="inline-flex items-center gap-1">
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" /> Daily Field Checklist
                              </span>
                              <span className="font-mono text-[10px] text-emerald-700">
                                {checklist.filter((c) => c.done).length}/{checklist.length} Done
                              </span>
                            </div>
                            <div className="mt-2 space-y-1.5">
                              {checklist.map((task) => (
                                <button
                                  key={task.id}
                                  type="button"
                                  onClick={() => toggleChecklistItem(task.id)}
                                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-left text-[10px] transition ${
                                    task.done
                                      ? 'border-emerald-200 bg-emerald-50/60 text-slate-500 line-through'
                                      : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-emerald-300'
                                  }`}
                                >
                                  <span className="flex items-center gap-1.5 min-w-0">
                                    <span
                                      className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border ${
                                        task.done ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 bg-white'
                                      }`}
                                    >
                                      {task.done && <Check className="h-2.5 w-2.5" />}
                                    </span>
                                    <span className="truncate">{task.title}</span>
                                  </span>
                                  <span className="shrink-0 font-mono text-[8.5px] text-slate-400">{task.windowLabel}</span>
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* All-Farmer Quick Action Tiles */}
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setFarmerTab('scan')}
                              className="flex cursor-pointer flex-col items-start gap-1 rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-2xs hover:border-emerald-400"
                            >
                              <Camera className="h-4 w-4 text-emerald-700" />
                              <div className="text-xs font-bold text-slate-900">{isTe ? 'ఆకు AI స్కాన్' : 'Leaf AI Doctor'}</div>
                              <div className="text-[10px] text-slate-500">Photo scan &amp; bio spray</div>
                            </button>
                            <button
                              type="button"
                              onClick={() => setFarmerTab('khata')}
                              className="flex cursor-pointer flex-col items-start gap-1 rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-2xs hover:border-amber-400"
                            >
                              <BookOpen className="h-4 w-4 text-amber-600" />
                              <div className="text-xs font-bold text-slate-900">{isTe ? 'ఖాతా & ట్యాంక్-మిక్స్' : 'Khata & Tank-Mix'}</div>
                              <div className="text-[10px] text-slate-500">Ledger + 15L/200L doses</div>
                            </button>
                            <button
                              type="button"
                              onClick={() => setFarmerTab('finance')}
                              className="flex cursor-pointer flex-col items-start gap-1 rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-2xs hover:border-indigo-400"
                            >
                              <Landmark className="h-4 w-4 text-indigo-700" />
                              <div className="text-xs font-bold text-slate-900">{isTe ? '70% WHR & సోలార్' : 'WHR 70% & Solar'}</div>
                              <div className="text-[10px] text-slate-500">Cold + PM-KUSUM 60%</div>
                            </button>
                            <button
                              type="button"
                              onClick={() => setFarmerTab('services')}
                              className="flex cursor-pointer flex-col items-start gap-1 rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-2xs hover:border-sky-400"
                            >
                              <ShoppingBag className="h-4 w-4 text-sky-700" />
                              <div className="text-xs font-bold text-slate-900">{isTe ? 'B2B అమ్మకం & డ్రోన్' : 'Mandi, CHC & Schemes'}</div>
                              <div className="text-[10px] text-slate-500">Drone, PMFBY &amp; RFQs</div>
                            </button>
                          </div>

                          {/* Sovereign Push-to-Talk Voice Assistant Card */}
                          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-2.5 text-[11px]">
                            <div className="flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="font-bold text-[#0A3B1E]">
                                  {isTe ? 'వాయిస్ అగ్రోనమిస్ట్ (Sarvam + ASR)' : 'Sovereign Voice Agronomist'}
                                </div>
                                <div className="text-[10px] text-slate-600">
                                  {isTe ? 'మాట్లాడి సలహా వినండి' : 'Speak Telugu / Hindi / EN · Spoken reply'}
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={pocketVoiceProcessing}
                                onClick={() =>
                                  void startPocketVoice({
                                    lang,
                                    plotContext: `${sharedPlot.hubName}, Crop=${sharedPlot.crop}, Acres=${sharedPlot.acres}, ET0=${sharedPlot.et0MmDay}mm, Soil pH=${sharedPlot.soilPh}, Modal=₹${sharedPlot.modalPricePerQ}/q`,
                                  })
                                }
                                className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1.5 text-[10px] font-bold transition ${
                                  pocketVoiceRecording
                                    ? 'bg-rose-600 text-white animate-pulse'
                                    : 'bg-[#0A3B1E] text-white hover:bg-[#082d17]'
                                }`}
                              >
                                <Mic className="h-3 w-3" />
                                <span>
                                  {pocketVoiceRecording ? 'Stop' : pocketVoiceProcessing ? 'Thinking...' : 'Speak'}
                                </span>
                              </button>
                            </div>
                            {pocketVoiceError && (
                              <div className="mt-1.5 text-[10px] text-rose-700">{pocketVoiceError}</div>
                            )}
                            {pocketVoiceResult && (
                              <div className="mt-2 rounded-xl border border-emerald-200 bg-white p-2 text-[10px] text-slate-800 space-y-1">
                                <div className="flex items-center justify-between font-mono text-[9px] text-emerald-800">
                                  <span>{pocketVoiceResult.asrModel} → {pocketVoiceResult.llmModel}</span>
                                  <button type="button" onClick={clearPocketVoice} className="underline">Clear</button>
                                </div>
                                <div className="text-slate-600"><strong>Q:</strong> {pocketVoiceResult.transcript}</div>
                                <div className="font-medium text-slate-900">{pocketVoiceResult.answer}</div>
                              </div>
                            )}
                          </div>

                          {/* Nearby Corporate B2B Offer Card */}
                          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-2xs">
                            <div className="flex items-center justify-between text-[11px] font-bold text-slate-900">
                              <span>Direct B2B Floor: {rfqs[0]?.buyer}</span>
                              <span className="font-mono text-emerald-700">₹{rfqs[0]?.offerPerQ.toLocaleString('en-IN')}/q</span>
                            </div>
                            <div className="mt-0.5 text-[10px] text-slate-500">
                              {rfqs[0]?.qtyMt} MT demand · {rfqs[0]?.collarPct}% upside collar · {rfqs[0]?.settlement}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                handleCommitToRfq(rfqs[0].id, 20);
                                setFarmerTab('services');
                              }}
                              className="mt-2 w-full cursor-pointer rounded-xl bg-[#0A3B1E] py-2 text-[11px] font-semibold text-white hover:bg-[#082d17]"
                            >
                              Commit 20 q Lot → Sync to B2B
                            </button>
                          </div>
                        </>
                      )}

                      {persona === 'farmer' && farmerTab === 'scan' && (
                        <div className="space-y-3">
                          <div className="rounded-2xl border border-emerald-200 bg-white p-3 shadow-2xs">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-900">Leaf &amp; Pest AI Triage</span>
                              <span className="font-mono text-[9px] text-emerald-700">/api/leaf-diagnose</span>
                            </div>
                            <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                              {QUICK_SCANS.map((q) => (
                                <button
                                  key={q.key}
                                  type="button"
                                  onClick={() => handleRunLeafScan(q.key, q.crop)}
                                  disabled={scanning}
                                  className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-left text-[10px] font-semibold text-slate-800 hover:border-emerald-400 hover:bg-emerald-50"
                                >
                                  {q.label}
                                </button>
                              ))}
                            </div>
                            <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handlePhotoUpload} className="hidden" />
                            <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                            <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                onClick={() => cameraInputRef.current?.click()}
                                disabled={scanning}
                                className="flex cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#0A3B1E] py-2 text-[10.5px] font-semibold text-white hover:bg-[#082d17]"
                              >
                                {scanning ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
                                <span>Rear Camera</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={scanning}
                                className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-emerald-500 bg-emerald-50/70 py-2 text-[10.5px] font-semibold text-[#0A3B1E] hover:bg-emerald-100"
                              >
                                <ScanLine className="h-3.5 w-3.5" />
                                <span>Gallery Photo</span>
                              </button>
                            </div>
                          </div>

                          {lastScanPreview && (
                            <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-white p-1.5">
                              <img src={lastScanPreview} alt="Captured leaf sample" className="h-24 w-full rounded-xl object-cover" />
                            </div>
                          )}

                          {scanOutput && (
                            <div className="space-y-2 rounded-2xl border border-emerald-300 bg-white p-3 text-[11px] shadow-2xs">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="font-bold text-slate-950">{scanOutput.pathogen}</div>
                                  <div className="text-[10px] text-slate-500">{scanOutput.category} · PHI {scanOutput.phiDays} days</div>
                                </div>
                                <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[9px] font-bold text-amber-900">
                                  {scanOutput.severity}
                                </span>
                              </div>
                              {scanOutput.weatherNote && (
                                <div className="rounded-xl bg-sky-50 p-2 text-[10px] text-sky-900">
                                  <strong>Weather:</strong> {scanOutput.weatherNote}
                                </div>
                              )}
                              <div className="rounded-xl bg-emerald-50 p-2 text-[10px] text-emerald-950">
                                <div><strong>Bio-First:</strong> {scanOutput.biological}</div>
                                <div className="mt-1"><strong>Organic:</strong> {scanOutput.organic}</div>
                              </div>
                              {scanOutput.plotDoseSummary && (
                                <div className="font-mono text-[10px] text-slate-600">{scanOutput.plotDoseSummary}</div>
                              )}
                              <a
                                href={buildWhatsAppShareUrl(
                                  `🌿 RICE Leaf Rx (${sharedPlot.crop}): ${scanOutput.pathogen} (${scanOutput.severity})\nBio-First: ${scanOutput.biological}\nOrganic: ${scanOutput.organic}`
                                )}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex w-full items-center justify-center gap-1 rounded-xl bg-emerald-600 py-1.5 text-[10px] font-bold text-white hover:bg-emerald-700"
                              >
                                <Share2 className="h-3 w-3" /> Share Spray Prescription
                              </a>
                            </div>
                          )}

                          {scanHistory.length > 0 && (
                            <div className="rounded-2xl border border-slate-200 bg-white p-2.5 text-[10px]">
                              <div className="font-bold text-slate-800">Saved Field Scan Log ({scanHistory.length})</div>
                              <div className="mt-1.5 space-y-1">
                                {scanHistory.slice(0, 3).map((item) => (
                                  <div key={item.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-2 py-1">
                                    <span className="truncate font-medium text-slate-800">{item.crop} · {item.pathogen}</span>
                                    <span className="shrink-0 font-mono text-[9px] text-slate-400">{item.timestamp}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {persona === 'farmer' && farmerTab === 'khata' && (
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-200/70 p-1 text-[10px] font-semibold">
                            <button
                              type="button"
                              onClick={() => setFarmerKhataSubTab('ledger')}
                              className={`cursor-pointer rounded-lg py-1.5 ${farmerKhataSubTab === 'ledger' ? 'bg-white text-slate-950 shadow-2xs' : 'text-slate-600'}`}
                            >
                              {isTe ? 'ఖాతా లెడ్జర్' : 'Plot Khata P&L'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setFarmerKhataSubTab('tank')}
                              className={`cursor-pointer rounded-lg py-1.5 ${farmerKhataSubTab === 'tank' ? 'bg-white text-slate-950 shadow-2xs' : 'text-slate-600'}`}
                            >
                              {isTe ? 'ట్యాంక్-మిక్స్ 15L/200L' : 'Tank-Mix Doser'}
                            </button>
                          </div>

                          {farmerKhataSubTab === 'ledger' ? (
                            <>
                              <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-slate-200 bg-white p-2.5 text-center shadow-2xs">
                                <div>
                                  <div className="text-[9px] text-slate-500">{isTe ? 'ఆదాయం' : 'INCOME'}</div>
                                  <div className="font-mono text-xs font-bold text-emerald-700">₹{khataSummary.income.toLocaleString('en-IN')}</div>
                                </div>
                                <div>
                                  <div className="text-[9px] text-slate-500">{isTe ? 'ఖర్చు' : 'EXPENSE'}</div>
                                  <div className="font-mono text-xs font-bold text-rose-700">₹{khataSummary.expense.toLocaleString('en-IN')}</div>
                                </div>
                                <div>
                                  <div className="text-[9px] text-slate-500">{isTe ? 'నికర లాభం' : 'NET'}</div>
                                  <div className="font-mono text-xs font-bold text-slate-950">₹{khataSummary.net.toLocaleString('en-IN')}</div>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                                <button
                                  type="button"
                                  onClick={handleExportKhataCsv}
                                  className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white py-1.5 font-semibold text-slate-800 hover:bg-slate-50"
                                >
                                  <Download className="h-3 w-3 text-[#0A3B1E]" /> Bank KCC CSV
                                </button>
                                <a
                                  href={buildWhatsAppShareUrl(
                                    `📒 RICE Farm Khata · ${farmerProfile.farmerName} (${sharedPlot.hubName})\nIncome: ₹${khataSummary.income.toLocaleString('en-IN')}\nExpense: ₹${khataSummary.expense.toLocaleString('en-IN')}\nNet Surplus: ₹${khataSummary.net.toLocaleString('en-IN')}`
                                  )}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 py-1.5 font-semibold text-white hover:bg-emerald-700"
                                >
                                  <Share2 className="h-3 w-3" /> Share Khata
                                </a>
                              </div>

                              <div className="rounded-2xl border border-slate-200 bg-white p-3 space-y-2 shadow-2xs">
                                <div className="flex items-center justify-between text-[11px] font-bold text-slate-900">
                                  <span>{isTe ? 'వాయిస్ / తక్షణ ఖాతా' : 'Voice & Quick Entry'}</span>
                                  <Mic className="h-3.5 w-3.5 text-emerald-700" />
                                </div>
                                <div className="grid grid-cols-2 gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleAddKhata('expense', 'Solar Bio-NPK 19:19:19', 4200)}
                                    className="cursor-pointer rounded-xl border border-rose-200 bg-rose-50 px-2 py-1.5 text-[10px] font-semibold text-rose-800"
                                  >
                                    + Bio-NPK (₹4,200)
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleAddKhata('income', `Grade-A ${sharedPlot.crop} Sale`, 28500)}
                                    className="cursor-pointer rounded-xl border border-emerald-200 bg-emerald-50 px-2 py-1.5 text-[10px] font-semibold text-emerald-800"
                                  >
                                    + Lot Sale (₹28,500)
                                  </button>
                                </div>
                                <div className="flex gap-1.5 pt-1">
                                  <select
                                    aria-label="Khata type"
                                    value={khataType}
                                    onChange={(e) => setKhataType(e.target.value as 'expense' | 'income')}
                                    className="rounded-xl border border-slate-200 px-2 text-[10px] font-semibold"
                                  >
                                    <option value="expense">Exp</option>
                                    <option value="income">Inc</option>
                                  </select>
                                  <input
                                    type="text"
                                    placeholder="Item"
                                    value={khataLabel}
                                    onChange={(e) => setKhataLabel(e.target.value)}
                                    className="min-w-0 flex-1 rounded-xl border border-slate-200 px-2.5 py-1 text-[11px]"
                                  />
                                  <input
                                    type="number"
                                    placeholder="₹"
                                    value={khataAmount}
                                    onChange={(e) => setKhataAmount(e.target.value)}
                                    className="w-16 rounded-xl border border-slate-200 px-2 py-1 font-mono text-[11px]"
                                  />
                                  <button
                                    type="button"
                                    disabled={busyAction === 'khata'}
                                    onClick={() => handleAddKhata(khataType, khataLabel, Number(khataAmount))}
                                    className="cursor-pointer rounded-xl bg-[#0A3B1E] px-2.5 text-white"
                                  >
                                    <Plus className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>

                              <div className="space-y-1.5">
                                {khataEntries.slice(0, 4).map((item) => (
                                  <div
                                    key={item.id}
                                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px]"
                                  >
                                    <div className="min-w-0">
                                      <div className="truncate font-semibold text-slate-800">{item.label}</div>
                                      <div className="font-mono text-[9px] text-slate-400">{item.date}</div>
                                    </div>
                                    <span className={`shrink-0 font-mono font-bold ${item.type === 'income' ? 'text-emerald-700' : 'text-rose-700'}`}>
                                      {item.type === 'income' ? '+' : '-'}₹{item.amount.toLocaleString('en-IN')}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </>
                          ) : (
                            <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3 text-[11px] shadow-2xs">
                              <div className="flex items-center gap-1.5 font-bold text-slate-900">
                                <FlaskConical className="h-4 w-4 text-emerald-700" />
                                <span>Exact Spray Tank Doser</span>
                              </div>
                              <select
                                aria-label="Tank mix chemical"
                                value={selectedTankId}
                                onChange={(e) => setSelectedTankId(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium"
                              >
                                {TANK_DOSES.map((t) => (
                                  <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                              </select>
                              <div className="grid grid-cols-2 gap-1.5">
                                {([15, 200] as const).map((sz) => (
                                  <button
                                    key={sz}
                                    type="button"
                                    onClick={() => setTankSize(sz)}
                                    className={`cursor-pointer rounded-xl border py-1.5 font-mono text-[10px] font-bold ${
                                      tankSize === sz ? 'border-[#0A3B1E] bg-emerald-50 text-[#0A3B1E]' : 'border-slate-200'
                                    }`}
                                  >
                                    {sz}L {sz === 15 ? 'Knapsack' : 'Drum'}
                                  </button>
                                ))}
                              </div>
                              <div className="rounded-xl bg-emerald-50 p-2.5">
                                <div className="text-[10px] text-emerald-800">Mix per {tankSize}L tank ({sharedPlot.acres} ac plot):</div>
                                <div className="font-mono text-lg font-bold text-[#0A3B1E]">
                                  {tankSize === 15 ? selectedTank.ml15 : selectedTank.ml200} {selectedTank.unit}
                                </div>
                                <div className="text-[10px] text-emerald-900">{selectedTank.note}</div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {persona === 'farmer' && farmerTab === 'finance' && (
                        <div className="space-y-3">
                          <div className="rounded-2xl border border-indigo-200 bg-white p-3 space-y-2 shadow-2xs">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-900">70% WHR &amp; Solar Micro-Cold</span>
                              {underwritingLoading && <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-700" />}
                            </div>
                            <label className="block text-[10px] text-slate-600">
                              Stored Produce: <strong className="font-mono text-slate-900">{storedQuintals} q</strong>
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
                            <label className="block text-[10px] text-slate-600">
                              Hold Duration: <strong className="font-mono text-slate-900">{holdDays} days</strong>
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
                              className="w-full cursor-pointer rounded-xl border border-indigo-200 bg-indigo-50 py-1.5 text-[11px] font-semibold text-indigo-900 hover:bg-indigo-100"
                            >
                              Recalculate Live Credit
                            </button>
                          </div>

                          {underwriting && (
                            <div className="rounded-2xl border border-emerald-200 bg-white p-3 space-y-2 shadow-2xs">
                              <div className="flex items-center justify-between text-[10px]">
                                <span className="font-semibold text-slate-500">CREDIT GRADE</span>
                                <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono font-bold text-emerald-900">
                                  {underwriting.riskGrade}
                                </span>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="rounded-xl bg-slate-50 p-2">
                                  <div className="text-[9px] text-slate-500">70% WHR ADVANCE</div>
                                  <div className="font-mono text-sm font-bold text-[#0A3B1E]">
                                    ₹{underwriting.whrCreditLimitInr.toLocaleString('en-IN')}
                                  </div>
                                </div>
                                <div className="rounded-xl bg-slate-50 p-2">
                                  <div className="text-[9px] text-slate-500">NET HOLD GAIN</div>
                                  <div className="font-mono text-sm font-bold text-emerald-700">
                                    +₹{underwriting.netFarmerGainInr.toLocaleString('en-IN')}
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={busyAction === 'cold'}
                                onClick={handleReserveCold}
                                className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0A3B1E] py-2 text-[11px] font-semibold text-white hover:bg-[#082d17]"
                              >
                                <Snowflake className="h-3.5 w-3.5" />
                                <span>{busyAction === 'cold' ? 'Reserving Crates...' : 'Lock Solar Cold + e-NWR'}</span>
                              </button>
                            </div>
                          )}

                          {coldBookingReceipt && (
                            <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-2.5 text-[10px] text-emerald-950">
                              <div className="font-bold">Confirmed: {coldBookingReceipt.receiptId}</div>
                              <div>{coldBookingReceipt.chamberName}</div>
                              <div className="font-mono">{coldBookingReceipt.crates} crates · ₹{coldBookingReceipt.advanceInr.toLocaleString('en-IN')}</div>
                            </div>
                          )}

                          {/* PM-KUSUM Solar Pump Helper */}
                          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3 text-[10px]">
                            <div className="flex items-center justify-between font-bold text-amber-950">
                              <span className="inline-flex items-center gap-1"><Sun className="h-3.5 w-3.5 text-amber-600" /> PM-KUSUM Solar Feeder</span>
                              <span className="font-mono">{solarHp} HP</span>
                            </div>
                            <input
                              type="range"
                              min={3}
                              max={10}
                              step={2}
                              value={solarHp}
                              onChange={(e) => setSolarHp(Number(e.target.value))}
                              className="mt-1 w-full accent-amber-600"
                            />
                            <div className="mt-1 font-mono text-amber-900">
                              60% Govt Subsidy · Diesel Saved: ₹{(solarHp * 11400).toLocaleString('en-IN')}/yr
                            </div>
                          </div>
                        </div>
                      )}

                      {persona === 'farmer' && farmerTab === 'services' && (
                        <div className="space-y-3">
                          <div className="rounded-2xl border border-slate-200 bg-white p-3 space-y-2 shadow-2xs">
                            <div className="text-xs font-bold text-slate-900">CHC Drone &amp; Tractor + Schemes</div>
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                disabled={busyAction === 'chc'}
                                onClick={() => handleDispatchChc('chc-drone-10l', 'farmer')}
                                className="cursor-pointer rounded-xl border border-sky-200 bg-sky-50 p-2 text-left text-[10px] font-semibold text-sky-950"
                              >
                                <div>10L Bio-Drone</div>
                                <div className="font-mono text-sky-700">₹380/ac</div>
                              </button>
                              <button
                                type="button"
                                disabled={busyAction === 'chc'}
                                onClick={() => handleDispatchChc('chc-tractor-45', 'farmer')}
                                className="cursor-pointer rounded-xl border border-amber-200 bg-amber-50 p-2 text-left text-[10px] font-semibold text-amber-950"
                              >
                                <div>45HP Tractor</div>
                                <div className="font-mono text-amber-700">₹620/hr</div>
                              </button>
                            </div>
                            {chcReceipt && (
                              <div className="rounded-xl bg-emerald-50 p-2 text-[10px] text-emerald-950">
                                <strong>{chcReceipt.slipId}</strong> · {chcReceipt.assetName} · Saved ₹{chcReceipt.savedInr}
                              </div>
                            )}
                            <div className="rounded-xl bg-slate-50 px-2.5 py-2 text-[10px] text-slate-700">
                              <strong>PMFBY + Rythu Cover:</strong> Active · Micro-weather trigger threshold armed
                            </div>
                            <Link
                              href="/mcp?tab=living-labs"
                              className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/80 px-2.5 py-2 text-[10px] font-semibold text-amber-950 hover:bg-amber-100"
                            >
                              <span className="inline-flex items-center gap-1">
                                <Landmark className="h-3.5 w-3.5 text-amber-700" />
                                AP AI Living Labs (AWARE · RWSOne · Sarvam)
                              </span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                          </div>

                          <div className="space-y-2">
                            <div className="text-xs font-bold text-slate-900">Sell Directly to B2B Buyers</div>
                            {rfqs.map((r) => (
                              <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-2.5 text-[11px] shadow-2xs">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-slate-900">{r.buyer}</span>
                                  <span className="font-mono font-bold text-emerald-700">₹{r.offerPerQ.toLocaleString('en-IN')}/q</span>
                                </div>
                                <div className="text-[10px] text-slate-500">
                                  {r.crop} · Pool {r.committedQuintals} q · {r.collarPct}% collar
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleCommitToRfq(r.id, 24)}
                                  className="mt-2 w-full cursor-pointer rounded-xl bg-[#0A3B1E] py-1.5 text-[10px] font-semibold text-white hover:bg-[#082d17]"
                                >
                                  + Commit 24 q Harvest Lot
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* ================= 2. FPO CLUSTER OS ================= */}
                      {persona === 'fpo' && fpoTab === 'sowing' && (
                        <div className="space-y-3">
                          <div className="rounded-2xl border border-emerald-500/30 bg-white/5 p-3 space-y-2.5">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-emerald-300">Cluster Anti-Glut Equilibrium</span>
                              <span className="font-mono text-[10px] text-amber-300">PoA {equilibrium.summary.priceOfAnarchy}x</span>
                            </div>
                            <p className="text-[10px] text-slate-300">
                              Staggers 280 neighboring plots across W0/W1/W2 windows so mandi supply never crashes.
                            </p>
                            <label className="block text-[10px] text-slate-300">
                              B2B Forward Lock: <strong className="font-mono text-amber-300">{b2bForwardPct}%</strong>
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
                              Solar Cold Chambers: <strong className="font-mono text-emerald-300">{coldChambersActive}</strong>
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
                            <div className="grid grid-cols-2 gap-2">
                              <div className="rounded-xl bg-black/40 p-2">
                                <div className="text-[9px] text-slate-400">CLUSTER AVG/FARM</div>
                                <div className="font-mono text-xs font-bold text-emerald-300">
                                  ₹{equilibrium.summary.stackelbergAvgFarmerIncomeInr.toLocaleString('en-IN')}
                                </div>
                              </div>
                              <div className="rounded-xl bg-black/40 p-2">
                                <div className="text-[9px] text-slate-400">GLUT PROTECTION</div>
                                <div className="font-mono text-xs font-bold text-amber-300">
                                  +{equilibrium.summary.antiGlutUpliftPct}%
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={busyAction === 'sow'}
                              onClick={handleLockClusterSowing}
                              className="w-full cursor-pointer rounded-xl bg-amber-400 py-2 text-[11px] font-bold text-slate-950 hover:bg-amber-300"
                            >
                              {busyAction === 'sow' ? 'Locking Sowing Window...' : 'Lock 45 ac W2_Late Cluster Slot'}
                            </button>
                            <button
                              type="button"
                              disabled={busyAction === 'cleanroom'}
                              onClick={async () => {
                                setBusyAction('cleanroom');
                                const t0 = performance.now();
                                try {
                                  const res = await fetch('/api/ap-living-labs', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({
                                      tool: 'clean_room_job',
                                      district: sharedPlot.state,
                                      mandal: sharedPlot.hubName.split(',')[0],
                                      crop: sharedPlot.crop,
                                      acres: 600,
                                    }),
                                  });
                                  const j = await res.json();
                                  const out = j?.result?.aggregatedOutput;
                                  if (res.ok && out?.approvedWaterSafeCeilingAcres) {
                                    setFpoCleanRoomCap({
                                      ceilingAc: out.approvedWaterSafeCeilingAcres,
                                      stress: out.waterStressIndex,
                                      altCrop: out.recommendedOverflowAlternative,
                                    });
                                    pushTelemetry({
                                      persona: 'fpo',
                                      endpoint: 'POST /api/ap-living-labs',
                                      action: 'RTGS Clean Room Cap',
                                      ok: true,
                                      latencyMs: Math.round(performance.now() - t0),
                                      receiptId: 'AP-CLEAN-ROOM',
                                      summary: `Ceiling ${out.approvedWaterSafeCeilingAcres} ac (overflow → ${out.recommendedOverflowAlternative})`,
                                    });
                                  }
                                } finally {
                                  setBusyAction(null);
                                }
                              }}
                              className="w-full cursor-pointer rounded-xl border border-sky-400/40 bg-sky-500/20 py-1.5 text-[10px] font-semibold text-sky-100 hover:bg-sky-500/35"
                            >
                              {busyAction === 'cleanroom' ? 'Querying RTGS Clean Room...' : 'Check AP RTGS Clean-Room Water Cap'}
                            </button>
                            {fpoCleanRoomCap && (
                              <div className="rounded-xl border border-sky-400/30 bg-sky-950/60 p-2 font-mono text-[10px] text-sky-100">
                                Safe Cap: <strong>{fpoCleanRoomCap.ceilingAc} ac</strong> (Stress {fpoCleanRoomCap.stress}) · Divert excess → {fpoCleanRoomCap.altCrop}
                              </div>
                            )}
                            {sowingLockReceipt && (
                              <div className="rounded-xl bg-emerald-950/70 p-2 font-mono text-[10px] text-emerald-200">
                                {sowingLockReceipt}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {persona === 'fpo' && fpoTab === 'pool' && (
                        <div className="space-y-3">
                          <div className="rounded-2xl border border-emerald-500/30 bg-white/5 p-3 space-y-2.5">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-emerald-300">Bulk FPO Input Indent Pool</span>
                              <Package className="h-4 w-4 text-amber-300" />
                            </div>
                            <label className="block text-[10px] text-slate-300">
                              Participating FPO Farms: <strong className="font-mono text-amber-300">{poolFarmsCount}</strong>
                              <input
                                type="range"
                                min={25}
                                max={400}
                                step={10}
                                value={poolFarmsCount}
                                onChange={(e) => setPoolFarmsCount(Number(e.target.value))}
                                className="mt-1 w-full accent-emerald-400"
                              />
                            </label>
                            <div className="rounded-xl bg-black/40 p-2.5 text-[10px] text-slate-300">
                              Aggregates Urea + DAP + Bio-Kits under FCO Form-O Pos with 0% upfront interest via harvest escrow.
                            </div>
                            <button
                              type="button"
                              disabled={busyAction === 'pool'}
                              onClick={handlePoolInputs}
                              className="w-full cursor-pointer rounded-xl bg-emerald-500 py-2 text-[11px] font-bold text-slate-950 hover:bg-emerald-400"
                            >
                              {busyAction === 'pool' ? 'Computing Bulk Rebate...' : 'Generate Bulk FCO Indent Pool'}
                            </button>
                            {poolReceipt && (
                              <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/70 p-2.5 text-[10px] text-emerald-100">
                                <div className="font-bold text-white">{poolReceipt.indentId} · {poolReceipt.discountPct}% Rebate</div>
                                <div className="font-mono">
                                  Total Saved: ₹{poolReceipt.savedInr.toLocaleString('en-IN')} (₹{poolReceipt.perFarmerInr.toLocaleString('en-IN')}/farm)
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {persona === 'fpo' && fpoTab === 'fleet' && (
                        <div className="space-y-3">
                          <div className="rounded-2xl border border-white/10 bg-white/5 p-3 space-y-2.5">
                            <div className="text-xs font-bold text-cyan-300">Shared Cold Vault &amp; Truck Pooling</div>
                            <button
                              type="button"
                              disabled={busyAction === 'truck'}
                              onClick={() => handleSharedTruck('fpo')}
                              className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-cyan-400 py-2 text-[11px] font-bold text-slate-950 hover:bg-cyan-300"
                            >
                              <Truck className="h-3.5 w-3.5" />
                              <span>{busyAction === 'truck' ? 'Matching Route...' : 'Post 28 q Shared Reefer Milk-Run'}</span>
                            </button>
                            {sharedTruckReceipt && (
                              <div className="rounded-xl border border-cyan-400/40 bg-cyan-950/60 p-2.5 font-mono text-[10px] text-cyan-100">
                                {sharedTruckReceipt.truckId} · {sharedTruckReceipt.fillPct}% Full · Saved ₹{sharedTruckReceipt.savedInr}
                              </div>
                            )}
                            <button
                              type="button"
                              disabled={busyAction === 'chc'}
                              onClick={() => handleDispatchChc('chc-harvester', 'fpo')}
                              className="w-full cursor-pointer rounded-xl border border-white/15 bg-black/40 py-2 text-[10px] font-semibold text-amber-200 hover:bg-black/60"
                            >
                              Assign Cluster Combine Harvester (₹1,650/ac)
                            </button>
                          </div>
                        </div>
                      )}

                      {persona === 'fpo' && fpoTab === 'dividend' && (
                        <div className="space-y-3">
                          <div className="rounded-2xl border border-white/10 bg-white/5 p-3 space-y-2.5">
                            <div className="text-xs font-bold text-emerald-300">FPO Dividend &amp; NPCI DBT Audit</div>
                            <button
                              type="button"
                              disabled={busyAction === 'dividend'}
                              onClick={handleDividendAudit}
                              className="w-full cursor-pointer rounded-xl bg-emerald-500 py-2 text-[11px] font-bold text-slate-950 hover:bg-emerald-400"
                            >
                              {busyAction === 'dividend' ? 'Auditing 280 Farmers...' : 'Execute Statutory Dividend Audit'}
                            </button>
                            {dividendAudit && (
                              <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/60 p-2.5 text-[10px] text-emerald-100">
                                <div className="font-bold text-white">{dividendAudit.fpoEntity}</div>
                                <div className="font-mono">
                                  {dividendAudit.dbtClearedCount}/{dividendAudit.activeMembers} Aadhaar-DBT Active · Avg ₹
                                  {dividendAudit.avgPayoutPerMemberInr.toLocaleString('en-IN')}/member
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {persona === 'fpo' && fpoTab === 'members' && (
                        <div className="space-y-2">
                          <div className="text-xs font-bold text-emerald-300">280 Enrolled Block Members</div>
                          {[
                            { name: 'R. Narasimha Rao', plot: '3.2 ac · Tomato + Solar', status: 'WHR Active' },
                            { name: 'K. Lakshmi Devi', plot: '2.4 ac · Red Chilli', status: 'Patta Verified' },
                            { name: 'P. Venkatesh', plot: '4.5 ac · Groundnut W2', status: 'B2B Collar ON' },
                          ].map((m) => (
                            <div key={m.name} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[10px]">
                              <div>
                                <div className="font-bold text-white">{m.name}</div>
                                <div className="text-slate-400">{m.plot}</div>
                              </div>
                              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[9px] text-emerald-300">
                                {m.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* ================= 3. B2B CORPORATE BUYER & SAAS OS ================= */}
                      {persona === 'b2b' && b2bTab === 'rfq' && (
                        <div className="space-y-3">
                          <div className="rounded-2xl border border-white/10 bg-white/5 p-3 space-y-2">
                            <div className="text-xs font-bold text-amber-300">Broadcast New Corporate Buyer RFQ</div>
                            <div className="grid grid-cols-3 gap-1.5">
                              <input
                                type="text"
                                value={newRfqBuyer}
                                onChange={(e) => setNewRfqBuyer(e.target.value)}
                                placeholder="Buyer"
                                className="col-span-3 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] text-white"
                              />
                              <input
                                type="number"
                                value={newRfqPrice}
                                onChange={(e) => setNewRfqPrice(e.target.value)}
                                placeholder="₹/q"
                                className="rounded-xl border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-[11px] text-white"
                              />
                              <input
                                type="number"
                                value={newRfqMt}
                                onChange={(e) => setNewRfqMt(e.target.value)}
                                placeholder="MT"
                                className="rounded-xl border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-[11px] text-white"
                              />
                              <button
                                type="button"
                                onClick={handleCreateRfq}
                                className="cursor-pointer rounded-xl bg-amber-400 px-2 py-1 text-[10px] font-bold text-slate-950 hover:bg-amber-300"
                              >
                                + Post RFQ
                              </button>
                            </div>
                          </div>

                          <div className="space-y-2">
                            {rfqs.map((r) => (
                              <div key={r.id} className="rounded-2xl border border-white/10 bg-white/5 p-3 text-[11px]">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-white">{r.buyer}</span>
                                  <span className="font-mono text-amber-300">₹{r.offerPerQ.toLocaleString('en-IN')}/q</span>
                                </div>
                                <div className="mt-0.5 text-[10px] text-slate-400">
                                  {r.crop} · Committed: <strong className="text-emerald-300">{r.committedQuintals} q</strong>
                                </div>
                                {r.assayed ? (
                                  <div className="mt-2 rounded-xl border border-emerald-400/40 bg-emerald-950/60 p-2 font-mono text-[10px] text-emerald-200">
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
                                    className="mt-2 w-full cursor-pointer rounded-xl bg-emerald-500 py-1.5 text-[10px] font-bold text-slate-950 hover:bg-emerald-400"
                                  >
                                    {busyAction === `assay-${r.id}`
                                      ? 'Issuing E-Way & QC...'
                                      : 'Assay QC + Issue E-Way + Pay T+0'}
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {persona === 'b2b' && b2bTab === 'trace' && (
                        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-3 text-[11px]">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-amber-300">APEDA &amp; GlobalG.A.P. QR Seal</span>
                            <QrCode className="h-5 w-5 text-emerald-300" />
                          </div>
                          <div className="rounded-xl bg-black/40 p-2.5 font-mono text-[10px] text-slate-300">
                            <div>Hub: {sharedPlot.hubName}</div>
                            <div>Pre-Dispatch Brix/Moisture QC: 1.8% defect (&lt;3% Grade-A)</div>
                            <div>Cold Seal: 12.5°C / 88% RH unbroken</div>
                          </div>
                        </div>
                      )}

                      {persona === 'b2b' && b2bTab === 'logistics' && (
                        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                          <div className="text-xs font-bold text-cyan-300">Hub-to-Factory Reefer Dispatch</div>
                          <button
                            type="button"
                            disabled={busyAction === 'truck'}
                            onClick={() => handleSharedTruck('b2b')}
                            className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-cyan-400 py-2 text-[11px] font-bold text-slate-950 hover:bg-cyan-300"
                          >
                            <Truck className="h-3.5 w-3.5" />
                            <span>Dispatch Buyer Milk-Run Truck</span>
                          </button>
                          {sharedTruckReceipt && (
                            <div className="rounded-xl bg-cyan-950/60 p-2.5 font-mono text-[10px] text-cyan-100">
                              {sharedTruckReceipt.truckId} · Load {sharedTruckReceipt.fillPct}% · Saved ₹{sharedTruckReceipt.savedInr}
                            </div>
                          )}
                        </div>
                      )}

                      {persona === 'b2b' && b2bTab === 'esg' && (
                        <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/5 p-3 text-[10px]">
                          <div className="flex items-center justify-between text-xs font-bold text-emerald-300">
                            <span>Scope 3 Carbon + Solar Ledger</span>
                            <ShieldCheck className="h-4 w-4" />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="rounded-xl bg-black/40 p-2">
                              <div className="text-slate-400">VERRA VM0042</div>
                              <div className="font-mono text-xs font-bold text-emerald-300">4.2 tCO₂e/ac</div>
                            </div>
                            <div className="rounded-xl bg-black/40 p-2">
                              <div className="text-slate-400">CLEAN SOLAR FEED</div>
                              <div className="font-mono text-xs font-bold text-amber-300">6 MW Agrivoltaic</div>
                            </div>
                          </div>
                        </div>
                      )}

                      {persona === 'b2b' && b2bTab === 'settlement' && (
                        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                          <div className="text-xs font-bold text-amber-300">Vertical SaaS + Embedded Fintech Take-Rate</div>
                          {underwriting ? (
                            <>
                              <div className="grid grid-cols-2 gap-2 text-[10px]">
                                <div className="rounded-xl bg-black/40 p-2">
                                  <div className="text-slate-400">PURE SAAS ARR</div>
                                  <div className="font-mono text-xs font-bold text-white">
                                    ₹{underwriting.saasArrInr.toLocaleString('en-IN')}
                                  </div>
                                </div>
                                <div className="rounded-xl bg-black/40 p-2">
                                  <div className="text-slate-400">FINTECH TAKE-RATE</div>
                                  <div className="font-mono text-xs font-bold text-emerald-300">
                                    ₹{underwriting.totalFintechTakeInr.toLocaleString('en-IN')}
                                  </div>
                                </div>
                                <div className="rounded-xl bg-black/40 p-2">
                                  <div className="text-slate-400">MULTIPLIER</div>
                                  <div className="font-mono text-sm font-bold text-amber-300">
                                    {underwriting.fintechMultiplier}x
                                  </div>
                                </div>
                                <div className="rounded-xl bg-black/40 p-2">
                                  <div className="text-slate-400">LTV : CAC</div>
                                  <div className="font-mono text-sm font-bold text-cyan-300">
                                    {underwriting.ltvToCacRatio}x ({underwriting.cacPaybackMonths}m)
                                  </div>
                                </div>
                              </div>
                              <div className="rounded-xl bg-black/40 p-2 font-mono text-[10px] text-slate-300">
                                Blended Take-Rate: <strong className="text-white">{underwriting.effectiveTakeRatePct}%</strong> (2.5% BNPL + 1.5% WHR + 1.4% Escrow)
                              </div>
                            </>
                          ) : (
                            <div className="text-[11px] text-slate-400">Computing live take-rate...</div>
                          )}
                        </div>
                      )}

                      {/* ================= POCKET INTERACTIVE SIMULATION LAB (ALL 3 PERSONAS) ================= */}
                      {((persona === 'farmer' && farmerTab === 'sim') ||
                        (persona === 'fpo' && fpoTab === 'sim') ||
                        (persona === 'b2b' && b2bTab === 'sim')) && (
                        <div className="space-y-2.5">
                          <div
                            className={`rounded-2xl p-3 border ${
                              persona === 'farmer'
                                ? 'border-emerald-200 bg-gradient-to-br from-emerald-50 to-white text-slate-900'
                                : 'border-emerald-500/30 bg-white/5 text-white'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span
                                className={`font-mono text-[10px] font-bold uppercase ${
                                  persona === 'farmer' ? 'text-[#0A3B1E]' : 'text-emerald-300'
                                }`}
                              >
                                Pocket Simulation Lab · Live APIs
                              </span>
                              <Link
                                href="/digital-twin"
                                className={`font-mono text-[9px] font-bold underline ${
                                  persona === 'farmer' ? 'text-sky-700' : 'text-amber-300'
                                }`}
                              >
                                Full 3D Twin →
                              </Link>
                            </div>
                            <div className="mt-2 grid grid-cols-4 gap-1 text-[9px] font-bold">
                              {(
                                [
                                  ['rl', 'RL Bot'],
                                  ['cold_drip', 'Cold/Drip'],
                                  ['soil_price', 'Soil/₹'],
                                  ['antiglut', 'Anti-Glut'],
                                ] as const
                              ).map(([k, lbl]) => (
                                <button
                                  key={k}
                                  type="button"
                                  onClick={() => setSimSubMode(k)}
                                  className={`cursor-pointer rounded-lg py-1 font-mono transition ${
                                    simSubMode === k
                                      ? persona === 'farmer'
                                        ? 'bg-[#0A3B1E] text-white'
                                        : 'bg-amber-400 text-slate-950'
                                      : persona === 'farmer'
                                        ? 'border border-slate-200 bg-white text-slate-700'
                                        : 'border border-white/10 bg-black/30 text-slate-300'
                                  }`}
                                >
                                  {lbl}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Pocket Sim Mode 1: OpenEnv RL AI Stepper */}
                          {simSubMode === 'rl' && (
                            <div
                              className={`space-y-2 rounded-2xl border p-3 ${
                                persona === 'farmer'
                                  ? 'border-slate-200 bg-white text-slate-900'
                                  : 'border-white/10 bg-white/5 text-white'
                              }`}
                            >
                              <div className="flex items-center justify-between text-[10px]">
                                <span className="font-bold">
                                  OpenEnv RL · Step {pocketRlEnv.observation.step}/12 ({pocketRlEnv.observation.phenophase})
                                </span>
                                <span className="font-mono font-bold text-emerald-600">
                                  R={pocketRlEnv.cumulativeReward}
                                </span>
                              </div>
                              <div className="grid grid-cols-4 gap-1.5 text-center font-mono text-[9.5px]">
                                <div className={`rounded-lg p-1.5 ${persona === 'farmer' ? 'bg-sky-50 text-sky-900' : 'bg-black/35 text-sky-300'}`}>
                                  <div className="text-[8px] opacity-70">H₂O</div>
                                  <div className="font-bold">{pocketRlEnv.observation.soilMoisturePct}%</div>
                                </div>
                                <div className={`rounded-lg p-1.5 ${persona === 'farmer' ? 'bg-emerald-50 text-emerald-900' : 'bg-black/35 text-emerald-300'}`}>
                                  <div className="text-[8px] opacity-70">NDVI</div>
                                  <div className="font-bold">{pocketRlEnv.observation.canopyNdvi}</div>
                                </div>
                                <div className={`rounded-lg p-1.5 ${persona === 'farmer' ? 'bg-amber-50 text-amber-900' : 'bg-black/35 text-amber-300'}`}>
                                  <div className="text-[8px] opacity-70">Pest</div>
                                  <div className="font-bold">{pocketRlEnv.observation.pestPressureIdx}</div>
                                </div>
                                <div className={`rounded-lg p-1.5 ${persona === 'farmer' ? 'bg-slate-100 text-slate-900' : 'bg-black/35 text-white'}`}>
                                  <div className="text-[8px] opacity-70">Net ₹</div>
                                  <div className="font-bold">
                                    {Math.round((pocketRlEnv.cumulativeRevenueInr - pocketRlEnv.cumulativeSpentInr) / 1000)}k
                                  </div>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-1.5">
                                <button
                                  type="button"
                                  disabled={busyAction !== null}
                                  onClick={() => void handlePocketRlStep(false)}
                                  className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#0A3B1E] px-2.5 py-2 text-[10px] font-bold text-white hover:bg-[#082d17] disabled:opacity-60"
                                >
                                  <StepForward className="h-3 w-3" />
                                  <span>{pocketRlEnv.terminated ? 'Replay AI Step' : 'Groq AI Step'}</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={busyAction !== null}
                                  onClick={() => void handlePocketRlReset()}
                                  className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border px-2.5 py-2 text-[10px] font-bold ${
                                    persona === 'farmer'
                                      ? 'border-slate-200 bg-slate-50 text-slate-800'
                                      : 'border-white/15 bg-white/10 text-white'
                                  }`}
                                >
                                  <RotateCcw className="h-3 w-3" />
                                  <span>Reset Season</span>
                                </button>
                              </div>
                              {pocketRlNote && (
                                <div
                                  className={`rounded-xl p-2 text-[10px] leading-snug ${
                                    persona === 'farmer' ? 'bg-sky-50 text-sky-950' : 'bg-sky-950/50 text-sky-100'
                                  }`}
                                >
                                  {pocketRlNote}
                                </div>
                              )}
                            </div>
                          )}

                          {/* Pocket Sim Mode 2: Solar Cold-Room Thermal & Borewell Hydraulics */}
                          {simSubMode === 'cold_drip' && (
                            <div
                              className={`space-y-2 rounded-2xl border p-3 text-[10px] ${
                                persona === 'farmer'
                                  ? 'border-slate-200 bg-white text-slate-900'
                                  : 'border-white/10 bg-white/5 text-white'
                              }`}
                            >
                              <div className="flex items-center justify-between font-bold">
                                <span className="inline-flex items-center gap-1">
                                  <Snowflake className="h-3 w-3 text-sky-500" /> Solar Cold Thermal + TDH Pump
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void runLiveSimApiProbe(
                                      'simulate_cold_chain_thermal',
                                      { crop: sharedPlot.crop, lotQuintals: simBatchQtl },
                                      'COLD-SIM'
                                    )
                                  }
                                  className="cursor-pointer rounded bg-sky-600 px-2 py-0.5 font-mono text-[9px] text-white"
                                >
                                  Sync API
                                </button>
                              </div>
                              <label className="block">
                                <div className="flex justify-between font-mono text-[9.5px]">
                                  <span>Cold Batch: {simBatchQtl}q</span>
                                  <span>Borewell Depth: {simBorewellM}m</span>
                                </div>
                                <div className="mt-1 grid grid-cols-2 gap-2">
                                  <input
                                    type="range"
                                    min={20}
                                    max={200}
                                    step={10}
                                    value={simBatchQtl}
                                    onChange={(e) => setSimBatchQtl(Number(e.target.value))}
                                    className="w-full accent-sky-600"
                                  />
                                  <input
                                    type="range"
                                    min={10}
                                    max={100}
                                    step={4}
                                    value={simBorewellM}
                                    onChange={(e) => setSimBorewellM(Number(e.target.value))}
                                    className="w-full accent-emerald-600"
                                  />
                                </div>
                              </label>
                              <div className="grid grid-cols-2 gap-1.5 font-mono">
                                <div className={`rounded-lg p-2 ${persona === 'farmer' ? 'bg-sky-50 text-sky-950' : 'bg-black/35'}`}>
                                  <div className="text-[8.5px] opacity-75">COLD PULLDOWN</div>
                                  <div className="text-xs font-bold">{pocketColdSim.pulldownHours}h · {pocketColdSim.pcmHoldoverHours}h PCM</div>
                                  <div className="text-[8.5px]">{pocketColdSim.shelfLifeMultiplier}x Q10 ({pocketColdSim.ambientSpoilagePct}%→{pocketColdSim.coldRoomSpoilagePct}%)</div>
                                </div>
                                <div className={`rounded-lg p-2 ${persona === 'farmer' ? 'bg-emerald-50 text-emerald-950' : 'bg-black/35'}`}>
                                  <div className="text-[8.5px] opacity-75">SOLAR DRIP PUMP</div>
                                  <div className="text-xs font-bold">{pocketDripSim.recommendedSolarPumpHp}HP · {pocketDripSim.recommendedPvKwp}kWp</div>
                                  <div className="text-[8.5px]">TDH {pocketDripSim.totalDynamicHeadM}m · EU {pocketDripSim.emissionUniformityPct}%</div>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Pocket Sim Mode 3: Bio-Soil Carbon + 30d Mandi Frontier */}
                          {simSubMode === 'soil_price' && (
                            <div
                              className={`space-y-2 rounded-2xl border p-3 text-[10px] ${
                                persona === 'farmer'
                                  ? 'border-slate-200 bg-white text-slate-900'
                                  : 'border-white/10 bg-white/5 text-white'
                              }`}
                            >
                              <div className="flex items-center justify-between font-bold">
                                <span className="inline-flex items-center gap-1">
                                  <Gauge className="h-3 w-3 text-emerald-500" /> Soil OC + 30d Mandi MC
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void runLiveSimApiProbe(
                                      'simulate_mandi_arbitrage_monte_carlo',
                                      { crop: sharedPlot.crop, spotPricePerQ: sharedPlot.modalPricePerQ, volatilityPct: simVolatilityPct },
                                      'MANDI-MC'
                                    )
                                  }
                                  className="cursor-pointer rounded bg-[#0A3B1E] px-2 py-0.5 font-mono text-[9px] text-white"
                                >
                                  Sync API
                                </button>
                              </div>
                              <div className="grid grid-cols-2 gap-2 font-mono text-[9px]">
                                <label>
                                  <span>Bio-NPK: {simBioNpkPct}%</span>
                                  <input
                                    type="range"
                                    min={20}
                                    max={100}
                                    step={5}
                                    value={simBioNpkPct}
                                    onChange={(e) => setSimBioNpkPct(Number(e.target.value))}
                                    className="mt-1 w-full accent-emerald-600"
                                  />
                                </label>
                                <label>
                                  <span>Volatility: {simVolatilityPct}%</span>
                                  <input
                                    type="range"
                                    min={8}
                                    max={55}
                                    step={2}
                                    value={simVolatilityPct}
                                    onChange={(e) => setSimVolatilityPct(Number(e.target.value))}
                                    className="mt-1 w-full accent-amber-600"
                                  />
                                </label>
                              </div>
                              <div className="grid grid-cols-2 gap-1.5 font-mono">
                                <div className={`rounded-lg p-2 ${persona === 'farmer' ? 'bg-emerald-50 text-emerald-950' : 'bg-black/35'}`}>
                                  <div className="text-[8.5px] opacity-75">4-YR BIO SOIL + CARBON</div>
                                  <div className="text-xs font-bold">{pocketSoilSim.initialSocPct}%→{pocketSoilSim.targetSocYr4Pct}% OC</div>
                                  <div className="text-[8.5px]">P50 {pocketCarbonSim.p50NetTco2Yr}t/yr · {pocketRupeeSim.traditionalFarmerSharePct}%→{pocketRupeeSim.riceFarmerSharePct}% ₹ share</div>
                                </div>
                                <div className={`rounded-lg p-2 ${persona === 'farmer' ? 'bg-amber-50 text-amber-950' : 'bg-black/35'}`}>
                                  <div className="text-[8.5px] opacity-75">BEST COLD EXIT (D{pocketMandiSim.optimalHoldDay})</div>
                                  <div className="text-xs font-bold">₹{pocketMandiSim.expectedBestColdHoldNetInr.toLocaleString('en-IN')}</div>
                                  <div className="text-[8.5px]">Collar ₹{pocketMandiSim.collarProtectedNetInr.toLocaleString('en-IN')}</div>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Pocket Sim Mode 4: Neighbor Anti-Glut Game Theory */}
                          {simSubMode === 'antiglut' && (
                            <div
                              className={`space-y-2 rounded-2xl border p-3 text-[10px] ${
                                persona === 'farmer'
                                  ? 'border-slate-200 bg-white text-slate-900'
                                  : 'border-white/10 bg-white/5 text-white'
                              }`}
                            >
                              <div className="flex items-center justify-between font-bold">
                                <span className="inline-flex items-center gap-1">
                                  <Scale className="h-3 w-3 text-amber-500" /> Stackelberg Anti-Glut Shield
                                </span>
                                <span className="font-mono text-emerald-600">{simCrowdPct}% Herd</span>
                              </div>
                              <input
                                type="range"
                                min={25}
                                max={95}
                                step={5}
                                value={simCrowdPct}
                                onChange={(e) => setSimCrowdPct(Number(e.target.value))}
                                className="w-full accent-amber-500"
                              />
                              <div className="grid grid-cols-2 gap-1.5 font-mono">
                                <div className={`rounded-lg p-2 ${persona === 'farmer' ? 'bg-rose-50 text-rose-900' : 'bg-black/35 text-rose-300'}`}>
                                  <div className="text-[8.5px] opacity-75">NAIVE HERD PRICE</div>
                                  <div className="text-xs font-bold">₹{(pocketGameSim.crops.find((r) => r.cropId === 'tomato') ?? pocketGameSim.crops[0])?.naiveExpectedPriceInrQtl ?? 1100}/q</div>
                                </div>
                                <div className={`rounded-lg p-2 ${persona === 'farmer' ? 'bg-emerald-50 text-emerald-950' : 'bg-black/35 text-emerald-300'}`}>
                                  <div className="text-[8.5px] opacity-75">RICE STACKELBERG</div>
                                  <div className="text-xs font-bold">₹{(pocketGameSim.crops.find((r) => r.cropId === 'tomato') ?? pocketGameSim.crops[0])?.stackelbergExpectedPriceInrQtl ?? 1850}/q (+{pocketGameSim.summary.antiGlutUpliftPct}%)</div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Frosted iOS Bottom Navigation Dock + Home Bar */}
                    <div
                      className={`border-t px-1 pt-1.5 pb-2 backdrop-blur-xl ${
                        persona === 'farmer'
                          ? 'border-slate-200/90 bg-white/90 text-slate-500'
                          : 'border-white/10 bg-black/75 text-slate-400'
                      }`}
                    >
                      <nav aria-label="iPhone App Navigation" className="grid grid-cols-6">
                        {persona === 'farmer' &&
                          (
                            [
                              { id: 'home', label: appCopy.farmerTabs.home, icon: Sprout },
                              { id: 'scan', label: appCopy.farmerTabs.scan, icon: ScanLine },
                              { id: 'khata', label: appCopy.farmerTabs.khata, icon: BookOpen },
                              { id: 'finance', label: appCopy.farmerTabs.finance, icon: Landmark },
                              { id: 'services', label: appCopy.farmerTabs.services, icon: ShoppingBag },
                              { id: 'sim', label: 'Sim Lab', icon: FlaskConical },
                            ] as const
                          ).map((tab) => {
                            const Icon = tab.icon;
                            const active = farmerTab === tab.id;
                            return (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() => setFarmerTab(tab.id)}
                                className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-xl py-1 text-[8.5px] font-semibold ${
                                  active ? 'text-[#0A3B1E]' : 'hover:text-slate-900'
                                }`}
                              >
                                <Icon className={`h-3.5 w-3.5 ${active ? 'scale-110' : ''}`} />
                                <span>{tab.label}</span>
                              </button>
                            );
                          })}

                        {persona === 'fpo' &&
                          (
                            [
                              { id: 'sowing', label: 'Anti-Glut', icon: Scale },
                              { id: 'pool', label: 'Bulk Pool', icon: Package },
                              { id: 'fleet', label: 'Reefer', icon: Truck },
                              { id: 'dividend', label: 'DBT Audit', icon: ShieldCheck },
                              { id: 'members', label: '280 Farms', icon: Users },
                              { id: 'sim', label: 'Sim Lab', icon: FlaskConical },
                            ] as const
                          ).map((tab) => {
                            const Icon = tab.icon;
                            const active = fpoTab === tab.id;
                            return (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() => setFpoTab(tab.id)}
                                className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-xl py-1 text-[8.5px] font-semibold ${
                                  active ? 'text-emerald-300' : 'hover:text-white'
                                }`}
                              >
                                <Icon className={`h-3.5 w-3.5 ${active ? 'scale-110' : ''}`} />
                                <span>{tab.label}</span>
                              </button>
                            );
                          })}

                        {persona === 'b2b' &&
                          (
                            [
                              { id: 'rfq', label: 'RFQ Desk', icon: ShoppingBag },
                              { id: 'trace', label: 'QR Seal', icon: QrCode },
                              { id: 'logistics', label: 'Trucks', icon: Truck },
                              { id: 'esg', label: 'Scope 3', icon: ShieldCheck },
                              { id: 'settlement', label: 'Take-Rate', icon: Coins },
                              { id: 'sim', label: 'Sim Lab', icon: FlaskConical },
                            ] as const
                          ).map((tab) => {
                            const Icon = tab.icon;
                            const active = b2bTab === tab.id;
                            return (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() => setB2bTab(tab.id)}
                                className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-xl py-1 text-[8.5px] font-semibold ${
                                  active ? 'text-amber-300' : 'hover:text-white'
                                }`}
                              >
                                <Icon className={`h-3.5 w-3.5 ${active ? 'scale-110' : ''}`} />
                                <span>{tab.label}</span>
                              </button>
                            );
                          })}
                      </nav>

                      {/* Classic iPhone Home Indicator Bar */}
                      <div
                        aria-hidden="true"
                        className={`mx-auto mt-1.5 h-[4px] w-28 rounded-full ${
                          persona === 'farmer' ? 'bg-slate-900/80' : 'bg-white/75'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Live Counterparty Sync + API Execution Log */}
          <div className={appLayoutMode === 'field' ? 'hidden' : 'space-y-4 lg:col-span-7'}>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <Activity className="h-4 w-4 text-emerald-700" />
                  <span>Live 3-Way Counterparty Sync (Farmer ↔ FPO ↔ B2B)</span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-800">
                  <Radio className="h-2.5 w-2.5 text-emerald-600 animate-pulse" />
                  Live OS State
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
                  <div className="font-mono text-[10px] uppercase text-emerald-800">Farmer Pocket</div>
                  <div className="mt-1 font-mono text-lg font-bold text-slate-950">
                    ₹{(khataSummary.net + totalClearedPayoutInr).toLocaleString('en-IN')}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-600">Net Khata + T+0 Escrows</div>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3">
                  <div className="font-mono text-[10px] uppercase text-amber-900">B2B Supply Queue</div>
                  <div className="mt-1 font-mono text-lg font-bold text-slate-950">
                    {rfqs.reduce((a, r) => a + r.committedQuintals, 0)} q
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-600">
                    Across {rfqs.length} live RFQs ({rfqs.filter((r) => r.assayed).length} assayed)
                  </div>
                </div>
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3">
                  <div className="font-mono text-[10px] uppercase text-indigo-900">B2B Take-Rate</div>
                  <div className="mt-1 font-mono text-lg font-bold text-slate-950">
                    {underwriting ? `${underwriting.fintechMultiplier}x` : '4.05x'}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-600">SaaS + BNPL + WHR + Escrow</div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
                <Link
                  href="/#platform"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-800 hover:bg-slate-100"
                >
                  <Sprout className="h-3.5 w-3.5 text-emerald-700" />
                  <span>Full 27-Workspace Farmer OS</span>
                </Link>
                <Link
                  href="/investors#game-theory"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-800 hover:bg-slate-100"
                >
                  <Scale className="h-3.5 w-3.5 text-amber-600" />
                  <span>Anti-Glut Game Theory Sim</span>
                </Link>
                <Link
                  href="/mcp"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-800 hover:bg-slate-100"
                >
                  <Cpu className="h-3.5 w-3.5 text-indigo-700" />
                  <span>70-Tool RICE MCP</span>
                </Link>
                <Link
                  href="/mcp?tab=living-labs"
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 font-bold text-amber-950 hover:bg-amber-100"
                >
                  <Landmark className="h-3.5 w-3.5 text-amber-700" />
                  <span>AP Living Labs (28)</span>
                </Link>
                <Link
                  href="/digital-twin"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-800 hover:bg-slate-100"
                >
                  <Layers className="h-3.5 w-3.5 text-sky-700" />
                  <span>Digital Twin</span>
                </Link>
              </div>
            </div>

            {/* Live Receipt & API Execution Log */}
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

              <div className="mt-3 max-h-[300px] space-y-2 overflow-y-auto pr-1 font-mono text-[11px]">
                {telemetryFeed.length === 0 ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-center text-slate-400">
                    Tap inside the iPhone or click any step above to verify live API calls and generated E-Way / e-NWR / FCO receipts.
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
                                : ev.persona === 'fpo'
                                  ? 'bg-cyan-500/20 text-cyan-300'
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

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <Sprout className="h-4 w-4 text-emerald-700" />
                  <span>Full Farmer + FPO Retention Wedge</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Farmers get Leaf AI, Voice Khata, Tank-Mix, WHR 70% &amp; PM-KUSUM solar in one app; FPOs get bulk urea rebates &amp; automated NPCI DBT audits.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <Building2 className="h-4 w-4 text-amber-600" />
                  <span>B2B &amp; Embedded Fintech Flywheel</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Corporate buyers issue RFQs straight onto farmer phones, clear lots via pre-dispatch QC &amp; E-Way Bills, and unlock a 4.05x SaaS+Fintech multiplier.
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
