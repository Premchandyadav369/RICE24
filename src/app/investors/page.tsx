import Link from 'next/link';
import { ArrowLeft, Compass, Cpu, Sparkles } from 'lucide-react';
import { InvestorDataRoom } from '@/components/sections/investor-data-room';
import { EcosystemMarquee } from '@/components/sections/ecosystem-marquee';
import { IndiaAgriRevolutionAtlas } from '@/components/sections/india-agri-revolution-atlas';
import { EmbeddedFintechEngine } from '@/components/sections/embedded-fintech-engine';
import TeamSection from '@/components/sections/team-section';
import { PartnersAndPilotSection } from '@/components/sections/yc-sections';
import { FaqAndContactSuite } from '@/components/sections/faq-contact-suite';

export const metadata = {
  title: 'RICE Bharat — Institutional Investor Data Room & Capital Brief',
  description:
    'Interactive institutional pitch deck, TAM/SAM/SOM thesis, 4-year cluster ARR modeler, embedded fintech take-rate waterfall, and live AgriBench technical diligence.',
};

export default function InvestorsPage() {
  return (
    <main className="min-h-screen bg-[#FAF8F2]">
      <div className="border-b border-amber-200/70 bg-white/90 py-3">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 text-xs">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-semibold text-slate-700 hover:text-[#0A3B1E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Full Operating System
          </Link>
          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-slate-600">
            <Link href="/digital-twin" className="inline-flex items-center gap-1 hover:text-[#0A3B1E]">
              <Compass className="h-3.5 w-3.5 text-emerald-700" />
              6-Reality Digital Twin
            </Link>
            <Link href="/mcp" className="inline-flex items-center gap-1 hover:text-[#0A3B1E]">
              <Cpu className="h-3.5 w-3.5 text-sky-700" />
              RICE MCP Studio (57 Tools · 13/13 AgriBench)
            </Link>
            <span className="inline-flex items-center gap-1 font-bold text-amber-800">
              <Sparkles className="h-3.5 w-3.5" />
              Confidential Data Room Live
            </span>
          </div>
        </div>
      </div>

      <InvestorDataRoom />

      <IndiaAgriRevolutionAtlas />

      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-14">
        <EmbeddedFintechEngine />
      </section>

      <TeamSection />
      <PartnersAndPilotSection />

      <FaqAndContactSuite />

      <EcosystemMarquee compact />
    </main>
  );
}
