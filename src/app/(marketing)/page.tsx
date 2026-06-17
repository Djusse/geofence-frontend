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

/**
 * Decorative aurora blobs — very low opacity blurred circles that add
 * subtle warmth to the white background without competing with content.
 */
const BLOBS: {
  color: string;
  top: string;
  left?: string;
  right?: string;
  size: number;
}[] = [
  // Hero — orange doux, côté droit
  { color: "rgba(243,87,4,.10)", top: "2%",  right: "-8%", size: 700 },
  // Hero — bleu nuit, côté gauche
  { color: "rgba(6,25,57,.07)", top: "6%",  left: "-10%", size: 600 },
  // HowItWorks — touche légère
  { color: "rgba(234,234,236,.18)", top: "20%", left: "5%",   size: 650 },
  // Features — orange accentué
  { color: "rgba(243,87,4,.14)",  top: "32%", right: "-5%", size: 780 },
  // ParameterTypes — bleu nuit léger
  { color: "rgba(6,25,57,.06)",  top: "44%", left: "-5%",  size: 600 },
  // UseCases — orange pâle
  { color: "rgba(243,87,4,.08)",  top: "55%", right: "5%",  size: 620 },
  // AudienceComparison — touche légère
  { color: "rgba(234,234,236,.15)",  top: "65%", left: "10%",  size: 700 },
  // Pricing — bleu nuit
  { color: "rgba(6,25,57,.05)",  top: "74%", right: "-5%", size: 640 },
  // Testimonials — orange doux
  { color: "rgba(243,87,4,.07)",  top: "83%", left: "0%",   size: 660 },
  // FAQ / CTA — bleu nuit + orange
  { color: "rgba(6,25,57,.06)",  top: "93%", right: "5%",  size: 580 },
];

export default function HomePage() {
  return (
    <div className="relative overflow-x-hidden bg-white">
      {/* ── Background aurora blobs ── */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {BLOBS.map((b, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              top: b.top,
              left: b.left,
              right: b.right,
              width: b.size,
              height: b.size,
              borderRadius: "50%",
              background: b.color,
              filter: "blur(100px)",
              transform: "translateZ(0)",
            }}
          />
        ))}
      </div>

      {/* ── Page sections ── */}
      <div className="relative z-10">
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
      </div>
    </div>
  );
}
