import { PricingSection } from "@/components/marketing/PricingSection";
import { FAQSection } from "@/components/marketing/FAQSection";
import { FinalCTASection } from "@/components/marketing/FinalCTASection";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Tarifs",
  description:
    "Comparez les plans Geofence pour particuliers et plateformes. Limites d'objets, paramètres et fonctionnalités détaillées.",
  path: "/tarifs",
});

export default function TarifsPage() {
  return (
    <>
      <div className="border-b gf-hero-mesh py-12 text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Tarifs</h1>
        <p className="mt-3 text-muted-foreground max-w-xl mx-auto px-4">
          Choisissez la formule adaptée à votre usage. Tous les plans incluent le monitoring
          temps réel et les alertes.
        </p>
      </div>
      <PricingSection />
      <FAQSection />
      <FinalCTASection />
    </>
  );
}
