'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Phone, Mail, MapPin, ExternalLink } from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons/whatsapp-icon';
import { RiceLogo } from '@/components/icons/rice-logo';
import { useToast } from '@/hooks/use-toast';

export default function Footer() {
  const [email, setEmail] = useState('');
  const { toast } = useToast();

  const footerLinks = [
    { href: '#workbench', label: 'Agronomy Workbench' },
    { href: '#marketplace', label: 'Mandi Index' },
    { href: '#products-services', label: 'Micro-Storage' },
    { href: '#franchisees', label: 'Apply as Franchisee' },
  ];

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast({
      title: 'Subscribed to RICE Updates',
      description: `${email} has been added to our seasonal agronomy and pilot dispatches.`,
    });
    setEmail('');
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-card">
      <div className="container mx-auto max-w-7xl px-4 py-12 md:px-6">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-4">
          <div className="flex flex-col items-start gap-3">
            <Link href="/" aria-label="RICE Home">
              <RiceLogo className="h-8 w-8" />
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Revolution In Cultivating Excellence. Empowering India’s smallholders with practitioner-grounded agronomy, local cold storage, and transparent markets.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-foreground">Platform</h3>
            <ul className="space-y-2.5">
              {footerLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-foreground">Contact</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 stroke-[1.5] text-primary" />
                <a href="tel:+919030822369" className="transition-colors hover:text-primary">
                  +91 90308 22369
                </a>
              </li>
              <li className="flex items-center gap-2">
                <WhatsAppIcon className="h-4 w-4 text-primary" />
                <a
                  href="https://wa.me/919030822369"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-primary"
                >
                  WhatsApp Desk
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 stroke-[1.5] text-primary" />
                <a href="mailto:rice140624@gmail.com" className="transition-colors hover:text-primary">
                  rice140624@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-primary" />
                <div>
                  <a
                    href="https://maps.app.goo.gl/iQ3ybKUJhkiMB48b7"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-foreground transition-colors hover:text-primary"
                  >
                    <span>Palamaner, Chittoor</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <span className="block text-xs text-muted-foreground">Andhra Pradesh, India</span>
                </div>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-foreground">Field Dispatches</h3>
            <p className="mb-3 text-sm text-muted-foreground">
              Seasonal crop advisories, mandi updates, and rural hub openings.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Join
              </button>
            </form>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; {currentYear} RICE — Revolution In Cultivating Excellence. All rights reserved.</p>
          <p>Grounded in s4ag practitioner agronomy protocols.</p>
        </div>
      </div>
    </footer>
  );
}
