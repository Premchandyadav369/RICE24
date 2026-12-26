'use client';

import React, { useState } from 'react';
import { Globe2 } from 'lucide-react';

interface CountryFlagProps {
  iso: string;
  name?: string;
  className?: string;
}

/**
 * Renders crisp 4x3 vector SVG country flags bundled locally in `/flags/{iso}.svg`
 * so flags always appear in full color across Windows, macOS, Linux, and mobile browsers.
 */
export function CountryFlag({ iso, name, className = 'h-3.5 w-5' }: CountryFlagProps) {
  const cleanIso = (iso || '').trim().toLowerCase();
  const [failed, setFailed] = useState(false);

  if (!/^[a-z]{2}$/.test(cleanIso) || failed) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-[2px] border border-slate-200 bg-slate-100 text-slate-600 ${className}`}
        title={name || cleanIso.toUpperCase()}
      >
        <Globe2 className="h-3 w-3" aria-hidden="true" />
      </span>
    );
  }

  return (
    <img
      src={`/flags/${cleanIso}.svg`}
      alt={name ? `${name} flag` : `${cleanIso.toUpperCase()} flag`}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`inline-block shrink-0 rounded-[2px] border border-slate-200/90 object-cover shadow-2xs ${className}`}
    />
  );
}
