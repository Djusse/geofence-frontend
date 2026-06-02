"use client";

/**
 * OnboardingTour — guided introduction for new users.
 * Requirements: 20.1, 25.7, 25.8
 */

import { useEffect, useState } from "react";
import { ChevronRight, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useOnboarding } from "@/hooks/useOnboarding";

export function OnboardingTour() {
  const {
    actif,
    etape,
    etapeCourante,
    etapes,
    pourcentage,
    etapeSuivante,
    ignorer,
    totalEtapes,
  } = useOnboarding();

  const [position, setPosition] = useState<{ top: number; left: number } | null>(
    null
  );

  useEffect(() => {
    if (!actif || !etape) {
      setPosition(null);
      return;
    }

    const el = document.querySelector(etape.cible);
    if (!el) {
      setPosition(null);
      return;
    }

    const rect = el.getBoundingClientRect();
    const top = Math.min(rect.bottom + 12, window.innerHeight - 200);
    const left = Math.min(
      Math.max(rect.left, 16),
      window.innerWidth - 320 - 16
    );
    setPosition({ top, left });

    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [actif, etape, etapeCourante]);

  if (!actif || !etape) return null;

  const estDerniere = etapeCourante >= totalEtapes - 1;

  return (
    <>
      <div
        className="fixed inset-0 z-[60] bg-black/40 pointer-events-auto"
        aria-hidden
        onClick={ignorer}
      />

      {position && (
        <div
          className="fixed z-[70] w-[min(20rem,calc(100vw-2rem))] rounded-xl border bg-card p-4 shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-200"
          style={{ top: position.top, left: position.left }}
          role="dialog"
          aria-labelledby="onboarding-title"
          aria-describedby="onboarding-desc"
        >
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-primary">
              <Sparkles className="size-4" aria-hidden />
              <span className="text-xs font-medium">
                Étape {etapeCourante + 1} / {totalEtapes}
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={ignorer}
              aria-label="Ignorer le tutoriel"
            >
              <X className="size-4" />
            </Button>
          </div>

          <h2 id="onboarding-title" className="font-semibold text-sm mb-1">
            {etape.titre}
          </h2>
          <p id="onboarding-desc" className="text-sm text-muted-foreground mb-4">
            {etape.description}
          </p>

          <Progress value={pourcentage} className="h-1.5 mb-4" aria-hidden />

          <div className="flex gap-2">
            <Button variant="ghost" size="sm" className="flex-1" onClick={ignorer}>
              Ignorer
            </Button>
            <Button size="sm" className="flex-1" onClick={etapeSuivante}>
              {estDerniere ? "Terminer" : "Suivant"}
              {!estDerniere && <ChevronRight className="size-4" />}
            </Button>
          </div>
        </div>
      )}

      {!position && (
        <div className="fixed bottom-4 left-4 right-4 z-[70] sm:left-auto sm:right-4 sm:w-80 rounded-xl border bg-card p-4 shadow-xl">
          <h2 className="font-semibold text-sm mb-1">{etape.titre}</h2>
          <p className="text-sm text-muted-foreground mb-4">{etape.description}</p>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={ignorer}>
              Ignorer
            </Button>
            <Button size="sm" onClick={etapeSuivante}>
              {estDerniere ? "Terminer" : "Suivant"}
            </Button>
          </div>
        </div>
      )}
    </>
  );
}

export default OnboardingTour;
