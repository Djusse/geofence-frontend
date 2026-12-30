"use client";

/** MeasurePicker — « Que voulez-vous surveiller ? » : une carte par mesure possible. */

import { Plus } from "lucide-react";
import { tr } from "@/i18n/tr";
import { Button } from "@/components/ui/button";
import { capteurDe, capteurTelephone } from "@/lib/measure-form";
import { TypeParametre, type Parametre } from "@/types/objects";
import { IconeMesure, MESURES_TELEPHONE } from "./catalogue";

export function MeasurePicker({ existants, onChoisir, telephone = true }: {
  /** Mesures déjà en place sur l'objet : elles ne sont plus proposées. */
  existants: Parametre[];
  onChoisir: (type: TypeParametre, capteur: string | null) => void;
  /** Propose les mesures du téléphone (inutile avec un capteur physique). */
  telephone?: boolean;
}) {
  const pris = new Set(existants.map(capteurDe));
  return (
    <div className="space-y-4">
      {telephone && (
        <div className="grid gap-2 sm:grid-cols-2">
          {MESURES_TELEPHONE.filter((m) => !pris.has(m.id)).map(({ id, interet }) => {
            const { type, label } = capteurTelephone(id)!;
            return (
              <button key={id} type="button" onClick={() => onChoisir(type, id)}
                className="group flex items-center gap-3 rounded-xl border bg-white p-3 text-left transition-colors hover:border-[#061939]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <IconeMesure type={type} capteur={id} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[#061939]">{label}</span>
                  <span className="block text-xs text-muted-foreground">{interet}</span>
                </span>
                <Plus className="size-4 shrink-0 text-muted-foreground group-hover:text-[#061939]" aria-hidden />
              </button>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
        <span>{telephone ? tr("Autre chose à surveiller ?") : tr("Quel genre de valeur ?")}</span>
        <Button type="button" variant="ghost" size="sm" className="border-border"
          onClick={() => onChoisir(TypeParametre.NUMERIQUE, null)}>
          {tr("Un nombre (température, niveau…)")}
        </Button>
        <Button type="button" variant="ghost" size="sm" className="border-border"
          onClick={() => onChoisir(TypeParametre.CHAINE, null)}>
          {tr("Un état (ouvert, fermé…)")}
        </Button>
      </div>
    </div>
  );
}
