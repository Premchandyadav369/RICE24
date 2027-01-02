'use client';

import Link from 'next/link';
import { RiceLogo } from '@/components/icons/rice-logo';
import { Phone, Mail, MapPin } from 'lucide-react';
import { ALL_PLOT_HUBS } from '@/context/rice-os-context';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-[#FBF9F4]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-start">
          <div className="max-w-xs">
            <Link href="/" aria-label="RICE Home">
              <RiceLogo className="h-12 w-auto" showTagline />
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-slate-700">
              Revolution In Cultivating Excellence. Precision agronomy, micro-warehousing, and direct mandi infrastructure for Indian smallholders.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-xs sm:grid-cols-3">
            <div>
              <div className="font-semibold text-slate-950">Product</div>
              <ul className="mt-3 space-y-2 text-slate-700">
                <li><Link href="/#platform" className="hover:text-[#0A3B1E] hover:underline">Live OS &amp; Customer Desk</Link></li>
                <li><Link href="/app" className="hover:text-[#0A3B1E] hover:underline">Mobile SuperApp &amp; B2B Demo</Link></li>
                <li><Link href="/investors" className="hover:text-[#0A3B1E] hover:underline">Investor Data Room</Link></li>
                <li><Link href="/digital-twin" className="hover:text-[#0A3B1E] hover:underline">6-Reality Digital Twin</Link></li>
                <li><Link href="/mcp" className="hover:text-[#0A3B1E] hover:underline">RICE MCP Studio (70 Tools)</Link></li>
                <li><Link href="/investors#design-philosophy" className="hover:text-[#0A3B1E] hover:underline">{ALL_PLOT_HUBS.length} Hubs &amp; All-Crop Engine</Link></li>
              </ul>
            </div>
            <div>
              <div className="font-semibold text-slate-950">Company</div>
              <ul className="mt-3 space-y-2 text-slate-700">
                <li><Link href="/about" className="hover:text-[#0A3B1E] hover:underline">About RICE</Link></li>
                <li><Link href="/services" className="hover:text-[#0A3B1E] hover:underline">Our Services</Link></li>
                <li><Link href="/#how-it-works" className="hover:text-[#0A3B1E] hover:underline">End-to-End Flow</Link></li>
                <li><Link href="/investors#traction" className="hover:text-[#0A3B1E] hover:underline">Unit Economics</Link></li>
                <li><Link href="/#team" className="hover:text-[#0A3B1E] hover:underline">Founding Team</Link></li>
                <li><Link href="/contact" className="hover:text-[#0A3B1E] hover:underline">Contact Us</Link></li>
                <li><Link href="/privacy" className="hover:text-[#0A3B1E] hover:underline">Privacy &amp; DPDP</Link></li>
                <li><a href="/llms.txt" className="font-mono text-[11px] hover:text-[#0A3B1E] hover:underline">llms.txt</a></li>
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <div className="font-semibold text-slate-950">National Coverage</div>
              <ul className="mt-3 space-y-2 text-slate-700">
                <li className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-600" aria-hidden="true" />
                  <span>Pan-India (15 ICAR Zones)</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-slate-600" aria-hidden="true" />
                  <a href="tel:+919030822369" className="hover:text-[#0A3B1E] hover:underline">+91 90308 22369</a>
                </li>
                <li className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-slate-600" aria-hidden="true" />
                  <a href="mailto:rice140624@gmail.com" className="hover:text-[#0A3B1E] hover:underline">rice140624@gmail.com</a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-6 text-xs text-slate-700 sm:flex-row">
          <span>&copy; {year} RICE Bharat. All rights reserved.</span>
          <span>Powered by AP AI Living Labs, AGMARKNET, Open-Meteo, Google Maps &amp; s4ag · WCAG 2.1 AA Ready</span>
        </div>
      </div>
    </footer>
  );
}
