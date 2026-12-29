'use client';

import Link from 'next/link';
import { RiceLogo } from '@/components/icons/rice-logo';
import { Phone, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-start">
          <div className="max-w-xs">
            <Link href="/" aria-label="RICE Home">
              <RiceLogo className="h-12 w-auto" showTagline />
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              Revolution In Cultivating Excellence. Precision agronomy, micro-warehousing, and direct mandi infrastructure for Indian smallholders.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-xs sm:grid-cols-3">
            <div>
              <div className="font-semibold text-slate-900">Product</div>
              <ul className="mt-3 space-y-2 text-slate-500">
                <li><Link href="/#platform" className="hover:text-slate-900">Live OS &amp; Customer Desk</Link></li>
                <li><Link href="/app" className="hover:text-slate-900">Mobile SuperApp &amp; B2B Demo</Link></li>
                <li><Link href="/investors" className="hover:text-slate-900">Investor Data Room</Link></li>
                <li><Link href="/digital-twin" className="hover:text-slate-900">6-Reality Digital Twin</Link></li>
                <li><Link href="/mcp" className="hover:text-slate-900">RICE MCP Studio</Link></li>
                <li><Link href="/investors#design-philosophy" className="hover:text-slate-900">24 Hubs &amp; All-Crop Engine</Link></li>
              </ul>
            </div>
            <div>
              <div className="font-semibold text-slate-900">Company</div>
              <ul className="mt-3 space-y-2 text-slate-500">
                <li><Link href="/#how-it-works" className="hover:text-slate-900">End-to-End Flow</Link></li>
                <li><Link href="/investors#traction" className="hover:text-slate-900">Unit Economics</Link></li>
                <li><Link href="/#team" className="hover:text-slate-900">Founding Team</Link></li>
                <li><Link href="/#faq" className="hover:text-slate-900">FAQs &amp; Support</Link></li>
                <li><Link href="/#contact" className="hover:text-slate-900">Direct Contact Desk</Link></li>
                <li><Link href="/#pilot" className="hover:text-slate-900">Book a Pilot</Link></li>
                <li><a href="/llms.txt" className="font-mono text-[11px] hover:text-slate-900">llms.txt</a></li>
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <div className="font-semibold text-slate-900">National Coverage</div>
              <ul className="mt-3 space-y-2 text-slate-500">
                <li className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  <span>Pan-India (15 ICAR Zones)</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  <a href="tel:+919030822369" className="hover:text-slate-900">+91 90308 22369</a>
                </li>
                <li className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  <a href="mailto:rice140624@gmail.com" className="hover:text-slate-900">rice140624@gmail.com</a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row">
          <span>&copy; {year} RICE Bharat. All rights reserved.</span>
          <span>Powered by data.gov.in AGMARKNET, Open-Meteo, Google Maps &amp; s4ag Agronomy</span>
        </div>
      </div>
    </footer>
  );
}
