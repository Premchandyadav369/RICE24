import type { SVGProps } from 'react';

interface RiceLogoProps extends SVGProps<SVGSVGElement> {
  variant?: 'lockup' | 'mark' | 'wordmark';
  theme?: 'light' | 'dark';
  showTag?: boolean;
  showTagline?: boolean;
}

/**
 * Official RICE Brand Logo ("Revolution in Cultivating Excellence").
 * Geometric forest-green wordmark with beveled R and golden leaf negative-space emblem.
 */
export function RiceLogo({
  className = 'h-7 w-auto',
  variant = 'lockup',
  theme = 'light',
  showTag = false,
  showTagline = false,
  ...props
}: RiceLogoProps) {
  const isDark = theme === 'dark';
  const ink = isDark ? '#F8FAFC' : '#0A3B1E';
  const leaf = '#DF9F26';
  const vein = isDark ? '#07130E' : '#FFFFFF';
  const line = isDark ? '#34D399' : '#0A3B1E';

  if (variant === 'mark') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        className={className === 'h-7 w-auto' ? 'h-7 w-7' : className}
        aria-label="RICE Mark"
        {...props}
      >
        <rect width="64" height="64" rx="14" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
        {/* Beveled R with Golden Leaf */}
        <path
          d="M11 12H36C48 12 54 18.5 54 27.5C54 34.5 49.5 39.2 42.5 41L55 52H41.5L30.5 41.5H23V52H11V33H21C22.5 24 31.5 19.5 40.5 20.5C41.5 17.5 38.5 16 34 16H17.5L11 12Z"
          fill="#0A3B1E"
        />
        <path d="M21 34C25.5 23.5 34.5 19.5 43.5 21.5C39.5 30.5 31 35 21 34Z" fill={leaf} />
        <path d="M22.5 32.8C28.5 27.5 34.5 24.5 40.5 22.8" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  return (
    <div className="inline-flex flex-col items-start">
      <div className="inline-flex items-center gap-2.5">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox={showTagline ? '0 0 264 84' : '0 0 264 60'}
          className={className}
          aria-label="RICE — Revolution in Cultivating Excellence"
          {...props}
        >
          {/* Letter R with 45-degree chamfer + carved leaf bowl */}
          <path
            d="M4 6H36C51.5 6 60 14 60 25.5C60 34.5 54 40 44 42L61 56H44.5L29.5 42.5H19V56H4V32.5H16C18 21.5 29.5 15.5 42 16.5C42.5 12.5 38.5 11.5 33 11.5H12.5L4 6Z"
            fill={ink}
          />
          {/* Golden Leaf inside R */}
          <path d="M17.5 34C23.5 20.5 36.5 15.5 47.5 18.2C42.5 30 31.5 35.5 17.5 34Z" fill={leaf} />
          {/* Leaf Central Midrib Vein */}
          <path
            d="M19.5 32.6C27.5 26 35.5 22 44 19.8"
            stroke={vein}
            strokeWidth="1.7"
            strokeLinecap="round"
            fill="none"
          />

          {/* Letter I */}
          <rect x="74" y="6" width="14.5" height="50" fill={ink} />

          {/* Letter C */}
          <path
            d="M148 19.5C143.5 15.8 137.8 14 131.5 14C120 14 112 21 112 31C112 41 120 48 131.5 48C138.2 48 143.8 46 148.5 42L157.5 50.5C150.5 55.2 141.5 57.5 131 57.5C110.5 57.5 97 46 97 31C97 16 110.5 4.5 131 4.5C141.2 4.5 150 6.8 157 11.5L148 19.5Z"
            fill={ink}
          />

          {/* Letter E */}
          <path
            d="M170 6H219V16.8H184.5V25.6H214V36H184.5V45.2H220V56H170V6Z"
            fill={ink}
          />

          {/* Optional Tagline Row */}
          {showTagline && (
            <g>
              <line x1="4" y1="74" x2="26" y2="74" stroke={line} strokeWidth="1.4" />
              <text
                x="132"
                y="77.5"
                textAnchor="middle"
                fill={ink}
                fontSize="10.8"
                fontWeight="600"
                letterSpacing="0.8"
                fontFamily="Inter, system-ui, sans-serif"
              >
                Revolution in Cultivating Excellence
              </text>
              <line x1="238" y1="74" x2="260" y2="74" stroke={line} strokeWidth="1.4" />
            </g>
          )}
        </svg>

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
    </div>
  );
}

/** Sub-brand mark: s4ag Precision Agronomy Engine */
export function S4agMark({ className = 'h-6 w-6', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" className={className} aria-label="s4ag Mark" {...props}>
      <rect width="32" height="32" rx="8" fill="#0A3B1E" />
      <polygon points="16,6 24.5,11 24.5,21 16,26 7.5,21 7.5,11" fill="none" stroke="#34D399" strokeWidth="1.75" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="3" fill="#DF9F26" />
    </svg>
  );
}

/** Sub-brand mark: Mandi Direct Realization Index */
export function MandiMark({ className = 'h-6 w-6', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" className={className} aria-label="Mandi Mark" {...props}>
      <rect width="32" height="32" rx="8" fill="#0F172A" />
      <path d="M8 21L13.5 15.5L17.5 18.5L24 11" fill="none" stroke="#34D399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="24" cy="11" r="2" fill="#DF9F26" />
    </svg>
  );
}

/** Sub-brand mark: Kisan Digital Passport & Credit */
export function KisanPassMark({ className = 'h-6 w-6', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" className={className} aria-label="Kisan Passport Mark" {...props}>
      <rect width="32" height="32" rx="8" fill="#0A3B1E" />
      <path d="M16 6.5L24 10V16.5C24 21.2 20.6 24.8 16 26C11.4 24.8 8 21.2 8 16.5V10L16 6.5Z" fill="none" stroke="#FFFFFF" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M12.5 16.2L15 18.7L20 13.5" fill="none" stroke="#DF9F26" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
