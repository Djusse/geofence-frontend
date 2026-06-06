"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppContent } from "@/hooks/useAppContent";

export type EtapeSetup = 1 | 2 | 3;

export function ObjectSetupWizardProgress({
  etapeCourante,
}: {
  etapeCourante: EtapeSetup;
}) {
  const w = useAppContent().objects.wizard;
  const ETAPES = [
    { numero: 1 as const, label: w.steps.object },
    { numero: 2 as const, label: w.steps.parameters },
    { numero: 3 as const, label: w.steps.device },
  ];

  return (
    <nav aria-label={w.progressAria} className="flex items-center gap-2 py-2">
      {ETAPES.map((etape, index) => {
        const terminee = etape.numero < etapeCourante;
        const active = etape.numero === etapeCourante;
        return (
          <div key={etape.numero} className="flex min-w-0 flex-1 items-center gap-2">
            {index > 0 && (
              <div
                className={cn(
                  "h-0.5 min-w-[24px] flex-1 rounded",
                  terminee || active ? "bg-primary" : "bg-muted"
                )}
              />
            )}
            <div className="flex shrink-0 items-center gap-2">
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-medium transition-colors",
                  terminee && "border-primary bg-primary text-primary-foreground",
                  active && !terminee && "border-primary text-primary",
                  !terminee && !active && "border-muted-foreground/30 text-muted-foreground"
                )}
              >
                {terminee ? <Check className="size-4" /> : etape.numero}
              </div>
              <span
                className={cn(
                  "hidden text-sm sm:inline",
                  active ? "font-medium text-foreground" : "text-muted-foreground"
                )}
              >
                {etape.label}
              </span>
            </div>
          </div>
        );
      })}
    </nav>
  );
}

export default ObjectSetupWizardProgress;
