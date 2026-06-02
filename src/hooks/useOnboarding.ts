"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  ETAPES_ONBOARDING_PARTICULIER,
  type EtapeOnboarding,
  type ProgressionOnboarding,
  doitAfficherOnboarding,
  lireProgression,
  pourcentageCompletion,
  sauvegarderProgression,
} from "@/lib/onboarding-service";

export function useOnboarding() {
  const { utilisateur } = useAuth();
  const userId = utilisateur?.id ?? "";

  const [actif, setActif] = useState(false);
  const [etapeCourante, setEtapeCourante] = useState(0);
  const [progression, setProgression] = useState<ProgressionOnboarding>({
    etapesCompletees: [],
    termine: false,
    ignore: false,
  });

  const etapes: EtapeOnboarding[] = ETAPES_ONBOARDING_PARTICULIER;

  useEffect(() => {
    if (!userId) return;
    const p = lireProgression(userId);
    setProgression(p);
    if (doitAfficherOnboarding(userId)) {
      const premiereIncomplete = etapes.findIndex(
        (e) => !p.etapesCompletees.includes(e.id)
      );
      setEtapeCourante(premiereIncomplete >= 0 ? premiereIncomplete : 0);
      setActif(true);
    }
  }, [userId]);

  const persister = useCallback(
    (next: ProgressionOnboarding) => {
      if (!userId) return;
      sauvegarderProgression(userId, next);
      setProgression(next);
    },
    [userId]
  );

  const etapeSuivante = useCallback(() => {
    const etape = etapes[etapeCourante];
    if (!etape) return;

    const etapesCompletees = progression.etapesCompletees.includes(etape.id)
      ? progression.etapesCompletees
      : [...progression.etapesCompletees, etape.id];

    if (etapeCourante >= etapes.length - 1) {
      persister({ etapesCompletees, termine: true, ignore: false });
      setActif(false);
      return;
    }

    persister({ ...progression, etapesCompletees });
    setEtapeCourante((i) => i + 1);
  }, [etapeCourante, etapes, persister, progression]);

  const ignorer = useCallback(() => {
    persister({ ...progression, ignore: true, termine: false });
    setActif(false);
  }, [persister, progression]);

  const relancer = useCallback(() => {
    persister({ etapesCompletees: [], termine: false, ignore: false });
    setEtapeCourante(0);
    setActif(true);
  }, [persister]);

  const pourcentage = pourcentageCompletion(progression, etapes.length);

  return {
    actif,
    etapeCourante,
    etape: etapes[etapeCourante] ?? null,
    etapes,
    progression,
    pourcentage,
    etapeSuivante,
    ignorer,
    relancer,
    totalEtapes: etapes.length,
  };
}
