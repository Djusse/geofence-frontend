import { FeaturesGridSection } from "@/components/marketing/FeaturesGridSection";
import { ParameterTypesTabs } from "@/components/marketing/ParameterTypesTabs";
import { UseCasesSection } from "@/components/marketing/UseCasesSection";
import { FinalCTASection } from "@/components/marketing/FinalCTASection";
import { MarketingPageBanner } from "@/components/marketing/MarketingPageBanner";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Fonctionnalités",
  description:
    "Découvrez toutes les fonctionnalités Yeofencer : monitoring temps réel, alertes, cartes géospatiales, API et gestion multi-objets.",
  path: "/fonctionnalites",
});

export default function FonctionnalitesPage() {
  return (
    <>
      <MarketingPageBanner page="features" showCta />
      <FeaturesGridSection showTitle={false} id="liste" />
      <ParameterTypesTabs />
      <UseCasesSection />
      <FinalCTASection />
    </>
  );
}
