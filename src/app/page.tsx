import Link from 'next/link';
import HeroSection from '@/components/sections/hero-section';
import {
  ArrowUpRight,
  CloudSun,
  Compass,
  Cpu,
  HelpCircle,
  MapPin,
  Rocket,
  Smartphone,
  Sprout,
} from 'lucide-react';
import { EcosystemMarquee } from '@/components/sections/ecosystem-marquee';
import PlatformShowcase from '@/components/sections/platform-showcase';
import OrganicAnalyticsSection from '@/components/sections/organic-analytics-section';
import AnimatedWeatherDashboard from '@/components/sections/animated-weather-dashboard';
import TeamSection from '@/components/sections/team-section';
import { IndiaAgriRevolutionAtlas } from '@/components/sections/india-agri-revolution-atlas';
import { FaqAndContactSuite } from '@/components/sections/faq-contact-suite';
import {
  HowItWorksSection,
  MissionAndImprovementsSection,
  PartnersAndPilotSection,
} from '@/components/sections/yc-sections';
import { ImpactCalculatorsSection } from '@/components/sections/billion-dollar-sections';
import { LocationCommandStrip } from '@/components/sections/location-command-strip';

export default function HomePage() {
  return (
    <>
      {/* 1. Farmer & FPO Entry Gateway */}
      <HeroSection />

      {/* Clean Farmer-First Quick-Jump Strip */}
      <nav
        aria-label="Page sections"
        className="border-b border-slate-200 bg-white/95 py-2.5 backdrop-blur-md lg:sticky lg:top-14 lg:z-30 lg:shadow-2xs"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6 text-[11px]">
          <div className="flex flex-wrap items-center gap-1 font-medium text-slate-600">
            <a href="#platform" className="inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 hover:bg-emerald-50 hover:text-[#0A3B1E]">
              <Compass className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              <span>Decision Desk</span>
            </a>
            <a href="#how-it-works" className="inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 hover:bg-emerald-50 hover:text-[#0A3B1E]">
              <Sprout className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              <span>How RICE Works</span>
            </a>
            <a href="#india-revolution" className="inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 hover:bg-emerald-50 hover:text-[#0A3B1E]">
              <MapPin className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
              <span>Your State &amp; Crop Zone</span>
            </a>
            <a href="#weather-dashboard" className="inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 hover:bg-emerald-50 hover:text-[#0A3B1E]">
              <CloudSun className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
              <span>Live Weather</span>
            </a>
            <a href="#pilot" className="inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 hover:bg-emerald-50 hover:text-[#0A3B1E]">
              <Rocket className="h-3.5 w-3.5 text-[#0A3B1E]" aria-hidden="true" />
              <span>P&amp;L Audit &amp; Pilot</span>
            </a>
            <a href="#faq" className="inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 hover:bg-emerald-50 hover:text-[#0A3B1E]">
              <HelpCircle className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>FAQs &amp; Helpline</span>
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
            <Link href="/app" className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-semibold text-[#0A3B1E] hover:bg-emerald-100">
              <Smartphone className="h-3 w-3 text-emerald-700" aria-hidden="true" />
              <span>Pocket App</span>
            </Link>
            <Link href="/digital-twin" className="whitespace-nowrap rounded-md border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50">
              Farm Digital Twin
            </Link>
            <Link href="/mcp" className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50">
              <Cpu className="h-3 w-3 text-indigo-700" aria-hidden="true" />
              <span>AI / MCP (60)</span>
            </Link>
            <Link href="/investors" className="inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-[#0A3B1E] px-2.5 py-1 font-bold text-white hover:bg-[#082d17]">
              <span>Investor &amp; Tech Room</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </nav>

      {/* 1.5 Geo-Intelligence, Nearest Hub & State Schemes Strip */}
      <LocationCommandStrip />

      {/* 2. Core Live Farmer & FPO Operating Desk */}
      <PlatformShowcase />

      {/* 3. Simple 4-Step End-to-End Rural Flow */}
      <HowItWorksSection />

      {/* 4. Interactive State & 15 Agro-Climatic Crop Selector */}
      <IndiaAgriRevolutionAtlas />

      {/* 5. Live Weather Forecast & Regional Crop Analytics */}
      <AnimatedWeatherDashboard />
      <OrganicAnalyticsSection />

      {/* 6. Tangible Water, Input, Cold-Storage Savings & Profit Calculator */}
      <MissionAndImprovementsSection />
      <ImpactCalculatorsSection />

      {/* 7. 12-Month Farm P&L Audit & FPO Pilot Onboarding */}
      <PartnersAndPilotSection />

      {/* 8. Direct Helpline, FAQs & Field Leadership Trust */}
      <FaqAndContactSuite />
      <TeamSection />

      {/* 9. Official Stack & Public DPI Marquee at Bottom */}
      <EcosystemMarquee />
    </>
  );
}
