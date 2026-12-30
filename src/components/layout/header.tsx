'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { RiceLogo } from '@/components/icons/rice-logo';
import CommandPalette from '@/components/layout/command-palette';
import AuthSessionPill from '@/components/layout/auth-session-pill';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Languages } from 'lucide-react';
import { useState } from 'react';
import { useRiceOs } from '@/context/rice-os-context';
import { A11yToolbar } from '@/components/layout/a11y-toolbar';
import { HEADER_COPY, LANG_META, SUPPORTED_LANGS, isAppLang } from '@/lib/i18n';

export default function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { lang, setLang } = useRiceOs();
  const copy = HEADER_COPY[lang];

  const navLinks = [
    { href: '/#platform', match: '/', label: copy.nav.platform, badge: null },
    { href: '/app', match: '/app', label: copy.nav.superApp, badge: 'app' as const },
    { href: '/investors', match: '/investors', label: copy.nav.investors, badge: null },
    { href: '/digital-twin', match: '/digital-twin', label: copy.nav.digitalTwin, badge: 'live' as const },
    { href: '/mcp', match: '/mcp', label: copy.nav.mcp, badge: '64' as const },
    { href: '/#team', match: '/#team', label: copy.nav.team, badge: null },
  ];

  const langToggle = (
    <div className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-amber-200/90 bg-[#FAF8F2] px-2 py-0.5 text-[11px] font-semibold text-slate-800">
      <Languages className="h-3.5 w-3.5 shrink-0 text-[#0A3B1E]" aria-hidden="true" />
      <select
        aria-label={copy.langLabel}
        value={lang}
        onChange={(e) => {
          const val = e.target.value;
          if (isAppLang(val)) setLang(val);
        }}
        className="h-8 cursor-pointer bg-transparent pr-1 text-[11px] font-semibold text-slate-950 focus:outline-none"
      >
        {SUPPORTED_LANGS.map((code) => (
          <option key={code} value={code}>
            {LANG_META[code].nativeLabel}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-amber-200/70 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:px-4">
        <Link href="/" aria-label="RICE Home" className="shrink-0">
          <RiceLogo className="h-7 w-auto" />
        </Link>

        <nav
          key={lang}
          aria-label="Primary"
          className="rice-lang-fade hidden items-center gap-1.5 text-xs font-medium text-slate-700 lg:flex xl:gap-2.5"
        >
          {navLinks.map((link) => {
            const isCurrent = link.match !== '/' && pathname === link.match;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isCurrent ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 transition-colors ${
                  isCurrent
                    ? 'bg-emerald-50 font-semibold text-[#0A3B1E] ring-1 ring-emerald-200'
                    : 'hover:bg-slate-50 hover:text-[#0A3B1E]'
                }`}
              >
                <span>{link.label}</span>
                {link.badge === 'app' && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-amber-950">
                    B2B
                  </span>
                )}
                {link.badge === 'live' && (
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" aria-hidden="true" />
                )}
                {link.badge === '64' && (
                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-[#0A3B1E]">
                    64
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-1.5 lg:flex">
          {langToggle}
          <A11yToolbar />
          <AuthSessionPill />
          <CommandPalette />
          <Link
            href="/#contact"
            className="hidden whitespace-nowrap px-2 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-950 2xl:inline-block"
          >
            {copy.contact}
          </Link>
          <Button
            asChild
            size="sm"
            className="h-9 whitespace-nowrap rounded-lg bg-[#0A3B1E] px-3.5 text-xs font-semibold text-white hover:bg-[#082d17]"
          >
            <Link href="/#platform">{copy.livePlatform}</Link>
          </Button>
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          {langToggle}
          <CommandPalette />
          <A11yToolbar />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open navigation menu" className="h-9 w-9">
                <Menu className="h-5 w-5" aria-hidden="true" />
                <span className="sr-only">Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 bg-white">
              <div className="mb-5 mt-1 flex items-center justify-between pr-8">
                <RiceLogo className="h-7 w-auto" />
              </div>
              <div className="mb-4">
                <AuthSessionPill />
              </div>
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
                {navLinks.map((link) => {
                  const isCurrent = link.match !== '/' && pathname === link.match;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={isCurrent ? 'page' : undefined}
                      onClick={() => setOpen(false)}
                      className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                        isCurrent
                          ? 'bg-emerald-50 font-semibold text-[#0A3B1E]'
                          : 'text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
                <Link
                  href="/#weather-dashboard"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
                >
                  {copy.weatherStation}
                </Link>
                <Link
                  href="/#positioning"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
                >
                  {copy.compMatrix}
                </Link>
                <Link
                  href="/#pilot"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[#0A3B1E] bg-emerald-50 hover:bg-emerald-100"
                >
                  {copy.requestPilot}
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
