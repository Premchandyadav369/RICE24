import HeroSection from '@/components/sections/hero-section';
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

      {/* 2. Core Operating System (24 Live Interconnected Workspaces + Telemetry Mesh) */}
      <PlatformShowcase />

      {/* 2B. Pan-India 15 ICAR Agro-Climatic Zones & Multi-State Revolution Atlas */}
      <IndiaAgriRevolutionAtlas />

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
    </>
  );
}
