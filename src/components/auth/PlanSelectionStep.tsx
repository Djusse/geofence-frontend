"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Star, Zap } from "lucide-react";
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
    setChargement(true);
    subscriptionsService
      .listerPlans(typePlan)
      .then((liste) => { if (!annule) setPlans(liste); })
      .catch(() => { if (!annule) setPlans([]); })
      .finally(() => { if (!annule) setChargement(false); });
    return () => { annule = true; };
  }, [typePlan]);

  if (chargement) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-10">
        <Loader2 className="size-7 animate-spin text-[#157a62]" />
        <p className="text-sm text-slate-500">Chargement des plans…</p>
      </div>
    );
  }

  if (plans.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-slate-500">
        Aucun plan disponible pour le moment.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-sm text-slate-600">
        Choisissez le plan adapté à vos besoins. Vous pourrez le modifier plus tard.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        {plans.map((plan) => {
          const selected = planSelectionne === plan.id;

          return (
            <div key={plan.id} className={cn("relative rounded-2xl", plan.estRecommande && selected && "p-[2px] bg-gradient-to-tr from-[#2fd5aa] via-[#fbbf24] to-[#f43f5e]")}>
              <button
                type="button"
                onClick={() => onSelect(plan.id)}
                aria-pressed={selected}
                className={cn(
                  "relative flex w-full flex-col gap-3 rounded-2xl border-2 p-4 text-left transition-all duration-200",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1fa882]/40 touch-manipulation",
                  selected
                    ? plan.estRecommande
                      ? "border-transparent bg-white shadow-md"
                      : "border-[#1fa882] bg-[#1fa882]/5 shadow-md shadow-[#1fa882]/10"
                    : "border-slate-200 bg-white hover:border-[#1fa882]/40 hover:bg-slate-50"
                )}
              >
                {plan.estRecommande && (
                  <span className="absolute -top-2.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-gradient-to-r from-[#2fd5aa] via-[#fbbf24] to-[#f43f5e] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
                    <Star className="size-2.5 fill-current" aria-hidden />
                    Recommandé
                  </span>
                )}

                <span
                  className={cn(
                    "absolute top-3 right-3 flex size-5 items-center justify-center rounded-full border-2 transition-all duration-200",
                    selected ? "border-[#157a62] bg-[#157a62]" : "border-slate-200 bg-white"
                  )}
                  aria-hidden
                >
                  {selected && <Check className="size-3 text-white" strokeWidth={3} />}
                </span>

                <div className="pr-6">
                  <div className="flex items-center gap-2">
                    <div
                      className={cn(
                        "flex size-7 items-center justify-center rounded-lg transition-colors",
                        selected ? "bg-[#1fa882]/15 text-[#157a62]" : "bg-slate-100 text-slate-500"
                      )}
                    >
                      <Zap className="size-3.5" aria-hidden />
                    </div>
                    <p className="text-sm font-semibold text-neutral-900">{plan.nom}</p>
                  </div>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-2xl font-bold tracking-tight text-neutral-900">
                      {plan.prix === 0 ? "Gratuit" : `${plan.prix.toFixed(2)} €`}
                    </span>
                    {plan.prix > 0 && (
                      <span className="text-xs text-slate-500">/mois</span>
                    )}
                  </div>
                  {plan.description && (
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">{plan.description}</p>
                  )}
                </div>

                <div className="h-px bg-slate-100" />

                <ul className="space-y-1.5">
                  {plan.fonctionnalites.slice(0, 4).map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs text-slate-600">
                      <Check
                        className={cn(
                          "mt-0.5 size-3.5 shrink-0 transition-colors",
                          selected ? "text-[#157a62]" : "text-slate-400"
                        )}
                        aria-hidden
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                  {plan.fonctionnalites.length > 4 && (
                    <li className="pl-5 text-xs text-slate-400">
                      +{plan.fonctionnalites.length - 4} autres…
                    </li>
                  )}
                </ul>

                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                    {plan.limites.maxObjets === -1 ? "∞ objets" : `${plan.limites.maxObjets} objets`}
                  </span>
                  <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                    {plan.limites.retentionDonneeJours === -1
                      ? "∞ historique"
                      : `${plan.limites.retentionDonneeJours}j historique`}
                  </span>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default PlanSelectionStep;
