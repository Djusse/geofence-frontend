"use client";

import { BookOpen, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useOnboarding } from "@/hooks/useOnboarding";

/** Compact banner shown on dashboard when onboarding is incomplete. */
export function OnboardingProgressBanner() {
  const { actif, progression, pourcentage, relancer, totalEtapes } =
    useOnboarding();

  if (actif || progression.termine || progression.ignore) return null;

  const completees = progression.etapesCompletees.length;

  return (
    <div className="gf-onboarding-banner rounded-lg border bg-primary/5 border-primary/20 p-4 flex flex-col sm:flex-row sm:items-center gap-4">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <BookOpen className="size-4 text-primary shrink-0" aria-hidden />
          <p className="font-medium text-sm">Découvrez Geofence</p>
        </div>
        <p className="text-xs text-muted-foreground mb-2">
          {completees} sur {totalEtapes} étapes complétées — continuez le tutoriel
          pour maîtriser la plateforme.
        </p>
        <Progress value={pourcentage} className="h-1.5 max-w-xs" />
      </div>
      <Button size="sm" variant="outline" onClick={relancer} className="shrink-0">
        Reprendre
        <ChevronRight className="size-4" />
      </Button>
    </div>
  );
}
