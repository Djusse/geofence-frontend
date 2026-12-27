"use client";

/** MeasureList — mesures d'un objet avec leur alerte en une phrase ; un clic pour les régler. */

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { tr } from "@/i18n/tr";
import { Confirmation } from "@/components/device-manager/shared";
import { Button } from "@/components/ui/button";
import { messageErreur } from "@/lib/device-manager-service";
import { capteurDe, estSimulee, resumeAlerte } from "@/lib/measure-form";
import type { Parametre } from "@/types/objects";
import { IconeMesure, MentionSimulee } from "./catalogue";

export function MeasureList({ mesures, onModifier, onSupprimer, telephone = false, montrerId = false }: {
  mesures: Parametre[];
  onModifier: (p: Parametre) => void;
  onSupprimer?: (id: string) => Promise<void>;
  /** Vrai si l'objet est suivi par un téléphone : ses mesures sans capteur sont simulées. */
  telephone?: boolean;
  /** Affiche l'identifiant API de chaque mesure (plateformes). */
  montrerId?: boolean;
}) {
  const [aSupprimer, setASupprimer] = useState<Parametre | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function supprimer() {
    setEnCours(true);
    setErreur(null);
    try {
      await onSupprimer!(aSupprimer!.id);
      setASupprimer(null);
    } catch (e) {
      setErreur(messageErreur(e, tr("La suppression a échoué. Vérifiez votre connexion et réessayez.")));
    } finally {
      setEnCours(false);
    }
  }

  return (
    <>
      <ul className="divide-y overflow-hidden rounded-xl border bg-white">
        {mesures.map((p) => (
            <li key={p.id} className="flex items-center gap-3 p-3 sm:px-4">
              <IconeMesure type={p.type} capteur={capteurDe(p)} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-sm font-semibold text-[#061939]">
                  <span className="truncate">{p.nom}</span>{telephone && estSimulee(p) && <MentionSimulee />}
                </p>
                <p className="text-xs text-muted-foreground">{resumeAlerte(p) ?? " "}</p>
                {montrerId && <p className="mt-0.5 truncate font-mono text-[10px] text-muted-foreground select-all">{p.id}</p>}
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={() => onModifier(p)} aria-label={tr("Régler {0}", p.nom)}>
                <Pencil aria-hidden /><span className="hidden sm:inline">{tr("Régler")}</span>
              </Button>
              {onSupprimer && (
                <Button type="button" variant="ghost" size="icon-sm" onClick={() => { setErreur(null); setASupprimer(p); }}
                  className="text-muted-foreground hover:text-destructive" aria-label={tr("Supprimer {0}", p.nom)}>
                  <Trash2 aria-hidden />
                </Button>
              )}
            </li>
        ))}
      </ul>
      {aSupprimer && (
        <Confirmation titre={tr("Supprimer « {0} » ?", aSupprimer.nom)} action={tr("Supprimer")} enCours={enCours} erreur={erreur}
          description={tr("Ses alertes et tout son historique de mesures seront aussi supprimés.")}
          onConfirm={() => void supprimer()} onClose={() => setASupprimer(null)} />
      )}
    </>
  );
}
