import HeroSection from '@/components/sections/hero-section';
import PlatformShowcase from '@/components/sections/platform-showcase';
import OrganicAnalyticsSection from '@/components/sections/organic-analytics-section';
import DesignPhilosophySection from '@/components/sections/design-philosophy-section';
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
      <HeroSection />
      <PlatformShowcase />
      <DesignPhilosophySection />
      <OrganicAnalyticsSection />
      <HowItWorksSection />
      <FlywheelAndMoatsSection />
      <MissionAndImprovementsSection />
      <ImpactCalculatorsSection />
      <TractionSection />
      <TrustAndRoadmapSection />
      <PartnersAndPilotSection />
    </>
  );
}
