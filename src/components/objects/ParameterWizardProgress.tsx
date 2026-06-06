"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppContent } from "@/hooks/useAppContent";

export function ParameterWizardProgress({ etapeCourante }: { etapeCourante: 1 | 2 }) {
  const pw = useAppContent().objects.parameters.wizard;
  const ETAPES = [
    { numero: 1 as const, label: pw.stepType },
    { numero: 2 as const, label: pw.stepConfig },
  ];

  return (
    <nav aria-label={pw.progressAria} className="flex items-center gap-2 py-2">
      {ETAPES.map((etape, index) => {
        const terminee = etape.numero < etapeCourante;
        const active = etape.numero === etapeCourante;
        return (
          <div key={etape.numero} className="flex items-center gap-2 flex-1 min-w-0">
            {index > 0 && (
              <div
                className={cn(
                  "h-0.5 flex-1 min-w-[24px] rounded",
                  terminee || active ? "bg-primary" : "bg-muted"
                )}
              />
            )}
            <div className="flex items-center gap-2 shrink-0">
              <div
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium border-2 transition-colors",
                  terminee && "bg-primary border-primary text-primary-foreground",
                  active && !terminee && "border-primary text-primary",
                  !terminee && !active && "border-muted-foreground/30 text-muted-foreground"
                )}
              >
                {terminee ? <Check className="size-3.5" /> : etape.numero}
              </div>
              <span
                className={cn(
                  "text-xs hidden sm:inline",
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

export default ParameterWizardProgress;
