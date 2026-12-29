import Link from 'next/link';
import { ArrowLeft, Lock } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy & DPDP 2023 Data Governance — RICE Bharat',
  description:
    'RICE Bharat Privacy Policy compliant with India Digital Personal Data Protection (DPDP) Act 2023, AgriStack UFSI consent artifacts, Supabase RLS security, and API scopes.',
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#FAF8F2] py-10 sm:py-14">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#0A3B1E]">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to RICE Home
        </Link>

        <article className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-mono text-[11px] font-semibold text-[#0A3B1E]">
            <Lock className="h-3.5 w-3.5" />
            <span>DPDP Act 2023 · AgriStack DEPA Consent · Zero Title Alienation</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
            Privacy Policy &amp; Farmer Data Sovereignty
          </h1>
          <p className="text-xs text-slate-500">Effective Date: December 2026 · Contact: rice140624@gmail.com</p>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-base font-semibold text-slate-900">1. Data Ownership &amp; Purpose Limitation</h2>
            <p>
              RICE Bharat processes plot coordinates, crop calendars, Soil Health Card metrics, Khata ledger entries, and B2B/FPO procurement confirmations strictly to provide agronomic guidance, weather/spray alerts, micro-cold logistics, and formal credit readiness workflows. Farmer land titles and operational records remain owned by the participating farmer and designated FPO.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-base font-semibold text-slate-900">2. Consent-Driven Architecture &amp; Scoped Access</h2>
            <p>
              Access to plot telemetry, farm Khata records, and B2B settlement actions is authenticated via Supabase Auth OTP/OAuth and governed by least-privilege OAuth scopes documented at <code>/.well-known/oauth-authorization-server</code> and <code>/.well-known/oauth-protected-resource</code>. No farmer personal data is sold to third-party brokers or unauthorized lenders.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-base font-semibold text-slate-900">3. Security Controls, Deletion &amp; Grievance Officer</h2>
            <p>
              All network requests run over HTTPS/TLS with Row-Level Security (RLS) controls on persistent Postgres records. Farmers and institutional partners may request export, correction, or erasure of personal records at any time by writing to <a href="mailto:rice140624@gmail.com" className="font-semibold text-[#0A3B1E] underline">rice140624@gmail.com</a> or calling <a href="tel:+919030822369" className="font-semibold text-[#0A3B1E] underline">+91 90308 22369</a>.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
