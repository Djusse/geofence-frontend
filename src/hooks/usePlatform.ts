"use client";

import { useCallback, useEffect, useState } from "react";
import platformService from "@/lib/platform-service";
import type {
  ComptePlateforme,
  CompteParticulier,
  AlerteSysteme,
  StatistiquesPlateforme,
} from "@/types/admin";
import type { PlanAbonnement } from "@/types/subscriptions";

export function usePlatform() {
  const [plateformes, setPlateformes] = useState<ComptePlateforme[]>([]);
  const [particuliers, setParticuliers] = useState<CompteParticulier[]>([]);
  const [alertes, setAlertes] = useState<AlerteSysteme[]>([]);
  const [statistiques, setStatistiques] = useState<StatistiquesPlateforme | null>(null);
  const [plans, setPlans] = useState<PlanAbonnement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const charger = useCallback(async () => {
    setIsLoading(true);
    const [orgs, users, sys, stats, planList] = await Promise.all([
      platformService.listerPlateformes(),
      platformService.listerParticuliers(),
      platformService.listerAlertesSysteme(),
      platformService.obtenirStatistiquesPlateforme(),
      platformService.listerPlansAdmin(),
    ]);
    setPlateformes(orgs);
    setParticuliers(users);
    setAlertes(sys);
    setStatistiques(stats);
    setPlans(planList);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void charger();
  }, [charger]);

  return {
    plateformes,
    particuliers,
    alertes,
    statistiques,
    plans,
    isLoading,
    recharger: charger,
    setPlateformes,
    setParticuliers,
    setPlans,
  };
}
