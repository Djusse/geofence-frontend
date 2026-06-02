"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Loader2, Star } from "lucide-react";
import subscriptionsService from "@/lib/subscriptions-service";
import type { PlanAbonnement } from "@/types/subscriptions";
import { TypePlan } from "@/types/subscriptions";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
          <Loader2 className="size-8 animate-spin text-muted-foreground" />
        </div>
      );
    }

    return (
      <div className="grid gap-6 pt-2 sm:grid-cols-2 lg:grid-cols-3 items-stretch">
        {plans.map((plan) => (
          <Card
            key={plan.id}
            className={cn(
              "relative flex flex-col overflow-visible",
              plan.estRecommande &&
                "border-primary shadow-lg shadow-primary/10 ring-2 ring-primary/25 scale-[1.02] z-10"
            )}
          >
            <CardHeader className="gap-3">
              {plan.estRecommande && (
                <Badge className="w-fit gap-1 bg-primary text-primary-foreground shadow-sm">
                  <Star className="size-3 fill-current" aria-hidden />
                  Recommandé
                </Badge>
              )}
              <CardTitle className="text-lg">{plan.nom}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
              <p className="text-3xl font-bold pt-2">
                {plan.prix === 0 ? (
                  <span>Gratuit</span>
                ) : (
                  <>
                    {plan.prix.toFixed(2)} €
                    <span className="text-sm font-normal text-muted-foreground">/mois</span>
                  </>
                )}
              </p>
            </CardHeader>
            <CardContent className="flex-1">
              <ul className="space-y-2 text-sm text-muted-foreground">
                {plan.fonctionnalites.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="size-4 text-primary shrink-0 mt-0.5" aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="mt-4 pt-4 border-t text-xs text-muted-foreground space-y-1">
                <p>{plan.limites.maxObjets === -1 ? "Objets illimités" : `${plan.limites.maxObjets} objets max`}</p>
                <p>{plan.limites.maxParametresParObjet === -1 ? "Paramètres illimités" : `${plan.limites.maxParametresParObjet} paramètres / objet`}</p>
                {plan.limites.maxUtilisateurs !== undefined && (
                  <p>{plan.limites.maxUtilisateurs === -1 ? "Utilisateurs illimités" : `${plan.limites.maxUtilisateurs} utilisateurs max`}</p>
                )}
                <p>{plan.limites.retentionDonneeJours === -1 ? "Historique illimité" : `Historique ${plan.limites.retentionDonneeJours} jours`}</p>
              </div>
            </CardContent>
            <CardFooter>
              <Link
                href="/register"
                className={cn(buttonVariants({ variant: plan.estRecommande ? "default" : "outline" }), "w-full")}
              >
                {plan.prix === 0 ? "Commencer gratuitement" : `Choisir ${plan.nom}`}
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <section className={compact ? "py-16" : "py-16 sm:py-24"}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 overflow-visible">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {compact ? "Tarifs transparents" : "Choisissez votre plan"}
          </h2>
          <p className="mt-4 text-muted-foreground">
            Des formules adaptées aux particuliers comme aux plateformes. Changez de plan à
            tout moment.
          </p>
        </div>

        <Tabs defaultValue="particulier" className="max-w-6xl mx-auto overflow-visible">
          <TabsList className="mx-auto w-fit mb-8">
            <TabsTrigger value="particulier">Particuliers</TabsTrigger>
            <TabsTrigger value="plateforme">Plateformes</TabsTrigger>
          </TabsList>
          <TabsContent value="particulier">{renderPlans(plansParticulier)}</TabsContent>
          <TabsContent value="plateforme">{renderPlans(plansPlateforme)}</TabsContent>
        </Tabs>

        {compact && (
          <p className="text-center mt-8">
            <Link href="/tarifs" className="text-sm font-medium text-primary hover:underline">
              Comparer les plans en détail →
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
