'use client';

import React, { useMemo, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import {
  AssistantModalPrimitive,
  AssistantRuntimeProvider,
  ComposerPrimitive,
  MessagePrimitive,
  ThreadPrimitive,
  useAuiState,
  type ToolCallMessagePartProps,
} from '@assistant-ui/react';
import { AssistantChatTransport, useChatRuntime } from '@assistant-ui/react-ai-sdk';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Compass,
  Loader2,
  Send,
  Sparkles,
  Square,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';
import { LANG_META, type AppLang } from '@/lib/i18n';
import { FormattedAiMarkdown } from '@/components/ui/formatted-ai-markdown';
import { AiThinkingBanner } from '@/components/ui/ai-thinking-banner';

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

const COPILOT_UI: Record<
  AppLang,
  {
    title: string;
    thinkingBadge: string;
    introTitle: string;
    introDesc: string;
    placeholder: string;
    suggestions: Array<{ label: string; promptPrefix: string }>;
  }
> = {
  en: {
    title: 'RICE Site Copilot',
    thinkingBadge: 'Thinking...',
    introTitle: 'Full-Site Knowledge + Live RICE MCP Tools',
    introDesc:
      'Ask me to guide you to any RICE screen or fetch live mandi prices, weather, crop mix, or government schemes via MCP.',
    placeholder: 'Ask about RICE pages, B2B, or live MCP...',
    suggestions: [
      {
        label: 'Open B2B Buyer & Farmer iPhone App',
        promptPrefix: 'How do I use the B2B Buyer, FPO Cluster, and Farmer modes in the mobile app?',
      },
      {
        label: 'Live Weather & Spray Window (MCP)',
        promptPrefix: 'Check live weather and spray safety',
      },
      {
        label: 'Anti-Glut Game Theory & Investors',
        promptPrefix: 'Explain the Anti-Glut Game Theory simulator and where investors can inspect financials.',
      },
    ],
  },
  te: {
    title: 'RICE AI కోపైలట్',
    thinkingBadge: 'ఆలోచిస్తోంది...',
    introTitle: 'సైట్ నావిగేషన్ + లైవ్ MCP టూల్స్',
    introDesc: 'RICE పేజీలు, B2B/FPO మొబైల్ యాప్, వాతావరణం, మండి ధరలు లేదా పథకాల గురించి అడగండి.',
    placeholder: 'ప్రశ్న లేదా పేజీ గురించి అడగండి...',
    suggestions: [
      {
        label: 'B2B & రైతు సూపర్-యాప్ డెమో చూడండి',
        promptPrefix: 'RICE మొబైల్ యాప్‌లో రైతు, FPO, B2B మోడ్‌లు ఎలా పనిచేస్తాయో చెప్పండి.',
      },
      {
        label: 'లైవ్ వాతావరణం & స్ప్రే సేఫ్టీ (MCP)',
        promptPrefix: 'Check live weather and spray safety',
      },
      {
        label: 'యాంటీ-గ్లట్ గేమ్ థియరీ & ఇన్వెస్టర్స్',
        promptPrefix: 'Explain the Anti-Glut Game Theory simulator and where investors can inspect financials.',
      },
    ],
  },
  hi: {
    title: 'RICE AI कोपायलट',
    thinkingBadge: 'सोच रहा है...',
    introTitle: 'संपूर्ण साइट गाइड + लाइव MCP टूल्स',
    introDesc: 'RICE के किसी भी पेज, B2B/FPO ऐप, लाइव मंडी भाव, मौसम या किसान योजनाओं के बारे में पूछें।',
    placeholder: 'RICE पेज, B2B या लाइव MCP के बारे में पूछें...',
    suggestions: [
      {
        label: 'B2B और किसान सुपर-ऐप कैसे चलाएं',
        promptPrefix: 'How do I use the B2B Buyer, FPO Cluster, and Farmer modes in the mobile app?',
      },
      {
        label: 'लाइव मौसम और स्प्रे सलाह (MCP)',
        promptPrefix: 'Check live weather and spray safety',
      },
      {
        label: 'एंटी-ग्लट गेम थ्योरी और निवेशक रूम',
        promptPrefix: 'Explain the Anti-Glut Game Theory simulator and where investors can inspect financials.',
      },
    ],
  },
  ta: {
    title: 'RICE AI கோபைலட்',
    thinkingBadge: 'சிந்திக்கிறது...',
    introTitle: 'தள வழிகாட்டி + நேரடி MCP கருவிகள்',
    introDesc: 'RICE பக்கங்கள், B2B/FPO ஆப், வானிலை, மண்டி விலை அல்லது அரசு திட்டங்களைக் கேளுங்கள்.',
    placeholder: 'கேள்வி அல்லது பக்கம் பற்றி கேளுங்கள்...',
    suggestions: [
      {
        label: 'B2B மற்றும் விவசாயி சூப்பர்-ஆப்',
        promptPrefix: 'How do I use the B2B Buyer, FPO Cluster, and Farmer modes in the mobile app?',
      },
      {
        label: 'நேரடி வானிலை & தெளிப்பு நேரம் (MCP)',
        promptPrefix: 'Check live weather and spray safety',
      },
      {
        label: 'விலை சரிவு தடுப்பு & முதலீட்டாளர் அறை',
        promptPrefix: 'Explain the Anti-Glut Game Theory simulator and where investors can inspect financials.',
      },
    ],
  },
  kn: {
    title: 'RICE AI ಕೋಪೈಲಟ್',
    thinkingBadge: 'ಯೋಚಿಸುತ್ತಿದೆ...',
    introTitle: 'ಸಂಪೂರ್ಣ ವೇದಿಕೆ ಮಾರ್ಗದರ್ಶಿ + ಲೈವ್ MCP',
    introDesc: 'RICE ಪುಟಗಳು, B2B/FPO ಆ್ಯಪ್, ಹವಾಮಾನ, ಮಂಡಿ ದರ ಅಥವಾ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳ ಬಗ್ಗೆ ಕೇಳಿ.',
    placeholder: 'ಪ್ರಶ್ನೆ ಅಥವಾ ಪುಟದ ಬಗ್ಗೆ ಕೇಳಿ...',
    suggestions: [
      {
        label: 'B2B ಮತ್ತು ರೈತ ಸೂಪರ್-ಆ್ಯಪ್',
        promptPrefix: 'How do I use the B2B Buyer, FPO Cluster, and Farmer modes in the mobile app?',
      },
      {
        label: 'ಲೈವ್ ಹವಾಮಾನ ಮತ್ತು ಸಿಂಪಡಣೆ ಸಲಹೆ (MCP)',
        promptPrefix: 'Check live weather and spray safety',
      },
      {
        label: 'ಆಂಟಿ-ಗ್ಲಟ್ ಗೇಮ್ ಥಿಯರಿ ಮತ್ತು ಹೂಡಿಕೆದಾರರು',
        promptPrefix: 'Explain the Anti-Glut Game Theory simulator and where investors can inspect financials.',
      },
    ],
  },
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
  const parts = useAuiState((s) => s.message.parts);
  const status = useAuiState((s) => s.message.status);

  const hasVisiblePart = parts.some(
    (p) =>
      (p.type === 'text' && typeof p.text === 'string' && p.text.trim().length > 0) ||
      p.type === 'tool-call'
  );
  const isErrored = status?.type === 'incomplete' && status.reason === 'error';

  if (!hasVisiblePart && !isErrored) {
    return null;
  }

  return (
    <MessagePrimitive.Root className="flex justify-start py-1">
      <div className="max-w-[94%] rounded-2xl border border-slate-200 bg-white px-3 py-2.5 shadow-2xs">
        <MessagePrimitive.Parts
          components={{
            Text: RichAssistantText,
            tools: { Fallback: ToolCallBadge },
          }}
        />
        <MessagePrimitive.Error>
          <div className="mt-1 flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-950">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-700" />
            <span>Temporary network hiccup — please resend or tap a quick suggestion.</span>
          </div>
        </MessagePrimitive.Error>
      </div>
    </MessagePrimitive.Root>
  );
}

function CopilotThinkingStatus() {
  const isRunning = useAuiState((s) => s.thread.isRunning);
  const messages = useAuiState((s) => s.thread.messages);

  if (!isRunning) return null;

  const last = messages[messages.length - 1];
  const hasStreamedTextYet =
    last?.role === 'assistant' &&
    last.parts.some((p) => p.type === 'text' && typeof p.text === 'string' && p.text.trim().length > 0);

  if (hasStreamedTextYet) return null;

  return (
    <div className="py-1.5">
      <AiThinkingBanner compact />
    </div>
  );
}

function CopilotHeaderBadge({ lang, pathname, crop }: { lang: AppLang; pathname: string; crop: string }) {
  const isRunning = useAuiState((s) => s.thread.isRunning);
  const ui = COPILOT_UI[lang];

  return (
    <div className="flex items-center gap-2">
      <div className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-amber-400 text-slate-950">
        <Sparkles className={`h-3.5 w-3.5 ${isRunning ? 'animate-spin' : ''}`} />
      </div>
      <div>
        <div className="flex items-center gap-1.5 text-xs font-bold">
          <span>{ui.title}</span>
          {isRunning ? (
            <span className="inline-flex items-center gap-1 rounded bg-amber-400/25 px-1.5 py-0.5 font-mono text-[9px] text-amber-200 animate-pulse">
              <Loader2 className="h-2.5 w-2.5 animate-spin" />
              {ui.thinkingBadge}
            </span>
          ) : (
            <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/25 px-1.5 py-0.5 font-mono text-[9px] text-emerald-200">
              <Zap className="h-2.5 w-2.5 text-amber-300" /> Groq + MCP
            </span>
          )}
        </div>
        <div className="font-mono text-[9px] text-emerald-200/80">
          Route: {pathname} · {crop} · {LANG_META[lang].nativeLabel}
        </div>
      </div>
    </div>
  );
}

function CopilotActionButton() {
  const isRunning = useAuiState((s) => s.thread.isRunning);

  if (isRunning) {
    return (
      <ComposerPrimitive.Cancel
        aria-label="Stop generating"
        title="Stop generating"
        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-amber-500 text-slate-950 shadow-2xs transition-colors hover:bg-amber-400"
      >
        <Square className="h-3.5 w-3.5 fill-current" />
      </ComposerPrimitive.Cancel>
    );
  }

  return (
    <ComposerPrimitive.Send
      aria-label="Send message"
      className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#0A3B1E] text-white hover:bg-[#082d17] disabled:cursor-not-allowed disabled:opacity-45"
    >
      <Send className="h-3.5 w-3.5" />
    </ComposerPrimitive.Send>
  );
}

function CopilotTriggerButton() {
  const isRunning = useAuiState((s) => s.thread.isRunning);

  return (
    <AssistantModalPrimitive.Trigger asChild>
      <button
        type="button"
        aria-label="Open RICE Site Copilot & MCP Assistant"
        title="RICE AI Copilot (Groq + MCP)"
        className={`group relative flex size-11 cursor-pointer items-center justify-center rounded-full border bg-[#0A3B1E] text-white shadow-xl transition-transform hover:scale-105 hover:bg-[#082d17] ${
          isRunning ? 'border-amber-400 ring-4 ring-amber-300/35' : 'border-amber-300/60'
        }`}
      >
        {isRunning ? (
          <Sparkles className="h-5 w-5 animate-spin text-amber-300" />
        ) : (
          <Bot className="h-5 w-5 text-amber-300" />
        )}
        <span
          className={`absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white ${
            isRunning ? 'bg-amber-400 animate-ping' : 'bg-emerald-400 animate-pulse'
          }`}
        />
      </button>
    </AssistantModalPrimitive.Trigger>
  );
}

export default function RiceAiNavigator() {
  const pathname = usePathname() || '/';
  const { activePlot, lang } = useRiceOs();
  const ui = COPILOT_UI[lang];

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
          <CopilotTriggerButton />
        </AssistantModalPrimitive.Anchor>

        <AssistantModalPrimitive.Content
          side="top"
          align="end"
          sideOffset={12}
          className="z-50 flex h-[520px] w-[430px] max-h-[calc(100vh-5.5rem)] max-w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#FAF8F2] shadow-2xl"
        >
          <div className="flex items-center justify-between bg-gradient-to-r from-[#062414] to-[#0A3B1E] px-3.5 py-2.5 text-white">
            <CopilotHeaderBadge lang={lang} pathname={pathname} crop={activePlot.crop} />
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

          <ThreadPrimitive.Root className="flex min-h-0 flex-1 flex-col">
            <ThreadPrimitive.Viewport className="flex-1 overflow-y-auto px-3 py-2.5">
              <ThreadPrimitive.Empty>
                <div className="space-y-3 py-2">
                  <div className="rounded-xl border border-emerald-200 bg-white p-3 text-xs text-slate-700 shadow-2xs">
                    <div className="flex items-center gap-1.5 font-bold text-[#0A3B1E]">
                      <Compass className="h-3.5 w-3.5" />
                      <span>{ui.introTitle}</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{ui.introDesc}</p>
                  </div>

                  <div className="grid grid-cols-1 gap-1.5">
                    {ui.suggestions.map((item, idx) => {
                      const fullPrompt =
                        idx === 1
                          ? `${item.promptPrefix} for my ${activePlot.crop} plot in ${activePlot.hubName} using MCP tools.`
                          : item.promptPrefix;
                      return (
                        <ThreadPrimitive.Suggestion
                          key={item.label}
                          prompt={fullPrompt}
                          send
                          className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-[11px] font-semibold text-slate-700 transition-colors hover:border-emerald-400 hover:bg-emerald-50 hover:text-[#0A3B1E]"
                        >
                          {item.label} →
                        </ThreadPrimitive.Suggestion>
                      );
                    })}
                  </div>
                </div>
              </ThreadPrimitive.Empty>

              <ThreadPrimitive.Messages
                components={{
                  UserMessage: UserMessageBubble,
                  AssistantMessage: AssistantMessageBubble,
                }}
              />

              <CopilotThinkingStatus />
            </ThreadPrimitive.Viewport>

            <ComposerPrimitive.Root className="flex items-center gap-1.5 border-t border-slate-200 bg-white p-2.5">
              <ComposerPrimitive.Input
                aria-label={ui.placeholder}
                placeholder={ui.placeholder}
                className="min-w-0 flex-1 resize-none rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-500 focus:border-emerald-600 focus:outline-none"
                rows={1}
              />
              <CopilotActionButton />
            </ComposerPrimitive.Root>
          </ThreadPrimitive.Root>
        </AssistantModalPrimitive.Content>
      </AssistantModalPrimitive.Root>
    </AssistantRuntimeProvider>
  );
}
