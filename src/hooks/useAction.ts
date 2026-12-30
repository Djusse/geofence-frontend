"use client";

import { useCallback, useState } from "react";
import { normalizeError } from "@/lib/error-handler";

/**
 * Exécute une action serveur et retient son message d'erreur, à afficher avec `ActionError`.
 * `run` renvoie `true` si l'action a réussi.
 */
export function useAction() {
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (action: () => Promise<void>): Promise<boolean> => {
    setError(null);
    try {
      await action();
      return true;
    } catch (err) {
      setError(normalizeError(err).message);
      return false;
    }
  }, []);

  const clear = useCallback(() => setError(null), []);

  return { error, run, clear };
}
