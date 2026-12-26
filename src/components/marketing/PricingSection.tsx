"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Loader2 } from "lucide-react";
import subscriptionsService from "@/lib/subscriptions-service";
import type { PlanAbonnement } from "@/types/subscriptions";
import { TypePlan } from "@/types/subscriptions";
import { cn } from "@/lib/utils";
import { formaterSeulPrixPlan } from "@/lib/plan-currency";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SectionHeader } from "@/components/marketing/SectionHeader";
import { MARKETING_LINK } from "@/lib/marketing-theme";
import { useMarketingContent } from "@/hooks/useMarketingContent";

interface PricingSectionProps {
  /** Variante page d'accueil (titre plus court, lien vers /tarifs) */
  compact?: boolean;
}

export function PricingSection({ compact = false }: PricingSectionProps) {
  const m = useMarketingContent();
  const p = m.pricing;
  const [plansParticulier, setPlansParticulier] = useState<PlanAbonnement[]>([]);
  const [plansPlateforme, setPlansPlateforme] = useState<PlanAbonnement[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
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
        setErreur(true);
      })
      .finally(() => setChargement(false));
  }, []);

  function renderPlans(plans: PlanAbonnement[]) {
    if (chargement) {
      return (
        <div className="flex justify-center rounded-3xl bg-white py-24 ring-1 ring-[#061939]/12">
          <Loader2 className="size-8 animate-spin text-[#f35704]" />
        </div>
      );
    }

    if (erreur) {
      return (
        <p className="rounded-3xl bg-white py-24 text-center text-sm ring-1 ring-[#061939]/12 text-[#061939]/70">{p.loadError}</p>
      );
    }

    if (plans.length === 0) {
      return (
        <p className="rounded-3xl bg-white py-24 text-center text-sm ring-1 ring-[#061939]/12 text-[#061939]/55">
          {p.loadError}
        </p>
      );
    }

    return (
      <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={cn(
              "flex flex-col rounded-3xl bg-white p-7 sm:p-8",
              plan.estRecommande
                ? "shadow-[0_24px_60px_rgba(6,25,57,0.16)] ring-2 ring-[#f35704]"
                : "ring-1 ring-[#061939]/12"
            )}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="gf-display text-xl font-semibold">{plan.nom}</h3>
              {plan.estRecommande && (
                <span className="rounded-full border border-[#f35704]/50 px-3 py-1 text-xs font-semibold text-[#c24403]">
                  {p.recommended}
                </span>
              )}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{plan.description}</p>
            <p className="gf-display mt-6 text-5xl font-semibold">
              {plan.prix === 0 ? (
                p.free
              ) : (
                <>
                  {formaterSeulPrixPlan(plan.prix, plan.devise)}
                  <span className="font-sans text-base font-normal tracking-normal text-muted-foreground">
                    {p.perMonth}
                  </span>
                </>
              )}
            </p>
            <ul className="mt-7 space-y-3 text-[15px] font-medium">
              {[
                plan.limites.maxObjets === -1
                  ? p.unlimitedObjects
                  : p.maxObjects(plan.limites.maxObjets),
                plan.limites.maxParametresParObjet === -1
                  ? p.unlimitedParams
                  : p.maxParams(plan.limites.maxParametresParObjet),
                plan.limites.retentionDonneeJours === -1
                  ? p.unlimitedHistory
                  : p.historyDays(plan.limites.retentionDonneeJours),
              ].map((limite) => (
                <li key={limite} className="flex items-center gap-3">
                  <span className="size-1.5 shrink-0 rounded-full bg-[#061939]/40" aria-hidden />
                  {limite}
                </li>
              ))}
            </ul>
            {/* Sur l'accueil, seules les limites du plan : le détail est sur /tarifs. */}
            {!compact && (
              <ul className="mt-6 space-y-3 border-t border-[#061939]/12 pt-6 text-[15px] text-muted-foreground">
                {plan.fonctionnalites.map((f) => (
                  <li key={f} className="flex items-start gap-3">
                    <Check className="mt-1 size-4 shrink-0 text-[#f35704]" strokeWidth={3} aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
            )}
            <div className="min-h-8 flex-1" />
            <Link
              href="/register"
              className={cn(
                "inline-flex min-h-[48px] items-center justify-center rounded-full px-6 text-center text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#061939]",
                plan.estRecommande
                  ? "bg-[#061939] text-white hover:bg-[#0d2a52]"
                  : "border border-[#061939]/20 hover:border-[#061939]"
              )}
            >
              {plan.prix === 0 ? p.ctaFree : p.ctaChoose(plan.nom)}
            </Link>
          </div>
        ))}
      </div>
    );
  }

  return (
    <section className={compact ? "gf-marketing-section-alt py-20 sm:py-24" : "relative pb-4"}>
      {/* Sur /tarifs, les cartes chevauchent le bandeau bleu nuit */}
      {!compact && <div className="absolute inset-x-0 top-0 h-[34rem] bg-[#061939]" aria-hidden />}
      <div className={cn("relative mx-auto max-w-7xl px-5 sm:px-8", !compact && "pt-10 sm:pt-14")}>
        {compact ? (
          <SectionHeader title={p.titleCompact} description={p.description} className="mb-8" />
        ) : (
          <div className="mb-9 max-w-3xl text-white">
            <h1 className="gf-display text-[2.6rem] font-semibold leading-[1.04] sm:text-6xl lg:text-[4rem]">
              {p.titleFull}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">{m.pages.pricing.description}</p>
          </div>
        )}

        <Tabs defaultValue="particulier">
          <TabsList className="mb-8 w-fit group-data-horizontal/tabs:h-auto gap-1 rounded-full bg-white p-1 ring-1 ring-[#061939]/12">
            <TabsTrigger
              value="particulier"
              className="h-auto flex-none rounded-full border-0 px-5 py-2 text-sm font-semibold text-muted-foreground shadow-none after:hidden data-active:bg-[#061939] data-active:text-white"
            >
              {p.tabParticulier}
            </TabsTrigger>
            <TabsTrigger
              value="plateforme"
              className="h-auto flex-none rounded-full border-0 px-5 py-2 text-sm font-semibold text-muted-foreground shadow-none after:hidden data-active:bg-[#061939] data-active:text-white"
            >
              {p.tabPlateforme}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="particulier">{renderPlans(plansParticulier)}</TabsContent>
          <TabsContent value="plateforme">{renderPlans(plansPlateforme)}</TabsContent>
        </Tabs>

        {compact && (
          <p className="mt-8">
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
