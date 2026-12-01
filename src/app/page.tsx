import HeroSection from '@/components/sections/hero-section';
import PlatformShowcase from '@/components/sections/platform-showcase';
import {
  HowItWorksSection,
  MissionAndImprovementsSection,
  TractionSection,
  PartnersAndPilotSection,
} from '@/components/sections/yc-sections';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <PlatformShowcase />
      <HowItWorksSection />
      <MissionAndImprovementsSection />
      <TractionSection />
      <PartnersAndPilotSection />
    </>
  );
}
