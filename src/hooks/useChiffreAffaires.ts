"use client";

import { useCallback, useEffect, useState } from "react";
import adminRevenueService from "@/lib/admin-revenue-service";
import { normalizeError } from "@/lib/error-handler";
import type { ChiffreAffaires } from "@/types/admin";

export function useChiffreAffaires() {
  const [chiffreAffaires, setChiffreAffaires] = useState<ChiffreAffaires | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const charger = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await adminRevenueService.obtenirChiffreAffaires();
      setChiffreAffaires(data);
    } catch (err) {
      setChiffreAffaires(null);
      setError(normalizeError(err).message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void charger();
  }, [charger]);

  return {
    chiffreAffaires,
    isLoading,
    error,
    recharger: charger,
  };
}
