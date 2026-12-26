import { HeroSection } from "@/components/marketing/HeroSection";
import { HowItWorksSection } from "@/components/marketing/HowItWorksSection";
import { FeaturesGridSection } from "@/components/marketing/FeaturesGridSection";
import { ParameterTypesTabs } from "@/components/marketing/ParameterTypesTabs";
import { UseCasesSection } from "@/components/marketing/UseCasesSection";
import { AudienceComparisonSection } from "@/components/marketing/AudienceComparisonSection";
import { PricingSection } from "@/components/marketing/PricingSection";
import { FAQSection } from "@/components/marketing/FAQSection";
import { FinalCTASection } from "@/components/marketing/FinalCTASection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <HowItWorksSection />
      <ParameterTypesTabs />
      <FeaturesGridSection />
      <UseCasesSection />
      <AudienceComparisonSection />
      <PricingSection compact />
      <FAQSection />
      <FinalCTASection />
    </>
  );
}
