"use client";

/**
 * SubscriptionManager — current plan, usage, and plan change.
 * Requirements: 8.1, 8.2, 8.3, 8.4, 8.5
 */

import { tr } from "@/i18n/tr";
import { CreditCard, Loader2 } from "lucide-react";
import { ApiLoadState } from "@/components/api/ApiLoadState";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { UsageWidget } from "@/components/dashboard/UsageWidget";
import { PlanComparison } from "./PlanComparison";
import { useSubscription } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { StatutAbonnement, TypePlan } from "@/types/subscriptions";
import { pourcentageUtilisation } from "@/lib/subscription-limits";
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";
import type { AppContent } from "@/i18n/app";

const STATUT_KEY: Record<
  StatutAbonnement,
  keyof AppContent["status"]["subscription"]
> = {
  [StatutAbonnement.ACTIF]: "actif",
  [StatutAbonnement.SUSPENDU]: "suspendu",
  [StatutAbonnement.ANNULE]: "annule",
};

export function SubscriptionManager() {
  const app = useAppContent();
  const sub = app.subscription;
  const pc = sub.planComparison;
  const { locale } = useI18n();
  const intl = toIntlLocale(locale);
  const {
    abonnement,
    plans,
    isLoading,
    error,
    recharger,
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
        {sub.loading}
      </div>
    );
  }

  if (error && !abonnement) {
    return (
      <ApiLoadState isLoading={false} error={error} onRetry={recharger}>
        {null}
      </ApiLoadState>
    );
  }

  if (!abonnement) return null;

  const plan = abonnement.plan;
  const depasseObjets =
    abonnement.limites.maxObjets > 0 &&
    abonnement.utilisation.objets > abonnement.limites.maxObjets;

  // L'utilisation est un total ; la limite du plan, elle, vaut pour chaque objet.
  const { maxObjets, maxParametresParObjet } = abonnement.limites;
  const maxParametresTotal =
    maxObjets === -1 || maxParametresParObjet === -1 ? -1 : maxObjets * maxParametresParObjet;

  return (
    <div className="space-y-6">
      {error && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="pt-4">
            <p className="text-sm text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      {depasseObjets && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="pt-4">
            <p className="text-sm text-destructive font-medium">
              {sub.limitExceeded(
                abonnement.utilisation.objets,
                abonnement.limites.maxObjets
              )}
            </p>
          </CardContent>
        </Card>
      )}

      <Card className="gf-plan-actif overflow-visible">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="size-5 shrink-0 text-[#f35704]" aria-hidden />
                {plan?.nom ?? sub.currentPlan}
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
              {app.status.subscription[STATUT_KEY[abonnement.statut]]}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>
            {sub.currentPeriod(
              new Date(abonnement.debutPeriodeActuelle).toLocaleDateString(intl),
              new Date(abonnement.finPeriodeActuelle).toLocaleDateString(intl)
            )}
          </p>
          {plan && (
            <p className="text-lg font-semibold text-foreground">
              {plan.prix === 0
                ? sub.limits.free
                : `${plan.prix.toFixed(2)} ${plan.devise}${sub.limits.perMonth}`}
            </p>
          )}
          {plan && (
            <div className="grid gap-1 border-t pt-3 text-xs sm:grid-cols-2">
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
              <p>
                {plan.limites.retentionDonneeJours === -1
                  ? pc.unlimitedHistory
                  : pc.historyDays(plan.limites.retentionDonneeJours)}
              </p>
              <p>
                {plan.limites.maxAlertesParJour === -1
                  ? sub.unlimitedAlerts
                  : sub.maxAlertsPerDay(plan.limites.maxAlertesParJour)}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <div>
        <h2 className="text-sm font-semibold mb-3">{sub.usage}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <UsageWidget
            titre={sub.usageWidgets.objects}
            utilise={abonnement.utilisation.objets}
            maximum={abonnement.limites.maxObjets}
            unite={tr("objets")}
          />
          <UsageWidget
            titre={sub.usageWidgets.parameters}
            utilise={abonnement.utilisation.parametres}
            maximum={maxParametresTotal}
            unite="total"
          />
          <UsageWidget
            titre={sub.usageWidgets.devices}
            utilise={abonnement.utilisation.appareils}
            maximum={abonnement.limites.maxAppareils}
            unite={tr("appareils")}
          />
          <UsageWidget
            titre={sub.usageWidgets.alertsToday}
            utilise={abonnement.utilisation.alertesAujourdhui}
            maximum={abonnement.limites.maxAlertesParJour}
          />
          <UsageWidget
            titre={sub.usageWidgets.apiCalls}
            utilise={abonnement.utilisation.appelsApiAujourdhui}
            // Total du jour : le comparer à une limite par minute n'aurait pas de sens
            maximum={-1}
          />
        </div>
        <p className="text-xs text-muted-foreground mt-2" aria-hidden>
          {tr("Objets : ")}{pourcentageUtilisation(abonnement, "objets")}{tr("% utilisés")}
        </p>
      </div>

      <PlanComparison
        plans={plansAffichables}
        planActuelId={abonnement.planId}
        // L'échec est affiché en haut de page via `error` (état Redux)
        onSelectPlan={(id) => changerPlanAbonnement(id).catch(() => undefined)}
      />
    </div>
  );
}

export default SubscriptionManager;
