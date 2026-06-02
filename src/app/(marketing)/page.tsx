import { HeroSection } from "@/components/marketing/HeroSection";
import { HowItWorksSection } from "@/components/marketing/HowItWorksSection";
import { FeaturesGridSection } from "@/components/marketing/FeaturesGridSection";
import { ParameterTypesTabs } from "@/components/marketing/ParameterTypesTabs";
import { UseCasesSection } from "@/components/marketing/UseCasesSection";
import { AudienceComparisonSection } from "@/components/marketing/AudienceComparisonSection";
import { PricingSection } from "@/components/marketing/PricingSection";
import { TestimonialsCarousel } from "@/components/marketing/TestimonialsCarousel";
import { FAQSection } from "@/components/marketing/FAQSection";
import { FinalCTASection } from "@/components/marketing/FinalCTASection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <HowItWorksSection />
      <FeaturesGridSection />
      <ParameterTypesTabs />
      <UseCasesSection />
      <AudienceComparisonSection />
      <PricingSection compact />
      <TestimonialsCarousel />
      <FAQSection />
      <FinalCTASection />
    </>
  );
}
