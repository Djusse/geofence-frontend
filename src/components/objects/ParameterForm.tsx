"use client";

/**
 * ParameterForm — ajouter ou régler une mesure en deux questions :
 * « Que voulez-vous surveiller ? » puis « Quand vous alerter ? ».
 */

import { useState } from "react";
import { Bell, ChevronLeft, Loader2, Pencil } from "lucide-react";
import { tr } from "@/i18n/tr";
import { MessageErreur } from "@/components/device-manager/shared";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { messageErreur } from "@/lib/device-manager-service";
import {
  formulaireDepuis, nouveauFormulaire, resumeAlerte, verifier, versParametre, type ErreursMesure, type MeasureForm,
} from "@/lib/measure-form";
import { cn } from "@/lib/utils";
import { TypeParametre, type Parametre } from "@/types/objects";
import { IconeMesure, MentionSimulee } from "./measure/catalogue";
import { MeasurePicker } from "./measure/MeasurePicker";
import { NumberAlert } from "./measure/NumberAlert";
import { StateAlert } from "./measure/StateAlert";
import { ZoneAlert } from "./measure/ZoneAlert";

export interface ParameterFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  objectId: string;
  /** Mesure à modifier ; absente pour un ajout. */
  initialData?: Parametre;
  /** Mesure déjà choisie : la première question est passée. */
  initialChoice?: { type: TypeParametre; capteur: string | null };
  /** Mesures déjà en place, pour ne pas les proposer deux fois. */
  existing?: Parametre[];
  /** Faux si l'objet est suivi par un capteur physique. */
  phone?: boolean;
  /** Doit échouer si l'enregistrement échoue : le formulaire affiche alors l'erreur. */
  onSubmit: (parametre: Partial<Parametre>) => Promise<void>;
}

export function ParameterForm({ open, onOpenChange, ...contenu }: ParameterFormProps) {
  const [enCours, setEnCours] = useState(false);
  return (
    <Dialog open={open} onOpenChange={(o) => { if (o || !enCours) onOpenChange(o); }}>
      <DialogContent className="flex max-h-[92dvh] flex-col overflow-hidden sm:max-w-xl">
        {/* Remonté à chaque ouverture : le formulaire repart toujours de l'état demandé. */}
        <Contenu {...contenu} enCours={enCours} setEnCours={setEnCours} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function Contenu({ objectId, initialData, initialChoice, existing = [], phone = true, onSubmit, onClose, enCours, setEnCours }:
  Omit<ParameterFormProps, "open" | "onOpenChange"> & { onClose: () => void; enCours: boolean; setEnCours: (v: boolean) => void }) {
  const [edition] = useState(!!initialData);
  const [choisiAvant] = useState(!!initialData || !!initialChoice);
  const [form, setForm] = useState<MeasureForm | null>(() =>
    initialData ? formulaireDepuis(initialData)
      : initialChoice ? nouveauFormulaire(initialChoice.type, initialChoice.capteur) : null);
  const [renommer, setRenommer] = useState(false);
  const [erreurs, setErreurs] = useState<ErreursMesure>({});
  const [echec, setEchec] = useState<string | null>(null);

  if (!form) {
    return (
      <>
        <DialogHeader>
          <DialogTitle className="text-lg">{tr("Que voulez-vous surveiller ?")}</DialogTitle>
          <DialogDescription>
            {phone ? tr("Choisissez une mesure du téléphone.")
              : tr("Les mesures de votre capteur s'ajoutent toutes seules. N'en créez une que pour l'envoyer vous-même par l'API.")}
          </DialogDescription>
        </DialogHeader>
        <div className="-mx-4 min-h-0 overflow-y-auto px-4 pb-1">
          <MeasurePicker existants={existing} telephone={phone} onChoisir={(type, capteur) => setForm(nouveauFormulaire(type, capteur))} />
        </div>
      </>
    );
  }

  const maj = (partiel: Partial<MeasureForm>) => {
    setForm({ ...form, ...partiel });
    setErreurs({});
    setEchec(null);
  };
  const personnalisee = !form.capteur && !edition;
  const nomVisible = personnalisee || renommer || !!erreurs.nom;
  const valide = Object.keys(verifier(form)).length === 0;
  const resume = valide ? resumeAlerte(versParametre(form, objectId)) : null;

  async function enregistrer(e: React.FormEvent) {
    e.preventDefault();
    const trouvees = verifier(form!);
    setErreurs(trouvees);
    if (Object.keys(trouvees).length) return;
    setEnCours(true);
    setEchec(null);
    try {
      await onSubmit(versParametre(form!, objectId));
    } catch (err) {
      setEchec(messageErreur(err, tr("L'enregistrement a échoué. Vérifiez votre connexion et réessayez.")));
    } finally {
      setEnCours(false);
    }
  }

  return (
    <form onSubmit={(e) => void enregistrer(e)} noValidate className="flex min-h-0 flex-col gap-4">
      <DialogHeader>
        <div className="flex items-center gap-3 pr-8">
          <IconeMesure type={form.type} capteur={form.capteur} />
          <div className="min-w-0">
            <DialogTitle className="flex items-center gap-1 text-lg">
              <span className="truncate">{personnalisee ? tr("Nouvelle mesure") : form.nom || tr("Mesure")}</span>
              {!form.capteur && phone && <MentionSimulee />}
              {!nomVisible && (
                <Button type="button" variant="ghost" size="icon-sm" className="text-muted-foreground"
                  aria-label={tr("Renommer")} title={tr("Renommer")} onClick={() => setRenommer(true)}>
                  <Pencil className="size-3.5" aria-hidden />
                </Button>
              )}
            </DialogTitle>
            <DialogDescription>{tr("Quand voulez-vous être alerté ?")}</DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <div className="-mx-4 min-h-0 space-y-5 overflow-y-auto px-4 pb-1">
      {nomVisible && (
        <div className={cn("grid gap-3", personnalisee && form.type === TypeParametre.NUMERIQUE && "grid-cols-[1fr_6rem]")}>
          <div className="space-y-1.5">
            <Label htmlFor="mesure-nom">{tr("Nom")}</Label>
            <Input id="mesure-nom" className="h-10" maxLength={100} value={form.nom} disabled={enCours} autoComplete="off"
              autoFocus={renommer || personnalisee} aria-invalid={!!erreurs.nom} onChange={(e) => maj({ nom: e.target.value })}
              placeholder={form.type === TypeParametre.CHAINE ? tr("Ex : Porte du garage") : tr("Ex : Température")} />
          </div>
          {personnalisee && form.type === TypeParametre.NUMERIQUE && (
            <div className="space-y-1.5">
              <Label htmlFor="mesure-unite">{tr("Unité")}</Label>
              <Input id="mesure-unite" className="h-10" maxLength={20} value={form.unite} disabled={enCours} autoComplete="off"
                placeholder="°C" onChange={(e) => maj({ unite: e.target.value })} />
            </div>
          )}
          {(erreurs.nom ?? erreurs.unite) && (
            <p className="col-span-full text-xs text-destructive" role="alert">{erreurs.nom ?? erreurs.unite}</p>
          )}
        </div>
      )}

      {form.type === TypeParametre.NUMERIQUE && (
        <NumberAlert form={form} onChange={maj} erreur={erreurs.alerte} disabled={enCours} />
      )}
      {form.type === TypeParametre.CHAINE && (
        <StateAlert etats={form.etats} onChange={(etats) => maj({ etats })} fixe={!!form.capteur} erreur={erreurs.etats} disabled={enCours} />
      )}
      {form.type === TypeParametre.GEOSPATIAL && (
        <ZoneAlert form={form} onChange={maj} erreur={erreurs.zone} disabled={enCours} />
      )}

      {resume && (
        <p className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm text-[#061939]">
          <Bell className="size-4 shrink-0 text-[#f35704]" aria-hidden />{resume}
        </p>
      )}
      {echec && <MessageErreur>{echec}</MessageErreur>}
      </div>

      <DialogFooter className="shrink-0 sm:justify-between">
        {choisiAvant ? (
          <Button type="button" variant="ghost" size="lg" onClick={onClose} disabled={enCours}>{tr("Annuler")}</Button>
        ) : (
          <Button type="button" variant="ghost" size="lg" disabled={enCours} onClick={() => { setForm(null); setErreurs({}); setRenommer(false); }}>
            <ChevronLeft aria-hidden />{tr("Retour")}
          </Button>
        )}
        <Button type="submit" size="lg" disabled={enCours} className="px-5">
          {enCours && <Loader2 className="animate-spin" aria-hidden />}
          {enCours ? tr("Enregistrement…") : tr("Enregistrer")}
        </Button>
      </DialogFooter>
    </form>
  );
}
