import HeroSection from '@/components/sections/hero-section';
import IndiaMapSection from '@/components/sections/india-map-section';
import AgronomyWorkbench from '@/components/sections/agronomy-workbench';
import MarketplaceDashboardSection from '@/components/sections/marketplace-dashboard-section';
import ProductsServicesSection from '@/components/sections/products-services-section';
import InteractiveFarmerJourneySection from '@/components/sections/interactive-farmer-journey-section';
import CropPlannerSection from '@/components/sections/crop-planner-section';
import FranchiseROICalculatorSection from '@/components/sections/franchise-roi-calculator-section';
import FarmerImpactCalculatorSection from '@/components/sections/farmer-impact-calculator-section';
import FranchiseesSection from '@/components/sections/franchisees-section';
import ImpactVisionSection from '@/components/sections/impact-vision-section';
import TeamSection from '@/components/sections/team-section';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <IndiaMapSection />
      <AgronomyWorkbench />
      <MarketplaceDashboardSection />
      <ProductsServicesSection />
      <InteractiveFarmerJourneySection />
      <CropPlannerSection />
      <div id="impact-calculators">
        <FarmerImpactCalculatorSection />
        <FranchiseROICalculatorSection />
      </div>
      <FranchiseesSection />
      <ImpactVisionSection />
      <TeamSection />
    </>
  );
}
