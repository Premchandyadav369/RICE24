'use client';

import Link from 'next/link';
import { RiceLogo } from '@/components/icons/rice-logo';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu } from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { href: '#workbench', label: 'Field Workbench' },
  { href: '#marketplace', label: 'Mandi Index' },
  { href: '#products-services', label: 'Infrastructure' },
  { href: '#interactive-journey', label: 'Farmer Journey' },
  { href: '#impact-calculators', label: 'Calculators' },
];

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
        <Link href="/" aria-label="RICE Home">
          <RiceLogo className="h-8 w-8" />
        </Link>

        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-4">
          <Link
            href="#franchisees"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Partner with us
          </Link>
          <Button asChild size="sm" className="rounded-lg bg-primary px-4 text-primary-foreground hover:bg-primary/90">
            <Link href="#workbench">Launch Workbench</Link>
          </Button>
        </div>

        <div className="lg:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="h-9 w-9 border-border">
                <Menu className="h-4 w-4 stroke-[1.5]" />
                <span className="sr-only">Open navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 bg-background">
              <div className="mt-2 mb-6">
                <RiceLogo className="h-8 w-8" />
              </div>
              <nav className="flex flex-col gap-1">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="#franchisees"
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  Partner with us
                </Link>
                <div className="pt-4">
                  <Button asChild className="w-full rounded-lg bg-primary text-primary-foreground">
                    <Link href="#workbench" onClick={() => setOpen(false)}>
                      Launch Workbench
                    </Link>
                  </Button>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
