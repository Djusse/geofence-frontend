"use client";

import { useCallback, useEffect, useState } from "react";
import adminRevenueService from "@/lib/admin-revenue-service";
import { normalizeError } from "@/lib/error-handler";
import type { ChiffreAffaires } from "@/types/admin";

export function useChiffreAffaires() {
  const [chiffreAffaires, setChiffreAffaires] = useState<ChiffreAffaires | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const lancer = useCallback(
    () =>
      adminRevenueService
        .obtenirChiffreAffaires()
        .then((data) => {
          setChiffreAffaires(data);
          setError(null);
        })
        .catch((err) => {
          setChiffreAffaires(null);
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
    chiffreAffaires,
    isLoading,
    error,
    recharger: charger,
  };
}
