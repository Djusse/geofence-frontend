"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import subscriptionsService from "@/lib/subscriptions-service";
import type { PlanAbonnement } from "@/types/subscriptions";
import { TypePlan } from "@/types/subscriptions";

interface PlanSelectionStepProps {
  typeCompte: "particulier" | "plateforme";
  planSelectionne: string | null;
  onSelect: (planId: string) => void;
}

export function PlanSelectionStep({
  typeCompte,
  planSelectionne,
  onSelect,
}: PlanSelectionStepProps) {
  const [plans, setPlans] = useState<PlanAbonnement[]>([]);
  const [chargement, setChargement] = useState(true);

  const typePlan =
    typeCompte === "plateforme" ? TypePlan.PLATEFORME : TypePlan.PARTICULIER;

  useEffect(() => {
    let annule = false;
    subscriptionsService
      .listerPlans(typePlan)
      .then((liste) => {
        if (!annule) setPlans(liste);
      })
      .catch(() => {
        if (!annule) setPlans([]);
      })
      .finally(() => {
        if (!annule) setChargement(false);
      });
    return () => {
      annule = true;
    };
  }, [typePlan]);

  if (chargement) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (plans.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-4">
        Aucun plan disponible pour le moment.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground text-center">
        Choisissez le plan adapté à vos besoins. Vous pourrez le modifier plus tard.
      </p>
      <div className="flex flex-col gap-2 max-h-[min(20rem,50vh)] overflow-y-auto pr-1">
        {plans.map((plan) => {
          const selectionne = planSelectionne === plan.id;
          return (
            <button
              key={plan.id}
              type="button"
              onClick={() => onSelect(plan.id)}
              className={cn(
                "relative flex flex-col gap-2 rounded-xl border-2 p-4 text-left transition-all",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                "min-h-[44px] touch-manipulation",
                selectionne
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/40"
              )}
              aria-pressed={selectionne}
            >
              {plan.estRecommande && (
                <Badge className="absolute -top-2 right-3 gap-1 text-[10px]">
                  <Star className="size-3" aria-hidden />
                  Recommandé
                </Badge>
              )}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-sm">{plan.nom}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {plan.description}
                  </p>
                </div>
                <p className="text-sm font-bold shrink-0">
                  {plan.prix === 0 ? "Gratuit" : `${plan.prix.toFixed(2)} €`}
                  {plan.prix > 0 && (
                    <span className="text-xs font-normal text-muted-foreground">
                      /mois
                    </span>
                  )}
                </p>
              </div>
              <ul className="text-xs text-muted-foreground space-y-0.5">
                {plan.fonctionnalites.slice(0, 3).map((f) => (
                  <li key={f} className="flex items-center gap-1.5">
                    <Check className="size-3 text-primary shrink-0" aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
              {selectionne && (
                <span className="absolute top-3 left-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-3" aria-hidden />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default PlanSelectionStep;
