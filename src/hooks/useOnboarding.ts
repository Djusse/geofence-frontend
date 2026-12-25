"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useAppContent } from "@/hooks/useAppContent";
import {
  ETAPES_ONBOARDING_PARTICULIER,
  ETAPES_ONBOARDING_PLATEFORME,
  ETAPES_ONBOARDING_SUPERADMIN,
  type EtapeOnboarding,
  type EtapeOnboardingDef,
  type ProgressionOnboarding,
  doitAfficherOnboarding,
  lireProgression,
  pourcentageCompletion,
  sauvegarderProgression,
} from "@/lib/onboarding-service";

function buildEtapes(
  defs: EtapeOnboardingDef[],
  content: Record<string, { title: string; description: string }>
): EtapeOnboarding[] {
  return defs.map((def) => {
    const step = content[def.id];
    return {
      ...def,
      titre: step?.title ?? def.id,
      description: step?.description ?? "",
    };
  });
}

export function useOnboarding() {
  const { utilisateur, isSuperAdmin, isOrgAdmin } = useAuth();
  const app = useAppContent();
  const userId = utilisateur?.id ?? "";

  const defs = isSuperAdmin
    ? ETAPES_ONBOARDING_SUPERADMIN
    : isOrgAdmin
      ? ETAPES_ONBOARDING_PLATEFORME
      : ETAPES_ONBOARDING_PARTICULIER;

  const stepContent = isSuperAdmin
    ? app.onboarding.steps.superadmin
    : isOrgAdmin
      ? app.onboarding.steps.plateforme
      : app.onboarding.steps.particulier;

  const etapes = useMemo(
    () => buildEtapes(defs, stepContent as Record<string, { title: string; description: string }>),
    [defs, stepContent]
  );

  const [actif, setActif] = useState(false);
  const [etapeCourante, setEtapeCourante] = useState(0);
  const [progression, setProgression] = useState<ProgressionOnboarding>({
    etapesCompletees: [],
    termine: false,
    ignore: false,
  });

  // Relit la progression quand l'utilisateur ou ses étapes changent.
  const [synced, setSynced] = useState<{
    userId: string;
    etapes: EtapeOnboarding[];
  } | null>(null);
  if (userId && (synced?.userId !== userId || synced.etapes !== etapes)) {
    setSynced({ userId, etapes });
    const p = lireProgression(userId);
    setProgression(p);
    // Démarre le tutoriel si la progression indique qu'il est en cours
    // (non terminé et non ignoré) — ce cas couvre aussi le relancement
    // depuis une autre page suivi d'une navigation vers /dashboard.
    if (!p.termine && !p.ignore) {
      const premiereIncomplete = etapes.findIndex(
        (e) => !p.etapesCompletees.includes(e.id)
      );
      setEtapeCourante(premiereIncomplete >= 0 ? premiereIncomplete : 0);
      setActif(true);
    }
  }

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
