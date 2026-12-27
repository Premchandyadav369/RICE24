import HeroSection from '@/components/sections/hero-section';
import {
  BarChart3,
  Briefcase,
  Compass,
  Cpu,
  Database,
  HelpCircle,
  MapPin,
  Rocket,
} from 'lucide-react';
import { EcosystemMarquee } from '@/components/sections/ecosystem-marquee';
import PlatformShowcase from '@/components/sections/platform-showcase';
import DesignPhilosophySection from '@/components/sections/design-philosophy-section';
import OrganicAnalyticsSection from '@/components/sections/organic-analytics-section';
import AnimatedWeatherDashboard from '@/components/sections/animated-weather-dashboard';
import SystemArchitectureTreesSection from '@/components/sections/system-architecture-trees';
import TeamSection from '@/components/sections/team-section';
import CompetitivePositioningSection from '@/components/sections/competitive-positioning-section';
import { VentureThesisStudio } from '@/components/sections/venture-thesis-studio';
import { InvestorDataRoom } from '@/components/sections/investor-data-room';
import { IndiaAgriRevolutionAtlas } from '@/components/sections/india-agri-revolution-atlas';
import { StateUserWorkflowsSupabase } from '@/components/sections/state-user-workflows-supabase';
import { FaqAndContactSuite } from '@/components/sections/faq-contact-suite';
import {
  HowItWorksSection,
  MissionAndImprovementsSection,
  TractionSection,
  PartnersAndPilotSection,
} from '@/components/sections/yc-sections';
import {
  FlywheelAndMoatsSection,
  ImpactCalculatorsSection,
  TrustAndRoadmapSection,
} from '@/components/sections/billion-dollar-sections';

export default function HomePage() {
  return (
    <>
      {/* 1. Enterprise Gateway & Role Entry */}
      <HeroSection />

      {/* Executive Quick-Jump Strip */}
      <div className="border-b border-slate-200 bg-white/95 py-2.5 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6 text-[11px]">
          <div className="flex flex-wrap items-center gap-1 font-medium text-slate-600">
            <a href="#platform" className="inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 hover:bg-emerald-50 hover:text-[#0A3B1E]">
              <Compass className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              <span>Live 25-Workspace OS</span>
            </a>
            <a href="#india-revolution" className="inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 hover:bg-emerald-50 hover:text-[#0A3B1E]">
              <MapPin className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
              <span>15-Zone Atlas</span>
            </a>
            <a href="#workflows-supabase" className="inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 hover:bg-emerald-50 hover:text-[#0A3B1E]">
              <Database className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              <span>State/User Flows &amp; Supabase</span>
            </a>
            <a href="#investor-room" className="inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 hover:bg-emerald-50 hover:text-[#0A3B1E]">
              <Briefcase className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
              <span>Investor Room</span>
            </a>
            <a href="#traction" className="inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 hover:bg-emerald-50 hover:text-[#0A3B1E]">
              <BarChart3 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              <span>Unit Economics</span>
            </a>
            <a href="#faq" className="inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 hover:bg-emerald-50 hover:text-[#0A3B1E]">
              <HelpCircle className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>FAQs &amp; Contact</span>
            </a>
            <a href="#pilot" className="inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 hover:bg-emerald-50 hover:text-[#0A3B1E]">
              <Rocket className="h-3.5 w-3.5 text-[#0A3B1E]" aria-hidden="true" />
              <span>Deploy Pilot</span>
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
            <a href="/investors" className="whitespace-nowrap rounded-md bg-[#0A3B1E] px-2.5 py-1 font-bold text-white hover:bg-[#082d17]">/investors Deck</a>
            <a href="/digital-twin" className="whitespace-nowrap rounded-md border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50">/digital-twin</a>
            <a href="/mcp" className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50">
              <Cpu className="h-3 w-3 text-indigo-700" aria-hidden="true" />
              <span>/mcp (57 Tools)</span>
            </a>
          </div>
        </div>
      </div>

      {/* 2. Core Operating System (24 Live Interconnected Workspaces + Telemetry Mesh) */}
      <PlatformShowcase />

      {/* 2B. Pan-India 15 ICAR Agro-Climatic Zones & Multi-State Revolution Atlas */}
      <IndiaAgriRevolutionAtlas />

      {/* 2C. State-Wise & User-Wise Guided Workflows + Live Mumbai Supabase OS */}
      <StateUserWorkflowsSupabase />

      {/* 3. System Flow & Interactive Architecture / Decision Trees */}
      <HowItWorksSection />
      <SystemArchitectureTreesSection />

      {/* 4. Engineering Design Philosophy & Interactive 24-Hub Matrix */}
      <DesignPhilosophySection />

      {/* 5. Live Regional, Crop & Animated Weather Analytics */}
      <OrganicAnalyticsSection />
      <AnimatedWeatherDashboard />

      {/* 6. Mission, Impact Calculators & Compounding Flywheel Moats */}
      <MissionAndImprovementsSection />
      <CompetitivePositioningSection />
      <VentureThesisStudio />
      <ImpactCalculatorsSection />
      <FlywheelAndMoatsSection />

      {/* 7. Institutional Data Room, Unit Economics, Roadmaps & Governance */}
      <InvestorDataRoom embedded />
      <TractionSection />
      <TrustAndRoadmapSection />

      {/* 8. Founding Team & Field Leadership */}
      <TeamSection />

      {/* 9. Partners & District Pilot Onboarding */}
      <PartnersAndPilotSection />

      {/* 10. Direct Working FAQs & Live Contact Desk */}
      <FaqAndContactSuite />

      {/* 11. Official Technology, Protocol & Stack Symbols (Bottom Marquee) */}
      <EcosystemMarquee />
    </>
  );
}
