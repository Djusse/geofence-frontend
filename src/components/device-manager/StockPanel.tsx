"use client";

/** StockPanel — les capteurs réels : import, codes d'activation à imprimer et suivi. */

import { useCallback, useEffect, useState } from "react";
import { Copy, Download, Loader2, Power, PowerOff, Trash2, Unlink, Upload } from "lucide-react";
import { intlLocale, tr } from "@/i18n/tr";
import { ApiLoadState } from "@/components/api/ApiLoadState";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { copyText } from "@/lib/clipboard";
import deviceManagerService, {
  celluleCsv, libelleStatutCapteur, lireListeCapteurs, messageErreur,
  type CapteurDistant, type CapteurEnStock, type Connecteur, type ModeleCapteur,
} from "@/lib/device-manager-service";
import { Confirmation, MessageErreur, StatutCapteurBadge } from "./shared";

const PAR_PAGE = 20;
const MAX_IMPORT = 1000;

export function StockPanel({
  modeles, connecteurs, onChange,
}: {
  modeles: ModeleCapteur[];
  connecteurs: Connecteur[];
  onChange: () => void;
}) {
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState({ recherche: "", modele: "tous", statut: "tous", page: 1 });
  const [version, setVersion] = useState(0);
  const [donnees, setDonnees] = useState<{ elements: CapteurEnStock[]; total: number; totalPages: number } | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [importOuvert, setImportOuvert] = useState(false);
  const [copie, setCopie] = useState<string | null>(null);
  const [action, setAction] = useState<{ type: "liberer" | "supprimer"; capteur: CapteurEnStock } | null>(null);
  const [actionErreur, setActionErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  const parametres = useCallback(() => ({
    recherche: filtre.recherche || undefined,
    modele: filtre.modele === "tous" ? undefined : filtre.modele,
    statut: filtre.statut === "tous" ? undefined : filtre.statut,
  }), [filtre]);

  useEffect(() => {
    const attente = setTimeout(() => setFiltre((f) => (f.recherche === recherche ? f : { ...f, recherche, page: 1 })), 300);
    return () => clearTimeout(attente);
  }, [recherche]);

  useEffect(() => {
    let courant = true;
    const charger = () => deviceManagerService.capteurs({ ...parametres(), page: filtre.page, limite: PAR_PAGE })
      .then((d) => { if (courant) { setDonnees(d); setErreur(null); } })
      .catch((err) => { if (courant) setErreur(messageErreur(err)); });
    void charger();
    // Les capteurs sont lus en continu : l'état affiché doit suivre.
    const intervalle = setInterval(() => void charger(), 30_000);
    return () => { courant = false; clearInterval(intervalle); };
  }, [filtre.page, parametres, version]);

  function rafraichir() {
    setVersion((v) => v + 1);
    onChange();
  }

  async function executer(operation: () => Promise<void>) {
    setEnCours(true);
    setActionErreur(null);
    try {
      await operation();
      setAction(null);
      rafraichir();
    } catch (err) {
      setActionErreur(messageErreur(err));
    } finally {
      setEnCours(false);
    }
  }

  async function exporter() {
    setEnCours(true);
    setActionErreur(null);
    try {
      const lignes: CapteurEnStock[] = [];
      for (let page = 1, pages = 1; page <= pages; page++) {
        const d = await deviceManagerService.capteurs({ ...parametres(), page, limite: 1000 });
        lignes.push(...d.elements);
        pages = d.totalPages;
      }
      const csv = [
        [tr("Identifiant"), tr("Nom"), tr("Modèle"), tr("Code d'activation"), tr("État")],
        ...lignes.map((c) => [c.identifiant, c.nom, c.modele, c.codeActivation, libelleStatutCapteur(c.statut)]),
      ].map((l) => l.map(celluleCsv).join(";")).join("\r\n");
      const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
      const lien = document.createElement("a");
      lien.href = url;
      lien.download = "capteurs.csv";
      lien.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setActionErreur(messageErreur(err));
    } finally {
      setEnCours(false);
    }
  }

  async function copier(code: string) {
    if (await copyText(code)) {
      setCopie(code);
      setTimeout(() => setCopie(null), 2000);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Input className="w-full sm:w-64" type="search" placeholder={tr("Identifiant, nom, code ou objet")} aria-label={tr("Rechercher un capteur")}
          value={recherche} onChange={(e) => setRecherche(e.target.value)} />
        <Select value={filtre.modele} onValueChange={(modele) => setFiltre((f) => ({ ...f, modele: modele as string, page: 1 }))}>
          <SelectTrigger aria-label={tr("Modèle")}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="tous">{tr("Tous les modèles")}</SelectItem>
            {modeles.map((m) => <SelectItem key={m.id} value={m.id}>{m.nom}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filtre.statut} onValueChange={(statut) => setFiltre((f) => ({ ...f, statut: statut as string, page: 1 }))}>
          <SelectTrigger aria-label={tr("État")}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="tous">{tr("Tous les états")}</SelectItem>
            <SelectItem value="stock">{tr("En stock")}</SelectItem>
            <SelectItem value="associe">{tr("Chez un client")}</SelectItem>
            <SelectItem value="erreur">{tr("Problème de lecture")}</SelectItem>
            <SelectItem value="desactive">{tr("Désactivé")}</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex gap-2 sm:ml-auto">
          <Button variant="outline" onClick={() => void exporter()} disabled={enCours || !donnees?.total}>
            <Download aria-hidden />{tr("Exporter les codes")}
          </Button>
          <Button onClick={() => { setMessage(null); setImportOuvert(true); }} disabled={modeles.length === 0}>
            <Upload aria-hidden />{tr("Importer des capteurs")}
          </Button>
        </div>
      </div>

      {message && <p className="text-sm font-medium text-green-700" role="status">{message}</p>}
      {actionErreur && !action && <MessageErreur>{actionErreur}</MessageErreur>}

      <ApiLoadState isLoading={!donnees && !erreur} error={donnees ? null : erreur} onRetry={() => setVersion((v) => v + 1)}>
        {donnees && (donnees.elements.length === 0 ? (
          <p className="rounded-xl border border-dashed py-12 text-center text-sm text-muted-foreground">
            {modeles.length === 0 ? tr("Créez d'abord un modèle de capteur.") : tr("Aucun capteur à afficher.")}
          </p>
        ) : (
          <>
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{tr("Capteur")}</TableHead>
                    <TableHead>{tr("Code d'activation")}</TableHead>
                    <TableHead>{tr("État")}</TableHead>
                    <TableHead>{tr("Client")}</TableHead>
                    <TableHead>{tr("Dernier contact")}</TableHead>
                    <TableHead className="text-right">{tr("Actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {donnees.elements.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell>
                        <p className="font-medium">{c.nom || c.identifiant}</p>
                        <p className="text-xs text-muted-foreground">{c.nom ? `${c.identifiant} · ${c.modele}` : c.modele}</p>
                      </TableCell>
                      <TableCell>
                        <button type="button" onClick={() => void copier(c.codeActivation)} title={tr("Copier")}
                          className="inline-flex items-center gap-1.5 rounded font-mono text-xs hover:text-primary">
                          {c.codeActivation}
                          {copie === c.codeActivation ? <span className="font-sans text-green-700">{tr("Copié")}</span> : <Copy className="size-3" aria-hidden />}
                        </button>
                      </TableCell>
                      <TableCell>
                        <StatutCapteurBadge statut={c.statut} />
                        {c.erreur && <p className="mt-1 max-w-56 text-xs whitespace-normal text-destructive">{c.erreur}</p>}
                      </TableCell>
                      <TableCell>
                        {c.objet ? <><p>{c.objet}</p><p className="text-xs text-muted-foreground">{c.plateforme}</p></> : "—"}
                      </TableCell>
                      <TableCell>
                        {c.objet && c.dernierContact ? new Date(c.dernierContact).toLocaleString(intlLocale(), { dateStyle: "short", timeStyle: "short" }) : "—"}
                        {c.objet && c.batterie != null && <p className="text-xs text-muted-foreground">{tr("Batterie : {0} %", c.batterie)}</p>}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          {c.objet && (
                            <Button variant="ghost" size="icon" title={tr("Libérer")} aria-label={tr("Libérer {0}", c.identifiant)}
                              onClick={() => { setActionErreur(null); setAction({ type: "liberer", capteur: c }); }}><Unlink aria-hidden /></Button>
                          )}
                          <Button variant="ghost" size="icon" disabled={enCours} title={c.actif ? tr("Désactiver") : tr("Réactiver")}
                            aria-label={c.actif ? tr("Désactiver {0}", c.identifiant) : tr("Réactiver {0}", c.identifiant)}
                            onClick={() => void executer(() => deviceManagerService.modifierCapteur(c.id, { actif: !c.actif }))}>
                            {c.actif ? <PowerOff aria-hidden /> : <Power aria-hidden />}
                          </Button>
                          {!c.objet && (
                            <Button variant="ghost" size="icon" title={tr("Supprimer")} aria-label={tr("Supprimer {0}", c.identifiant)}
                              onClick={() => { setActionErreur(null); setAction({ type: "supprimer", capteur: c }); }}><Trash2 aria-hidden /></Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>{tr("{0} capteur(s)", donnees.total)}</span>
              {donnees.totalPages > 1 && (
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" disabled={filtre.page <= 1} onClick={() => setFiltre((f) => ({ ...f, page: f.page - 1 }))}>{tr("Précédent")}</Button>
                  <span>{filtre.page} / {donnees.totalPages}</span>
                  <Button variant="outline" size="sm" disabled={filtre.page >= donnees.totalPages} onClick={() => setFiltre((f) => ({ ...f, page: f.page + 1 }))}>{tr("Suivant")}</Button>
                </div>
              )}
            </div>
          </>
        ))}
      </ApiLoadState>

      {importOuvert && (
        <ImportDialog modeles={modeles} connecteurs={connecteurs} onClose={() => setImportOuvert(false)}
          onImported={(texte) => { setImportOuvert(false); setMessage(texte); rafraichir(); }} />
      )}
      {action && (
        <Confirmation
          titre={action.type === "liberer" ? tr("Libérer ce capteur ?") : tr("Supprimer ce capteur ?")}
          description={action.type === "liberer"
            ? tr("« {0} » ne recevra plus ses mesures. L'historique reste chez le client et le code redevient utilisable.", action.capteur.objet)
            : tr("Le capteur {0} et son code d'activation seront supprimés du stock.", action.capteur.identifiant)}
          action={action.type === "liberer" ? tr("Libérer") : tr("Supprimer")}
          enCours={enCours} erreur={actionErreur} onClose={() => setAction(null)}
          onConfirm={() => void executer(() => action.type === "liberer"
            ? deviceManagerService.libererCapteur(action.capteur.id)
            : deviceManagerService.supprimerCapteur(action.capteur.id))}
        />
      )}
    </div>
  );
}

function ImportDialog({
  modeles, connecteurs, onClose, onImported,
}: {
  modeles: ModeleCapteur[];
  connecteurs: Connecteur[];
  onClose: () => void;
  onImported: (message: string) => void;
}) {
  const [modeleId, setModeleId] = useState(modeles[0]?.id ?? "");
  const [distants, setDistants] = useState<CapteurDistant[] | null>(null);
  const [choisis, setChoisis] = useState<Set<string>>(new Set());
  const [texte, setTexte] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const connecteur = connecteurs.find((c) => c.id === modeles.find((m) => m.id === modeleId)?.connecteurId);
  const listeDisponible = connecteur?.mode === "PULL" && !!connecteur.reglages.adresseListe;
  const nouveaux = distants?.filter((d) => !d.dejaImporte) ?? [];
  const saisis = lireListeCapteurs(texte);
  const aImporter = [
    ...nouveaux.filter((d) => choisis.has(d.identifiant)).map(({ identifiant, nom }) => ({ identifiant, nom })),
    ...saisis.filter((s) => !choisis.has(s.identifiant)),
  ];

  async function charger() {
    if (!connecteur?.id) return;
    setEnCours(true);
    setErreur(null);
    try {
      const liste = await deviceManagerService.capteursDistants(connecteur.id);
      setDistants(liste);
      setChoisis(new Set(liste.filter((d) => !d.dejaImporte).map((d) => d.identifiant)));
    } catch (err) {
      setErreur(messageErreur(err));
    } finally {
      setEnCours(false);
    }
  }

  async function importer() {
    setEnCours(true);
    setErreur(null);
    try {
      const { ajoutes, ignores } = await deviceManagerService.importer(modeleId, aImporter);
      onImported(ignores.length
        ? tr("{0} capteur(s) importé(s), {1} déjà en stock.", ajoutes, ignores.length)
        : tr("{0} capteur(s) importé(s) avec leur code d'activation.", ajoutes));
    } catch (err) {
      setErreur(messageErreur(err));
      setEnCours(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !enCours && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{tr("Importer des capteurs")}</DialogTitle>
          <DialogDescription>{tr("Chaque capteur reçoit un code d'activation unique, à coller sur son boîtier.")}</DialogDescription>
        </DialogHeader>
        <div className="space-y-1.5">
          <Label>{tr("Modèle")}</Label>
          <Select value={modeleId} onValueChange={(id) => { setModeleId(id as string); setDistants(null); setChoisis(new Set()); }}>
            <SelectTrigger className="w-full" aria-label={tr("Modèle")}><SelectValue /></SelectTrigger>
            <SelectContent>{modeles.map((m) => <SelectItem key={m.id} value={m.id}>{m.nom}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        {listeDisponible && (
          <div className="space-y-2">
            <Button variant="outline" onClick={() => void charger()} disabled={enCours}>
              {enCours && !distants && <Loader2 className="animate-spin" aria-hidden />}
              {tr("Charger la liste du fabricant")}
            </Button>
            {distants && nouveaux.length === 0 && (
              <p className="text-sm text-muted-foreground">
                {distants.length ? tr("Tous les capteurs du compte sont déjà importés.") : tr("Le fabricant ne renvoie aucun capteur.")}
              </p>
            )}
            {nouveaux.length > 0 && (
              <ul className="max-h-56 divide-y overflow-y-auto rounded-lg border">
                {nouveaux.map((d) => (
                  <li key={d.identifiant}>
                    <Label className="flex cursor-pointer items-center gap-3 px-3 py-2 font-normal">
                      <Checkbox checked={choisis.has(d.identifiant)} onCheckedChange={(coche) => setChoisis((c) => {
                        const suite = new Set(c);
                        if (coche) suite.add(d.identifiant); else suite.delete(d.identifiant);
                        return suite;
                      })} />
                      <span>{d.nom || d.identifiant}</span>
                      {d.nom && <span className="ml-auto text-xs text-muted-foreground">{d.identifiant}</span>}
                    </Label>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        <div className="space-y-1.5">
          <Label htmlFor="import-liste">{listeDisponible ? tr("Ou saisissez les identifiants") : tr("Identifiants des capteurs")}</Label>
          <Textarea id="import-liste" rows={4} className="font-mono text-xs" value={texte} onChange={(e) => setTexte(e.target.value)} placeholder={"A4C1380001;Chambre froide\nA4C1380002"} />
          <p className="text-xs text-muted-foreground">{tr("Un capteur par ligne : identifiant chez le fabricant, puis un nom facultatif après un point-virgule.")}</p>
        </div>
        {aImporter.length > MAX_IMPORT && <MessageErreur>{tr("Importez au maximum {0} capteurs à la fois.", MAX_IMPORT)}</MessageErreur>}
        {erreur && <MessageErreur>{erreur}</MessageErreur>}
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={enCours}>{tr("Annuler")}</Button>
          <Button onClick={() => void importer()} disabled={enCours || !modeleId || aImporter.length === 0 || aImporter.length > MAX_IMPORT}>
            {tr("Importer {0} capteur(s)", aImporter.length)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
