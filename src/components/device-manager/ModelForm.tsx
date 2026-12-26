"use client";

/**
 * ModelForm — ce que mesure un type de capteur. L'essai lit un vrai relevé et permet
 * d'ajouter chaque valeur trouvée d'un clic, puis montre ce qui serait enregistré.
 */

import { useState } from "react";
import { Loader2, Plus, PlugZap, Trash2 } from "lucide-react";
import { tr } from "@/i18n/tr";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import deviceManagerService, {
  messageErreur, type Connecteur, type MesureModele, type ModeleCapteur, type ResultatEssai, type TypeMesure,
} from "@/lib/device-manager-service";
import { mesureDepuisChamp } from "@/lib/device-model-mapping";
import { afficherValeur, Champ, MessageErreur, ReponseEssai } from "./shared";

type LigneMesure = Omit<MesureModele, "facteur" | "decalage" | "cle"> & { cle: string; facteur: string; decalage: string };

let compteur = 0;
const nouvelleCle = () => `m${Date.now().toString(36)}${compteur++}`;

function versLigne(m: MesureModele): LigneMesure {
  return { ...m, cle: m.cle || nouvelleCle(), facteur: m.facteur?.toString() ?? "", decalage: m.decalage?.toString() ?? "" };
}

function nombre(texte: string): number | null {
  const valeur = Number(texte.trim().replace(",", "."));
  return texte.trim() && Number.isFinite(valeur) ? valeur : null;
}

export function ModelForm({
  modele, connecteurs, onClose, onSaved,
}: {
  modele: ModeleCapteur | null;
  connecteurs: Connecteur[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [nom, setNom] = useState(modele?.nom ?? "");
  const [fabricant, setFabricant] = useState(modele?.fabricant ?? "");
  const [connecteurId, setConnecteurId] = useState(modele?.connecteurId ?? connecteurs[0]?.id ?? "");
  const [cheminBatterie, setCheminBatterie] = useState(modele?.cheminBatterie ?? "");
  const [lignes, setLignes] = useState<LigneMesure[]>(() => (modele?.mesures ?? []).map(versLigne));
  const [identifiant, setIdentifiant] = useState("");
  const [exemple, setExemple] = useState("");
  const [resultat, setResultat] = useState<ResultatEssai | null>(null);
  const [enCours, setEnCours] = useState<"essai" | "enregistrer" | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const connecteur = connecteurs.find((c) => c.id === connecteurId);
  const push = connecteur?.mode === "PUSH";
  const chemins = resultat?.champs.map((c) => c.chemin);
  const utilises = new Set(lignes.flatMap((l) => [l.chemin, l.cheminLongitude ?? ""]).concat(cheminBatterie));
  const disponibles = resultat?.champs.filter((c) => !utilises.has(c.chemin)) ?? [];

  const modifier = (cle: string, champs: Partial<LigneMesure>) =>
    setLignes((ls) => ls.map((l) => (l.cle === cle ? { ...l, ...champs } : l)));

  function mesures(): MesureModele[] {
    return lignes.map((l) => ({ ...l, facteur: nombre(l.facteur), decalage: nombre(l.decalage) }));
  }

  async function essayer() {
    if (!connecteur) return;
    setEnCours("essai");
    setErreur(null);
    try {
      let id = identifiant.trim();
      // Sans identifiant saisi, on prend le premier capteur annoncé par le fabricant.
      if (!push && !id && connecteur.id && connecteur.reglages.adresseListe) {
        id = (await deviceManagerService.capteursDistants(connecteur.id))[0]?.identifiant ?? "";
        setIdentifiant(id);
      }
      setResultat(await deviceManagerService.essayer({
        connecteurId: connecteur.id, connecteur, cible: "mesures", identifiant: id || undefined,
        exemple: push ? exemple : undefined, mesures: mesures(), cheminBatterie: cheminBatterie || undefined,
      }));
    } catch (err) {
      setErreur(messageErreur(err));
    } finally {
      setEnCours(null);
    }
  }

  async function enregistrer(e: React.FormEvent) {
    e.preventDefault();
    setEnCours("enregistrer");
    setErreur(null);
    try {
      await deviceManagerService.enregistrerModele({
        id: modele?.id, connecteurId, nom, fabricant, mesures: mesures(), cheminBatterie,
      });
      onSaved();
    } catch (err) {
      setErreur(messageErreur(err));
      setEnCours(null);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !enCours && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>{modele ? tr("Modifier le modèle") : tr("Ajouter un modèle de capteur")}</DialogTitle>
          <DialogDescription>
            {tr("Un modèle indique ce que mesure un type de capteur. Chaque mesure deviendra un paramètre de l'objet du client.")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={(e) => void enregistrer(e)} className="space-y-6">
          <section className="grid gap-4 sm:grid-cols-3">
            <Champ label={tr("Nom du modèle")} requis value={nom} onChange={setNom} maxLength={120} />
            <Champ label={tr("Marque")} value={fabricant} onChange={setFabricant} maxLength={120} />
            <div className="space-y-1.5">
              <Label>{tr("Connecteur")}</Label>
              <Select value={connecteurId} onValueChange={(id) => { setConnecteurId(id as string); setResultat(null); }}
                disabled={!!modele?.nombreCapteurs}>
                <SelectTrigger className="w-full" aria-label={tr("Connecteur")}><SelectValue /></SelectTrigger>
                <SelectContent>
                  {connecteurs.map((c) => <SelectItem key={c.id} value={c.id}>{c.nom}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </section>

          <section className="space-y-3 rounded-xl border bg-muted/20 p-4">
            <div>
              <h3 className="font-medium">{tr("Lire un exemple")}</h3>
              <p className="text-xs text-muted-foreground">
                {push
                  ? tr("Collez un message envoyé par le capteur, puis ajoutez les valeurs trouvées.")
                  : tr("Interrogez un capteur réel, puis ajoutez les valeurs trouvées.")}
              </p>
            </div>
            <div className={push ? "space-y-3" : "flex flex-wrap items-end gap-3"}>
              {push ? (
                <Textarea rows={4} className="bg-background font-mono text-xs" value={exemple} onChange={(e) => setExemple(e.target.value)}
                  aria-label={tr("Exemple de message envoyé")} placeholder='{"device_id": "A1", "timestamp": 1798275600, "temp": 4.2}' />
              ) : (
                <Champ label={tr("Identifiant du capteur")} value={identifiant} onChange={setIdentifiant} className="w-full sm:w-72"
                  placeholder={connecteur?.reglages.adresseListe ? tr("Le premier de la liste") : undefined} />
              )}
              <Button type="button" variant="outline" disabled={!!enCours || !connecteur || (push && !exemple.trim())} onClick={() => void essayer()}>
                {enCours === "essai" ? <Loader2 className="animate-spin" aria-hidden /> : <PlugZap aria-hidden />}
                {tr("Lire un relevé")}
              </Button>
            </div>
            {resultat && (
              <ReponseEssai resultat={resultat} resume={resultat.nombreReleves
                ? tr("Relevé reçu : {0} valeur(s) trouvée(s).", resultat.champs.length)
                : tr("L'API répond, mais aucun relevé n'a été trouvé. Vérifiez l'emplacement des relevés dans le connecteur.")} />
            )}
            {disponibles.length > 0 && (
              <ul className="flex flex-wrap gap-2" aria-label={tr("Valeurs trouvées")}>
                {disponibles.slice(0, 40).map((champ) => (
                  <li key={champ.chemin}>
                    <button type="button"
                      onClick={() => setLignes((ls) => [...ls, versLigne(mesureDepuisChamp(champ, resultat?.champs ?? []))])}
                      className="inline-flex max-w-full items-center gap-1.5 rounded-full border bg-background px-3 py-1 text-xs transition-colors hover:border-primary"
                    >
                      <Plus className="size-3 shrink-0" aria-hidden />
                      <span className="truncate font-mono">{champ.chemin}</span>
                      <span className="max-w-32 truncate text-muted-foreground">{afficherValeur(champ.valeur)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-medium">{tr("Mesures du capteur")}</h3>
              <Button type="button" size="sm" variant="outline"
                onClick={() => setLignes((ls) => [...ls, versLigne({ nom: "", type: "NUMERIC", chemin: "" })])}>
                <Plus aria-hidden />{tr("Ajouter à la main")}
              </Button>
            </div>
            {lignes.length === 0 && (
              <p className="rounded-lg border border-dashed py-6 text-center text-sm text-muted-foreground">
                {tr("Aucune mesure pour le moment. Lisez un exemple ou ajoutez-en une à la main.")}
              </p>
            )}
            {lignes.map((l) => (
              <fieldset key={l.cle} className="rounded-lg border p-3">
                <legend className="sr-only">{l.nom || tr("Nouvelle mesure")}</legend>
                <div className="grid gap-3 sm:grid-cols-12">
                  <Champ className="sm:col-span-4" label={tr("Nom de la mesure")} requis value={l.nom} maxLength={100} onChange={(v) => modifier(l.cle, { nom: v })} />
                  <div className="space-y-1.5 sm:col-span-3">
                    <Label>{tr("Type")}</Label>
                    <Select value={l.type} onValueChange={(type) => modifier(l.cle, { type: type as TypeMesure })}>
                      <SelectTrigger className="w-full" aria-label={tr("Type")}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NUMERIC">{tr("Nombre")}</SelectItem>
                        <SelectItem value="STRING">{tr("Texte")}</SelectItem>
                        <SelectItem value="GEOSPATIAL">{tr("Position")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Champ className="sm:col-span-4" label={l.type === "GEOSPATIAL" ? tr("Champ de la latitude") : tr("Champ reçu")} requis value={l.chemin}
                    suggestions={chemins} onChange={(chemin) => modifier(l.cle, { chemin })} />
                  <div className="flex items-end justify-end sm:col-span-1">
                    <Button type="button" variant="ghost" size="icon" aria-label={tr("Retirer la mesure {0}", l.nom)}
                      onClick={() => setLignes((ls) => ls.filter((x) => x.cle !== l.cle))}>
                      <Trash2 aria-hidden />
                    </Button>
                  </div>
                  {l.type === "GEOSPATIAL" && (
                    <Champ className="sm:col-span-4 sm:col-start-8" label={tr("Champ de la longitude")} requis value={l.cheminLongitude ?? ""}
                      suggestions={chemins} onChange={(cheminLongitude) => modifier(l.cle, { cheminLongitude })} />
                  )}
                  {l.type === "NUMERIC" && (
                    <>
                      <Champ className="sm:col-span-4" label={tr("Unité")} value={l.unite ?? ""} placeholder="°C" maxLength={20} onChange={(unite) => modifier(l.cle, { unite })} />
                      <Champ className="sm:col-span-3" label={tr("Multiplier par")} inputMode="decimal" value={l.facteur} placeholder="1" onChange={(facteur) => modifier(l.cle, { facteur })} />
                      <Champ className="sm:col-span-4" label={tr("Puis ajouter")} inputMode="decimal" value={l.decalage} placeholder="0" onChange={(decalage) => modifier(l.cle, { decalage })} />
                    </>
                  )}
                </div>
                {resultat?.ok && l.cle in resultat.mesures && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    {resultat.mesures[l.cle] === null
                      ? tr("Aucune valeur trouvée à cet emplacement.")
                      : <>{tr("Valeur enregistrée :")} <strong className="text-foreground">{afficherValeur(resultat.mesures[l.cle])} {l.type === "NUMERIC" ? l.unite : ""}</strong></>}
                  </p>
                )}
              </fieldset>
            ))}
            {lignes.length > 0 && resultat?.ok && (
              <Button type="button" variant="outline" size="sm" disabled={!!enCours} onClick={() => void essayer()}>
                {tr("Vérifier les valeurs obtenues")}
              </Button>
            )}
            <Champ label={tr("Champ de la batterie, en % (facultatif)")} value={cheminBatterie} suggestions={chemins} onChange={setCheminBatterie} className="sm:max-w-sm" />
          </section>

          {erreur && <MessageErreur>{erreur}</MessageErreur>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={!!enCours}>{tr("Annuler")}</Button>
            <Button type="submit" disabled={!!enCours || !connecteurId || lignes.length === 0}>
              {enCours === "enregistrer" && <Loader2 className="animate-spin" aria-hidden />}
              {tr("Enregistrer")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
