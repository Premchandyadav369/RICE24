'use client';

import Link from 'next/link';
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
  const { lang, setLang } = useRiceOs();
  const isTe = lang === 'te';
  const copy = HEADER_COPY[lang];

  const navLinks = [
    { href: '/#platform', label: copy.nav.platform, badge: null },
    { href: '/app', label: copy.nav.superApp, badge: 'app' as const },
    { href: '/investors', label: copy.nav.investors, badge: null },
    { href: '/digital-twin', label: copy.nav.digitalTwin, badge: 'live' as const },
    { href: '/mcp', label: copy.nav.mcp, badge: '57' as const },
    { href: '/#team', label: copy.nav.team, badge: null },
  ];

  const langToggle = (
    <div className="inline-flex items-center gap-1 rounded-lg border border-amber-200/90 bg-[#FAF8F2] px-1.5 py-0.5 text-[11px] font-semibold text-slate-800">
      <Languages className="h-3.5 w-3.5 shrink-0 text-[#0A3B1E]" aria-hidden="true" />
      <select
        aria-label={copy.langLabel}
        value={lang}
        onChange={(e) => {
          const val = e.target.value;
          if (isAppLang(val)) setLang(val);
        }}
        className="h-7 cursor-pointer bg-transparent pr-1 text-[11px] font-semibold text-slate-900 focus:outline-none"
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
    <header className="sticky top-0 z-50 w-full border-b border-amber-200/60 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:px-4">
        <Link href="/" aria-label="RICE Home" className="shrink-0">
          <RiceLogo className="h-7 w-auto" />
        </Link>

        <nav
          key={lang}
          aria-label="Primary"
          className="rice-lang-fade hidden items-center gap-2 text-xs font-medium text-slate-600 lg:flex xl:gap-3"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-[#0A3B1E]"
            >
              <span>{link.label}</span>
              {link.badge === 'app' && (
                <span className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-amber-900">
                  B2B
                </span>
              )}
              {link.badge === 'live' && (
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
              )}
              {link.badge === '57' && (
                <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-[#0A3B1E]">
                  57
                </span>
              )}
            </Link>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-1.5 lg:flex">
          {langToggle}
          <A11yToolbar />
          <AuthSessionPill />
          <CommandPalette />
          <Link
            href="/#contact"
            className="hidden whitespace-nowrap px-1.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 2xl:inline-block"
          >
            {isTe ? 'సంప్రదించండి' : 'Contact'}
          </Link>
          <Button
            asChild
            size="sm"
            className="h-8 whitespace-nowrap rounded-lg bg-[#0A3B1E] px-3 text-xs font-medium text-white hover:bg-[#082d17]"
          >
            <Link href="/#platform">{isTe ? 'లైవ్ ప్లాట్‌ఫామ్' : 'Live Platform'}</Link>
          </Button>
        </div>

        <div className="flex items-center gap-1.5 lg:hidden">
          {langToggle}
          <A11yToolbar />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Menu className="h-4 w-4" />
                <span className="sr-only">Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-64 bg-white">
              <div className="mb-6 mt-2 flex items-center justify-between">
                <RiceLogo className="h-7 w-auto" />
                <Languages className="h-4 w-4 text-emerald-700" />
              </div>
              <nav className="flex flex-col gap-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/#weather-dashboard"
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  {isTe ? 'లైవ్ ఓపెన్‌వెదర్ స్టేషన్' : 'Live Weather Station'}
                </Link>
                <Link
                  href="/#positioning"
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  {isTe ? 'పోటీ వ్యత్యాసం' : 'Competitive Matrix'}
                </Link>
                <Link
                  href="/#pilot"
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  {isTe ? 'పైలట్ బుక్ చేయండి' : 'Request Pilot'}
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
