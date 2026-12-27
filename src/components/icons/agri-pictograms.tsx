import React from 'react';

export function PattaTitleLockSeal({ compact = false, isTe = false }: { compact?: boolean; isTe?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-emerald-300/60 bg-emerald-950/70 ${
        compact ? 'px-2.5 py-0.5 text-[10.5px]' : 'px-3 py-1 text-xs'
      } font-semibold text-emerald-100`}
    >
      <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path
          d="M10 1.8l6.2 2.4v4.4c0 4.1-2.6 7.4-6.2 8.7-3.6-1.3-6.2-4.6-6.2-8.7V4.2L10 1.8z"
          fill="#10B981"
          fillOpacity="0.24"
          stroke="#34D399"
          strokeWidth="1.4"
        />
        <rect x="7.5" y="9" width="5" height="4.2" rx="1" fill="#FBBF24" />
        <path d="M8.5 9V7.6a1.5 1.5 0 013 0V9" fill="none" stroke="#FDE68A" strokeWidth="1.3" />
      </svg>
      <span>{isTe ? '100% పట్టా భూమి హక్కు రైతుదే' : '100% Patta Land Title Kept by Farmer'}</span>
    </span>
  );
}

export function FertilizerBagIcon({ className = 'h-4 w-4 text-emerald-700' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M8 4h8l-1.2 3h-5.6L8 4z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <rect x="5.5" y="7" width="13" height="13.5" rx="3" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.6" />
      <text x="12" y="16" textAnchor="middle" fill="currentColor" fontSize="6.5" fontWeight="800" fontFamily="monospace">50kg</text>
    </svg>
  );
}

export function DripEmitterIcon({ className = 'h-4 w-4 text-sky-600' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M3 7h18M12 7v3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M12 12.2c-2.2 2.9-3.3 4.6-3.3 6a3.3 3.3 0 006.6 0c0-1.4-1.1-3.1-3.3-6z" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function ColdThermometerBadge({
  ambientC = 38,
  coldC = 12.5,
}: {
  ambientC?: number;
  coldC?: number;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-950/60 px-2.5 py-1 font-mono text-[10.5px] font-bold text-sky-100">
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 shrink-0 text-sky-300" fill="none" aria-hidden="true">
        <path d="M10 2v16M4.5 5.5l11 9M15.5 5.5l-11 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span className="text-rose-300 line-through">{ambientC}°C</span>
      <span>→</span>
      <span className="text-emerald-300">{coldC}°C Solar Cold</span>
    </span>
  );
}

export function CibrcSafetyStamp({ safe = true }: { safe?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[10.5px] font-bold ${
        safe
          ? 'border-emerald-400/35 bg-emerald-950/60 text-emerald-200'
          : 'border-rose-400/40 bg-rose-950/70 text-rose-200'
      }`}
    >
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 shrink-0" fill="none" aria-hidden="true">
        <path
          d="M10 2l6.5 2.5v4.5c0 4.2-2.7 7.5-6.5 8.8-3.8-1.3-6.5-4.6-6.5-8.8V4.5L10 2z"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        {safe ? (
          <path d="M7.2 10.2l2 2 3.8-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d="M7.5 7.5l5 5M12.5 7.5l-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        )}
      </svg>
      <span>{safe ? 'CIB&RC Zero-MRL Gate' : 'Banned Chemical Blocked'}</span>
    </span>
  );
}

export const CROP_PICTOGRAM_SPECS: Array<{
  name: string;
  labelTe: string;
  color: string;
  renderIcon: () => React.ReactNode;
}> = [
  {
    name: 'Tomato',
    labelTe: 'టమాటో',
    color: 'border-rose-200 bg-rose-50 text-rose-900',
    renderIcon: () => (
      <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" aria-hidden="true">
        <circle cx="10" cy="11.5" r="6" fill="#EF4444" />
        <path d="M10 5.5c-1.8-1-3.2-.5-3.8.2M10 5.5c1.8-1 3.2-.5 3.8.2M10 4v2" stroke="#15803D" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: 'Chilli',
    labelTe: 'మిరప',
    color: 'border-red-200 bg-red-50 text-red-900',
    renderIcon: () => (
      <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path d="M13 5c1 4-1.5 9-7.5 11.5 2.5-3.8 3.2-7.5 3.5-10.5l4-1z" fill="#DC2626" />
        <path d="M11.5 3.2l1.5 2" stroke="#15803D" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: 'Mango',
    labelTe: 'మామిడి',
    color: 'border-amber-200 bg-amber-50 text-amber-900',
    renderIcon: () => (
      <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path d="M11 4.5c3.2 0 5.2 2.4 4.8 5.8-.5 3.8-4.5 6.8-7.8 6-2.8-.7-3.4-3.7-2-6.6C7.3 6.9 9 4.5 11 4.5z" fill="#F59E0B" />
        <path d="M11 2.8v2.2" stroke="#15803D" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: 'Turmeric',
    labelTe: 'పసుపు',
    color: 'border-yellow-200 bg-yellow-50 text-yellow-900',
    renderIcon: () => (
      <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" aria-hidden="true">
        <ellipse cx="10" cy="11.5" rx="6" ry="3.2" fill="#D97706" transform="rotate(-18 10 11.5)" />
        <path d="M9 8.5c0-2.5 1.5-4.2 3-5" stroke="#15803D" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: 'Paddy',
    labelTe: 'వరి',
    color: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    renderIcon: () => (
      <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path d="M10 17V5M10 8l-3-2M10 8l3-2M10 12l-3-2M10 12l3-2" stroke="#B45309" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
];
