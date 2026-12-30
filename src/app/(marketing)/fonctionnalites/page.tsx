import { FeaturesGridSection } from "@/components/marketing/FeaturesGridSection";
import { ParameterTypesTabs } from "@/components/marketing/ParameterTypesTabs";
import { UseCasesSection } from "@/components/marketing/UseCasesSection";
import { FinalCTASection } from "@/components/marketing/FinalCTASection";
import { FeaturesBanner } from "@/components/marketing/FeaturesBanner";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Fonctionnalités",
  description:
    "Découvrez toutes les fonctionnalités Yowfencer : monitoring temps réel, alertes, cartes géospatiales, API et gestion multi-objets.",
  path: "/fonctionnalites",
});

export default function FonctionnalitesPage() {
  return (
    <>
      <FeaturesBanner />
      <FeaturesGridSection showTitle={false} id="liste" />
      <ParameterTypesTabs />
      <UseCasesSection detailed />
      <FinalCTASection />
    </>
  );
}
