'use client';

import React, { useMemo, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import {
  AssistantModalPrimitive,
  AssistantRuntimeProvider,
  ComposerPrimitive,
  MessagePrimitive,
  ThreadPrimitive,
  type ToolCallMessagePartProps,
} from '@assistant-ui/react';
import { AssistantChatTransport, useChatRuntime } from '@assistant-ui/react-ai-sdk';
import {
  Bot,
  CheckCircle2,
  Compass,
  Loader2,
  Send,
  Sparkles,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';
import { HEADER_COPY, LANG_META } from '@/lib/i18n';
import { FormattedAiMarkdown } from '@/components/ui/formatted-ai-markdown';

const TOOL_LABELS: Record<string, string> = {
  searchSiteContent: 'Searching RICE platform guides',
  readPage: 'Reading page summary',
  get_weather: 'Fetching hyperlocal weather',
  get_spray_and_air_quality: 'Checking spray & wind safety',
  get_soil_profile: 'Checking soil profile & pH',
  recommend_crop: 'Running anti-glut crop optimizer',
  calculate_fertilizer: 'Calculating NPK & bio dosage',
  get_irrigation_advice: 'Computing FAO-56 ET0 irrigation',
  get_mandi_prices: 'Fetching live AGMARKNET mandi prices',
  compare_markets_net_profit: 'Comparing net mandi realization',
  find_schemes: 'Matching state & central schemes',
  diagnose_crop_symptoms: 'Diagnosing crop pathology',
  detect_pest_and_disease: 'Analyzing pest & IPM protocol',
  get_farm_twin_status: 'Inspecting 6-Reality Digital Twin',
};

function RichAssistantText({ text }: { text: string }) {
  return <FormattedAiMarkdown text={text} compact />;
}

function ToolCallBadge({ toolName, result }: ToolCallMessagePartProps) {
  const done = result !== undefined;
  const label = TOOL_LABELS[toolName] || toolName.replace(/_/g, ' ');
  return (
    <div className="my-1 inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2 py-1 font-mono text-[10px] text-emerald-900">
      {done ? (
        <CheckCircle2 className="h-3 w-3 text-emerald-700" />
      ) : (
        <Loader2 className="h-3 w-3 animate-spin text-emerald-700" />
      )}
      <Wrench className="h-2.5 w-2.5 text-emerald-700" />
      <span>{label}</span>
    </div>
  );
}

function UserMessageBubble() {
  return (
    <MessagePrimitive.Root className="flex justify-end py-1">
      <div className="max-w-[85%] rounded-2xl bg-[#0A3B1E] px-3 py-2 text-xs leading-relaxed text-white shadow-2xs">
        <MessagePrimitive.Parts />
      </div>
    </MessagePrimitive.Root>
  );
}

function AssistantMessageBubble() {
  return (
    <MessagePrimitive.Root className="flex justify-start py-1">
      <div className="max-w-[92%] rounded-2xl border border-slate-200 bg-white px-3 py-2.5 shadow-2xs">
        <MessagePrimitive.Parts
          components={{
            Text: RichAssistantText,
            tools: { Fallback: ToolCallBadge },
          }}
        />
      </div>
    </MessagePrimitive.Root>
  );
}

export default function RiceAiNavigator() {
  const pathname = usePathname() || '/';
  const { activePlot, lang } = useRiceOs();
  const isTe = lang === 'te';
  const navLabel = HEADER_COPY[lang];

  const latestContextRef = useRef({
    pathname,
    lang,
    plot: {
      hubName: activePlot.hubName,
      state: activePlot.state,
      crop: activePlot.crop,
      acres: activePlot.acres,
      modalPricePerQ: activePlot.modalPricePerQ,
      lat: activePlot.lat,
      lon: activePlot.lon,
    },
  });

  useEffect(() => {
    latestContextRef.current = {
      pathname,
      lang,
      plot: {
        hubName: activePlot.hubName,
        state: activePlot.state,
        crop: activePlot.crop,
        acres: activePlot.acres,
        modalPricePerQ: activePlot.modalPricePerQ,
        lat: activePlot.lat,
        lon: activePlot.lon,
      },
    };
  }, [activePlot, lang, pathname]);

  const transport = useMemo(
    () =>
      new AssistantChatTransport({
        api: '/api/chat',
        prepareSendMessagesRequest: async (options) => {
          const ctx = latestContextRef.current;
          return {
            body: {
              ...options.body,
              id: options.id,
              messages: options.messages,
              trigger: options.trigger,
              messageId: options.messageId,
              pathname: ctx.pathname,
              lang: ctx.lang,
              plot: ctx.plot,
            },
          };
        },
      }),
    []
  );

  const runtime = useChatRuntime({ transport });

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <AssistantModalPrimitive.Root>
        <AssistantModalPrimitive.Anchor className="fixed bottom-4 right-4 z-50">
          <AssistantModalPrimitive.Trigger asChild>
            <button
              type="button"
              aria-label="Open RICE Site Copilot & MCP Assistant"
              title="RICE AI Copilot (Groq + MCP)"
              className="group relative flex size-11 cursor-pointer items-center justify-center rounded-full border border-amber-300/60 bg-[#0A3B1E] text-white shadow-xl transition-transform hover:scale-105 hover:bg-[#082d17]"
            >
              <Bot className="h-5 w-5 text-amber-300" />
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-white animate-pulse" />
            </button>
          </AssistantModalPrimitive.Trigger>
        </AssistantModalPrimitive.Anchor>

        <AssistantModalPrimitive.Content
          side="top"
          align="end"
          sideOffset={12}
          className="z-50 flex h-[520px] w-[430px] max-h-[calc(100vh-5.5rem)] max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#FAF8F2] shadow-2xl"
        >
          {/* Compact Copilot Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-[#062414] to-[#0A3B1E] px-3.5 py-2.5 text-white">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-400 text-slate-950">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <span>{isTe ? 'RICE AI కోపైలట్' : 'RICE Site Copilot'}</span>
                  <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/25 px-1.5 py-0.5 font-mono text-[9px] text-emerald-200">
                    <Zap className="h-2.5 w-2.5 text-amber-300" /> Groq + MCP
                  </span>
                </div>
                <div className="font-mono text-[9px] text-emerald-200/80">
                  Route: {pathname} · {activePlot.crop} · {LANG_META[lang].nativeLabel}
                </div>
              </div>
            </div>
            <AssistantModalPrimitive.Trigger asChild>
              <button
                type="button"
                aria-label="Close Copilot"
                className="cursor-pointer rounded-lg p-1 text-emerald-100 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </AssistantModalPrimitive.Trigger>
          </div>

          {/* assistant-ui Thread Viewport & Composer */}
          <ThreadPrimitive.Root className="flex min-h-0 flex-1 flex-col">
            <ThreadPrimitive.Viewport className="flex-1 overflow-y-auto px-3 py-2.5">
              <ThreadPrimitive.Empty>
                <div className="space-y-3 py-2">
                  <div className="rounded-xl border border-emerald-200 bg-white p-3 text-xs text-slate-700 shadow-2xs">
                    <div className="flex items-center gap-1.5 font-bold text-[#0A3B1E]">
                      <Compass className="h-3.5 w-3.5" />
                      <span>
                        {isTe
                          ? 'సైట్ నావిగేషన్ + లైవ్ MCP టూల్స్'
                          : 'Full-Site Knowledge + Live RICE MCP Tools'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                      {isTe
                        ? 'RICE పేజీలు, B2B/FPO మొబైల్ యాప్, వాతావరణం, మండి ధరలు లేదా పథకాల గురించి అడగండి.'
                        : 'Ask me to guide you to any RICE screen or fetch live mandi prices, weather, crop mix, or government schemes via MCP.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-1.5">
                    {[
                      {
                        label: 'Open B2B Buyer & Farmer iPhone App',
                        prompt: 'How do I use the B2B Buyer, FPO Cluster, and Farmer modes in the mobile app?',
                      },
                      {
                        label: 'Live Weather & Spray Window (MCP)',
                        prompt: `Check live weather and spray safety for my ${activePlot.crop} plot in ${activePlot.hubName} using MCP tools.`,
                      },
                      {
                        label: 'Anti-Glut Game Theory & Investors',
                        prompt: 'Explain the Anti-Glut Game Theory simulator and where investors can inspect financials.',
                      },
                    ].map((item) => (
                      <ThreadPrimitive.Suggestion
                        key={item.label}
                        prompt={item.prompt}
                        send
                        className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-[11px] font-semibold text-slate-700 transition-colors hover:border-emerald-400 hover:bg-emerald-50 hover:text-[#0A3B1E]"
                      >
                        {item.label} →
                      </ThreadPrimitive.Suggestion>
                    ))}
                  </div>
                </div>
              </ThreadPrimitive.Empty>

              <ThreadPrimitive.Messages
                components={{
                  UserMessage: UserMessageBubble,
                  AssistantMessage: AssistantMessageBubble,
                }}
              />
            </ThreadPrimitive.Viewport>

            <ComposerPrimitive.Root className="flex items-center gap-1.5 border-t border-slate-200 bg-white p-2.5">
              <ComposerPrimitive.Input
                placeholder={isTe ? 'ప్రశ్న లేదా పేజీ గురించి అడగండి...' : 'Ask about RICE pages, B2B, or live MCP...'}
                className="min-w-0 flex-1 resize-none rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
                rows={1}
              />
              <ComposerPrimitive.Send className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#0A3B1E] text-white hover:bg-[#082d17] disabled:cursor-not-allowed disabled:opacity-45">
                <Send className="h-3.5 w-3.5" />
              </ComposerPrimitive.Send>
            </ComposerPrimitive.Root>
          </ThreadPrimitive.Root>
        </AssistantModalPrimitive.Content>
      </AssistantModalPrimitive.Root>
    </AssistantRuntimeProvider>
  );
}
