import type { SVGProps } from 'react';

export function RiceLogo({ className = 'h-7 w-auto', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 36 36"
        className={className}
        aria-label="RICE Emblem"
        {...props}
      >
        <rect width="36" height="36" rx="8" fill="#0C261C" />
        <path
          d="M18 7C13.5 11.5 11.2 16.5 11.2 21.5C11.2 25.8 14.2 29 18 29C21.8 29 24.8 25.8 24.8 21.5C24.8 16.5 22.5 11.5 18 7Z"
          fill="none"
          stroke="#F7F6F1"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M18 8.5V28M18 15L22.5 11.5M18 19.5L13 15.5M18 23.5L23 20"
          stroke="#D49B35"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span className="text-base font-semibold tracking-tight text-foreground">RICE</span>
        <span className="text-[11px] text-muted-foreground">Cultivating Excellence</span>
      </div>
    </div>
  );
}
