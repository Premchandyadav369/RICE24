'use client';

import React, { useMemo, useRef, useEffect } from 'react';
import Link from 'next/link';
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

/** Safely renders inline markdown links `[Label](/route)` and `**bold**` as real clickable Next.js links */
function RichAssistantText({ text }: { text: string }) {
  const lines = text.split('\n');

  const renderInline = (line: string, lineIdx: number) => {
    const tokenRegex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g;
    const parts = line.split(tokenRegex);
    return parts.map((part, idx) => {
      const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        const isInternal = href.startsWith('/') || href.startsWith('#');
        if (isInternal) {
          return (
            <Link
              key={`${lineIdx}-${idx}`}
              href={href}
              className="inline-flex items-center gap-0.5 rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-[#0A3B1E] underline decoration-emerald-600/40 underline-offset-2 hover:bg-emerald-100"
            >
              {label}
            </Link>
          );
        }
        return (
          <a
            key={`${lineIdx}-${idx}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-emerald-700 underline underline-offset-2"
          >
            {label}
          </a>
        );
      }
      const boldMatch = part.match(/^\*\*([^*]+)\*\*$/);
      if (boldMatch) {
        return (
          <strong key={`${lineIdx}-${idx}`} className="font-semibold text-slate-950">
            {boldMatch[1]}
          </strong>
        );
      }
      const codeMatch = part.match(/^`([^`]+)`$/);
      if (codeMatch) {
        return (
          <code
            key={`${lineIdx}-${idx}`}
            className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[10px] text-slate-800"
          >
            {codeMatch[1]}
          </code>
        );
      }
      return <React.Fragment key={`${lineIdx}-${idx}`}>{part}</React.Fragment>;
    });
  };

  return (
    <div className="space-y-1.5 text-xs leading-relaxed text-slate-800">
      {lines.map((line, i) =>
        line.trim() === '' ? (
          <div key={i} className="h-1" />
        ) : (
          <p key={i}>{renderInline(line, i)}</p>
        )
      )}
    </div>
  );
}

function ToolCallBadge({ toolName, result }: ToolCallMessagePartProps) {
  const done = result !== undefined;
  return (
    <div className="my-1 inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2 py-1 font-mono text-[10px] text-emerald-900">
      {done ? (
        <CheckCircle2 className="h-3 w-3 text-emerald-700" />
      ) : (
        <Loader2 className="h-3 w-3 animate-spin text-emerald-700" />
      )}
      <Wrench className="h-2.5 w-2.5 text-emerald-700" />
      <span>{toolName}</span>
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
          className="z-50 flex h-[500px] w-[400px] max-h-[calc(100vh-5.5rem)] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#FAF8F2] shadow-2xl"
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
