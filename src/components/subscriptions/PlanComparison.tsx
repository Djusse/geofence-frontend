"use client";

/**
 * PlanComparison — plan cards with upgrade/downgrade actions.
 * Requirements: 8.3, 8.4, 8.5
 */

import { useState } from "react";
import { Check, Loader2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { PlanAbonnement } from "@/types/subscriptions";
import { cn } from "@/lib/utils";

export interface PlanComparisonProps {
  plans: PlanAbonnement[];
  planActuelId: string;
  onSelectPlan: (planId: string) => void | Promise<void>;
}

function LimitesPlan({ plan }: { plan: PlanAbonnement }) {
  return (
    <div className="mt-4 space-y-1 border-t pt-4 text-xs text-muted-foreground">
      <p>
        {plan.limites.maxObjets === -1
          ? "Objets illimités"
          : `${plan.limites.maxObjets} objets max`}
      </p>
      <p>
        {plan.limites.maxParametresParObjet === -1
          ? "Paramètres illimités"
          : `${plan.limites.maxParametresParObjet} paramètres / objet`}
      </p>
      {plan.limites.maxUtilisateurs !== undefined && (
        <p>
          {plan.limites.maxUtilisateurs === -1
            ? "Utilisateurs illimités"
            : `${plan.limites.maxUtilisateurs} utilisateurs max`}
        </p>
      )}
      <p>
        {plan.limites.retentionDonneeJours === -1
          ? "Historique illimité"
          : `Historique ${plan.limites.retentionDonneeJours} jours`}
      </p>
    </div>
  );
}

export function PlanComparison({
  plans,
  planActuelId,
  onSelectPlan,
}: PlanComparisonProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function handleSelect(planId: string) {
    if (planId === planActuelId) return;
    setLoadingId(planId);
    try {
      await onSelectPlan(planId);
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="overflow-visible">
      <h2 className="mb-4 text-base font-semibold">Changer de plan</h2>
      <div className="grid items-stretch gap-6 pt-1 sm:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => {
          const estActuel = plan.id === planActuelId;
          const isLoading = loadingId === plan.id;

          return (
            <Card
              key={plan.id}
              className={cn(
                "relative flex flex-col overflow-visible",
                estActuel &&
                  "border-primary shadow-md ring-2 ring-primary/30",
                plan.estRecommande &&
                  !estActuel &&
                  "border-primary/70 shadow-lg shadow-primary/10 ring-1 ring-primary/20"
              )}
            >
              <CardHeader className="gap-3">
                <div className="flex flex-wrap gap-2">
                  {estActuel && (
                    <Badge variant="secondary" className="w-fit">
                      Plan actuel
                    </Badge>
                  )}
                  {plan.estRecommande && (
                    <Badge className="w-fit gap-1 bg-primary text-primary-foreground shadow-sm">
                      <Star className="size-3 fill-current" aria-hidden />
                      Recommandé
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-lg">{plan.nom}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <p className="pt-1 text-3xl font-bold">
                  {plan.prix === 0 ? (
                    <span>Gratuit</span>
                  ) : (
                    <>
                      {plan.prix.toFixed(2)} €
                      <span className="text-sm font-normal text-muted-foreground">
                        /mois
                      </span>
                    </>
                  )}
                </p>
              </CardHeader>

              <CardContent className="flex-1">
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {plan.fonctionnalites.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden
                      />
                      {f}
                    </li>
                  ))}
                </ul>
                <LimitesPlan plan={plan} />
              </CardContent>

              <CardFooter>
                <Button
                  className="w-full"
                  variant={estActuel ? "secondary" : plan.estRecommande ? "default" : "outline"}
                  disabled={estActuel || isLoading}
                  onClick={() => void handleSelect(plan.id)}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden />
                      Mise à jour…
                    </>
                  ) : estActuel ? (
                    "Plan actuel"
                  ) : plan.prix === 0 ? (
                    "Passer au gratuit"
                  ) : (
                    `Choisir ${plan.nom}`
                  )}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export default PlanComparison;
