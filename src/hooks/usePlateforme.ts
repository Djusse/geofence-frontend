"use client";

import { useCallback, useEffect, useState } from "react";
import plateformeService from "@/lib/plateforme-service";
import { normalizeError } from "@/lib/error-handler";
import type { ModeleObjet, Plateforme } from "@/types/objects";
import type {
  CleApiPlateforme,
  ConfigurationWebhookEtendue,
  LivraisonWebhook,
  StatistiquesOrganisation,
} from "@/types/admin";

export function usePlateforme() {
  const [plateforme, setPlateforme] = useState<Plateforme | null>(null);
  const [templates, setTemplates] = useState<ModeleObjet[]>([]);
  const [webhook, setWebhook] = useState<ConfigurationWebhookEtendue | null>(null);
  const [livraisons, setLivraisons] = useState<LivraisonWebhook[]>([]);
  const [clesApi, setClesApi] = useState<CleApiPlateforme[]>([]);
  const [statistiques, setStatistiques] = useState<StatistiquesOrganisation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const lancer = useCallback(
    () =>
      Promise.all([
        plateformeService.obtenirPlateforme(),
        plateformeService.listerTemplates(),
        plateformeService.obtenirWebhook(),
        plateformeService.listerLivraisonsWebhook(),
        plateformeService.listerClesApi(),
        plateformeService.obtenirStatistiques(),
      ])
        .then(([org, tpl, wh, liv, keys, stats]) => {
          setPlateforme(org);
          setTemplates(tpl);
          setWebhook(wh);
          setLivraisons(liv);
          setClesApi(keys);
          setStatistiques(stats);
          setError(null);
        })
        .catch((err) => {
          setPlateforme(null);
          setTemplates([]);
          setWebhook(null);
          setLivraisons([]);
          setClesApi([]);
          setStatistiques(null);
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
    plateforme,
    templates,
    webhook,
    livraisons,
    clesApi,
    statistiques,
    isLoading,
    error,
    recharger: charger,
    setTemplates,
    setWebhook,
    setClesApi,
    setLivraisons,
  };
}
