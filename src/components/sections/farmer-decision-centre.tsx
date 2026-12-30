'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
  Compass,
  Droplets,
  CloudRain,
  Sprout,
  TrendingUp,
  ShieldCheck,
  GitBranch,
  ArrowRight,
  RefreshCw,
  Volume2,
  Square,
  Copy,
  Download,
  CheckCircle2,
  MapPin,
  Warehouse,
  Bug,
  Sparkles,
  FlaskConical,
  Cpu,
  Mic,
  X,
} from 'lucide-react';
import { useRiceOs, ALL_PLOT_HUBS } from '@/context/rice-os-context';
import { ExplainPopover } from '@/components/ui/explain-popover';
import { FormattedAiMarkdown } from '@/components/ui/formatted-ai-markdown';
import { useToast } from '@/hooks/use-toast';
import { useSovereignVoice } from '@/hooks/use-sovereign-voice';

interface SpraySlot {
  time: string;
  tempC: number;
  humidityPct: number;
  rainProbPct: number;
  windKmh: number;
  status: 'optimal' | 'caution' | 'avoid';
  reason: string;
}

interface MandiCandidate {
  market: string;
  state: string;
  commodity: string;
  modalPerQ: number;
  netInHandPerQ: number;
  signal: string;
}

interface OpenEnvAdvice {
  action: {
    irrigation: string;
    nutrient: string;
    pestControl: string;
    market: string;
  };
  rationale: string;
  modelUsed: string;
}

export default function FarmerDecisionCentre({
  onNavigateTab,
}: {
  onNavigateTab?: (tabId: string) => void;
}) {
  const { lang, activePlot, selectHubById, updatePlotFields, telemetry, syncLivePlotTelemetry, derived } =
    useRiceOs();
  const isTe = lang === 'te';
  const { toast } = useToast();

  const [spraySlots, setSpraySlots] = useState<SpraySlot[]>([]);
  const [spraySource, setSpraySource] = useState<string>('Open-Meteo');
  const [topMandi, setTopMandi] = useState<MandiCandidate | null>(null);
  const [mandiSource, setMandiSource] = useState<string>('AGMARKNET');
  const [rlAdvice, setRlAdvice] = useState<OpenEnvAdvice | null>(null);
  const [scanningAll, setScanningAll] = useState<boolean>(false);
  const [speaking, setSpeaking] = useState<boolean>(false);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [cropDraft, setCropDraft] = useState<string>(activePlot.crop);
  const [sovereignBrief, setSovereignBrief] = useState<{
    text: string;
    model: string;
    latencyMs: number;
  } | null>(null);
  const [sovereignLoading, setSovereignLoading] = useState<boolean>(false);
  const [apWaterAlert, setApWaterAlert] = useState<{
    chemicalSafety: string;
    groundwaterStage: string;
    recommendedCropCapPct: number;
  } | null>(null);
  const {
    recording: voiceRecording,
    processing: voiceProcessing,
    error: voiceError,
    lastResult: voiceResult,
    startVoiceQuery,
    clearVoiceResult,
  } = useSovereignVoice();

  useEffect(() => {
    setCropDraft(activePlot.crop);
  }, [activePlot.crop]);

  // Fetch live spray slots & best mandi match whenever plot changes
  const fetchLiveSignals = useCallback(async () => {
    try {
      const [sprayRes, mandiRes, apRes] = await Promise.all([
        fetch(`/api/spray-window?lat=${activePlot.lat}&lon=${activePlot.lon}`),
        fetch('/api/india-mandi'),
        fetch(
          `/api/ap-living-labs?lat=${encodeURIComponent(activePlot.lat)}&lon=${encodeURIComponent(activePlot.lon)}&hub=${encodeURIComponent(activePlot.hubName)}&crop=${encodeURIComponent(activePlot.crop)}&acres=${encodeURIComponent(activePlot.acres)}`
        ),
      ]);

      if (apRes.ok) {
        const apJson = await apRes.json();
        const gw = apJson?.snapshot?.waterAndGw?.openGroundwaterSummary;
        const rws = apJson?.snapshot?.waterAndGw?.rwsOneChemicalSummary;
        const cr = apJson?.snapshot?.cleanRoom?.aggregatedOutput;
        if (gw?.stressCategory && rws?.waterPh) {
          setApWaterAlert({
            chemicalSafety: `Water pH ${rws.waterPh} · TDS ${rws.tdsPpm} ppm (Scaling: ${rws.dripScalingRisk})`,
            groundwaterStage: `${gw.stressCategory} (${gw.estimatedWaterTableDepthM}m)`,
            recommendedCropCapPct: Number(cr?.approvedWaterSafeCeilingAcres ?? activePlot.acres),
          });
        }
      }

      if (sprayRes.ok) {
        const sData = await sprayRes.json();
        if (Array.isArray(sData.slots)) {
          setSpraySlots(sData.slots);
          setSpraySource(sData.source || 'Open-Meteo Hourly');
        }
      }

      if (mandiRes.ok) {
        const mData = await mandiRes.json();
        setMandiSource(mData.source || 'AGMARKNET');
        const records: MandiCandidate[] = Array.isArray(mData.mandis)
          ? mData.mandis
          : Array.isArray(mData.items)
          ? mData.items
          : Array.isArray(mData.records)
          ? mData.records
          : [];
        if (records.length > 0) {
          const cropWord = (activePlot.crop || '').toLowerCase().split('(')[0].trim();
          const matching = records.filter((r) =>
            (r.commodity || '').toLowerCase().includes(cropWord)
          );
          const pool = matching.length > 0 ? matching : records;
          const sorted = [...pool].sort((a, b) => (b.netInHandPerQ || 0) - (a.netInHandPerQ || 0));
          setTopMandi(sorted[0] || null);
        }
      }
    } catch {
      // Keep baseline synthesized signals on offline connections
    }
  }, [activePlot.lat, activePlot.lon, activePlot.crop]);

  useEffect(() => {
    void fetchLiveSignals();
  }, [fetchLiveSignals]);

  // End-to-End Full Scan: sync live Soil + Weather + Spray + Mandi + OpenEnv RL Optimal Policy
  const runEndToEndDecisionScan = async () => {
    setScanningAll(true);
    try {
      await Promise.all([syncLivePlotTelemetry(), fetchLiveSignals()]);

      // Ask OpenEnv farm simulator for optimal action on current farm conditions
      const resetRes = await fetch('/api/openenv/farm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          op: 'reset',
          crop: activePlot.crop,
          acres: activePlot.acres,
          soilPh: activePlot.soilPh,
          modalPricePerQ: activePlot.modalPricePerQ,
          regime: activePlot.rain5dMm < 6 ? 'drought' : activePlot.rain5dMm > 45 ? 'blight_wave' : 'stochastic',
        }),
      });
      if (resetRes.ok) {
        const resetData = await resetRes.json();
        if (resetData?.state) {
          const aiRes = await fetch('/api/openenv/farm', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              op: 'ai_step',
              state: resetData.state,
              lang,
            }),
          });
          if (aiRes.ok) {
            const aiData = await aiRes.json();
            if (aiData?.action) {
              setRlAdvice({
                action: aiData.action,
                rationale: aiData.rationale || 'OpenEnv RL optimal daily control policy computed.',
                modelUsed: aiData.modelUsed || 's4ag-heuristic-policy',
              });
            }
          }
        }
      }
      toast({
        title: isTe ? 'అన్ని మాడ్యూల్స్ సమగ్రంగా నవీకరించబడ్డాయి' : 'End-to-End Decision Matrix Synced',
        description: isTe
          ? `${activePlot.hubName} · ${activePlot.crop} (${activePlot.acres} ఎకరాలు)`
          : `${activePlot.hubName} · ${activePlot.crop} (${activePlot.acres} ac) synced with live APIs & RL twin.`,
      });
    } finally {
      setScanningAll(false);
    }
  };

  // Unified Agronomic + Financial Decision Synthesis
  const decisions = useMemo(() => {
    const acres = activePlot.acres;
    const soilPh = activePlot.soilPh;
    const moist = telemetry.soilMoisturePct;
    const et0 = activePlot.et0MmDay;
    const rain5d = activePlot.rain5dMm;

    // 1. Irrigation Decision
    const urgentWater = moist < 22 || (et0 >= 4.2 && rain5d < 8);
    const pumpHours = +(derived.dailyDripLiters / 12000).toFixed(1); // ~12k L/hr typical 3HP solar drip discharge
    const irrigationVerdict = urgentWater
      ? isTe
        ? `${derived.dailyDripLiters.toLocaleString('en-IN')} L డ్రిప్ ఇవ్వండి (${pumpHours} గం)`
        : `Irrigate ${derived.dailyDripLiters.toLocaleString('en-IN')} L today (~${pumpHours}h drip)`
      : isTe
      ? `నేల తేమ బాగుంది (${moist}%) · తక్కువ పల్స్ చాలు`
      : `Moisture adequate (${moist}%) · Run maintenance pulse`;

    // 2. Spray & Leaf Protection Decision
    const nextSlot = spraySlots[0];
    const bestSlot = spraySlots.find((s) => s.status === 'optimal');
    const spraySafeNow = nextSlot ? nextSlot.status === 'optimal' : telemetry.humidityPct < 82;
    const blightRiskHigh = telemetry.humidityPct >= 75 || rain5d >= 25;
    const neemDosageMl = Math.round(acres * 400);
    const trichodermaKg = +(acres * 2).toFixed(1);
    const sprayVerdict = spraySafeNow
      ? blightRiskHigh
        ? isTe
          ? `ఇప్పుడే బయో-స్ప్రే చేయండి (${neemDosageMl} ml వేప/ట్రైకోడెర్మా)`
          : `Spray window CLEAR · Prevent blight with ${neemDosageMl} ml Azadirachtin`
        : isTe
        ? `స్ప్రే సురక్షితం · ${neemDosageMl} ml వేప నిరోధక స్ప్రే`
        : `Spray window CLEAR · Low risk, optional ${neemDosageMl} ml neem guard`
      : isTe
      ? `ఇప్పుడు స్ప్రే వద్దు! ఉత్తమ సమయం: ${bestSlot?.time ?? 'ఉదయం 06:00'}`
      : `HOLD SPRAY (${nextSlot?.reason ?? 'Wind/rain drift'}) · Best slot ${bestSlot?.time ?? '06:00'}`;

    // 3. Soil & Nutrient Decision
    const isAcidic = soilPh < 6.1;
    const isAlkaline = soilPh > 7.6;
    const soilVerdict = isAcidic
      ? isTe
        ? `ఆమ్ల మట్టి (pH ${soilPh}) · ${Math.round(acres * 150)} kg సున్నం + జీవామృతం`
        : `Acidic (pH ${soilPh}) · Apply ${Math.round(acres * 150)} kg ag-lime + Jeevamrutham`
      : isAlkaline
      ? isTe
        ? `క్షార మట్టి (pH ${soilPh}) · ${Math.round(acres * 200)} kg జిప్సం + సేంద్రీయ ఎరువు`
        : `Alkaline (pH ${soilPh}) · Apply ${Math.round(acres * 200)} kg gypsum + bio-compost`
      : isTe
      ? `సరైన మట్టి pH (${soilPh}) · ${trichodermaKg} kg ట్రైకోడెర్మా బయో-బూస్ట్`
      : `Balanced pH (${soilPh}) · Boost root microbiome with ${trichodermaKg} kg Trichoderma`;

    // 4. Market, Cold-Storage & WHR Decision
    const localNetPerQ = Math.round(activePlot.modalPricePerQ - 110);
    const targetNetPerQ = topMandi?.netInHandPerQ ? Math.round(topMandi.netInHandPerQ) : Math.round(localNetPerQ * 1.15);
    const coldHoldGain = Math.round(derived.coldBufferQuintals * activePlot.modalPricePerQ * 0.18);
    const shouldColdStore = targetNetPerQ - localNetPerQ < 350;
    const marketVerdict = shouldColdStore
      ? isTe
        ? `${derived.coldBufferQuintals} క్వింటాళ్లు కోల్డ్ స్టోర్ చేసి ₹${derived.whrUnlockedInr.toLocaleString('en-IN')} WHR పొందండి`
        : `Cold-store ${derived.coldBufferQuintals} q -> Unlock ₹${derived.whrUnlockedInr.toLocaleString('en-IN')} WHR (70%)`
      : isTe
      ? `${topMandi?.market ?? activePlot.mandiName} లో అమ్మండి (నికర ₹${targetNetPerQ}/q)`
      : `Dispatch to ${topMandi?.market ?? activePlot.mandiName} · Net ₹${targetNetPerQ.toLocaleString('en-IN')}/q`;

    // 5. Composite Readiness Score (0-100)
    let score = 78;
    if (urgentWater) score -= 7;
    if (!spraySafeNow) score -= 6;
    if (isAcidic || isAlkaline) score -= 8;
    if (blightRiskHigh) score -= 6;
    if (rlAdvice) score += 6;
    score = Math.max(48, Math.min(98, score));

    const urgentHeadline = urgentWater
      ? isTe
        ? `తక్షణం ${derived.dailyDripLiters.toLocaleString('en-IN')} L డ్రిప్ నీరు ఇవ్వండి (${activePlot.acres} ఎకరాలకు)`
        : `Priority Action: Run ${derived.dailyDripLiters.toLocaleString('en-IN')} L Drip Pulse on ${activePlot.acres} ac ${activePlot.crop}`
      : !spraySafeNow
      ? isTe
        ? `స్ప్రే నిలిపివేయండి · ${bestSlot?.time ?? 'ఉదయం 06:00'} వరకు వేచి ఉండండి`
        : `Priority Action: Pause Chemical/Bio Spray until ${bestSlot?.time ?? '06:00'} Calm Window`
      : isTe
      ? `గరిష్ట లాభం: ${derived.coldBufferQuintals}q కోల్డ్-స్టోర్ + WHR (₹${derived.whrUnlockedInr.toLocaleString('en-IN')}) లేదా ${topMandi?.market ?? activePlot.mandiName}`
      : `Priority Action: Protect Grade-A harvest & route ${derived.coldBufferQuintals}q to Cold-WHR or ${topMandi?.market ?? activePlot.mandiName}`;

    return {
      score,
      urgentWater,
      spraySafeNow,
      blightRiskHigh,
      pumpHours,
      irrigationVerdict,
      sprayVerdict,
      soilVerdict,
      marketVerdict,
      localNetPerQ,
      targetNetPerQ,
      coldHoldGain,
      urgentHeadline,
      checklist: [
        { id: 'irrigate', label: irrigationVerdict, targetTab: 'inputs-plotter' },
        { id: 'spray', label: sprayVerdict, targetTab: 'ops' },
        { id: 'soil', label: soilVerdict, targetTab: 'agronomy' },
        { id: 'market', label: marketVerdict, targetTab: 'mandi' },
      ],
    };
  }, [activePlot, telemetry, derived, spraySlots, topMandi, rlAdvice, isTe]);

  const buildPlainSummary = () => {
    return [
      `RICE BHARAT — FARMER END-TO-END DECISION BRIEF`,
      `Plot: ${activePlot.hubName}, ${activePlot.state} | ${activePlot.acres} acres | ${activePlot.crop}`,
      `Score: ${decisions.score}/100 | Weather: ${telemetry.temperatureC}C, RH ${telemetry.humidityPct}%, Soil Moisture ${telemetry.soilMoisturePct}%`,
      `1. IRRIGATION: ${decisions.irrigationVerdict}`,
      `2. SPRAY & PEST: ${decisions.sprayVerdict}`,
      `3. SOIL & NPK: ${decisions.soilVerdict}`,
      `4. MANDI & WHR: ${decisions.marketVerdict}`,
      `5. CARBON MRV: +Rs ${derived.carbonAnnualInr.toLocaleString('en-IN')}/yr potential`,
    ].join('\n');
  };

  const handleSpeakSummary = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      toast({
        title: 'Audio Not Supported',
        description: 'Your browser does not support built-in voice synthesis.',
      });
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const text = isTe
      ? `${activePlot.hubName} లోని ${activePlot.acres} ఎకరాల ${activePlot.crop} పొలం సమాచారం. నీటి నిర్ణయం: ${decisions.irrigationVerdict}. స్ప్రే నిర్ణయం: ${decisions.sprayVerdict}. మండి నిర్ణయం: ${decisions.marketVerdict}.`
      : `Farm Decision Brief for ${activePlot.acres} acres of ${activePlot.crop} at ${activePlot.hubName}. Water: ${decisions.irrigationVerdict}. Spray: ${decisions.sprayVerdict}. Soil: ${decisions.soilVerdict}. Market: ${decisions.marketVerdict}.`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = isTe ? 'te-IN' : 'en-IN';
    utter.rate = 0.96;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const handleGenerateSovereignBrief = async () => {
    setSovereignLoading(true);
    try {
      const preferredModel = lang === 'en' ? 'google/gemma-4-31B-it' : 'sarvam-30b';
      const langLabel =
        lang === 'te' ? 'Telugu' : lang === 'hi' ? 'Hindi' : lang === 'ta' ? 'Tamil' : lang === 'kn' ? 'Kannada' : 'English';

      const res = await fetch('/api/ap-living-labs/inference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: preferredModel,
          systemPrompt: `You are RICE AP Sovereign Field Agronomist running on ${preferredModel}. Write strictly in ${langLabel}. Output a crisp 4-bullet 48-hour field execution plan (Irrigation, Spray/Pest, Soil/NPK, Mandi/WHR). Be direct, concise, numeric, zero fluff.`,
          prompt: `Plot: ${activePlot.hubName} (${activePlot.state}), Crop: ${activePlot.crop}, Area: ${activePlot.acres} acres, Soil pH: ${activePlot.soilPh}, Weather: ${telemetry.temperatureC}C, RH ${telemetry.humidityPct}%, Soil Moisture ${telemetry.soilMoisturePct}%. Water verdict: ${decisions.irrigationVerdict}. Spray verdict: ${decisions.sprayVerdict}. Mandi target: ${decisions.marketVerdict}.`,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok && data.answer) {
        setSovereignBrief({
          text: String(data.answer),
          model: String(data.model || preferredModel),
          latencyMs: Number(data.latencyMs || 0),
        });
      } else {
        toast({
          title: 'Sovereign Brief Unavailable',
          description: data.error || 'Inference gateway did not respond in time.',
        });
      }
    } catch {
      toast({ title: 'Network Error', description: 'Could not reach AP Sovereign Gateway.' });
    } finally {
      setSovereignLoading(false);
    }
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainSummary());
      toast({
        title: isTe ? 'నిర్ణయ సారాంశం కాపీ చేయబడింది' : 'Decision Brief Copied',
        description: 'Ready to paste cleanly into WhatsApp / FPO group.',
      });
    } catch {
      toast({ title: 'Copy Failed', description: 'Clipboard permission unavailable.' });
    }
  };

  const handleDownloadBrief = () => {
    const blob = new Blob([buildPlainSummary()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RICE-Decision-Plan-${activePlot.hubId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const jump = (tabId: string) => {
    if (onNavigateTab) {
      onNavigateTab(tabId);
    } else {
      window.dispatchEvent(new CustomEvent('rice:switch-tab', { detail: tabId }));
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-5">
      {/* Top End-to-End Farmer Control Banner */}
      <div className="overflow-hidden rounded-2xl border border-emerald-800/30 bg-gradient-to-br from-[#062417] via-[#0B3321] to-[#081F15] p-5 text-white shadow-lg">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
              <Compass className="h-3 w-3" />
              <span>
                {isTe
                  ? 'సాగు నిర్ణయ సాధారణ కేంద్రం · అన్ని వ్యవస్థల అనుసంధానం'
                  : 'Common Farmer Decision Centre · End-to-End Connected OS'}
              </span>
            </div>
            <h3 className="mt-2.5 text-xl font-semibold tracking-tight text-white sm:text-2xl">
              {decisions.urgentHeadline}
            </h3>
            <p className="mt-1.5 text-xs text-emerald-100/85 sm:text-sm">
              {isTe
                ? 'శాటిలైట్ ప్లాటింగ్, వాతావరణ స్ప్రే విండో, మట్టి pH, ఆకు/పురుగుల AI, మండి ధరలు & RL డిజిటల్ ట్విన్ ఒకే చోట.'
                : 'Live synthesis of your plotted acres, SoilGrids pH, Open-Meteo spray drift, AGMARKNET net prices, PMFBY schemes & OpenEnv RL policy.'}
            </p>
          </div>

          {/* Farm Health Readiness Gauge + Sync Button */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-white/15 bg-black/35 px-4 py-2.5 text-center backdrop-blur-sm">
              <div className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                {isTe ? 'పొలం సిద్ధత స్కోర్' : 'Farm Decision Score'}
              </div>
              <div className="mt-0.5 font-mono text-2xl font-bold text-white tabular-nums">
                {decisions.score}
                <span className="text-xs font-normal text-emerald-300">/100</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void runEndToEndDecisionScan()}
              disabled={scanningAll || telemetry.syncing}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#DF9F26] px-4 py-3 text-xs font-bold text-slate-950 shadow-sm transition-colors hover:bg-amber-400 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${scanningAll || telemetry.syncing ? 'animate-spin' : ''}`} />
              <span>
                {scanningAll
                  ? isTe
                    ? 'అన్నీ విశ్లేషిస్తోంది...'
                    : 'Running Full Scan...'
                  : isTe
                  ? 'పూర్తి AI నిర్ణయ స్కాన్'
                  : 'Run Full Decision Scan'}
              </span>
            </button>
          </div>
        </div>

        {/* Quick Direct Farm Input Controls (Hub + Any Crop + Acres -> Updates Entire OS!) */}
        <div className="mt-4 grid gap-2.5 rounded-xl border border-white/10 bg-black/30 p-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-emerald-300/90">
              {isTe ? 'గ్రామం / హబ్' : 'Active Farm Hub'}
            </label>
            <select
              value={activePlot.hubId}
              onChange={(e) => selectHubById(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/15 bg-slate-950/90 px-2.5 py-1.5 text-xs font-medium text-white focus:border-amber-400 focus:outline-none"
            >
              {ALL_PLOT_HUBS.map((h) => (
                <option key={h.hubId} value={h.hubId}>
                  {h.hubName} ({h.state})
                </option>
              ))}
              {!ALL_PLOT_HUBS.some((h) => h.hubId === activePlot.hubId) && (
                <option value={activePlot.hubId}>{activePlot.hubName} (Custom Plot)</option>
              )}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-emerald-300/90">
              {isTe ? 'పంట (ఏదైనా మార్చండి)' : 'Crop Cultivated (Live)'}
            </label>
            <div className="mt-1 flex gap-1">
              <input
                type="text"
                value={cropDraft}
                onChange={(e) => setCropDraft(e.target.value)}
                onBlur={() => {
                  if (cropDraft.trim() && cropDraft.trim() !== activePlot.crop) {
                    updatePlotFields({ crop: cropDraft.trim() });
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && cropDraft.trim()) {
                    updatePlotFields({ crop: cropDraft.trim() });
                  }
                }}
                className="w-full rounded-lg border border-white/15 bg-slate-950/90 px-2.5 py-1.5 text-xs font-medium text-white focus:border-amber-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (cropDraft.trim()) updatePlotFields({ crop: cropDraft.trim() });
                }}
                className="shrink-0 cursor-pointer rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500"
              >
                {isTe ? 'సెట్' : 'Set'}
              </button>
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-emerald-300/90">
              {isTe ? 'విస్తీర్ణం (ఎకరాలు)' : 'Plotted Area (Acres)'}
            </label>
            <div className="mt-1 flex items-center gap-2">
              <input
                type="number"
                min={0.25}
                max={200}
                step={0.25}
                value={activePlot.acres}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (Number.isFinite(val) && val > 0) updatePlotFields({ acres: val });
                }}
                className="w-24 rounded-lg border border-white/15 bg-slate-950/90 px-2.5 py-1.5 font-mono text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => jump('inputs-plotter')}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-sky-400/40 bg-sky-500/20 px-2.5 py-1.5 font-mono text-[10px] font-semibold text-sky-200 hover:bg-sky-500/35"
              >
                <MapPin className="h-3 w-3" />
                <span>{isTe ? 'మ్యాప్‌లో గీయండి' : 'Plot on Map'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-300/90">
              {isTe ? 'లైవ్ సెన్సార్ & వాయిస్' : 'Voice Briefing & Export'}
            </span>
            <div className="mt-1 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={handleSpeakSummary}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                  speaking
                    ? 'bg-rose-500 text-white'
                    : 'border border-emerald-400/40 bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/35'
                }`}
              >
                {speaking ? <Square className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                <span>{speaking ? 'Stop Audio' : isTe ? 'వినండి' : 'Listen Plan'}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleCopySummary()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-medium text-white hover:bg-white/20"
                title="Copy WhatsApp Summary"
              >
                <Copy className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={handleDownloadBrief}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-medium text-white hover:bg-white/20"
                title="Download Decision Plan (.txt)"
              >
                <Download className="h-3 w-3" />
              </button>
              <button
                type="button"
                disabled={sovereignLoading}
                onClick={() => void handleGenerateSovereignBrief()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-amber-300/50 bg-amber-500/20 px-2.5 py-1.5 text-[11px] font-bold text-amber-100 hover:bg-amber-500/35 disabled:opacity-60"
                title="Generate grounded field brief via AP Living Labs Sarvam-30B / Gemma-4"
              >
                <Cpu className={`h-3 w-3 ${sovereignLoading ? 'animate-pulse' : ''}`} />
                <span>{sovereignLoading ? 'Thinking...' : lang === 'en' ? 'Gemma-4 Plan' : 'Sarvam Plan'}</span>
              </button>
              <button
                type="button"
                disabled={voiceProcessing}
                onClick={() =>
                  void startVoiceQuery({
                    lang,
                    plotContext: `${activePlot.hubName} (${activePlot.state}), Crop=${activePlot.crop}, ${activePlot.acres} ac, pH=${activePlot.soilPh}, Irrigation=${decisions.irrigationVerdict}, Spray=${decisions.sprayVerdict}, Mandi=${decisions.marketVerdict}`,
                  })
                }
                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors disabled:opacity-60 ${
                  voiceRecording
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'border border-sky-300/50 bg-sky-500/20 text-sky-100 hover:bg-sky-500/35'
                }`}
                title="Speak crop, spray or mandi question via Qwen3-ASR + Sarvam-30B"
              >
                <Mic className="h-3 w-3" />
                <span>
                  {voiceRecording ? 'Stop Mic' : voiceProcessing ? 'ASR + AI...' : 'Voice AI'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {(voiceResult || voiceError) && (
        <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 shadow-xs">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-sky-950">
              <Mic className="h-3.5 w-3.5 text-sky-700" />
              <span>
                {voiceResult
                  ? `Voice Q&A · ${voiceResult.asrModel} → ${voiceResult.llmModel} (${voiceResult.latencyMs} ms)`
                  : 'Voice Capture Notice'}
              </span>
            </div>
            <button
              type="button"
              onClick={clearVoiceResult}
              aria-label="Dismiss voice reply"
              className="rounded-md p-1 text-slate-500 hover:bg-sky-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          {voiceError && <p className="text-xs text-rose-700">{voiceError}</p>}
          {voiceResult && (
            <div className="space-y-2 text-xs">
              <div className="rounded-lg border border-sky-200 bg-white px-2.5 py-1.5 text-slate-700">
                <strong>You asked:</strong> “{voiceResult.transcript}”
              </div>
              <FormattedAiMarkdown text={voiceResult.answer} compact />
            </div>
          )}
        </div>
      )}

      {sovereignBrief && (
        <div className="rounded-xl border border-amber-300/70 bg-amber-50/70 p-4 shadow-xs">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-amber-950">
              <Cpu className="h-3.5 w-3.5 text-amber-700" />
              <span>
                AP Sovereign AI 48h Action Plan · {sovereignBrief.model} ({sovereignBrief.latencyMs} ms)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSovereignBrief(null)}
              aria-label="Dismiss sovereign plan"
              className="rounded-md p-1 text-slate-500 hover:bg-amber-100 hover:text-slate-900"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <FormattedAiMarkdown text={sovereignBrief.text} compact />
        </div>
      )}

      {/* 5 Direct Cross-Module Decision Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Card 1: Plot & Smart Drip Irrigation */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-sky-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-900">
                <Droplets className="h-3 w-3 text-sky-600" aria-hidden="true" />
                1. PLOT &amp; IRRIGATION
              </span>
              <ExplainPopover
                buttonLabel="Formula"
                title="FAO-56 Smart Irrigation Sizing"
                confidence="ICAR / Govt Formula"
                meaning="Computes net daily water demand per acre by adjusting reference evapotranspiration (ET0) for crop canopy factor (0.95) minus effective 5-day rainfall, scaled by 90% drip efficiency."
                formula="Liters/day = max(0.5, ET0 × 0.95 - (Rain5d/5 × 0.75)) × 4046.86 / 0.90 × Acres"
                inputs={[
                  { label: 'Plot Size', value: `${activePlot.acres} ac` },
                  { label: 'ET₀ Demand', value: `${activePlot.et0MmDay} mm/d` },
                  { label: '5-Day Rain', value: `${activePlot.rain5dMm} mm` },
                  { label: 'Soil Moisture', value: `${telemetry.soilMoisturePct}%` },
                ]}
                source="FAO Irrigation Paper 56 + Open-Meteo NWP + Active Plot Telemetry"
              />
            </div>
            <h4 className="mt-2.5 text-sm font-semibold text-slate-950">{decisions.irrigationVerdict}</h4>
            <p className="mt-1 text-xs text-slate-600">
              Parcel: <strong>{activePlot.acres} ac</strong> ({(activePlot.acres * 40).toFixed(1)} guntas) · Soil H₂O{' '}
              <strong>{telemetry.soilMoisturePct}%</strong> · {telemetry.elevationM}m DEM.
            </p>
            {apWaterAlert && (
              <div className="mt-2 rounded-lg border border-sky-100 bg-sky-50/70 px-2.5 py-1.5 font-mono text-[10px] text-sky-950">
                AP RWSOne + AWARE: <strong>{apWaterAlert.groundwaterStage}</strong> · {apWaterAlert.chemicalSafety}
              </div>
            )}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
            <button
              type="button"
              onClick={() => jump('inputs-plotter')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-900"
            >
              <span>Adjust Boundary on Map</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => jump('telemetry')}
              className="cursor-pointer font-mono text-[10px] text-slate-500 hover:text-slate-900"
            >
              NDVI &amp; Drip →
            </button>
          </div>
        </div>

        {/* Card 2: Spray Window & Leaf/Pest Protection */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div>
            <div className="flex items-center justify-between">
              <span
                className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                  decisions.spraySafeNow ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'
                }`}
              >
                <CloudRain className="h-3 w-3" aria-hidden="true" />
                2. SPRAY &amp; LEAF AI
              </span>
              <ExplainPopover
                buttonLabel="Rules"
                title="Spray Drift & Blight Risk Rules"
                confidence="Live API"
                meaning="Prevents chemical spray wash-off and drift waste by gating applications on calm wind speed, low rain probability, and safe relative humidity thresholds."
                formula="Optimal Window if Hourly Status = optimal (Wind <= 15 km/h & Rain <= 20%) | Blight Alert if RH >= 75% or 5d Rain >= 25mm"
                inputs={[
                  { label: 'Temp / RH', value: `${telemetry.temperatureC}°C / ${telemetry.humidityPct}%` },
                  { label: 'Feed', value: spraySource },
                ]}
                source="Open-Meteo Hourly Forecast (/api/spray-window)"
              />
            </div>
            <h4 className="mt-2.5 text-sm font-semibold text-slate-950">{decisions.sprayVerdict}</h4>
            <p className="mt-1 text-xs text-slate-600">
              Temp <strong>{telemetry.temperatureC}°C</strong> · RH <strong>{telemetry.humidityPct}%</strong> ·{' '}
              {spraySlots[0] ? `Wind ${spraySlots[0].windKmh} km/h · Rain ${spraySlots[0].rainProbPct}%` : 'Hourly synced'}
            </p>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
            <button
              type="button"
              onClick={() => jump('ops')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-emerald-800 hover:text-emerald-950"
            >
              <Bug className="h-3.5 w-3.5" />
              <span>Run Leaf &amp; Pest Triage</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => jump('inputs-plotter')}
              className="cursor-pointer font-mono text-[10px] text-slate-500 hover:text-slate-900"
            >
              Bio-Dosage →
            </button>
          </div>
        </div>

        {/* Card 3: Soil Chemistry & Nutrient Workbench */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-900">
                <FlaskConical className="h-3 w-3 text-amber-700" />
                3. SOIL &amp; s4ag BIO
              </span>
              <span className="font-mono text-[10px] text-slate-500">SOC {telemetry.socGkg} g/kg</span>
            </div>
            <h4 className="mt-2.5 text-sm font-semibold text-slate-950">{decisions.soilVerdict}</h4>
            <p className="mt-1 text-xs text-slate-600">
              Soil: <strong>{activePlot.soilType}</strong> · Feed: {telemetry.soilSource} · Carbon MRV upside{' '}
              <strong className="text-emerald-700">+₹{derived.carbonAnnualInr.toLocaleString('en-IN')}/yr</strong>.
            </p>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
            <button
              type="button"
              onClick={() => jump('agronomy')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-amber-800 hover:text-amber-950"
            >
              <span>Open s4ag Soil Workbench</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => jump('soil-arbitrage')}
              className="cursor-pointer font-mono text-[10px] text-slate-500 hover:text-slate-900"
            >
              NPK Mix →
            </button>
          </div>
        </div>

        {/* Card 4: Mandi Net Realization vs Cold Store + WHR */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-900">
                <TrendingUp className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                4. MANDI vs COLD WHR
              </span>
              <ExplainPopover
                buttonLabel="Why Hold?"
                title="Spot Mandi vs. Cold-Store WHR Decision"
                confidence="Live API"
                meaning="Compares immediate transport-deducted local sale net price against holding graded produce in a 10 km solar cold room and unlocking 70% Day-1 WHR credit."
                formula="WHR Cash = Cold Buffer Quintals × Modal × 1.18 (Grade Hold) × 70% LTV | Hold triggered when distant net spread < ₹350/q"
                inputs={[
                  { label: 'Local Net', value: `₹${decisions.localNetPerQ}/q` },
                  { label: 'Peak Net', value: `₹${decisions.targetNetPerQ}/q` },
                  { label: 'Cold Buffer', value: `${derived.coldBufferQuintals} q` },
                  { label: '70% WHR', value: `₹${derived.whrUnlockedInr.toLocaleString('en-IN')}` },
                ]}
                source={`${mandiSource} + WDRA 70% LTV Credit Norms`}
              />
            </div>
            <h4 className="mt-2.5 text-sm font-semibold text-slate-950">{decisions.marketVerdict}</h4>
            <p className="mt-1 text-xs text-slate-600">
              Local net ~₹{decisions.localNetPerQ.toLocaleString('en-IN')}/q vs Peak Net{' '}
              <strong>₹{decisions.targetNetPerQ.toLocaleString('en-IN')}/q</strong> · Cold buffer gain +₹
              {decisions.coldHoldGain.toLocaleString('en-IN')}.
            </p>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
            <button
              type="button"
              onClick={() => jump('mandi')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-emerald-800 hover:text-emerald-950"
            >
              <Warehouse className="h-3.5 w-3.5" />
              <span>Compare Live Mandis</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => jump('gmaps')}
              className="cursor-pointer font-mono text-[10px] text-slate-500 hover:text-slate-900"
            >
              Google Route →
            </button>
          </div>
        </div>

        {/* Card 5: Schemes, PMFBY Risk & OpenEnv RL Optimal Twin */}
        <div className="flex flex-col justify-between rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-xs">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-900 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-200">
                <Sparkles className="h-3 w-3 text-amber-300" />
                5. RL TWIN &amp; PMFBY SHIELD
              </span>
              <span className="font-mono text-[10px] text-emerald-800">
                {rlAdvice ? rlAdvice.modelUsed : 'OpenEnv 1.0 Ready'}
              </span>
            </div>
            <h4 className="mt-2.5 text-sm font-semibold text-slate-950">
              {rlAdvice
                ? `RL Policy: ${rlAdvice.action.irrigation} · ${rlAdvice.action.pestControl} · ${rlAdvice.action.market}`
                : `PMFBY + KCC Shield ready · WHR ₹${derived.whrUnlockedInr.toLocaleString('en-IN')}`}
            </h4>
            <p className="mt-1 text-xs text-slate-700">
              {rlAdvice
                ? rlAdvice.rationale
                : 'Test all 6 seasonal realities (Drought, Blight, Glut, Export) & train the OpenEnv RL agent for this exact plot.'}
            </p>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-200/70 pt-2.5">
            <Link
              href="/digital-twin"
              className="inline-flex items-center gap-1 rounded-md bg-[#0A3B1E] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#082d17]"
            >
              <GitBranch className="h-3.5 w-3.5" />
              <span>Open RL Digital Twin</span>
            </Link>
            <button
              type="button"
              onClick={() => jump('schemes')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-emerald-900 hover:underline"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>PMFBY &amp; Credit</span>
            </button>
          </div>
        </div>

        {/* Card 6: Interactive Farmer Action Checklist */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/80 p-4 shadow-xs">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                <Sprout className="h-3 w-3 text-emerald-400" />
                6. TODAY&apos;S EXECUTION QUEUE
              </span>
              <span className="font-mono text-[10px] text-slate-500">
                {Object.values(checkedSteps).filter(Boolean).length}/4 Done
              </span>
            </div>
            <div className="mt-2.5 space-y-2">
              {decisions.checklist.map((step) => {
                const done = !!checkedSteps[step.id];
                return (
                  <div
                    key={step.id}
                    className={`flex items-start justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                      done
                        ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-800'
                    }`}
                  >
                    <label className="flex flex-1 cursor-pointer items-start gap-2">
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={(e) =>
                          setCheckedSteps((prev) => ({ ...prev, [step.id]: e.target.checked }))
                        }
                        className="mt-0.5 rounded border-slate-300 text-emerald-700"
                      />
                      <span className={done ? 'line-through opacity-75' : ''}>{step.label}</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => jump(step.targetTab)}
                      className="shrink-0 cursor-pointer font-mono text-[10px] font-semibold text-emerald-800 hover:underline"
                    >
                      Go →
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-200/80 pt-2.5">
            <button
              type="button"
              onClick={() => jump('khata')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-slate-800 hover:text-emerald-800"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
              <span>Log Expense / Sale in Khata</span>
            </button>
            <button
              type="button"
              onClick={() => jump('voice')}
              className="cursor-pointer font-mono text-[10px] text-slate-500 hover:text-slate-900"
            >
              Farm Passport →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
