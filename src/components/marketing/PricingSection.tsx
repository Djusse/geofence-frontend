"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Loader2, Star } from "lucide-react";
import subscriptionsService from "@/lib/subscriptions-service";
import type { PlanAbonnement } from "@/types/subscriptions";
import { TypePlan } from "@/types/subscriptions";
import { cn } from "@/lib/utils";
import { formaterSeulPrixPlan } from "@/lib/plan-currency";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SectionHeader } from "@/components/marketing/SectionHeader";
import {
  MARKETING_CHECK,
  MARKETING_CTA,
  MARKETING_LINK,
} from "@/lib/marketing-theme";
import { useMarketingContent } from "@/hooks/useMarketingContent";

interface PricingSectionProps {
  /** Variante page d'accueil (titre plus court, lien vers /tarifs) */
  compact?: boolean;
}

export function PricingSection({ compact = false }: PricingSectionProps) {
  const p = useMarketingContent().pricing;
  const [plansParticulier, setPlansParticulier] = useState<PlanAbonnement[]>([]);
  const [plansPlateforme, setPlansPlateforme] = useState<PlanAbonnement[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    setChargement(true);
    setErreur(null);
    Promise.all([
      subscriptionsService.listerPlans(TypePlan.PARTICULIER),
      subscriptionsService.listerPlans(TypePlan.PLATEFORME),
    ])
      .then(([p, o]) => {
        setPlansParticulier(p);
        setPlansPlateforme(o);
      })
      .catch(() => {
        setPlansParticulier([]);
        setPlansPlateforme([]);
        setErreur(p.loadError);
      })
      .finally(() => setChargement(false));
  }, [p.loadError]);

  function renderPlans(plans: PlanAbonnement[]) {
    if (chargement) {
      return (
        <div className="flex justify-center py-12">
          <Loader2 className="size-8 animate-spin text-[#061939]/40" />
        </div>
      );
    }

    if (erreur) {
      return (
        <p className="py-12 text-center text-sm text-[#061939]/70">{erreur}</p>
      );
    }

    if (plans.length === 0) {
      return (
        <p className="py-12 text-center text-sm text-[#061939]/55">
          {p.loadError}
        </p>
      );
    }

    return (
      <div className="grid gap-6 pt-2 sm:grid-cols-2 lg:grid-cols-3 items-stretch">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={cn(
              "relative flex flex-col overflow-visible rounded-2xl",
              plan.estRecommande && "scale-[1.02] z-10"
            )}
          >
            {plan.estRecommande ? (
              <div
                className="absolute -inset-[2px] rounded-2xl bg-gradient-to-tr from-[#f35704] via-[#f35704] to-[#061939] shadow-lg shadow-[#f35704]/15"
                aria-hidden
              />
            ) : (
              <div className="absolute inset-0 rounded-2xl border border-[#d4d4d8]" aria-hidden />
            )}

            <div className="relative flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm">
              <div className="flex flex-col gap-3 px-5 pt-5 pb-4">
                {plan.estRecommande && (
                  <span className="inline-flex w-fit items-center gap-1 rounded-full bg-gradient-to-r from-[#f35704] to-[#061939] px-2.5 py-0.5 text-xs font-bold text-white shadow-sm">
                    <Star className="size-3 fill-current" aria-hidden />
                    {p.recommended}
                  </span>
                )}
                <h3 className="text-lg font-bold text-[#061939]">{plan.nom}</h3>
                <p className="text-sm text-[#061939]/65">{plan.description}</p>
                <p className="pt-2 text-3xl font-bold text-[#061939]">
                  {plan.prix === 0 ? (
                    <span>{p.free}</span>
                  ) : (
                    <>
                      {formaterSeulPrixPlan(plan.prix, plan.devise)}
                      <span className="text-sm font-normal text-[#061939]/50">{p.perMonth}</span>
                    </>
                  )}
                </p>
              </div>

              <div className="flex-1 px-5 pb-5">
                <ul className="space-y-2 text-sm text-[#061939]/80">
                  {plan.fonctionnalites.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className={`size-4 shrink-0 mt-0.5 ${MARKETING_CHECK}`} aria-hidden />
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 space-y-1 border-t border-[#f0f0f2] pt-4 text-xs text-[#061939]/55">
                  <p>
                    {plan.limites.maxObjets === -1
                      ? p.unlimitedObjects
                      : p.maxObjects(plan.limites.maxObjets)}
                  </p>
                  <p>
                    {plan.limites.maxParametresParObjet === -1
                      ? p.unlimitedParams
                      : p.maxParams(plan.limites.maxParametresParObjet)}
                  </p>
                  {plan.limites.maxUtilisateurs !== undefined && (
                    <p>
                      {plan.limites.maxUtilisateurs === -1
                        ? p.unlimitedUsers
                        : p.maxUsers(plan.limites.maxUtilisateurs)}
                    </p>
                  )}
                  <p>
                    {plan.limites.retentionDonneeJours === -1
                      ? p.unlimitedHistory
                      : p.historyDays(plan.limites.retentionDonneeJours)}
                  </p>
                </div>
              </div>

              <div className="border-t border-[#eaeaec]/50 bg-white p-5">
                <Link href="/register" className={cn(MARKETING_CTA, "w-full px-6 py-2.5")}>
                  {plan.prix === 0 ? p.ctaFree : p.ctaChoose(plan.nom)}
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <section className={cn("gf-marketing-section-white", compact ? "py-16" : "py-16 sm:py-24")}>
      <div className="mx-auto max-w-7xl overflow-visible px-4 sm:px-6">
        <SectionHeader
          badge={p.badge}
          title={compact ? p.titleCompact : p.titleFull}
          description={p.description}
          className="mb-10"
        />

        <Tabs defaultValue="particulier" className="max-w-6xl mx-auto overflow-visible">
          <TabsList className="mx-auto mb-8 h-auto w-fit gap-1.5 rounded-full border border-[#eaeaec] bg-white p-1.5 !bg-white shadow-sm">
            <TabsTrigger
              value="particulier"
              className="group/tab h-auto flex-none rounded-full border-0 bg-transparent p-[2px] shadow-none after:hidden data-active:!bg-gradient-to-tr data-active:from-[#f35704] data-active:to-[#061939] data-active:shadow-md data-active:shadow-[#f35704]/20 data-active:after:opacity-0"
            >
              <span className="block rounded-full bg-white px-5 py-2 text-sm font-semibold text-[#061939]/65 transition-colors group-data-[active]/tab:text-[#061939]">
                {p.tabParticulier}
              </span>
            </TabsTrigger>
            <TabsTrigger
              value="plateforme"
              className="group/tab h-auto flex-none rounded-full border-0 bg-transparent p-[2px] shadow-none after:hidden data-active:!bg-gradient-to-tr data-active:from-[#f35704] data-active:to-[#061939] data-active:shadow-md data-active:shadow-[#f35704]/20 data-active:after:opacity-0"
            >
              <span className="block rounded-full bg-white px-5 py-2 text-sm font-semibold text-[#061939]/65 transition-colors group-data-[active]/tab:text-[#061939]">
                {p.tabPlateforme}
              </span>
            </TabsTrigger>
          </TabsList>
          <TabsContent value="particulier">{renderPlans(plansParticulier)}</TabsContent>
          <TabsContent value="plateforme">{renderPlans(plansPlateforme)}</TabsContent>
        </Tabs>

        {compact && (
          <p className="mt-8 text-center">
            <Link
              href="/tarifs"
              className={MARKETING_LINK}
            >
              {p.compareLink}
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
