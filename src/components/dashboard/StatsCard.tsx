"use client";

/**
 * StatsCard — Carte de statistique du tableau de bord.
 * Affiche une valeur principale, une icône Lucide React, et un indicateur de tendance.
 *
 * Requirements: 2.1, 2.2, 2.4, 2.5, 2.6
 */

import type { LucideIcon } from "lucide-react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface TendanceStats {
  /** Valeur numérique de la tendance (ex: 12 pour +12%). */
  valeur: number;
  /** Label descriptif (ex: "par rapport à hier"). */
  label: string;
}

export type VarianteStatsCard = "default" | "danger" | "warning" | "success";

export interface StatsCardProps {
  titre: string;
  valeur: string | number;
  icone: LucideIcon;
  tendance?: TendanceStats;
  variante?: VarianteStatsCard;
  className?: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const varianteStyles: Record<
  VarianteStatsCard,
  { icone: string; valeur: string; badge: string }
> = {
  default: {
    icone: "text-primary bg-primary/10",
    valeur: "text-foreground",
    badge: "text-muted-foreground",
  },
  success: {
    icone: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30",
    valeur: "text-emerald-700 dark:text-emerald-400",
    badge: "text-emerald-600 dark:text-emerald-500",
  },
  warning: {
    icone: "text-amber-600 bg-amber-50 dark:bg-amber-950/30",
    valeur: "text-amber-700 dark:text-amber-400",
    badge: "text-amber-600 dark:text-amber-500",
  },
  danger: {
    icone: "text-destructive bg-destructive/10",
    valeur: "text-destructive",
    badge: "text-destructive",
  },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function StatsCard({
  titre,
  valeur,
  icone: Icone,
  tendance,
  variante = "default",
  className,
}: StatsCardProps) {
  const styles = varianteStyles[variante];
  const tendancePositive = tendance && tendance.valeur >= 0;

  return (
    <Card className={cn("relative overflow-hidden", className)}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {titre}
        </CardTitle>
        <div
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-lg",
            styles.icone
          )}
          aria-hidden="true"
        >
          <Icone className="h-5 w-5" />
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {/* Valeur principale */}
        <p className={cn("text-3xl font-bold tabular-nums", styles.valeur)}>
          {valeur}
        </p>

        {/* Indicateur de tendance */}
        {tendance && (
          <div
            className={cn(
              "mt-2 flex items-center gap-1 text-xs",
              tendancePositive
                ? "text-emerald-600 dark:text-emerald-500"
                : "text-destructive"
            )}
            aria-label={`Tendance : ${tendance.valeur > 0 ? "+" : ""}${tendance.valeur}% ${tendance.label}`}
          >
            {tendancePositive ? (
              <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <TrendingDown
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
            )}
            <span className="font-medium">
              {tendance.valeur > 0 ? "+" : ""}
              {tendance.valeur}%
            </span>
            <span className={cn("text-muted-foreground", styles.badge)}>
              {tendance.label}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default StatsCard;
