"use client";

/**
 * SubscriptionManager — current plan, usage, and plan change.
 * Requirements: 8.1, 8.2, 8.3, 8.4, 8.5
 */

import { CreditCard, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { UsageWidget } from "@/components/dashboard/UsageWidget";
import { PlanComparison } from "./PlanComparison";
import { useSubscription } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { StatutAbonnement, TypePlan } from "@/types/subscriptions";
import { pourcentageUtilisation } from "@/lib/subscription-limits";

const STATUT_LABEL: Record<StatutAbonnement, string> = {
  [StatutAbonnement.ACTIF]: "Actif",
  [StatutAbonnement.SUSPENDU]: "Suspendu",
  [StatutAbonnement.ANNULE]: "Annulé",
};

export function SubscriptionManager() {
  const {
    abonnement,
    plans,
    isLoading,
    changerPlanAbonnement,
  } = useSubscription();
  const { isOrgAdmin } = useAuth();

  const plansAffichables = plans.filter((plan) =>
    isOrgAdmin
      ? plan.typePlan === TypePlan.PLATEFORME
      : plan.typePlan === TypePlan.PARTICULIER
  );

  if (isLoading && !abonnement) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        <Loader2 className="size-6 animate-spin mr-2" aria-hidden />
        Chargement de l&apos;abonnement…
      </div>
    );
  }

  if (!abonnement) return null;

  const plan = abonnement.plan;
  const depasseObjets =
    abonnement.utilisation.objets > abonnement.limites.maxObjets;

  return (
    <div className="space-y-6">
      {depasseObjets && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="pt-4">
            <p className="text-sm text-destructive font-medium">
              Vous avez dépassé la limite de votre plan ({abonnement.utilisation.objets}/
              {abonnement.limites.maxObjets} objets). Certaines actions sont bloquées
              jusqu&apos;à mise à niveau.
            </p>
          </CardContent>
        </Card>
      )}

      <Card className="overflow-visible">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="size-5 shrink-0 text-primary" aria-hidden />
                {plan?.nom ?? "Plan actuel"}
              </CardTitle>
              <CardDescription className="mt-1">
                {plan?.description}
              </CardDescription>
            </div>
            <Badge
              className="shrink-0"
              variant={
                abonnement.statut === StatutAbonnement.ACTIF
                  ? "default"
                  : "secondary"
              }
            >
              {STATUT_LABEL[abonnement.statut]}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>
            Période en cours :{" "}
            {new Date(abonnement.debutPeriodeActuelle).toLocaleDateString("fr-FR")}{" "}
            → {new Date(abonnement.finPeriodeActuelle).toLocaleDateString("fr-FR")}
          </p>
          {plan && (
            <p className="text-lg font-semibold text-foreground">
              {plan.prix === 0
                ? "Gratuit"
                : `${plan.prix.toFixed(2)} ${plan.devise}/mois`}
            </p>
          )}
          {plan && (
            <div className="grid gap-1 border-t pt-3 text-xs sm:grid-cols-2">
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
              <p>
                {plan.limites.retentionDonneeJours === -1
                  ? "Historique illimité"
                  : `Historique ${plan.limites.retentionDonneeJours} jours`}
              </p>
              <p>
                {plan.limites.maxAlertesParJour === -1
                  ? "Alertes illimitées"
                  : `${plan.limites.maxAlertesParJour} alertes / jour`}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <div>
        <h2 className="text-sm font-semibold mb-3">Utilisation</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <UsageWidget
            titre="Objets"
            utilise={abonnement.utilisation.objets}
            maximum={abonnement.limites.maxObjets}
            unite="objets"
          />
          <UsageWidget
            titre="Paramètres"
            utilise={abonnement.utilisation.parametres}
            maximum={abonnement.limites.maxParametresParObjet}
            unite="total"
          />
          <UsageWidget
            titre="Appareils"
            utilise={abonnement.utilisation.appareils}
            maximum={abonnement.limites.maxAppareils}
            unite="appareils"
          />
          <UsageWidget
            titre="Alertes aujourd'hui"
            utilise={abonnement.utilisation.alertesAujourdhui}
            maximum={abonnement.limites.maxAlertesParJour}
          />
          <UsageWidget
            titre="Appels API"
            utilise={abonnement.utilisation.appelsApiAujourdhui}
            maximum={abonnement.limites.limiteTauxApiParMinute}
            unite="/min"
          />
        </div>
        <p className="text-xs text-muted-foreground mt-2" aria-hidden>
          Objets : {pourcentageUtilisation(abonnement, "objets")}% utilisés
        </p>
      </div>

      <PlanComparison
        plans={plansAffichables}
        planActuelId={abonnement.planId}
        onSelectPlan={(id) => void changerPlanAbonnement(id)}
      />
    </div>
  );
}

export default SubscriptionManager;
