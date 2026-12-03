'use client';

interface RiceLogoProps {
  className?: string;
  variant?: 'lockup' | 'mark' | 'wordmark';
  theme?: 'light' | 'dark';
  showTag?: boolean;
  showTagline?: boolean;
}

/**
 * Official RICE Brand Logo ("Revolution in Cultivating Excellence").
 * Uses transparent PNG assets derived directly from the official brand mark.
 */
export function RiceLogo({
  className = 'h-7 w-auto',
  variant = 'lockup',
  theme = 'light',
  showTag = false,
  showTagline = false,
}: RiceLogoProps) {
  const isDark = theme === 'dark';

  if (variant === 'mark') {
    return (
      <img
        src="/icon-192.png"
        alt="RICE Mark"
        className={`${className === 'h-7 w-auto' ? 'h-7 w-7' : className} rounded-md object-contain`}
      />
    );
  }

  const src = showTagline ? '/images/rice-logo-clean.png' : '/images/rice-wordmark-clean.png';

  return (
    <div className="inline-flex items-center gap-2.5">
      <img
        src={src}
        alt="RICE — Revolution in Cultivating Excellence"
        className={`${className} object-contain ${isDark ? 'brightness-0 invert' : ''}`}
      />
      {showTag && (
        <span
          className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-widest ${
            isDark
              ? 'bg-emerald-500/15 text-emerald-300'
              : 'border border-emerald-200/80 bg-emerald-50 text-emerald-800'
          }`}
        >
          AGRI-OS
        </span>
      )}
    </div>
  );
}

/** Sub-brand mark: s4ag Precision Agronomy Engine */
export function S4agMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" className={className} aria-label="s4ag Mark">
      <rect width="32" height="32" rx="8" fill="#0A3B1E" />
      <polygon points="16,6 24.5,11 24.5,21 16,26 7.5,21 7.5,11" fill="none" stroke="#34D399" strokeWidth="1.75" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="3" fill="#DF9F26" />
    </svg>
  );
}

/** Sub-brand mark: Mandi Direct Realization Index */
export function MandiMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" className={className} aria-label="Mandi Mark">
      <rect width="32" height="32" rx="8" fill="#0F172A" />
      <path d="M8 21L13.5 15.5L17.5 18.5L24 11" fill="none" stroke="#34D399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="24" cy="11" r="2" fill="#DF9F26" />
    </svg>
  );
}

/** Sub-brand mark: Kisan Digital Passport & Credit */
export function KisanPassMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" className={className} aria-label="Kisan Passport Mark">
      <rect width="32" height="32" rx="8" fill="#0A3B1E" />
      <path d="M16 6.5L24 10V16.5C24 21.2 20.6 24.8 16 26C11.4 24.8 8 21.2 8 16.5V10L16 6.5Z" fill="none" stroke="#FFFFFF" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M12.5 16.2L15 18.7L20 13.5" fill="none" stroke="#DF9F26" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
