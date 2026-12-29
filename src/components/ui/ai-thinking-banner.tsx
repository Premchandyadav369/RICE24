'use client';

import React, { useEffect, useState } from 'react';
import { Bot, Sparkles } from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';
import type { AppLang } from '@/lib/i18n';

const THINKING_PHASES: Record<AppLang, string[]> = {
  en: [
    'Understanding your farm plot & route...',
    'Querying live Groq AI + RICE data...',
    'Formatting structured recommendations...',
  ],
  te: [
    'మీ పొలం వివరాలను పరిశీలిస్తోంది...',
    'లైవ్ వాతావరణం & మండి డేటా సేకరిస్తోంది...',
    'సమాధానాన్ని చక్కగా రూపొందిస్తోంది...',
  ],
  hi: [
    'आपके खेत और प्रश्न को समझ रहा है...',
    'लाइव मौसम और मंडी डेटा जांच रहा है...',
    'सटीक उत्तर तैयार कर रहा है...',
  ],
  ta: [
    'உங்கள் பண்ணை தகவலை ஆராய்கிறது...',
    'நேரடி வானிலை மற்றும் மண்டி தரவு பெறுகிறது...',
    'பதிலை தெளிவாக வடிவமைக்கிறது...',
  ],
  kn: [
    'ನಿಮ್ಮ ಜಮೀನಿನ ವಿವರ ಪರಿಶೀಲಿಸುತ್ತಿದೆ...',
    'ಲೈವ್ ಹವಾಮಾನ ಮತ್ತು ಮಂಡಿ ಡೇಟಾ ಪಡೆಯುತ್ತಿದೆ...',
    'ಸ್ಪಷ್ಟ ಉತ್ತರ ಸಿದ್ಧಪಡಿಸುತ್ತಿದೆ...',
  ],
};

interface AiThinkingBannerProps {
  title?: string;
  compact?: boolean;
  tone?: 'light' | 'dark';
}

export function AiThinkingBanner({
  title,
  compact = false,
  tone = 'light',
}: AiThinkingBannerProps) {
  const { lang } = useRiceOs();
  const [phaseIdx, setPhaseIdx] = useState(0);
  const phases = THINKING_PHASES[lang];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setPhaseIdx((prev) => (prev + 1) % phases.length);
    }, 1500);
    return () => window.clearInterval(timer);
  }, [phases.length]);

  const activeText = title || phases[phaseIdx];

  return (
    <div
      role="status"
      aria-live="polite"
      className={`rice-ai-shimmer rounded-2xl border ${
        compact ? 'px-3 py-2.5' : 'px-4 py-3'
      } ${
        tone === 'dark'
          ? 'border-emerald-400/35 bg-slate-900/90 text-emerald-100'
          : 'border-emerald-200 bg-white text-slate-800 shadow-2xs'
      }`}
    >
      <div className="flex items-center gap-2.5">
        <div className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#0A3B1E] text-amber-300 shadow-2xs">
          <Bot className="h-3.5 w-3.5" aria-hidden="true" />
          <span
            className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-white animate-ping"
            aria-hidden="true"
          />
          <span
            className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-white"
            aria-hidden="true"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold">
            <Sparkles
              className={`h-3 w-3 shrink-0 ${
                tone === 'dark' ? 'text-amber-300' : 'text-emerald-700'
              }`}
              aria-hidden="true"
            />
            <span className="truncate">{activeText}</span>
          </div>

          <div className="mt-1.5 flex items-center gap-1.5">
            <div className="flex h-3 items-end gap-0.5" aria-hidden="true">
              <span
                className="rice-wave-bar h-3 w-1 rounded-full bg-emerald-500"
                style={{ animationDelay: '0ms' }}
              />
              <span
                className="rice-wave-bar h-3 w-1 rounded-full bg-amber-400"
                style={{ animationDelay: '150ms' }}
              />
              <span
                className="rice-wave-bar h-3 w-1 rounded-full bg-emerald-600"
                style={{ animationDelay: '300ms' }}
              />
              <span
                className="rice-wave-bar h-3 w-1 rounded-full bg-amber-500"
                style={{ animationDelay: '450ms' }}
              />
            </div>
            <div
              className={`h-1.5 flex-1 rounded-full ${
                tone === 'dark' ? 'bg-white/10' : 'bg-emerald-100/80'
              }`}
            >
              <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-emerald-500 to-amber-400" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
