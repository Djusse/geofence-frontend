"use client";

/**
 * UsageWidget — Widget d'utilisation des ressources de l'abonnement.
 * Affiche une barre de progression colorée selon le taux d'utilisation.
 *
 * Requirements: 2.1, 2.5, 2.6
 */

import { AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface UsageWidgetProps {
  titre: string;
  utilise: number;
  /** Nombre maximum autorisé. Utiliser -1 pour illimité. */
  maximum: number;
  unite?: string;
  className?: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

type NiveauUsage = "normal" | "avertissement" | "critique";

function calculerNiveau(utilise: number, maximum: number): NiveauUsage {
  if (maximum === -1) return "normal";
  const pourcentage = (utilise / maximum) * 100;
  if (pourcentage > 90) return "critique";
  if (pourcentage >= 70) return "avertissement";
  return "normal";
}

function calculerPourcentage(utilise: number, maximum: number): number {
  if (maximum === -1) return 0;
  if (maximum === 0) return 100;
  return Math.min(100, Math.round((utilise / maximum) * 100));
}

const couleurIndicateur: Record<NiveauUsage, string> = {
  normal: "bg-emerald-500",
  avertissement: "bg-amber-500",
  critique: "bg-destructive",
};

const couleurTexte: Record<NiveauUsage, string> = {
  normal: "text-emerald-600 dark:text-emerald-500",
  avertissement: "text-amber-600 dark:text-amber-500",
  critique: "text-destructive",
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function UsageWidget({
  titre,
  utilise,
  maximum,
  unite,
  className,
}: UsageWidgetProps) {
  const niveau = calculerNiveau(utilise, maximum);
  const pourcentage = calculerPourcentage(utilise, maximum);
  const estIllimite = maximum === -1;
  const estProcheLimite = niveau === "avertissement" || niveau === "critique";

  // Texte d'affichage : "X / Y objets" ou "X / ∞"
  const texteValeur = estIllimite
    ? `${utilise} / ∞${unite ? ` ${unite}` : ""}`
    : `${utilise} / ${maximum}${unite ? ` ${unite}` : ""}`;

  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {titre}
          </CardTitle>
          {!estIllimite && (
            <span
              className={cn(
                "text-xs font-semibold tabular-nums",
                couleurTexte[niveau]
              )}
              aria-label={`${pourcentage}% utilisé`}
            >
              {pourcentage}%
            </span>
          )}
        </div>
      </CardHeader>

      <CardContent className="pt-0 space-y-2">
        {/* Valeur textuelle */}
        <p className="text-2xl font-bold tabular-nums text-foreground">
          {texteValeur}
        </p>

        {/* Barre de progression (uniquement si limité) */}
        {!estIllimite && (
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={pourcentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${titre} : ${pourcentage}% utilisé`}
          >
            <div
              className={cn(
                "h-full rounded-full transition-all duration-300",
                couleurIndicateur[niveau]
              )}
              style={{ width: `${pourcentage}%` }}
            />
          </div>
        )}

        {/* Avertissement si proche de la limite */}
        {estProcheLimite && (
          <div
            className={cn(
              "flex items-center gap-1.5 text-xs",
              couleurTexte[niveau]
            )}
            role="alert"
            aria-live="polite"
          >
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {niveau === "critique"
                ? "Limite presque atteinte — pensez à mettre à niveau votre abonnement."
                : "Vous approchez de votre limite."}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default UsageWidget;
