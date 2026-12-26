"use client";

/** StateAlert — états possibles d'une mesure ; un clic indique ceux qui alertent. */

import { useState } from "react";
import { Bell, Plus, X } from "lucide-react";
import { tr } from "@/i18n/tr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { libelleEtat, verifierEtat, type EtatForm } from "@/lib/measure-form";
import { cn } from "@/lib/utils";

export function StateAlert({ etats, onChange, fixe, erreur, disabled }: {
  etats: EtatForm[];
  onChange: (etats: EtatForm[]) => void;
  /** Les états viennent du téléphone : on ne peut ni en ajouter ni en retirer. */
  fixe: boolean;
  erreur?: string;
  disabled: boolean;
}) {
  const [saisie, setSaisie] = useState("");
  const [erreurSaisie, setErreurSaisie] = useState<string | null>(null);

  function ajouter() {
    const refus = verifierEtat(saisie, etats);
    setErreurSaisie(refus);
    if (refus) return;
    onChange([...etats, { valeur: saisie.trim(), alerte: false }]);
    setSaisie("");
  }

  return (
    <div className="space-y-3">
      {!fixe && (
        <div className="space-y-1.5">
          <Label htmlFor="nouvel-etat">{tr("États possibles")}</Label>
          <div className="flex gap-2">
            <Input id="nouvel-etat" className="h-10" placeholder={tr("Ex : ouvert")} value={saisie} disabled={disabled} maxLength={100}
              onChange={(e) => { setSaisie(e.target.value); setErreurSaisie(null); }}
              // Un état tapé sans cliquer « Ajouter » n'est pas perdu.
              onBlur={() => { if (saisie.trim()) ajouter(); }}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); ajouter(); } }} />
            <Button type="button" variant="outline" className="h-10" onClick={ajouter} disabled={disabled || !saisie.trim()}>
              <Plus aria-hidden />{tr("Ajouter")}
            </Button>
          </div>
          {erreurSaisie && <p className="text-xs text-destructive" role="alert">{erreurSaisie}</p>}
        </div>
      )}
      {etats.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">{tr("Touchez les états qui doivent vous alerter")}</p>
          <div className="flex flex-wrap gap-2">
            {etats.map((e) => (
              <span key={e.valeur} className={cn(
                "inline-flex items-center rounded-full border text-sm transition-colors",
                e.alerte ? "border-[#f35704] font-medium text-[#061939]" : "border-border text-muted-foreground",
              )}>
                <button type="button" aria-pressed={e.alerte} disabled={disabled}
                  onClick={() => onChange(etats.map((x) => (x.valeur === e.valeur ? { ...x, alerte: !x.alerte } : x)))}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {e.alerte && <Bell className="size-3.5 text-[#f35704]" aria-hidden />}
                  {libelleEtat(e.valeur)}
                </button>
                {!fixe && (
                  <button type="button" aria-label={tr("Retirer {0}", e.valeur)} disabled={disabled}
                    onClick={() => onChange(etats.filter((x) => x.valeur !== e.valeur))}
                    className="-ml-1.5 mr-1.5 rounded-full p-1 text-muted-foreground hover:text-destructive">
                    <X className="size-3.5" aria-hidden />
                  </button>
                )}
              </span>
            ))}
          </div>
        </div>
      )}
      {erreur && <p className="text-xs text-destructive" role="alert">{erreur}</p>}
    </div>
  );
}
