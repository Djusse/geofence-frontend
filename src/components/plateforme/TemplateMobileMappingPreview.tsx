"use client";

import { Smartphone } from "lucide-react";

import { useAppContent } from "@/hooks/useAppContent";
import type { MobileQrResolution } from "@/lib/mobile-qr-config";

interface TemplateMobileMappingPreviewProps {
  mapping: MobileQrResolution;
  compact?: boolean;
}

export function TemplateMobileMappingPreview({
  mapping,
  compact = false,
}: TemplateMobileMappingPreviewProps) {
  const m = useAppContent().plateforme.templates.mobileMapping;
  const { catalogue, fictifs } = mapping;
  const isEmpty = catalogue.length === 0 && fictifs.length === 0;

  if (isEmpty) {
    return (
      <p className="text-xs text-muted-foreground">{m.empty}</p>
    );
  }

  if (compact) {
    return (
      <ul className="space-y-0.5 text-[11px] text-muted-foreground">
        {catalogue.map((entry) => (
          <li key={`cat-${entry.parametreNom}`}>
            <span className="font-medium text-foreground">{entry.parametreNom}</span>
            {" → "}
            {m.catalogueShort(entry.capteurId)}
          </li>
        ))}
        {fictifs.map((entry) => (
          <li key={`fic-${entry.parametreNom}`}>
            <span className="font-medium text-foreground">{entry.parametreNom}</span>
            {" → "}
            {m.fictifShort}
            {entry.valeursPossibles?.length
              ? ` (${entry.valeursPossibles.join(", ")})`
              : ""}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="rounded-lg border border-dashed bg-muted/20 p-3 space-y-3">
      <div className="flex items-start gap-2">
        <Smartphone className="size-4 text-muted-foreground mt-0.5 shrink-0" aria-hidden />
        <div className="space-y-1 min-w-0">
          <p className="text-xs font-medium">{m.title}</p>
          <p className="text-[11px] text-muted-foreground">{m.hint}</p>
        </div>
      </div>

      {catalogue.length > 0 && (
        <div className="space-y-1">
          <p className="text-[11px] font-medium text-muted-foreground">{m.catalogueTitle}</p>
          <ul className="space-y-1">
            {catalogue.map((entry) => (
              <li
                key={`cat-${entry.parametreNom}-${entry.capteurId}`}
                className="text-xs font-mono bg-background/80 rounded px-2 py-1"
              >
                {entry.parametreNom} → {entry.capteurId}
              </li>
            ))}
          </ul>
        </div>
      )}

      {fictifs.length > 0 && (
        <div className="space-y-1">
          <p className="text-[11px] font-medium text-muted-foreground">{m.fictifsTitle}</p>
          <ul className="space-y-1">
            {fictifs.map((entry) => (
              <li
                key={`fic-${entry.parametreNom}`}
                className="text-xs font-mono bg-background/80 rounded px-2 py-1"
              >
                {entry.parametreNom}
                {entry.valeursPossibles?.length
                  ? ` (${entry.valeursPossibles.join(", ")})`
                  : ""}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default TemplateMobileMappingPreview;
