"use client";

/**
 * ActivityTimeline — Timeline d'activité récente du tableau de bord.
 * Affiche les 10 dernières activités avec icône, couleur et date relative.
 *
 * Requirements: 2.3
 */

import {
  AlertTriangle,
  Activity,
  PlusCircle,
  WifiOff,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formaterDate } from "@/lib/transformers";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type TypeActivite =
  | "alerte"
  | "mesure"
  | "objet_cree"
  | "dispositif_inactif";

export interface ActivityItem {
  id: string;
  type: TypeActivite;
  message: string;
  date: string;
  objetNom?: string;
}

export interface ActivityTimelineProps {
  activites: ActivityItem[];
  className?: string;
  titre?: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

interface ConfigActivite {
  icone: React.ElementType;
  couleurIcone: string;
  couleurPoint: string;
}

const configParType: Record<TypeActivite, ConfigActivite> = {
  alerte: {
    icone: AlertTriangle,
    couleurIcone: "text-destructive",
    couleurPoint: "bg-destructive",
  },
  mesure: {
    icone: Activity,
    couleurIcone: "text-primary",
    couleurPoint: "bg-primary",
  },
  objet_cree: {
    icone: PlusCircle,
    couleurIcone: "text-emerald-600 dark:text-emerald-500",
    couleurPoint: "bg-emerald-500",
  },
  dispositif_inactif: {
    icone: WifiOff,
    couleurIcone: "text-amber-600 dark:text-amber-500",
    couleurPoint: "bg-amber-500",
  },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ActivityTimeline({
  activites,
  className,
  titre = "Activité récente",
}: ActivityTimelineProps) {
  // Limiter aux 10 dernières activités
  const dernieresActivites = activites.slice(0, 10);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-base">{titre}</CardTitle>
      </CardHeader>
      <CardContent>
        {dernieresActivites.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Aucune activité récente.
          </p>
        ) : (
          <ol className="relative space-y-0" aria-label="Timeline d'activité">
            {dernieresActivites.map((activite, index) => {
              const config = configParType[activite.type];
              const Icone = config.icone;
              const estDernier = index === dernieresActivites.length - 1;

              return (
                <li key={activite.id} className="relative flex gap-3 pb-4">
                  {/* Ligne verticale de connexion */}
                  {!estDernier && (
                    <div
                      className="absolute left-[15px] top-8 h-full w-px bg-border"
                      aria-hidden="true"
                    />
                  )}

                  {/* Icône */}
                  <div
                    className={cn(
                      "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted",
                      config.couleurIcone
                    )}
                    aria-hidden="true"
                  >
                    <Icone className="h-4 w-4" />
                  </div>

                  {/* Contenu */}
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-1">
                    <p className="text-sm leading-snug text-foreground">
                      {activite.objetNom && (
                        <span className="font-medium">
                          {activite.objetNom}
                          {" — "}
                        </span>
                      )}
                      {activite.message}
                    </p>
                    <time
                      dateTime={activite.date}
                      className="text-xs text-muted-foreground"
                      title={formaterDate(activite.date, "long")}
                    >
                      {formaterDate(activite.date, "relatif")}
                    </time>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}

export default ActivityTimeline;
