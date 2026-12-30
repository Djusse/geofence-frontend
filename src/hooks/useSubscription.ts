/**
 * Hook for subscription data and limit enforcement.
 * Requirements: 8.1, 8.2, 8.8
 */

import { tr } from "@/i18n/tr";
import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  fetchAbonnement,
  fetchPlans,
  fetchHistorique,
  changerPlan,
} from "@/store/slices/subscriptionsSlice";
import {
  verifierLimite,
  type RessourceLimitee,
  type ResultatVerificationLimite,
} from "@/lib/subscription-limits";
import type { Abonnement } from "@/types/subscriptions";

export function useSubscription() {
  const dispatch = useAppDispatch();
  const { abonnement, plans, historique, isLoading, error } = useAppSelector(
    (s) => s.subscriptions
  );

  useEffect(() => {
    void dispatch(fetchAbonnement());
    void dispatch(fetchPlans());
    void dispatch(fetchHistorique());
  }, [dispatch]);

  const verifier = useCallback(
    (
      ressource: RessourceLimitee,
      increment = 1
    ): ResultatVerificationLimite => {
      if (!abonnement) {
        return {
          autorise: false,
          ressource,
          utilise: 0,
          maximum: 0,
          message: tr("Abonnement non chargé."),
        };
      }
      return verifierLimite(abonnement, ressource, increment);
    },
    [abonnement]
  );

  const peutCreerObjet = useCallback(
    () => verifier("objets").autorise,
    [verifier]
  );

  const changerPlanAbonnement = useCallback(
    async (planId: string) => {
      await dispatch(changerPlan(planId)).unwrap();
      void dispatch(fetchHistorique());
    },
    [dispatch]
  );

  return {
    abonnement: abonnement as Abonnement | null,
    plans,
    historique,
    isLoading,
    error,
    verifier,
    peutCreerObjet,
    changerPlanAbonnement,
    recharger: () => {
      void dispatch(fetchAbonnement());
      void dispatch(fetchPlans());
      void dispatch(fetchHistorique());
    },
  };
}
