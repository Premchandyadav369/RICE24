import type { SVGProps } from 'react';

interface RiceLogoProps extends SVGProps<SVGSVGElement> {
  variant?: 'lockup' | 'mark' | 'wordmark';
  theme?: 'light' | 'dark';
  showTag?: boolean;
}

/**
 * Minimal, geometric brand mark for RICE (Revolution In Cultivating Excellence).
 * Combines a precision rice-kernel silhouette with an apex telemetry node.
 */
export function RiceLogo({
  className = 'h-7 w-7',
  variant = 'lockup',
  theme = 'light',
  showTag = false,
  ...props
}: RiceLogoProps) {
  const isDark = theme === 'dark';

  const mark = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 36 36"
      className={className}
      aria-label="RICE Logo"
      {...props}
    >
      <defs>
        <linearGradient id="rice-badge-grad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#072216" />
          <stop offset="100%" stopColor="#0F5132" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="9" fill="url(#rice-badge-grad)" />
      <rect
        x="0.75"
        y="0.75"
        width="34.5"
        height="34.5"
        rx="8.25"
        fill="none"
        stroke="#34D399"
        strokeOpacity="0.22"
        strokeWidth="1"
      />
      {/* Precision kernel contour */}
      <path
        d="M18 7.5C13.4 11.9 11.2 16.7 11.2 21.3C11.2 25.3 14.2 28.4 18 28.4C21.8 28.4 24.8 25.3 24.8 21.3C24.8 16.7 22.6 11.9 18 7.5Z"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      {/* Central axis & diagonal telemetry vein */}
      <path
        d="M18 13.5V28.2M18 20.5L22.3 16.4"
        stroke="#34D399"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      {/* Apex data node */}
      <circle cx="18" cy="12.2" r="2" fill="#FBBF24" />
    </svg>
  );

  if (variant === 'mark') return mark;

  const wordmark = (
    <span className="inline-flex items-baseline gap-1.5">
      <span
        className={`text-[17px] font-bold tracking-[-0.03em] ${
          isDark ? 'text-white' : 'text-slate-950'
        }`}
      >
        RICE
      </span>
      {showTag && (
        <span
          className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-widest ${
            isDark
              ? 'bg-emerald-500/15 text-emerald-300'
              : 'bg-emerald-50 text-emerald-800 border border-emerald-200/80'
          }`}
        >
          AGRI-OS
        </span>
      )}
    </span>
  );

  if (variant === 'wordmark') return wordmark;

  return (
    <div className="inline-flex items-center gap-2.5">
      {mark}
      {wordmark}
    </div>
  );
}

/** Sub-brand mark: s4ag Precision Agronomy Engine */
export function S4agMark({ className = 'h-6 w-6', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" className={className} aria-label="s4ag Mark" {...props}>
      <rect width="32" height="32" rx="8" fill="#0B3D26" />
      <polygon points="16,6 24.5,11 24.5,21 16,26 7.5,21 7.5,11" fill="none" stroke="#34D399" strokeWidth="1.75" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="3" fill="#FBBF24" />
    </svg>
  );
}

/** Sub-brand mark: Mandi Direct Realization Index */
export function MandiMark({ className = 'h-6 w-6', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" className={className} aria-label="Mandi Mark" {...props}>
      <rect width="32" height="32" rx="8" fill="#0F172A" />
      <path d="M8 21L13.5 15.5L17.5 18.5L24 11" fill="none" stroke="#34D399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="24" cy="11" r="2" fill="#FBBF24" />
    </svg>
  );
}

/** Sub-brand mark: Kisan Digital Passport & Credit */
export function KisanPassMark({ className = 'h-6 w-6', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" className={className} aria-label="Kisan Passport Mark" {...props}>
      <rect width="32" height="32" rx="8" fill="#072216" />
      <path d="M16 6.5L24 10V16.5C24 21.2 20.6 24.8 16 26C11.4 24.8 8 21.2 8 16.5V10L16 6.5Z" fill="none" stroke="#FFFFFF" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M12.5 16.2L15 18.7L20 13.5" fill="none" stroke="#34D399" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
