import Link from 'next/link';
import { ArrowLeft, Compass, Cpu, Sparkles } from 'lucide-react';
import { InvestorDataRoom } from '@/components/sections/investor-data-room';
import { InvestorAntiglutSlide } from '@/components/sections/investor-antiglut-slide';
import { IndiaAgriRevolutionAtlas } from '@/components/sections/india-agri-revolution-atlas';
import { EmbeddedFintechEngine } from '@/components/sections/embedded-fintech-engine';
import { VentureThesisStudio } from '@/components/sections/venture-thesis-studio';
import CompetitivePositioningSection from '@/components/sections/competitive-positioning-section';
import DesignPhilosophySection from '@/components/sections/design-philosophy-section';
import SystemArchitectureTreesSection from '@/components/sections/system-architecture-trees';
import { StateUserWorkflowsSupabase } from '@/components/sections/state-user-workflows-supabase';
import { PartnersAndPilotSection, TractionSection } from '@/components/sections/yc-sections';
import { FlywheelAndMoatsSection, TrustAndRoadmapSection } from '@/components/sections/billion-dollar-sections';
import TeamSection from '@/components/sections/team-section';
import { FaqAndContactSuite } from '@/components/sections/faq-contact-suite';
import { EcosystemMarquee } from '@/components/sections/ecosystem-marquee';

export const metadata = {
  title: 'RICE Bharat — Institutional Investor Data Room, Moats & Technical Architecture',
  description:
    'Interactive institutional pitch deck, TAM/SAM/SOM thesis, 4-year cluster ARR modeler, embedded fintech take-rate waterfall, compounding moats, Supabase OS architecture, and AgriBench diligence.',
};

export default function InvestorsPage() {
  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#FAF8F2]">
      <div className="border-b border-amber-200/70 bg-white/90 py-3">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 text-xs">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-semibold text-slate-700 hover:text-[#0A3B1E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Farmer &amp; FPO Platform
          </Link>
          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-slate-600">
            <Link href="/app" className="inline-flex items-center gap-1 font-semibold text-[#0A3B1E] hover:underline">
              Mobile SuperApp &amp; B2B
            </Link>
            <Link href="/digital-twin" className="inline-flex items-center gap-1 hover:text-[#0A3B1E]">
              <Compass className="h-3.5 w-3.5 text-emerald-700" />
              6-Reality Digital Twin
            </Link>
            <Link href="/mcp" className="inline-flex items-center gap-1 hover:text-[#0A3B1E]">
              <Cpu className="h-3.5 w-3.5 text-sky-700" />
              RICE MCP Studio (64 Tools · 15/15 AgriBench)
            </Link>
            <span className="inline-flex items-center gap-1 font-bold text-amber-800">
              <Sparkles className="h-3.5 w-3.5" />
              Institutional Data Room &amp; Tech Stack
            </span>
          </div>
        </div>
      </div>

      <InvestorDataRoom />

      <section id="game-theory" className="mx-auto max-w-6xl px-4 sm:px-6 pb-14">
        <InvestorAntiglutSlide />
      </section>

      <VentureThesisStudio />
      <CompetitivePositioningSection />
      <FlywheelAndMoatsSection />
      <TractionSection />
      <TrustAndRoadmapSection />

      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-14">
        <EmbeddedFintechEngine />
      </section>

      <StateUserWorkflowsSupabase />
      <SystemArchitectureTreesSection />
      <DesignPhilosophySection />
      <IndiaAgriRevolutionAtlas />

      <TeamSection />
      <PartnersAndPilotSection />
      <FaqAndContactSuite />
      <EcosystemMarquee compact />
    </div>
  );
}
