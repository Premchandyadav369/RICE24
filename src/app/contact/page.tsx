import Link from 'next/link';
import { ArrowLeft, Mail, MapPin, Phone } from 'lucide-react';
import { FaqAndContactSuite } from '@/components/sections/faq-contact-suite';

export const metadata = {
  title: 'Contact RICE Bharat — Farmer Helpline, FPO Pilots & Enterprise Inquiries',
  description:
    'Direct contact channels for RICE Bharat: Phone/WhatsApp +91 90308 22369, Email rice140624@gmail.com, FPO 30–50 acre pilot intake, B2B buyer integration, and MCP developer support.',
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F2] pt-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#0A3B1E]">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to RICE Home
        </Link>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Contact RICE Bharat</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Reach our founding &amp; field operations desk for 30–50 acre FPO pilot agreements, B2B procurement integration, cold-storage hub partnerships, investor diligence, or <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">rice-mcp</code> commercial licensing.
          </p>
          <div className="mt-5 grid gap-4 text-xs sm:grid-cols-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <Phone className="h-4 w-4 text-emerald-700" />
              <div>
                <div className="font-semibold text-slate-900">Phone / WhatsApp</div>
                <a href="tel:+919030822369" className="font-mono text-[#0A3B1E] underline">+91 90308 22369</a>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <Mail className="h-4 w-4 text-emerald-700" />
              <div>
                <div className="font-semibold text-slate-900">Official Email</div>
                <a href="mailto:rice140624@gmail.com" className="font-mono text-[#0A3B1E] underline">rice140624@gmail.com</a>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <MapPin className="h-4 w-4 text-emerald-700" />
              <div>
                <div className="font-semibold text-slate-900">Field Proving Ground</div>
                <span className="text-slate-600">Palamaner &amp; Chittoor, Andhra Pradesh</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <FaqAndContactSuite />
    </div>
  );
}
