'use client';

import React, { useState } from 'react';
import {
  ArrowUpRight,
  Compass,
  Lock,
  MessageSquareText,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  Zap,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';
import { FormattedAiMarkdown } from '@/components/ui/formatted-ai-markdown';

interface VoicePreset {
  id: string;
  labelEn: string;
  labelTe: string;
  promptEn: string;
  promptTe: string;
  crop: string;
  quintals: number;
  modalPricePerQ: number;
}

const VOICE_PRESETS: VoicePreset[] = [
  {
    id: 'nashik-onion',
    labelEn: 'Nashik Onion + 70% WHR Hold',
    labelTe: 'నాసిక్ ఉల్లి నిల్వ + 70% WHR క్రెడిట్',
    promptEn:
      'Harvesting 160 quintals Lasalgaon onion on 3.5 acres tomorrow. Spot mandi is ₹1,750/q. Should I store in solar cold hub, draw 70% WHR cash, and hold 45 days?',
    promptTe:
      'రేపు 3.5 ఎకరాల్లో 160 క్వింటాళ్ల ఉల్లి/టమాటా కోస్తున్నాం. మార్కెట్లో ₹1,750/q ఉంది. సోలార్ కోల్డ్ హబ్‌లో పెట్టి 70% WHR రుణం తీసుకొని ఎప్పుడు అమ్మాలి?',
    crop: 'Onion / Horticulture',
    quintals: 160,
    modalPricePerQ: 2650,
  },
  {
    id: 'karnal-paddy-awd',
    labelEn: 'Karnal Basmati AWD + Carbon + Solar',
    labelTe: 'వరి AWD నీటి పొదుపు + కార్బన్ + సోలార్',
    promptEn:
      'My 5 acre Karnal paddy plot is at panicle initiation. How much water & kWh can Alternate Wetting and Drying + agrivoltaic shade save, plus Verra carbon & WHR upside?',
    promptTe:
      'నా 5 ఎకరాల వరి పొలం కంకి దశలో ఉంది. AWD పద్ధతి + అగ్రివోల్టాయిక్స్ ద్వారా నీరు, విద్యుత్, కార్బన్ క్రెడిట్ మరియు WHR ప్రయోజనాలు ఏమిటి?',
    crop: 'Basmati Paddy',
    quintals: 120,
    modalPricePerQ: 4150,
  },
  {
    id: 'malwa-soy-escrow',
    labelEn: 'Indore Soybean Assay + Escrow',
    labelTe: 'సోయాబీన్ & మల్టీ-క్రాప్ ఎక్స్‌పోర్ట్ ఎస్క్రో',
    promptEn:
      'Ready to dispatch 95 quintals graded soybean / mango. Compare spot mandi deduction vs solar pre-cooling + digital assay ONDC buyer escrow settlement.',
    promptTe:
      '95 క్వింటాళ్ల పంట కోతకు సిద్ధంగా ఉంది. లోకల్ అమ్మకం vs సోలార్ కోల్డ్ స్టోరేజ్ + డిజిటల్ ఎస్క్రో సెటిల్‌మెంట్ లాభాన్ని లెక్కించండి.',
    crop: 'Soybean / Mango',
    quintals: 95,
    modalPricePerQ: 4892,
  },
];

interface WedgeExecutionResult {
  agentAnswer: string;
  toolsInvoked: string[];
  modelUsed: string;
  whrCreditInr: number;
  netFarmerGainInr: number;
  fintechMultiplier: number;
  executionMs: number;
}

export function VentureThesisStudio() {
  const { lang, activePlot } = useRiceOs();
  const isTe = lang === 'te';

  const [selectedPresetId, setSelectedPresetId] = useState<string>(VOICE_PRESETS[0].id);
  const [customMessage, setCustomMessage] = useState<string>(
    isTe ? VOICE_PRESETS[0].promptTe : VOICE_PRESETS[0].promptEn
  );
  const [running, setRunning] = useState<boolean>(false);
  const [recordingMic, setRecordingMic] = useState<boolean>(false);
  const [recorderRef, setRecorderRef] = useState<MediaRecorder | null>(null);
  const [waWebhookReply, setWaWebhookReply] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [execution, setExecution] = useState<WedgeExecutionResult | null>(null);

  const toggleLiveVoiceMic = async () => {
    if (recordingMic && recorderRef) {
      recorderRef.stop();
      setRecordingMic(false);
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('Browser audio recording not available in this context — type or pick a voice preset below.');
      return;
    }
    try {
      setErrorMsg(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
        const form = new FormData();
        form.append('audio', audioBlob, 'farmer-voice.webm');
        form.append('lang', isTe ? 'te' : 'en');
        try {
          const tRes = await fetch('/api/ai/transcribe', { method: 'POST', body: form });
          const tJson = await tRes.json();
          if (tRes.ok && tJson.text) {
            setCustomMessage(tJson.text);
          } else {
            setErrorMsg(tJson.error || 'Transcription unavailable; use typed/preset query.');
          }
        } catch {
          setErrorMsg('Voice transcription failed; please check network.');
        }
      };
      mr.start();
      setRecorderRef(mr);
      setRecordingMic(true);
    } catch {
      setErrorMsg('Microphone permission declined — select any 1-click sample prompt below.');
    }
  };

  const testWhatsAppWebhook = async () => {
    setErrorMsg(null);
    try {
      const r = await fetch('/api/whatsapp/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: '+91-9030822369',
          text: customMessage.trim() || VOICE_PRESETS[0].promptEn,
          language: isTe ? 'Telugu' : 'English',
        }),
      });
      if (r.ok) {
        const j = await r.json();
        setWaWebhookReply(j.replyText || 'WhatsApp Webhook replied cleanly.');
      }
    } catch {
      setErrorMsg('WhatsApp webhook preview failed.');
    }
  };

  const handleSelectPreset = (preset: VoicePreset) => {
    setSelectedPresetId(preset.id);
    setCustomMessage(isTe ? preset.promptTe : preset.promptEn);
  };

  const runVoiceWedge = async () => {
    const preset = VOICE_PRESETS.find((p) => p.id === selectedPresetId) ?? VOICE_PRESETS[0];
    setRunning(true);
    setErrorMsg(null);
    const t0 = performance.now();
    try {
      const [mcpRes, fintechRes] = await Promise.all([
        fetch('/api/rice-mcp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tool: 'ask_rice_agent',
            args: {
              question: customMessage.trim() || preset.promptEn,
              language: isTe ? 'te' : 'en',
            },
          }),
        }),
        fetch('/api/fintech/underwrite', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            crop: preset.crop,
            acres: activePlot.acres || 2.4,
            storedQuintals: preset.quintals,
            modalPricePerQ: preset.modalPricePerQ,
            holdDays: 45,
            inputBnplInr: 42000,
            clusterFarmers: 280,
            avgGmvPerFarmerInr: 360000,
            whrAdoptionPct: 62,
            coldAdoptionPct: 75,
          }),
        }),
      ]);

      if (!mcpRes.ok || !fintechRes.ok) {
        throw new Error(`MCP ${mcpRes.status} / Fintech ${fintechRes.status}`);
      }

      const mcpJson = (await mcpRes.json()) as {
        envelope?: {
          data?: {
            answer?: string;
            tools_invoked?: string[];
            model_used?: string;
          };
        };
        data?: {
          answer?: string;
          tools_invoked?: string[];
          model_used?: string;
        };
      };
      const finJson = (await fintechRes.json()) as {
        underwriting?: {
          whrCreditLimitInr?: number;
          netFarmerGainInr?: number;
        };
        takeRateModel?: {
          fintechMultiplier?: number;
        };
      };

      const mcpData = mcpJson.envelope?.data ?? mcpJson.data ?? {};
      setExecution({
        agentAnswer:
          mcpData.answer ??
          'Action Plan ready: Hold stock in solar micro-cold hub, release 70% e-NWR credit immediately, and schedule off-peak ONDC dispatch.',
        toolsInvoked: mcpData.tools_invoked ?? ['get_agri_advisory', 'get_weather', 'underwrite_whr'],
        modelUsed: mcpData.model_used ?? 'deterministic-grounding-fallback',
        whrCreditInr: finJson.underwriting?.whrCreditLimitInr ?? 240100,
        netFarmerGainInr: finJson.underwriting?.netFarmerGainInr ?? 118400,
        fintechMultiplier: finJson.takeRateModel?.fintechMultiplier ?? 3.4,
        executionMs: Math.round(performance.now() - t0),
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to execute 60s wedge workflow');
    } finally {
      setRunning(false);
    }
  };

  const speakVerdict = () => {
    if (!execution || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(execution.agentAnswer.slice(0, 320));
    utterance.lang = isTe ? 'te-IN' : 'en-IN';
    utterance.rate = 0.98;
    window.speechSynthesis.speak(utterance);
  };

  const jumpToTab = (tabId: string) => {
    window.dispatchEvent(new CustomEvent('rice:switch-tab', { detail: tabId }));
    const el = document.getElementById('platform');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="venture-thesis" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-6 sm:p-10 text-white shadow-xl">
        {/* Top Tag + Headline */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-white/10 pb-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              <Compass className="h-3.5 w-3.5" />
              {isTe
                ? 'వెంచర్ మోనోపోలీ ఆర్కిటెక్చర్ • సిస్టమ్ ఆఫ్ యాక్షన్'
                : 'Category Monopoly Thesis • Zero-to-One System of Action'}
            </div>
            <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              {isTe
                ? 'అడ్వైజరీ యాప్‌లు కాదు: 60-సెకన్ల వాయిస్ వెడ్జ్ + ఫిజికల్ ఎనర్జీ/కోల్డ్ + ఎంబెడెడ్ ఫిన్‌టెక్ మోట్'
                : 'Not Another Advisory App: 60s Voice Wedge + Clean Energy Cold Hub + Embedded Fintech Lock-In'}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-300">
              {isTe
                ? 'రైతులు ఫారమ్‌లు నింపరు. వాట్సాప్ వాయిస్ సందేశం ద్వారా ఎరువు, నీరు, సోలార్ కోల్డ్ మరియు 70% WHR రుణం తక్షణమే అమలవుతాయి.'
                : 'Middlemen do not own transport—they own the farmer’s 48-hour spoilage and working-capital clock. Win dense 10 km rural blocks with zero-typing WhatsApp voice onboarding, then capture 3x–4x SaaS+Fintech economics.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => jumpToTab('customer-ops')}
              className="inline-flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-950/70 px-4 py-3 text-xs sm:text-sm font-bold text-emerald-200 hover:bg-emerald-900/80 transition"
            >
              {isTe ? 'రైతు / FPO / కొనుగోలుదారు ఆపరేషన్స్' : 'Farmer / FPO / Buyer Ops'}
              <ArrowUpRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => jumpToTab('fintech')}
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-emerald-400 transition"
            >
              {isTe ? 'ఫిన్‌టెక్ & టేక్-రేట్ స్టూడియో తెరవండి' : 'Open Fintech & Take-Rate Studio'}
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Thiel 3-Pillar Monopoly Cards */}
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Sparkles className="h-4 w-4" />
              {isTe ? '1. కాంట్రారియన్ సీక్రెట్' : '1. The Contrarian Secret'}
            </div>
            <p className="mt-2 text-sm text-slate-200 leading-relaxed">
              {isTe
                ? 'పంట సలహాల వల్ల ఆదాయం పెరగదు; పంట కోత తర్వాత 48 గంటల్లో కుళ్ళిపోయే సమయాన్ని నియంత్రించడమే అసలు రహస్యం.'
                : 'Information alone is a leaky commodity. Pricing power shifts only when micro-cold storage meets Day-1 70% e-NWR working capital—breaking the distress-sale clock.'}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <Lock className="h-4 w-4" />
              {isTe ? '2. బీచ్‌హెడ్ నుండి లాస్ట్-మూవర్ మోట్' : '2. Beachhead → Last-Mover Moat'}
            </div>
            <p className="mt-2 text-sm text-slate-200 leading-relaxed">
              {isTe
                ? 'భూమి యాజమాన్యం కోల్పోకుండా కమ్యూనిటీ ట్రస్ట్ ద్వారా 30-ఎకరాల బ్లాక్‌లను ఏకం చేసి, సోలార్ + కోల్డ్ + UPI ఎస్క్రోపై శాశ్వత డేటా లెడ్జర్ నిర్మిస్తాం.'
                : 'Pool fragmented 1-acre plots into 30-acre operating blocks without touching farmer land titles. Compounding satellite, irrigation, yield & UPI escrow repayment histories create an unassailable underwriting moat.'}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
              <Zap className="h-4 w-4" />
              {isTe ? '3. 10x టేక్-రేట్ గుణకం' : '3. 10x Distribution & 3x+ Take Rate'}
            </div>
            <p className="mt-2 text-sm text-slate-200 leading-relaxed">
              {isTe
                ? 'కేవలం SaaS కంటే BNPL, WHR రుణం, ONDC ఎస్క్రో & కార్బన్ ద్వారా 3x–4x అధిక ఆదాయం — LTV:CAC > 6x.'
                : 'Distribute via zero-typing WhatsApp voice + Community Trusts (CAC < ₹3,400/farm), then layer Input BNPL, WHR origination, T+0 Escrow & Carbon fees for 3x–4x pure-SaaS ARPU.'}
            </p>
          </div>
        </div>

        {/* YC 60-Second Zero-Touch WhatsApp Voice Wedge Live Simulator */}
        <div className="mt-8 rounded-2xl border border-emerald-400/25 bg-slate-900/90 p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <div className="rounded-xl bg-emerald-500/20 p-2 text-emerald-300">
                <Mic className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-white">
                  {isTe
                    ? 'YC 60-సెకన్ల వాట్సాప్ వాయిస్ వెడ్జ్ (లైవ్ యాక్షన్ సిమ్యులేటర్)'
                    : 'YC 60-Second WhatsApp Voice Wedge (Live End-to-End Action Simulator)'}
                </h3>
                <p className="text-xs text-slate-400">
                  {isTe
                    ? 'ఫారమ్‌లు టైప్ చేయకుండా ఒక వాయిస్ ప్రాంప్ట్ ద్వారా MCP + ఫిన్‌టెక్ నిర్ణయాలు పొందండి'
                    : 'Zero manual data entry: single farmer voice note triggers RICE MCP ask_rice_agent + /api/fintech/underwrite simultaneously'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {VOICE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    selectedPresetId === preset.id
                      ? 'bg-emerald-500 text-slate-950'
                      : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {isTe ? preset.labelTe : preset.labelEn}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <MessageSquareText className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-emerald-400" />
              <textarea
                rows={2}
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                aria-label="Farmer voice note prompt"
                className="w-full rounded-2xl border border-white/15 bg-slate-950/80 pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-emerald-400 focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => void toggleLiveVoiceMic()}
              className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-extrabold transition ${
                recordingMic
                  ? 'bg-rose-500 text-white animate-pulse'
                  : 'border border-emerald-400/40 bg-emerald-950/70 text-emerald-200 hover:bg-emerald-900'
              }`}
            >
              {recordingMic ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              {recordingMic ? 'Stop Mic' : isTe ? 'మైక్ రికార్డ్' : 'Record Voice'}
            </button>
            <button
              type="button"
              onClick={() => void runVoiceWedge()}
              disabled={running}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-60 transition"
            >
              <Send className="h-4 w-4" />
              {running
                ? isTe
                  ? 'నిర్ణయం సిద్ధమవుతోంది...'
                  : 'Executing Action...'
                : isTe
                ? 'యాక్షన్ ప్లాన్ పొందండి'
                : 'Execute 60s Action'}
            </button>
            <button
              type="button"
              onClick={() => void testWhatsAppWebhook()}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-xs font-bold text-white hover:bg-white/20 transition"
            >
              WhatsApp API Test
            </button>
          </div>

          {waWebhookReply && (
            <div className="mt-3 rounded-2xl border border-emerald-400/35 bg-slate-950/90 p-3.5 text-xs text-emerald-100">
              <div className="font-mono text-[10px] font-bold uppercase text-amber-300">
                POST /api/whatsapp/webhook Live Output (Meta Cloud API &amp; Twilio Ready)
              </div>
              <div className="mt-1.5">
                <FormattedAiMarkdown text={waWebhookReply} tone="dark" compact />
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mt-3 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-200">
              {errorMsg}
            </div>
          )}

          {execution && (
            <div className="mt-4 grid gap-4 lg:grid-cols-12 rounded-2xl border border-emerald-500/30 bg-emerald-950/40 p-4">
              <div className="lg:col-span-8 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                    MCP Agent Execution ({execution.executionMs}ms • {execution.toolsInvoked.join(' → ')})
                  </span>
                  <button
                    type="button"
                    onClick={speakVerdict}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/25"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    {isTe ? 'వాయిస్ వినండి' : 'Listen Verdict'}
                  </button>
                </div>
                <div className="pt-1">
                  <FormattedAiMarkdown text={execution.agentAnswer} tone="dark" />
                </div>
              </div>
              <div className="lg:col-span-4 grid grid-cols-1 gap-2 border-t lg:border-t-0 lg:border-l border-white/10 pt-3 lg:pt-0 lg:pl-4">
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="text-[10px] font-bold uppercase text-sky-300">
                    {isTe ? '70% WHR తక్షణ రుణం' : 'Day-1 WHR Credit Approved'}
                  </div>
                  <div className="text-lg font-extrabold text-white">
                    ₹{execution.whrCreditInr.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="text-[10px] font-bold uppercase text-emerald-300">
                    {isTe ? 'అదనపు నెట్ లాభం' : 'Net Gain vs Spot Dump'}
                  </div>
                  <div className="text-lg font-extrabold text-emerald-300">
                    +₹{execution.netFarmerGainInr.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="text-[10px] font-bold uppercase text-amber-300">
                    {isTe ? 'ఫిన్‌టెక్ టేక్-రేట్' : 'Embedded Fintech Multiplier'}
                  </div>
                  <div className="text-lg font-extrabold text-amber-300">
                    {execution.fintechMultiplier}x SaaS
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
