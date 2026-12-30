'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { HelpCircle, Info, Sparkles, X } from 'lucide-react';

export interface ExplainInputItem {
  label: string;
  value: string;
}

export interface ExplainPopoverProps {
  title: string;
  meaning: string;
  formula?: string;
  inputs?: ExplainInputItem[];
  source: string;
  confidence?: 'Live API' | 'ICAR / Govt Formula' | 'Simulation Model' | 'Verified Codebase';
  buttonLabel?: string;
  tone?: 'light' | 'dark';
  align?: 'left' | 'right';
}

export function ExplainPopover({
  title,
  meaning,
  formula,
  inputs,
  source,
  confidence = 'ICAR / Govt Formula',
  buttonLabel = 'Why?',
  tone = 'light',
  align = 'right',
}: ExplainPopoverProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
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

  const badgeColors =
    confidence === 'Live API'
      ? 'bg-emerald-100 text-[#0A3B1E] border-emerald-300'
      : confidence === 'Verified Codebase'
      ? 'bg-sky-100 text-sky-900 border-sky-300'
      : confidence === 'Simulation Model'
      ? 'bg-amber-100 text-amber-950 border-amber-300'
      : 'bg-slate-100 text-slate-800 border-slate-300';

  const triggerClass =
    tone === 'dark'
      ? 'border-white/25 bg-white/10 text-amber-200 hover:bg-white/20 hover:text-white'
      : 'border-emerald-200 bg-emerald-50/80 text-[#0A3B1E] hover:bg-emerald-100';

  return (
    <div ref={wrapRef} className="relative inline-flex items-center">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="dialog"
        className={`inline-flex min-h-[26px] cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold transition-colors ${triggerClass}`}
      >
        <HelpCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>{buttonLabel}</span>
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label={`Explanation: ${title}`}
          className={`absolute top-full z-50 mt-2 w-80 max-w-[90vw] rounded-2xl border border-slate-200 bg-white p-4 text-left text-slate-900 shadow-2xl ${
            align === 'left' ? 'left-0' : 'right-0'
          }`}
        >
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-950">
                <Info className="h-3.5 w-3.5 shrink-0 text-[#0A3B1E]" aria-hidden="true" />
                <span>{title}</span>
              </div>
              <span
                className={`mt-1 inline-block rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${badgeColors}`}
              >
                {confidence}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
              aria-label="Close explanation"
              className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-2.5 space-y-2.5 text-xs leading-relaxed">
            <p className="text-slate-700">{meaning}</p>

            {formula && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
                <div className="font-mono text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  Formula / Rule
                </div>
                <div className="mt-0.5 font-mono text-[11px] font-semibold text-slate-900 break-words">
                  {formula}
                </div>
              </div>
            )}

            {inputs && inputs.length > 0 && (
              <div className="grid grid-cols-2 gap-1.5">
                {inputs.map((inp) => (
                  <div
                    key={inp.label}
                    className="rounded-lg border border-slate-100 bg-[#FAF8F2] px-2 py-1.5"
                  >
                    <div className="text-[10px] text-slate-600">{inp.label}</div>
                    <div className="font-mono text-[11px] font-bold text-slate-900">{inp.value}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t border-slate-100 pt-2 font-mono text-[10px] text-slate-600">
              <strong className="text-slate-800">Source:</strong> {source}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export interface ModuleExplainStripProps {
  title: string;
  decisionSolved: string;
  howItWorks: string;
  formula?: string;
  dataSource: string;
  dataMode: 'Live API' | 'ICAR / Govt Formula' | 'Simulation Model' | 'Offline-First + Sync';
}

export function ModuleExplainStrip({
  title,
  decisionSolved,
  howItWorks,
  formula,
  dataSource,
  dataMode,
}: ModuleExplainStripProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border-b border-emerald-100 bg-emerald-50/55 px-4 py-2.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#0A3B1E] px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
            <Sparkles className="h-3 w-3 text-amber-300" aria-hidden="true" />
            <span>Explainability</span>
          </span>
          <span className="font-semibold text-slate-950">{title}:</span>
          <span className="text-slate-700">{decisionSolved}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full border border-emerald-200 bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-900">
            {dataMode}
          </span>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 font-mono text-[10px] font-bold text-[#0A3B1E] hover:bg-emerald-100"
          >
            <Info className="h-3 w-3" aria-hidden="true" />
            <span>{expanded ? 'Hide Logic' : 'How Calculated'}</span>
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-2.5 grid gap-2.5 border-t border-emerald-200/70 pt-2.5 sm:grid-cols-3">
          <div className="rounded-xl border border-emerald-100 bg-white p-2.5">
            <div className="font-mono text-[10px] font-bold uppercase text-slate-500">Logic &amp; Rationale</div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-700">{howItWorks}</p>
          </div>
          <div className="rounded-xl border border-emerald-100 bg-white p-2.5">
            <div className="font-mono text-[10px] font-bold uppercase text-slate-500">Formula &amp; Thresholds</div>
            <p className="mt-1 font-mono text-[11px] leading-relaxed text-slate-900">
              {formula || 'Deterministic multi-factor telemetry evaluation against regional agronomic bounds.'}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-100 bg-white p-2.5">
            <div className="font-mono text-[10px] font-bold uppercase text-slate-500">Data Provenance</div>
            <p className="mt-1 font-mono text-[11px] leading-relaxed text-emerald-950">{dataSource}</p>
          </div>
        </div>
      )}
    </div>
  );
}
