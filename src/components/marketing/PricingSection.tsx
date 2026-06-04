"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Loader2, Star } from "lucide-react";
import subscriptionsService from "@/lib/subscriptions-service";
import type { PlanAbonnement } from "@/types/subscriptions";
import { TypePlan } from "@/types/subscriptions";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SectionHeader } from "@/components/marketing/SectionHeader";

const RAINBOW_BUTTON =
  "w-full relative group inline-flex items-center justify-center rounded-full p-[1.5px] bg-gradient-to-tr from-[#2fd5aa] via-[#fbbf24] to-[#f43f5e] hover:scale-105 active:scale-95 transition-all duration-300 shadow-[0_0_15px_rgba(47,213,170,0.15)] hover:shadow-[0_0_25px_rgba(244,63,94,0.35)]";

interface PricingSectionProps {
  /** Variante page d'accueil (titre plus court, lien vers /tarifs) */
  compact?: boolean;
}

export function PricingSection({ compact = false }: PricingSectionProps) {
  const [plansParticulier, setPlansParticulier] = useState<PlanAbonnement[]>([]);
  const [plansPlateforme, setPlansPlateforme] = useState<PlanAbonnement[]>([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    Promise.all([
      subscriptionsService.listerPlans(TypePlan.PARTICULIER),
      subscriptionsService.listerPlans(TypePlan.PLATEFORME),
    ])
      .then(([p, o]) => {
        setPlansParticulier(p);
        setPlansPlateforme(o);
      })
      .finally(() => setChargement(false));
  }, []);

  function renderPlans(plans: PlanAbonnement[]) {
    if (chargement) {
      return (
        <div className="flex justify-center py-12">
          <Loader2 className="size-8 animate-spin text-slate-400" />
        </div>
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
                className="absolute -inset-[2px] rounded-2xl bg-gradient-to-tr from-[#2fd5aa] via-[#fbbf24] to-[#f43f5e] shadow-lg shadow-[#1fa882]/15"
                aria-hidden
              />
            ) : (
              <div className="absolute inset-0 rounded-2xl border border-slate-200" aria-hidden />
            )}

            <div className="relative flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm">
              <div className="flex flex-col gap-3 px-5 pt-5 pb-4">
                {plan.estRecommande && (
                  <span className="inline-flex w-fit items-center gap-1 rounded-full bg-gradient-to-r from-[#2fd5aa] via-[#fbbf24] to-[#f43f5e] px-2.5 py-0.5 text-xs font-bold text-white shadow-sm">
                    <Star className="size-3 fill-current" aria-hidden />
                    Recommandé
                  </span>
                )}
                <h3 className="text-lg font-bold text-neutral-900">{plan.nom}</h3>
                <p className="text-sm text-slate-600">{plan.description}</p>
                <p className="pt-2 text-3xl font-bold text-neutral-900">
                  {plan.prix === 0 ? (
                    <span>Gratuit</span>
                  ) : (
                    <>
                      {plan.prix.toFixed(2)} €
                      <span className="text-sm font-normal text-slate-500">/mois</span>
                    </>
                  )}
                </p>
              </div>

              <div className="flex-1 px-5 pb-5">
                <ul className="space-y-2 text-sm text-slate-700">
                  {plan.fonctionnalites.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="size-4 shrink-0 mt-0.5 text-[#157a62]" aria-hidden />
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 space-y-1 border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <p>{plan.limites.maxObjets === -1 ? "Objets illimités" : `${plan.limites.maxObjets} objets max`}</p>
                  <p>{plan.limites.maxParametresParObjet === -1 ? "Paramètres illimités" : `${plan.limites.maxParametresParObjet} paramètres / objet`}</p>
                  {plan.limites.maxUtilisateurs !== undefined && (
                    <p>{plan.limites.maxUtilisateurs === -1 ? "Utilisateurs illimités" : `${plan.limites.maxUtilisateurs} utilisateurs max`}</p>
                  )}
                  <p>{plan.limites.retentionDonneeJours === -1 ? "Historique illimité" : `Historique ${plan.limites.retentionDonneeJours} jours`}</p>
                </div>
              </div>

              <div className="border-t border-slate-100 bg-slate-50/80 p-5">
                <Link href="/register" className={RAINBOW_BUTTON}>
                  <span className="w-full text-center rounded-full bg-[#0d111d] px-6 py-2.5 text-sm font-bold text-white transition-colors duration-300 group-hover:bg-[#161a27]">
                    {plan.prix === 0 ? "Commencer gratuitement" : `Choisir ${plan.nom}`}
                  </span>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <section className={cn("bg-white", compact ? "py-16" : "py-16 sm:py-24")}>
      <div className="mx-auto max-w-7xl overflow-visible px-4 sm:px-6">
        <SectionHeader
          badge="Tarifs"
          title={compact ? "Tarifs transparents" : "Choisissez votre plan"}
          description="Des formules adaptées aux particuliers comme aux plateformes. Changez de plan à tout moment."
          className="mb-10"
        />

        <Tabs defaultValue="particulier" className="max-w-6xl mx-auto overflow-visible">
          <TabsList className="mx-auto mb-8 h-auto w-fit gap-1.5 rounded-full border border-slate-200 bg-slate-100 p-1.5 !bg-slate-100">
            <TabsTrigger
              value="particulier"
              className="group/tab h-auto flex-none rounded-full border-0 bg-transparent p-[2px] shadow-none after:hidden data-active:!bg-gradient-to-tr data-active:from-[#2fd5aa] data-active:via-[#fbbf24] data-active:to-[#f43f5e] data-active:shadow-md data-active:shadow-[#1fa882]/20 data-active:after:opacity-0"
            >
              <span className="block rounded-full bg-white px-5 py-2 text-sm font-semibold text-slate-600 transition-colors group-data-[active]/tab:text-neutral-900">
                Particuliers
              </span>
            </TabsTrigger>
            <TabsTrigger
              value="plateforme"
              className="group/tab h-auto flex-none rounded-full border-0 bg-transparent p-[2px] shadow-none after:hidden data-active:!bg-gradient-to-tr data-active:from-[#2fd5aa] data-active:via-[#fbbf24] data-active:to-[#f43f5e] data-active:shadow-md data-active:shadow-[#1fa882]/20 data-active:after:opacity-0"
            >
              <span className="block rounded-full bg-white px-5 py-2 text-sm font-semibold text-slate-600 transition-colors group-data-[active]/tab:text-neutral-900">
                Plateformes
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
              className="text-sm font-semibold text-[#157a62] transition-colors hover:text-[#1fa882]"
            >
              Comparer les plans en détail →
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
