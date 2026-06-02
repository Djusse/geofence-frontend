import Link from "next/link";
import { FeaturesGridSection } from "@/components/marketing/FeaturesGridSection";
import { ParameterTypesTabs } from "@/components/marketing/ParameterTypesTabs";
import { UseCasesSection } from "@/components/marketing/UseCasesSection";
import { FinalCTASection } from "@/components/marketing/FinalCTASection";
import { createPageMetadata } from "@/lib/seo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = createPageMetadata({
  title: "Fonctionnalités",
  description:
    "Découvrez toutes les fonctionnalités Geofence : monitoring temps réel, alertes, cartes géospatiales, API et gestion multi-objets.",
  path: "/fonctionnalites",
});

export default function FonctionnalitesPage() {
  return (
    <>
      <div className="border-b bg-muted/30 py-12 text-center px-4">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Fonctionnalités</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
          Une plateforme complète pour monitorer, alerter et intégrer vos objets connectés —
          du capteur isolé à la flotte d&apos;entreprise.
        </p>
        <Link href="/register" className={cn(buttonVariants({ size: "lg" }), "mt-6 inline-flex")}>
          Essayer gratuitement
        </Link>
      </div>
      <FeaturesGridSection showTitle={false} id="liste" />
      <ParameterTypesTabs />
      <UseCasesSection />
      <FinalCTASection />
    </>
  );
}
