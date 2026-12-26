"use client";

import { tr } from "@/i18n/tr";
import { useEffect, useState } from "react";
import { Check, Loader2, Star, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import subscriptionsService from "@/lib/subscriptions-service";
import type { PlanAbonnement } from "@/types/subscriptions";
import { TypePlan } from "@/types/subscriptions";
import {
  AUTH_ACCENT_BG,
  AUTH_ACCENT_RING,
  AUTH_ACCENT_TEXT,
  AUTH_HOVER_BORDER,
  AUTH_PLAN_RECOMMENDED,
  AUTH_SELECTED,
} from "@/lib/auth-ui";
import { formaterSeulPrixPlan } from "@/lib/plan-currency";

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
  const [resultat, setResultat] = useState<{
    typePlan: TypePlan;
    plans: PlanAbonnement[];
  } | null>(null);

  const typePlan =
    typeCompte === "plateforme" ? TypePlan.PLATEFORME : TypePlan.PARTICULIER;
  // Un résultat obtenu pour l'autre type de compte n'est jamais affiché.
  const chargement = resultat?.typePlan !== typePlan;
  const plans = resultat?.plans ?? [];

  useEffect(() => {
    let annule = false;
    subscriptionsService
      .listerPlans(typePlan)
      .then((liste) => { if (!annule) setResultat({ typePlan, plans: liste }); })
      .catch(() => { if (!annule) setResultat({ typePlan, plans: [] }); });
    return () => { annule = true; };
  }, [typePlan]);

  if (chargement) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-10">
        <Loader2 className={cn("size-7 animate-spin", AUTH_ACCENT_TEXT)} />
        <p className="text-sm text-[#061939]/55">{tr("Chargement des plans…")}</p>
      </div>
    );
  }

  if (plans.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-[#061939]/55">
        {tr("Aucun plan disponible pour le moment.")}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-sm text-[#061939]/65">
        {tr("Choisissez le plan adapté à vos besoins. Vous pourrez le modifier plus tard.")}
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        {plans.map((plan) => {
          const selected = planSelectionne === plan.id;

          return (
            <div
              key={plan.id}
              className={cn(
                "relative rounded-2xl",
                plan.estRecommande && selected && "p-[2px]",
                plan.estRecommande && selected && AUTH_PLAN_RECOMMENDED
              )}
            >
              <button
                type="button"
                onClick={() => onSelect(plan.id)}
                aria-pressed={selected}
                className={cn(
                  "relative flex w-full flex-col gap-3 rounded-2xl border-2 p-4 text-left transition-all duration-200",
                  "focus-visible:outline-none focus-visible:ring-2 touch-manipulation",
                  AUTH_ACCENT_RING,
                  selected
                    ? plan.estRecommande
                      ? "border-transparent bg-white shadow-md"
                      : AUTH_SELECTED
                    : "border-[#eaeaec] bg-white",
                  !selected && AUTH_HOVER_BORDER
                )}
              >
                {plan.estRecommande && (
                  <span
                    className={cn(
                      "absolute -top-2.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm",
                      AUTH_PLAN_RECOMMENDED
                    )}
                  >
                    <Star className="size-2.5 fill-current" aria-hidden />
                    {tr("Recommandé")}
                  </span>
                )}

                <span
                  className={cn(
                    "absolute top-3 right-3 flex size-5 items-center justify-center rounded-full border-2 transition-all duration-200",
                    selected ? "border-[#f35704] bg-[#f35704]" : "border-[#eaeaec] bg-white"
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
                        selected ? cn(AUTH_ACCENT_BG, AUTH_ACCENT_TEXT) : "bg-[#f5f5f6] text-[#061939]/45"
                      )}
                    >
                      <Zap className="size-3.5" aria-hidden />
                    </div>
                    <p className="text-sm font-semibold text-[#061939]">{plan.nom}</p>
                  </div>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-2xl font-bold tracking-tight text-[#061939]">
                      {plan.prix === 0 ? tr("Gratuit") : formaterSeulPrixPlan(plan.prix, plan.devise)}
                    </span>
                    {plan.prix > 0 && (
                      <span className="text-xs text-[#061939]/50">{tr("/mois")}</span>
                    )}
                  </div>
                  {plan.description && (
                    <p className="mt-1 text-xs leading-relaxed text-[#061939]/55">{plan.description}</p>
                  )}
                </div>

                <div className="h-px bg-[#eaeaec]" />

                <ul className="space-y-1.5">
                  {plan.fonctionnalites.slice(0, 4).map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs text-[#061939]/70">
                      <Check
                        className={cn(
                          "mt-0.5 size-3.5 shrink-0 transition-colors",
                          selected ? AUTH_ACCENT_TEXT : "text-[#061939]/30"
                        )}
                        aria-hidden
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                  {plan.fonctionnalites.length > 4 && (
                    <li className="pl-5 text-xs text-[#061939]/40">
                      {tr("+{0} autres…", plan.fonctionnalites.length - 4)}
                    </li>
                  )}
                </ul>

                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  <span className="inline-flex items-center rounded-md bg-[#f5f5f6] px-2 py-0.5 text-[10px] font-medium text-[#061939]/60">
                    {plan.limites.maxObjets === -1 ? tr("∞ objets") : tr("{0} objets", plan.limites.maxObjets)}
                  </span>
                  <span className="inline-flex items-center rounded-md bg-[#f5f5f6] px-2 py-0.5 text-[10px] font-medium text-[#061939]/60">
                    {plan.limites.retentionDonneeJours === -1
                      ? tr("∞ historique")
                      : tr("{0}j historique", plan.limites.retentionDonneeJours)}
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
