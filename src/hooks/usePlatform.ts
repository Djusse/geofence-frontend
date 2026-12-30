"use client";

import { useCallback, useEffect, useState } from "react";
import platformService from "@/lib/platform-service";
import { normalizeError } from "@/lib/error-handler";
import type {
  ComptePlateforme,
  CompteParticulier,
  AlerteSysteme,
  InscriptionRecente,
  StatistiquesGlobales,
} from "@/types/admin";
import type { PlanAbonnement } from "@/types/subscriptions";

export function usePlatform() {
  const [plateformes, setPlateformes] = useState<ComptePlateforme[]>([]);
  const [particuliers, setParticuliers] = useState<CompteParticulier[]>([]);
  const [alertes, setAlertes] = useState<AlerteSysteme[]>([]);
  const [statistiques, setStatistiques] = useState<StatistiquesGlobales | null>(null);
  const [plans, setPlans] = useState<PlanAbonnement[]>([]);
  const [inscriptionsRecentes, setInscriptionsRecentes] = useState<InscriptionRecente[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const lancer = useCallback(
    () =>
      Promise.all([
        platformService.listerPlateformes(),
        platformService.listerParticuliers(),
        platformService.listerAlertesSysteme(),
        platformService.obtenirStatistiquesPlateforme(),
        platformService.listerPlansAdmin(),
        platformService.listerInscriptionsRecentes(),
      ])
        .then(([orgs, users, sys, stats, planList, inscriptions]) => {
          setPlateformes(orgs);
          setParticuliers(users);
          setAlertes(sys);
          setStatistiques(stats);
          setPlans(planList);
          setInscriptionsRecentes(inscriptions);
          setError(null);
        })
        .catch((err) => {
          setPlateformes([]);
          setParticuliers([]);
          setAlertes([]);
          setStatistiques(null);
          setPlans([]);
          setInscriptionsRecentes([]);
          setError(normalizeError(err).message);
        })
        .finally(() => setIsLoading(false)),
    [],
  );

  const charger = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    await lancer();
  }, [lancer]);

  // `isLoading` vaut déjà true au montage : pas de setState synchrone ici.
  useEffect(() => {
    void lancer();
  }, [lancer]);

  return {
    plateformes,
    particuliers,
    alertes,
    statistiques,
    plans,
    inscriptionsRecentes,
    isLoading,
    error,
    recharger: charger,
    setPlateformes,
    setParticuliers,
    setPlans,
  };
}
