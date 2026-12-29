'use client';

import React, { useState, useRef, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  Bot,
  Compass,
  Loader2,
  Mic,
  Send,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';
import type { NavAction } from '@/app/api/ai/navigate/route';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  actions?: NavAction[];
  provider?: string;
  modelUsed?: string;
  latencyMs?: number;
}

const STARTER_PROMPTS = [
  { label: 'B2B Buyer RFQ & E-Way', q: 'Take me to the B2B buyer RFQ and E-Way assay demo' },
  { label: 'Farmer Pocket App', q: 'Show me all farmer features inside the mobile app' },
  { label: 'FPO Bulk Pool & DBT', q: 'Where can an FPO manage bulk fertilizer indent and dividends?' },
  { label: 'Scan Leaf Disease', q: 'I want to scan a diseased leaf photo for safe spray advice' },
  { label: 'Anti-Glut Game Theory', q: 'Open the anti-glut game theory simulator for investors' },
  { label: '57-Tool RICE MCP', q: 'Take me to the open-source RICE MCP studio' },
];

export default function RiceAiNavigator() {
  const router = useRouter();
  const pathname = usePathname();
  const { activePlot, selectHubById, lang } = useRiceOs();
  const isTe = lang === 'te';

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      provider: 'Groq LPU Copilot',
      content: isTe
        ? 'నమస్కారం! RICE ప్లాట్‌ఫామ్‌లో రైతు యాప్, B2B కొనుగోలుదారుల టెర్మినల్, FPO క్లస్టర్, గేమ్ థియరీ లేదా డిజిటల్ ట్విన్‌కు నేరుగా వెళ్ళడానికి అడగండి.'
        : 'Ask me anything about RICE — I can explain features or jump you straight into the Farmer App, FPO Cluster OS, B2B Buyer Terminal, Digital Twin, or MCP Studio.',
      actions: [
        { label: 'Open Farmer Mobile App', href: '/app', appPersona: 'farmer', appTab: 'home' },
        { label: 'Open B2B Buyer Terminal', href: '/app', appPersona: 'b2b', appTab: 'rfq' },
        { label: 'Anti-Glut Investor Room', href: '/investors#game-theory' },
      ],
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const executeNavAction = (action: NavAction) => {
    if (action.hubId) {
      selectHubById(action.hubId);
    }

    if (action.appPersona) {
      try {
        sessionStorage.setItem(
          'rice_pending_app_mode',
          JSON.stringify({ persona: action.appPersona, tab: action.appTab })
        );
      } catch {}
      if (pathname === '/app') {
        window.dispatchEvent(
          new CustomEvent('rice:switch-app-mode', {
            detail: { persona: action.appPersona, tab: action.appTab },
          })
        );
        return;
      }
      router.push('/app');
      return;
    }

    if (action.workspaceTab) {
      if (pathname === '/') {
        window.dispatchEvent(new CustomEvent('rice:switch-tab', { detail: action.workspaceTab }));
        document.getElementById('platform')?.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      try {
        sessionStorage.setItem('rice_pending_workspace_tab', action.workspaceTab);
      } catch {}
      router.push('/#platform');
      return;
    }

    if (action.href) {
      if (action.href.startsWith('/#') && pathname === '/') {
        const id = action.href.slice(2);
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      } else {
        router.push(action.href);
      }
    }
  };

  const sendQuery = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/navigate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          lang,
          currentPath: pathname,
          history: nextHistory.slice(-6).map((m) => ({ role: m.role, content: m.content })),
          plot: {
            hubName: activePlot.hubName,
            state: activePlot.state,
            crop: activePlot.crop,
            acres: activePlot.acres,
            modalPricePerQ: activePlot.modalPricePerQ,
          },
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data?.answer || 'Use the quick links below to navigate.',
          actions: Array.isArray(data?.actions) ? data.actions : undefined,
          provider: data?.provider,
          modelUsed: data?.modelUsed,
          latencyMs: data?.latencyMs,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          provider: 'Fallback Router',
          content: 'Connection hiccup — use these direct shortcuts across RICE:',
          actions: [
            { label: 'Farmer / B2B Mobile App', href: '/app', appPersona: 'farmer', appTab: 'home' },
            { label: '25-Workspace Decision Desk', href: '/#platform', workspaceTab: 'decision' },
          ],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceInput = () => {
    if (typeof window === 'undefined') return;
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;
    if (!SpeechRec) {
      sendQuery(input || 'Show me the B2B buyer terminal');
      return;
    }
    try {
      const rec = new SpeechRec() as {
        lang: string;
        interimResults: boolean;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      rec.lang = isTe ? 'te-IN' : 'en-IN';
      rec.interimResults = false;
      setListening(true);
      rec.onresult = (ev) => {
        const spoken = ev.results?.[0]?.[0]?.transcript;
        if (spoken) {
          sendQuery(spoken);
        }
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open RICE Groq AI Platform Navigator"
          className="group flex cursor-pointer items-center gap-2.5 rounded-full border border-amber-300/40 bg-[#0A3B1E] px-4 py-2.5 text-xs font-semibold text-white shadow-xl transition-all hover:scale-[1.03] hover:bg-[#082d17]"
        >
          <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-slate-950">
            <Bot className="h-3.5 w-3.5" />
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[#0A3B1E] animate-pulse" />
          </span>
          <div className="text-left">
            <div className="leading-none">{isTe ? 'RICE AI సహాయకుడు' : 'RICE AI Navigator'}</div>
            <div className="mt-0.5 font-mono text-[9px] text-amber-200/90">Groq LPU · Guide Everything</div>
          </div>
        </button>
      ) : (
        <div className="flex h-[510px] w-[355px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-[395px]">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-[#062414] to-[#0A3B1E] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-400 text-slate-950 shadow-xs">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <span>{isTe ? 'RICE AI నావిగేటర్' : 'RICE AI Platform Copilot'}</span>
                  <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[9px] text-emerald-200">
                    <Zap className="h-2.5 w-2.5 text-amber-300" /> Groq
                  </span>
                </div>
                <div className="font-mono text-[10px] text-emerald-200/80">
                  {activePlot.hubName} · {activePlot.crop}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI Navigator"
              className="cursor-pointer rounded-lg p-1 text-emerald-100 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Starter Chips */}
          <div className="flex gap-1.5 overflow-x-auto border-b border-slate-100 bg-slate-50 px-3 py-2">
            {STARTER_PROMPTS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => sendQuery(chip.q)}
                className="shrink-0 cursor-pointer rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 hover:text-[#0A3B1E]"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Conversation Feed */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-[#FAF8F2]/60 p-3.5 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed shadow-2xs ${
                    m.role === 'user'
                      ? 'bg-[#0A3B1E] text-white'
                      : 'border border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  <div>{m.content}</div>
                  {m.role === 'assistant' && m.actions && m.actions.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-slate-100 pt-2">
                      {m.actions.map((act, idx) => (
                        <button
                          key={`${m.id}-act-${idx}`}
                          type="button"
                          onClick={() => executeNavAction(act)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-700/20 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-[#0A3B1E] transition-colors hover:bg-[#0A3B1E] hover:text-white"
                        >
                          <Compass className="h-3 w-3 shrink-0" />
                          <span>{isTe && act.labelTe ? act.labelTe : act.label}</span>
                          <ArrowUpRight className="h-3 w-3 shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {m.role === 'assistant' && (m.modelUsed || m.provider) && (
                  <div className="mt-1 px-1 font-mono text-[9px] text-slate-400">
                    {m.provider}
                    {m.modelUsed ? ` · ${m.modelUsed}` : ''}
                    {typeof m.latencyMs === 'number' ? ` · ${m.latencyMs} ms` : ''}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-700" />
                <span>Groq LPU routing your request...</span>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuery(input);
            }}
            className="flex items-center gap-1.5 border-t border-slate-200 bg-white p-2.5"
          >
            <button
              type="button"
              onClick={handleVoiceInput}
              title="Voice command"
              className={`shrink-0 cursor-pointer rounded-xl border p-2 transition-colors ${
                listening
                  ? 'border-rose-300 bg-rose-50 text-rose-700 animate-pulse'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Mic className="h-4 w-4" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isTe ? 'ఎక్కడికి వెళ్లాలి? అడగండి...' : 'Ask to navigate anywhere or get advice...'}
              className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message to RICE AI Navigator"
              className="shrink-0 cursor-pointer rounded-xl bg-[#0A3B1E] p-2 text-white hover:bg-[#082d17] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
