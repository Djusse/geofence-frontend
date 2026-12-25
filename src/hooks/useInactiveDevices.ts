"use client";

import { useCallback, useEffect, useState } from "react";
import plateformeService from "@/lib/plateforme-service";
import { normalizeError } from "@/lib/error-handler";
import type { AppareilInactif } from "@/types/admin";

export function useInactiveDevices(limite = 20) {
  const [appareils, setAppareils] = useState<AppareilInactif[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const lancer = useCallback(
    () =>
      plateformeService
        .listerAppareilsInactifs(limite)
        .then((data) => {
          setAppareils(data);
          setError(null);
        })
        .catch((err) => {
          setAppareils([]);
          setError(normalizeError(err).message);
        })
        .finally(() => setIsLoading(false)),
    [limite],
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

  return { appareils, isLoading, error, recharger: charger };
}
