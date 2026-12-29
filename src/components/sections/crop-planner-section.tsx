'use client';

import { useState, useEffect, useRef } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { getCropSuggestions } from '@/app/actions';
import type { CropPlannerOutput } from '@/ai/flows/crop-planner';
import { useRiceOs } from '@/context/rice-os-context';
import { FormattedAiMarkdown } from '@/components/ui/formatted-ai-markdown';
import { AiThinkingBanner } from '@/components/ui/ai-thinking-banner';
import {
  Loader2,
  Trees,
  Leaf,
  Sprout,
  TrendingUp,
  BadgeCheck,
  AlertTriangle,
  ThermometerSun,
  CloudRain,
  DollarSign,
  Cpu,
  MessageSquare,
  RefreshCw,
  Mic,
  Square,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const formSchema = z.object({
  location: z.string().min(3, { message: 'Location must be at least 3 characters.' }),
  resources: z
    .string()
    .min(10, { message: 'Please describe your resources (soil, water, equipment) in at least 10 characters.' }),
  landSizeAcres: z.coerce.number().positive({ message: 'Land size must be a positive number.' }).optional().or(z.literal('')),
  lastSeasonCrop: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

const GROQ_MODEL_OPTIONS = [
  { id: 'openai/gpt-oss-120b', label: 'Groq · OpenAI GPT-OSS 120B (Deep Agronomy)' },
  { id: 'qwen/qwen3.8-27b', label: 'Groq · Qwen 3.8 27B (Ultra-Fast ~200ms)' },
  { id: 'openai/gpt-oss-20b', label: 'Groq · OpenAI GPT-OSS 20B (Balanced Fast)' },
] as const;

export default function CropPlannerSection() {
  const { lang, activePlot } = useRiceOs();
  const isTe = lang === 'te';

  const [selectedModel, setSelectedModel] = useState<string>('openai/gpt-oss-120b');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<CropPlannerOutput | null>(null);
  const [telemetryMeta, setTelemetryMeta] = useState<{ provider?: string; modelUsed?: string; latencyMs?: number } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  // Instant Bilingual Agronomist Q&A (Groq + Whisper Voice Input)
  const [askInput, setAskInput] = useState('');
  const [askBusy, setAskBusy] = useState(false);
  const [askReply, setAskReply] = useState<{ answer: string; modelUsed: string; latencyMs: number } | null>(null);
  const [askError, setAskError] = useState('');
  const [recordingVoice, setRecordingVoice] = useState(false);
  const [transcribingVoice, setTranscribingVoice] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      location: `${activePlot.hubName}, ${activePlot.state}`,
      resources: `${activePlot.soilType} (pH ${activePlot.soilPh}), Solar Drip / Borewell irrigated, ET0 ${activePlot.et0MmDay} mm/day`,
      landSizeAcres: activePlot.acres,
      lastSeasonCrop: activePlot.crop,
    },
  });

  const syncFromActivePlot = () => {
    form.setValue('location', `${activePlot.hubName}, ${activePlot.state}`);
    form.setValue(
      'resources',
      `${activePlot.soilType} (pH ${activePlot.soilPh}), Drip/Borewell irrigated, ET0 ${activePlot.et0MmDay} mm/day`
    );
    form.setValue('landSizeAcres', activePlot.acres);
    form.setValue('lastSeasonCrop', activePlot.crop);
  };

  useEffect(() => {
    syncFromActivePlot();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePlot.hubId]);

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setResults(null);
    setTelemetryMeta(null);
    setError(null);

    const result = await getCropSuggestions({
      location: data.location,
      resources: data.resources,
      landSizeAcres: data.landSizeAcres ? Number(data.landSizeAcres) : undefined,
      lastSeasonCrop: data.lastSeasonCrop || undefined,
      preferredModel: selectedModel,
    });

    if (result.success && result.data) {
      setResults(result.data);
      setTelemetryMeta({
        provider: result.provider,
        modelUsed: result.modelUsed,
        latencyMs: result.latencyMs,
      });
    } else {
      if (typeof result.error === 'string') {
        setError(result.error);
      } else if (result.error && 'formErrors' in result.error) {
        setError('Invalid input. Please check the form fields for specific errors.');
        result.error.issues.forEach((issue) => {
          form.setError(issue.path[0] as keyof FormValues, { message: issue.message });
        });
      } else {
        setError('An unknown error occurred while fetching suggestions.');
      }
    }
    setIsLoading(false);
  };

  const askQuickQuestion = async (qOverride?: string) => {
    const q = (qOverride ?? askInput).trim();
    if (!q) return;
    setAskBusy(true);
    setAskError('');
    try {
      const res = await fetch('/api/ai/advise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          model: selectedModel,
          lang,
          plot: activePlot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAskError(data.error || 'AI query failed');
      } else {
        setAskReply({
          answer: data.answer,
          modelUsed: data.modelUsed,
          latencyMs: data.latencyMs,
        });
      }
    } catch {
      setAskError('Network error reaching Groq AI endpoint');
    } finally {
      setAskBusy(false);
    }
  };

  const toggleVoiceRecording = async () => {
    setAskError('');
    if (recordingVoice && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecordingVoice(false);
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setAskError('Microphone recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        if (blob.size < 200) return;
        setTranscribingVoice(true);
        try {
          const fd = new FormData();
          fd.append('audio', blob, 'voice.webm');
          fd.append('lang', lang);
          const trRes = await fetch('/api/ai/transcribe', { method: 'POST', body: fd });
          const trData = await trRes.json();
          if (trRes.ok && trData?.text) {
            setAskInput(trData.text);
            void askQuickQuestion(trData.text);
          } else {
            setAskError(trData?.error || 'Could not transcribe audio.');
          }
        } catch {
          setAskError('Voice transcription failed. Please type your question.');
        } finally {
          setTranscribingVoice(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecordingVoice(true);
    } catch {
      setAskError('Microphone permission denied. Allow mic access or type below.');
    }
  };

  const getDemandIcon = (demand?: string) => {
    if (demand === 'High') return <TrendingUp className="h-4 w-4 text-emerald-600" />;
    if (demand === 'Medium') return <TrendingUp className="h-4 w-4 text-amber-500" />;
    if (demand === 'Low') return <TrendingUp className="h-4 w-4 text-rose-500" />;
    return null;
  };

  const getSeasonalFitIcon = (fit?: string) => {
    if (fit === 'Excellent') return <ThermometerSun className="h-4 w-4 text-emerald-600" />;
    if (fit === 'Good') return <CloudRain className="h-4 w-4 text-sky-600" />;
    return <ThermometerSun className="h-4 w-4 text-amber-600" />;
  };

  return (
    <div key={lang} className="rice-lang-fade bg-[#FAF8F2]/50 p-4 sm:p-6">
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 lg:flex-row lg:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded bg-[#0A3B1E] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
            <Cpu className="h-3 w-3" />
            {isTe ? 'లైవ్ Groq LPU AI వ్యవసాయ సలహాదారు' : 'Live Multi-Model Groq + s4ag Crop Advisor'}
          </div>
          <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-slate-950">
            {isTe
              ? 'మీ పొలానికి AI పంట ప్రణాళిక & తక్షణ వ్యవసాయ సందేహ నివృత్తి'
              : 'AI Crop Advisor & Instant Plot-Grounded Agronomist'}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select Groq AI model"
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs font-semibold text-slate-900 focus:border-emerald-600 focus:outline-none"
          >
            {GROQ_MODEL_OPTIONS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={syncFromActivePlot}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5 text-emerald-700" />
            <span>Sync Plot</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: Structured Crop Planner Form */}
        <Card className="border-slate-200 shadow-xs">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center text-base font-semibold text-slate-950">
              <Trees className="mr-2 h-5 w-5 text-[#0A3B1E]" />
              {isTe ? 'సమగ్ర పంట ప్రణాళిక (ROI & మార్జిన్)' : 'Structured Crop Plan & ROI Matrix'}
            </CardTitle>
            <CardDescription className="text-xs">
              Synced to <strong>{activePlot.hubName}</strong> — powered by Groq LPU with automatic s4ag fallback.
            </CardDescription>
          </CardHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="location" className="text-xs font-semibold">
                        Farm Location
                      </FormLabel>
                      <FormControl>
                        <Input id="location" placeholder="e.g., Palamaner, Andhra Pradesh" {...field} className="text-xs" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="resources"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor="resources" className="text-xs font-semibold">
                        Soil, Water &amp; Drip Resources
                      </FormLabel>
                      <FormControl>
                        <Textarea id="resources" rows={2} {...field} className="text-xs" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="landSizeAcres"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel htmlFor="landSizeAcres" className="text-xs font-semibold">
                          Land Size (Acres)
                        </FormLabel>
                        <FormControl>
                          <Input id="landSizeAcres" type="number" step="0.1" {...field} className="text-xs" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lastSeasonCrop"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel htmlFor="lastSeasonCrop" className="text-xs font-semibold">
                          Previous / Current Crop
                        </FormLabel>
                        <FormControl>
                          <Input id="lastSeasonCrop" placeholder="e.g., Tomato" {...field} className="text-xs" />
                        </FormControl>
                        <FormDescription className="text-[11px]">Used for rotation check</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col items-stretch gap-3">
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full cursor-pointer bg-[#0A3B1E] text-xs font-semibold text-white hover:bg-[#082d17]"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Running {selectedModel}...
                    </>
                  ) : (
                    'Generate AI Crop Plan'
                  )}
                </Button>
                {error && <p className="text-center text-xs text-rose-600">{error}</p>}
              </CardFooter>
            </form>
          </Form>
        </Card>

        {/* Right: Live Bilingual Q&A Copilot */}
        <Card className="flex flex-col justify-between border-slate-200 bg-white shadow-xs">
          <div>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center text-base font-semibold text-slate-950">
                <MessageSquare className="mr-2 h-5 w-5 text-sky-700" />
                {isTe ? 'ప్రత్యక్ష తెలుగు / English AI వ్యవసాయ సహాయకుడు' : 'Ask RICE AI Agronomist Live (EN / తెలుగు)'}
              </CardTitle>
              <CardDescription className="text-xs">
                Real-time plot-aware answers on sprays, fertigation, storage, and APMC timing.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  `Best biological wilt prevention for ${activePlot.crop} in pH ${activePlot.soilPh}?`,
                  `Should I hold ${activePlot.crop} in micro-cold at ₹${activePlot.modalPricePerQ}/q?`,
                  isTe ? 'ఈ వారం టమాటా డ్రిప్ ఎరువుల షెడ్యూల్ చెప్పండి' : 'Optimal weekly drip NPK schedule right now?',
                ].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      setAskInput(q);
                      void askQuickQuestion(q);
                    }}
                    className="cursor-pointer rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-[11px] text-slate-700 hover:border-emerald-300 hover:bg-emerald-50"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <Input
                  value={askInput}
                  onChange={(e) => setAskInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void askQuickQuestion();
                    }
                  }}
                  placeholder={
                    transcribingVoice
                      ? isTe
                        ? 'మీ వాయిస్ టెక్స్ట్‌గా మారుతోంది...'
                        : 'Transcribing your voice via Groq Whisper...'
                      : isTe
                        ? 'మీ పంట సందేహాన్ని ఇక్కడ టైప్ చేయండి లేదా మైక్ నొక్కండి...'
                        : 'Type or tap Mic to speak in English / తెలుగు...'
                  }
                  className="text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void toggleVoiceRecording()}
                  disabled={transcribingVoice || askBusy}
                  title={recordingVoice ? 'Stop Recording & Ask AI' : 'Speak in Telugu or English (Groq Whisper)'}
                  className={`shrink-0 cursor-pointer px-2.5 ${
                    recordingVoice
                      ? 'border-rose-500 bg-rose-50 text-rose-700 animate-pulse'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-emerald-50 hover:text-[#0A3B1E]'
                  }`}
                >
                  {transcribingVoice ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : recordingVoice ? (
                    <Square className="h-3.5 w-3.5 fill-current" />
                  ) : (
                    <Mic className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  type="button"
                  onClick={() => void askQuickQuestion()}
                  disabled={askBusy || transcribingVoice}
                  className="shrink-0 cursor-pointer bg-[#DF9F26] text-xs font-semibold text-slate-950 hover:bg-amber-400"
                >
                  {askBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : isTe ? 'అడగండి' : 'Ask AI'}
                </Button>
              </div>

              {askError && <p className="text-xs text-rose-600">{askError}</p>}

              {askBusy && <AiThinkingBanner compact />}

              {!askBusy && askReply && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-xs leading-relaxed text-slate-800">
                  <div className="mb-2 flex items-center justify-between border-b border-emerald-200/70 pb-1.5 font-mono text-[10px] text-emerald-900">
                    <span>Groq Live · {askReply.modelUsed}</span>
                    <span>{askReply.latencyMs} ms</span>
                  </div>
                  <FormattedAiMarkdown text={askReply.answer} compact />
                </div>
              )}
            </CardContent>
          </div>

          <CardFooter className="border-t border-slate-100 pt-3 font-mono text-[10px] text-slate-500">
            Active Context: {activePlot.hubName} · {activePlot.crop} · {activePlot.acres} ac · pH {activePlot.soilPh}
          </CardFooter>
        </Card>
      </div>

      {/* Results Section */}
      {results && (
        <div className="mt-8 space-y-5">
          {telemetryMeta && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 font-mono text-xs text-emerald-950">
              <span>
                Engine: <strong>{telemetryMeta.provider}</strong> ({telemetryMeta.modelUsed})
              </span>
              {typeof telemetryMeta.latencyMs === 'number' && <span>Latency: {telemetryMeta.latencyMs} ms</span>}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-3">
            {results.suggestedCrops.map((crop, index) => (
              <Card
                key={index}
                className={`shadow-xs ${crop.isRICErecommended ? 'border-emerald-500 bg-white ring-1 ring-emerald-500' : 'border-slate-200 bg-white'}`}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="flex items-center text-sm font-semibold text-[#0A3B1E]">
                      <Leaf className="mr-1.5 h-4 w-4 shrink-0" />
                      {crop.cropName}
                    </CardTitle>
                    {crop.isRICErecommended && (
                      <Badge className="shrink-0 bg-[#0A3B1E] text-[10px] text-white">
                        <BadgeCheck className="mr-1 h-3 w-3" /> Top Pick
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <p className="leading-relaxed text-slate-600">{crop.reasoning}</p>
                  <div className="flex flex-wrap gap-3 text-[11px]">
                    {crop.seasonalFit && crop.seasonalFit !== 'N/A' && (
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                        {getSeasonalFitIcon(crop.seasonalFit)} Fit: {crop.seasonalFit}
                      </span>
                    )}
                    {crop.demandIndicator && crop.demandIndicator !== 'N/A' && (
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                        {getDemandIcon(crop.demandIndicator)} Demand: {crop.demandIndicator}
                      </span>
                    )}
                  </div>
                  {crop.estimatedProfitRangePerAcre && crop.estimatedProfitRangePerAcre !== 'N/A' && (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-[11px] tabular-nums">
                      <div className="flex items-center font-semibold text-emerald-800">
                        <DollarSign className="mr-1 h-3.5 w-3.5" />
                        Profit: {crop.estimatedProfitRangePerAcre}
                      </div>
                      <div className="mt-0.5 text-slate-600">Input: {crop.estimatedInputCostPerAcre}</div>
                      <div className="text-slate-600">Margin: {crop.estimatedMarginPercentage}</div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {results.intercroppingSuggestion && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs">
                <div className="flex items-center font-semibold text-emerald-900">
                  <Sprout className="mr-1.5 h-4 w-4" /> Intercropping Suggestion
                </div>
                <p className="mt-1.5 text-emerald-900/90">{results.intercroppingSuggestion}</p>
              </div>
            )}
            {results.rotationAlert && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs">
                <div className="flex items-center font-semibold text-amber-900">
                  <AlertTriangle className="mr-1.5 h-4 w-4" /> Crop Rotation Alert
                </div>
                <p className="mt-1.5 text-amber-900/90">{results.rotationAlert}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
