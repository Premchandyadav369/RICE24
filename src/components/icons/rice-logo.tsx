import type { SVGProps } from 'react';

export function RiceLogo({ className = 'h-7 w-7', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <div className="inline-flex items-center gap-2">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 36 36"
        className={className}
        aria-label="RICE Logo"
        {...props}
      >
        <rect width="36" height="36" rx="8" fill="#0F5132" />
        <path
          d="M18 7.5C13.8 11.8 11.5 16.5 11.5 21.2C11.5 25.4 14.4 28.5 18 28.5C21.6 28.5 24.5 25.4 24.5 21.2C24.5 16.5 22.2 11.8 18 7.5Z"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M18 9V27.5M18 15.5L22.2 12.2M18 19.5L13.5 16M18 23.2L22.5 20"
          stroke="#FBBF24"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-base font-semibold tracking-tight text-slate-900">RICE</span>
    </div>
  );
}
