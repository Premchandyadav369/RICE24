'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Accessibility, AlignJustify, Check, Eye, RotateCcw, Sparkles, Volume2, Square, X } from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';
import { A11Y_COPY, HEADER_COPY, HERO_COPY, LANG_META } from '@/lib/i18n';

type FontScaleOption = '100%' | '115%' | '128%';

const SCALE_KEY = 'rice_a11y_scale';
const CONTRAST_KEY = 'rice_a11y_contrast';
const MOTION_KEY = 'rice_a11y_motion';
const READING_KEY = 'rice_a11y_reading';

export function A11yToolbar() {
  const { lang, activePlot } = useRiceOs();
  const copy = A11Y_COPY[lang];
  const headerCopy = HEADER_COPY[lang];
  const [open, setOpen] = useState(false);
  const [fontScale, setFontScale] = useState<FontScaleOption>('100%');
  const [highContrast, setHighContrast] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [readingComfort, setReadingComfort] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    try {
      const savedScale = localStorage.getItem(SCALE_KEY) as FontScaleOption | null;
      if (savedScale === '100%' || savedScale === '115%' || savedScale === '128%') {
        setFontScale(savedScale);
        document.documentElement.style.fontSize = savedScale;
      }
      const savedContrast = localStorage.getItem(CONTRAST_KEY) === 'high';
      if (savedContrast) {
        setHighContrast(true);
        document.documentElement.setAttribute('data-contrast', 'high');
      }
      const savedMotion = localStorage.getItem(MOTION_KEY) === 'reduced';
      if (savedMotion) {
        setReducedMotion(true);
        document.documentElement.setAttribute('data-motion', 'reduced');
      }
      const savedReading = localStorage.getItem(READING_KEY) === 'comfort';
      if (savedReading) {
        setReadingComfort(true);
        document.documentElement.setAttribute('data-reading', 'comfort');
      }
    } catch {
      // ignore storage failure
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, [open]);

  const applyScale = (next: FontScaleOption) => {
    setFontScale(next);
    document.documentElement.style.fontSize = next;
    try {
      localStorage.setItem(SCALE_KEY, next);
    } catch {}
  };

  const toggleContrast = () => {
    const next = !highContrast;
    setHighContrast(next);
    if (next) {
      document.documentElement.setAttribute('data-contrast', 'high');
    } else {
      document.documentElement.removeAttribute('data-contrast');
    }
    try {
      localStorage.setItem(CONTRAST_KEY, next ? 'high' : 'normal');
    } catch {}
  };

  const toggleMotion = () => {
    const next = !reducedMotion;
    setReducedMotion(next);
    if (next) {
      document.documentElement.setAttribute('data-motion', 'reduced');
    } else {
      document.documentElement.removeAttribute('data-motion');
    }
    try {
      localStorage.setItem(MOTION_KEY, next ? 'reduced' : 'full');
    } catch {}
  };

  const toggleReadingComfort = () => {
    const next = !readingComfort;
    setReadingComfort(next);
    if (next) {
      document.documentElement.setAttribute('data-reading', 'comfort');
    } else {
      document.documentElement.removeAttribute('data-reading');
    }
    try {
      localStorage.setItem(READING_KEY, next ? 'comfort' : 'standard');
    } catch {}
  };

  const toggleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const pageHeading = document.querySelector('h1')?.textContent?.trim();
    const heroFarmer = HERO_COPY[lang].personas.farmer;
    const headline = pageHeading || heroFarmer.headline;
    const text = `${headline}. Active plot: ${activePlot.hubName}, ${activePlot.crop}, modal price ${activePlot.modalPricePerQ} rupees per quintal.`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = LANG_META[lang].speechLocale;
    utterance.rate = 0.94;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleReset = () => {
    applyScale('100%');
    setHighContrast(false);
    setReducedMotion(false);
    setReadingComfort(false);
    document.documentElement.removeAttribute('data-contrast');
    document.documentElement.removeAttribute('data-motion');
    document.documentElement.removeAttribute('data-reading');
    try {
      localStorage.removeItem(SCALE_KEY);
      localStorage.removeItem(CONTRAST_KEY);
      localStorage.removeItem(MOTION_KEY);
      localStorage.removeItem(READING_KEY);
    } catch {}
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
  };

  const isCustomized = fontScale !== '100%' || highContrast || reducedMotion || readingComfort;

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={copy.title}
        title={copy.title}
        className={`inline-flex h-9 min-w-[36px] cursor-pointer items-center justify-center gap-1 rounded-lg border px-2 text-[11px] font-semibold transition-colors ${
          isCustomized || open
            ? 'border-[#0A3B1E] bg-emerald-50 text-[#0A3B1E]'
            : 'border-amber-200/90 bg-[#FAF8F2] text-slate-800 hover:bg-amber-50'
        }`}
      >
        <Accessibility className="h-3.5 w-3.5 text-[#0A3B1E]" aria-hidden="true" />
        <span className="hidden 2xl:inline">{headerCopy.a11yBtn}</span>
        {isCustomized && (
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={copy.title}
          className="absolute right-0 top-10 z-50 w-72 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl"
        >
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-950">
                <Accessibility className="h-3.5 w-3.5 text-[#0A3B1E]" aria-hidden="true" />
                <span>{copy.title}</span>
              </div>
              <p className="mt-0.5 text-[10px] leading-snug text-slate-600">{copy.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close accessibility menu"
              className="cursor-pointer rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 space-y-3 text-xs">
            {/* Font size selector */}
            <div>
              <div className="mb-1.5 text-[11px] font-semibold text-slate-700">{copy.textSize}</div>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
                {(['100%', '115%', '128%'] as FontScaleOption[]).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={fontScale === opt}
                    onClick={() => applyScale(opt)}
                    className={`cursor-pointer rounded-md py-1.5 font-mono text-[11px] font-semibold transition-colors ${
                      fontScale === opt
                        ? 'bg-[#0A3B1E] text-white shadow-2xs'
                        : 'text-slate-700 hover:bg-white'
                    }`}
                  >
                    {opt === '100%' ? 'A 100%' : opt === '115%' ? 'A+ 115%' : 'A++ 128%'}
                  </button>
                ))}
              </div>
            </div>

            {/* High Contrast + Reduced Motion toggles */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                aria-pressed={highContrast}
                onClick={toggleContrast}
                className={`flex cursor-pointer items-center justify-between rounded-lg border px-2.5 py-2 text-[11px] font-semibold ${
                  highContrast
                    ? 'border-[#0A3B1E] bg-[#0A3B1E] !text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.highContrast}</span>
                </span>
                {highContrast && <Check className="h-3 w-3" />}
              </button>

              <button
                type="button"
                aria-pressed={reducedMotion}
                onClick={toggleMotion}
                className={`flex cursor-pointer items-center justify-between rounded-lg border px-2.5 py-2 text-[11px] font-semibold ${
                  reducedMotion
                    ? 'border-[#0A3B1E] bg-[#0A3B1E] !text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.reducedMotion}</span>
                </span>
                {reducedMotion && <Check className="h-3 w-3" />}
              </button>
            </div>

            {/* Reading Comfort Toggle */}
            <button
              type="button"
              aria-pressed={readingComfort}
              onClick={toggleReadingComfort}
              className={`flex w-full cursor-pointer items-center justify-between rounded-lg border px-2.5 py-2 text-[11px] font-semibold ${
                readingComfort
                  ? 'border-[#0A3B1E] bg-[#0A3B1E] !text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <AlignJustify className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.readingComfort}</span>
              </span>
              {readingComfort && <Check className="h-3 w-3" />}
            </button>

            {/* Voice Readout */}
            <button
              type="button"
              onClick={toggleSpeak}
              className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-[11px] font-bold transition-colors ${
                speaking
                  ? 'border-amber-500 bg-amber-100 text-amber-950'
                  : 'border-emerald-200 bg-emerald-50 text-[#0A3B1E] hover:bg-emerald-100'
              }`}
            >
              {speaking ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>{copy.stopReading}</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {copy.readPage} ({LANG_META[lang].nativeLabel})
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="flex w-full cursor-pointer items-center justify-center gap-1 rounded-md py-1 text-[10px] font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>{copy.reset}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
