"use client";

import { useCallback, useEffect, useState } from "react";
import plateformeService from "@/lib/plateforme-service";
import { normalizeError } from "@/lib/error-handler";
import type { AppareilInactif } from "@/types/admin";

export function useInactiveDevices(limite = 20) {
  const [appareils, setAppareils] = useState<AppareilInactif[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const charger = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await plateformeService.listerAppareilsInactifs(limite);
      setAppareils(data);
    } catch (err) {
      setAppareils([]);
      setError(normalizeError(err).message);
    } finally {
      setIsLoading(false);
    }
  }, [limite]);

  useEffect(() => {
    void charger();
  }, [charger]);

  return { appareils, isLoading, error, recharger: charger };
}
