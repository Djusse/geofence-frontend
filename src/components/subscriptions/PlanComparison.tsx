"use client";

/**
 * PlanComparison — plan cards with upgrade/downgrade actions.
 * Requirements: 8.3, 8.4, 8.5
 */

import { useMemo, useState } from "react";
import { ArrowUp, Check, Loader2, Star } from "lucide-react";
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
import { useAppContent } from "@/hooks/useAppContent";
import { cn } from "@/lib/utils";
import { formaterSeulPrixPlan } from "@/lib/plan-currency";

export interface PlanComparisonProps {
  plans: PlanAbonnement[];
  planActuelId: string;
  onSelectPlan: (planId: string) => void | Promise<void>;
}

function LimitesPlan({ plan }: { plan: PlanAbonnement }) {
  const pc = useAppContent().subscription.planComparison;
  return (
    <div className="mt-4 space-y-1 border-t pt-4 text-xs text-muted-foreground">
      <p>
        {plan.limites.maxObjets === -1
          ? pc.unlimitedObjects
          : pc.maxObjects(plan.limites.maxObjets)}
      </p>
      <p>
        {plan.limites.maxParametresParObjet === -1
          ? pc.unlimitedParams
          : pc.maxParams(plan.limites.maxParametresParObjet)}
      </p>
      {plan.limites.maxUtilisateurs !== undefined && (
        <p>
          {plan.limites.maxUtilisateurs === -1
            ? pc.unlimitedUsers
            : pc.maxUsers(plan.limites.maxUtilisateurs)}
        </p>
      )}
      <p>
        {plan.limites.retentionDonneeJours === -1
          ? pc.unlimitedHistory
          : pc.historyDays(plan.limites.retentionDonneeJours)}
      </p>
    </div>
  );
}

export function PlanComparison({
  plans,
  planActuelId,
  onSelectPlan,
}: PlanComparisonProps) {
  const sub = useAppContent().subscription;
  const pc = sub.planComparison;
  const [loadingId, setLoadingId] = useState<string | null>(null);

  /** Plan immédiatement supérieur en prix (cible de l'upgrade). */
  const upgradePlan = useMemo(() => {
    const trieParPrix = [...plans].sort((a, b) => a.prix - b.prix);
    const idxActuel = trieParPrix.findIndex((p) => p.id === planActuelId);
    if (idxActuel === -1 || idxActuel >= trieParPrix.length - 1) return null;
    return trieParPrix[idxActuel + 1];
  }, [plans, planActuelId]);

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
      <h2 className="mb-4 text-base font-semibold">{pc.title}</h2>
      <div className="grid items-stretch gap-6 pt-1 sm:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => {
          const estActuel = plan.id === planActuelId;
          const isLoading = loadingId === plan.id;

          return (
            <Card
              key={plan.id}
              className={cn(
                "relative flex flex-col overflow-visible transition-shadow",
                estActuel && "gf-plan-actif",
                plan.estRecommande &&
                  !estActuel &&
                  "border-primary/70 shadow-lg shadow-primary/10 ring-1 ring-primary/20"
              )}
            >
              <CardHeader className="gap-3">
                <div className="flex flex-wrap gap-2">
                  {estActuel && (
                    <Badge variant="secondary" className="w-fit">
                      {pc.current}
                    </Badge>
                  )}
                  {plan.estRecommande && (
                    <Badge className="w-fit gap-1 bg-primary text-primary-foreground shadow-sm">
                      <Star className="size-3 fill-current" aria-hidden />
                      {pc.recommended}
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-lg">{plan.nom}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <p className="pt-1 text-3xl font-bold">
                  {plan.prix === 0 ? (
                    <span>{sub.limits.free}</span>
                  ) : (
                    <>
                      {formaterSeulPrixPlan(plan.prix, plan.devise)}
                      <span className="text-sm font-normal text-muted-foreground">
                        {sub.limits.perMonth}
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
                {estActuel ? (
                  upgradePlan ? (
                    <Button
                      className="w-full"
                      variant="default"
                      disabled={loadingId === upgradePlan.id}
                      onClick={() => void handleSelect(upgradePlan.id)}
                    >
                      {loadingId === upgradePlan.id ? (
                        <>
                          <Loader2 className="size-4 animate-spin" aria-hidden />
                          {pc.updating}
                        </>
                      ) : (
                        <>
                          <ArrowUp className="size-4" aria-hidden />
                          {pc.upgradeTo(upgradePlan.nom)}
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button className="w-full" variant="secondary" disabled>
                      {pc.maxPlanReached}
                    </Button>
                  )
                ) : (
                  <Button
                    className="w-full"
                    variant={plan.estRecommande ? "default" : "outline"}
                    disabled={isLoading}
                    onClick={() => void handleSelect(plan.id)}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="size-4 animate-spin" aria-hidden />
                        {pc.updating}
                      </>
                    ) : plan.prix === 0 ? (
                      pc.switchToFree
                    ) : (
                      pc.choose(plan.nom)
                    )}
                  </Button>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export default PlanComparison;
