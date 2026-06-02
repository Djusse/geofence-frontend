"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Maps URL path segments to human-readable French labels.
 */
const SEGMENT_LABELS: Record<string, string> = {
  dashboard: "Tableau de bord",
  objets: "Mes Objets",
  alertes: "Mes Alertes",
  abonnement: "Mon Abonnement",
  profil: "Mon Profil",
  parametres: "Paramètres",
  templates: "Templates",
  "cles-api": "Clés API",
  webhook: "Webhook",
  statistiques: "Statistiques",
  plateformes: "Plateformes",
  particuliers: "Particuliers",
  abonnements: "Abonnements",
  nouveau: "Nouveau",
  modifier: "Modifier",
};

function labelForSegment(segment: string): string {
  return SEGMENT_LABELS[segment] ?? segment.charAt(0).toUpperCase() + segment.slice(1);
}

/**
 * Breadcrumb navigation based on the current route.
 * Requirements: 2.3, 13.3
 */
export function Breadcrumbs() {
  const pathname = usePathname();

  // Split and filter empty segments
  const segments = pathname.split("/").filter(Boolean);

  // Build cumulative hrefs
  const crumbs = segments.map((segment, index) => ({
    label: labelForSegment(segment),
    href: "/" + segments.slice(0, index + 1).join("/"),
    isLast: index === segments.length - 1,
  }));

  if (crumbs.length === 0) return null;

  return (
    <nav aria-label="Fil d'Ariane" className="flex items-center gap-1 text-sm">
      {/* Home icon */}
      <Link
        href="/dashboard"
        className="flex items-center text-muted-foreground transition-colors hover:text-foreground"
        aria-label="Accueil"
      >
        <Home className="size-3.5" />
      </Link>

      {crumbs.map((crumb) => (
        <span key={crumb.href} className="flex items-center gap-1">
          <ChevronRight className="size-3.5 text-muted-foreground/60" aria-hidden />

          {crumb.isLast ? (
            <span
              className="font-medium text-foreground"
              aria-current="page"
            >
              {crumb.label}
            </span>
          ) : (
            <Link
              href={crumb.href}
              className={cn(
                "text-muted-foreground transition-colors hover:text-foreground"
              )}
            >
              {crumb.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}

export default Breadcrumbs;
