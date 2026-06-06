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
import { useAppContent } from "@/hooks/useAppContent";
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
  couleurFond: string;
  couleurBord: string;
  couleurLigne: string;
  puce: string;
}

const configParType: Record<TypeActivite, ConfigActivite> = {
  alerte: {
    icone: AlertTriangle,
    couleurIcone: "text-destructive",
    couleurFond: "bg-destructive/10 dark:bg-destructive/[0.08]",
    couleurBord: "ring-destructive/20",
    couleurLigne: "bg-destructive/20",
    puce: "bg-destructive",
  },
  mesure: {
    icone: Activity,
    couleurIcone: "text-primary",
    couleurFond: "bg-primary/10 dark:bg-primary/[0.08]",
    couleurBord: "ring-primary/20",
    couleurLigne: "bg-primary/20",
    puce: "bg-primary",
  },
  objet_cree: {
    icone: PlusCircle,
    couleurIcone: "text-[#f35704] dark:text-[#f35704]",
    couleurFond: "bg-[#f35704]/10 dark:bg-[#f35704]/[0.08]",
    couleurBord: "ring-[#f35704]/20",
    couleurLigne: "bg-[#f35704]/20",
    puce: "bg-[#f35704]",
  },
  dispositif_inactif: {
    icone: WifiOff,
    couleurIcone: "text-amber-600 dark:text-amber-500",
    couleurFond: "bg-amber-500/10 dark:bg-amber-500/[0.08]",
    couleurBord: "ring-amber-500/20",
    couleurLigne: "bg-amber-500/20",
    puce: "bg-amber-500",
  },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ActivityTimeline({
  activites,
  className,
  titre,
}: ActivityTimelineProps) {
  const app = useAppContent();
  const heading = titre ?? app.dashboard.activity.title;
  const dernieresActivites = activites.slice(0, 10);

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">{heading}</CardTitle>
      </CardHeader>

      <CardContent className="px-4 pb-4">
        {dernieresActivites.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {app.dashboard.activity.empty}
          </p>
        ) : (
          <ol className="relative space-y-0" aria-label={app.dashboard.activity.timelineAria}>
            {dernieresActivites.map((activite, index) => {
              const config = configParType[activite.type];
              const Icone = config.icone;
              const estDernier = index === dernieresActivites.length - 1;

              return (
                <li key={activite.id} className="group/item relative flex gap-3 pb-4 last:pb-0">
                  {/* Ligne verticale de connexion */}
                  {!estDernier && (
                    <div
                      className={cn(
                        "absolute left-[15px] top-8 h-full w-px",
                        config.couleurLigne
                      )}
                      aria-hidden="true"
                    />
                  )}

                  {/* Icône */}
                  <div
                    className={cn(
                      "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ring-1 transition-transform duration-200 group-hover/item:scale-110",
                      config.couleurFond,
                      config.couleurBord,
                      config.couleurIcone
                    )}
                    aria-hidden="true"
                  >
                    <Icone className="h-3.5 w-3.5" aria-hidden />
                  </div>

                  {/* Contenu */}
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
                    <p className="text-sm leading-snug text-foreground">
                      {activite.objetNom && (
                        <span className="font-semibold">
                          {activite.objetNom}
                          {" — "}
                        </span>
                      )}
                      <span className="text-muted-foreground">{activite.message}</span>
                    </p>
                    <div className="flex items-center gap-1.5">
                      {/* Puce colorée */}
                      <span
                        className={cn("h-1.5 w-1.5 shrink-0 rounded-full", config.puce)}
                        aria-hidden
                      />
                      <time
                        dateTime={activite.date}
                        className="text-xs text-muted-foreground/70"
                        title={formaterDate(activite.date, "long")}
                      >
                        {formaterDate(activite.date, "relatif")}
                      </time>
                    </div>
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
