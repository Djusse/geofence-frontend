import { PricingSection } from "@/components/marketing/PricingSection";
import { FAQSection } from "@/components/marketing/FAQSection";
import { FinalCTASection } from "@/components/marketing/FinalCTASection";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Tarifs",
  description:
    "Comparez les plans Yowfencer pour particuliers et plateformes. Limites d'objets, paramètres et fonctionnalités détaillées.",
  path: "/tarifs",
});

export default function TarifsPage() {
  return (
    <>
      <PricingSection />
      <FAQSection />
      <FinalCTASection />
    </>
  );
}
