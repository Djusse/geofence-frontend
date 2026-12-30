"use client";

/** DeviceManager — ajouter un nouveau capteur en trois étapes, sans toucher au code. */

import { useCallback, useEffect, useState } from "react";
import { Copy, Cpu, Edit2, FlaskConical, Loader2, Plug, Plus, RefreshCw, Tags, Trash2 } from "lucide-react";
import { intlLocale, tr } from "@/i18n/tr";
import { ApiLoadState } from "@/components/api/ApiLoadState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import apiClient from "@/lib/api-client";
import { copyText } from "@/lib/clipboard";
import deviceManagerService, { messageErreur, type Connecteur, type ModeleCapteur } from "@/lib/device-manager-service";
import { ConnectorForm } from "./ConnectorForm";
import { ModelForm } from "./ModelForm";
import { StockPanel } from "./StockPanel";
import { Confirmation, MessageErreur } from "./shared";

type Edition =
  | { type: "connecteur"; valeur: Connecteur | null }
  | { type: "modele"; valeur: ModeleCapteur | null }
  | { type: "supprimer"; cible: "connecteur" | "modele"; id: string; nom: string }
  | { type: "renouveler"; id: string };

/** Adresse complète à donner au fabricant : l'API peut être servie sous le même domaine que le site. */
function adresseReception(chemin: string): string {
  const base = String(apiClient.defaults.baseURL ?? "").replace(/\/v1\/?$/, "");
  return new URL(base + chemin, window.location.origin).href;
}

export function DeviceManager() {
  const [connecteurs, setConnecteurs] = useState<Connecteur[]>([]);
  const [modeles, setModeles] = useState<ModeleCapteur[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [onglet, setOnglet] = useState("capteurs");
  const [edition, setEdition] = useState<Edition | null>(null);
  const [enCours, setEnCours] = useState<string | null>(null);
  const [actionErreur, setActionErreur] = useState<string | null>(null);
  const [copie, setCopie] = useState<string | null>(null);

  const charger = useCallback(async () => {
    try {
      const [c, m] = await Promise.all([deviceManagerService.connecteurs(), deviceManagerService.modeles()]);
      setConnecteurs(c);
      setModeles(m);
      setErreur(null);
    } catch (err) {
      setErreur(messageErreur(err));
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(charger);
  }, [charger]);

  async function executer(cle: string, operation: () => Promise<unknown>) {
    setEnCours(cle);
    setActionErreur(null);
    try {
      await operation();
      setEdition(null);
      await charger();
    } catch (err) {
      setActionErreur(messageErreur(err));
    } finally {
      setEnCours(null);
    }
  }

  function ouvrir(suite: Edition) {
    setActionErreur(null);
    setEdition(suite);
  }

  const enregistre = () => { setEdition(null); void charger(); };
  const etapes = [
    { titre: tr("1. Connecteur"), texte: tr("Indiquez comment joindre l'API du fabricant et essayez-la."), onglet: "connecteurs", icone: Plug },
    { titre: tr("2. Modèle"), texte: tr("Choisissez ce que mesure le capteur parmi les valeurs reçues."), onglet: "modeles", icone: Tags },
    { titre: tr("3. Capteurs"), texte: tr("Importez les capteurs : chacun reçoit un code que le client saisira."), onglet: "capteurs", icone: Cpu },
  ];

  return (
    <ApiLoadState isLoading={chargement} error={erreur} onRetry={() => { setChargement(true); void charger(); }}>
      <div className="space-y-6">
        <ol className="grid gap-3 md:grid-cols-3">
          {etapes.map((e) => (
            <li key={e.onglet}>
              <button type="button" onClick={() => setOnglet(e.onglet)}
                className="flex h-full w-full items-start gap-3 rounded-xl border bg-card p-4 text-left transition-colors hover:border-primary/40">
                <e.icone className="mt-0.5 size-5 shrink-0 text-[#f35704]" aria-hidden />
                <span>
                  <span className="block font-medium">{e.titre}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{e.texte}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>

        {connecteurs.length === 0 && (
          <Card>
            <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium">{tr("Pas encore de capteur ?")}</p>
                <p className="text-sm text-muted-foreground">
                  {tr("Installez un fabricant de démonstration : trois capteurs aux mesures simulées, pour essayer toute la procédure.")}
                </p>
              </div>
              <Button variant="outline" disabled={!!enCours}
                onClick={() => void executer("demo", () => deviceManagerService.installerDemonstration())}>
                {enCours === "demo" ? <Loader2 className="animate-spin" aria-hidden /> : <FlaskConical aria-hidden />}
                {tr("Installer la démonstration")}
              </Button>
            </CardContent>
          </Card>
        )}
        {actionErreur && !edition && <MessageErreur>{actionErreur}</MessageErreur>}

        <Tabs value={onglet} onValueChange={(v) => setOnglet(String(v))}>
          <TabsList>
            <TabsTrigger value="connecteurs">{tr("Connecteurs")} ({connecteurs.length})</TabsTrigger>
            <TabsTrigger value="modeles">{tr("Modèles")} ({modeles.length})</TabsTrigger>
            <TabsTrigger value="capteurs">{tr("Capteurs")}</TabsTrigger>
          </TabsList>

          <TabsContent value="connecteurs" className="space-y-4 pt-2">
            <div className="flex justify-end">
              <Button onClick={() => ouvrir({ type: "connecteur", valeur: null })}><Plus aria-hidden />{tr("Ajouter un connecteur")}</Button>
            </div>
            {connecteurs.length === 0 && <Vide>{tr("Aucun connecteur. Ajoutez l'API de votre premier fabricant.")}</Vide>}
            {connecteurs.map((c) => (
              <Card key={c.id}>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium">{c.nom}</p>
                        <EtatConnecteur connecteur={c} />
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {c.mode === "PUSH" ? tr("Reçoit les mesures du fabricant ou du capteur") : `${c.urlBase} · ${tr("toutes les {0} min", c.intervalleSecondes / 60)}`}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      {c.mode === "PULL" && c.actif && (
                        <Button variant="ghost" size="icon" title={tr("Lire maintenant")} aria-label={tr("Lire maintenant {0}", c.nom)} disabled={!!enCours}
                          onClick={() => void executer(`lire-${c.id}`, () => deviceManagerService.lireMaintenant(c.id!))}>
                          <RefreshCw className={enCours === `lire-${c.id}` ? "animate-spin" : undefined} aria-hidden />
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" title={tr("Modifier")} aria-label={tr("Modifier {0}", c.nom)} onClick={() => ouvrir({ type: "connecteur", valeur: c })}><Edit2 aria-hidden /></Button>
                      <Button variant="ghost" size="icon" title={tr("Supprimer")} aria-label={tr("Supprimer {0}", c.nom)}
                        onClick={() => ouvrir({ type: "supprimer", cible: "connecteur", id: c.id!, nom: c.nom })}><Trash2 aria-hidden /></Button>
                    </div>
                  </div>
                  {c.derniereErreur && <MessageErreur>{c.derniereErreur}</MessageErreur>}
                  {c.derniereLecture && (
                    <p className="text-xs text-muted-foreground">
                      {tr("Dernier échange réussi : {0}", new Date(c.derniereLecture).toLocaleString(intlLocale(), { dateStyle: "short", timeStyle: "short" }))}
                    </p>
                  )}
                  {c.mode === "PUSH" && c.cheminReception && (
                    <div className="space-y-2 rounded-lg bg-muted/40 p-3">
                      <p className="text-xs">{tr("Adresse à donner au fabricant (requêtes POST en JSON). Elle est secrète : quiconque la connaît peut envoyer des mesures.")}</p>
                      <code className="block text-xs break-all">{adresseReception(c.cheminReception)}</code>
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="outline" onClick={() => void copyText(adresseReception(c.cheminReception!)).then((ok) => setCopie(ok ? c.id! : null))}>
                          <Copy aria-hidden />{copie === c.id ? tr("Copié") : tr("Copier")}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => ouvrir({ type: "renouveler", id: c.id! })}>{tr("Changer l'adresse")}</Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="modeles" className="space-y-4 pt-2">
            <div className="flex justify-end">
              <Button disabled={connecteurs.length === 0} onClick={() => ouvrir({ type: "modele", valeur: null })}><Plus aria-hidden />{tr("Ajouter un modèle")}</Button>
            </div>
            {modeles.length === 0 && (
              <Vide>{connecteurs.length === 0 ? tr("Créez d'abord un connecteur.") : tr("Aucun modèle. Décrivez ce que mesure votre premier type de capteur.")}</Vide>
            )}
            {modeles.map((m) => (
              <Card key={m.id}>
                <CardContent className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 space-y-2">
                    <div>
                      <p className="font-medium">{m.nom}</p>
                      <p className="text-xs text-muted-foreground">
                        {[m.fabricant, connecteurs.find((c) => c.id === m.connecteurId)?.nom, tr("{0} capteur(s)", m.nombreCapteurs ?? 0)].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {m.mesures.map((x) => <Badge key={x.cle} variant="outline">{x.unite ? `${x.nom} (${x.unite})` : x.nom}</Badge>)}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" title={tr("Modifier")} aria-label={tr("Modifier {0}", m.nom)} onClick={() => ouvrir({ type: "modele", valeur: m })}><Edit2 aria-hidden /></Button>
                    <Button variant="ghost" size="icon" title={tr("Supprimer")} aria-label={tr("Supprimer {0}", m.nom)}
                      onClick={() => ouvrir({ type: "supprimer", cible: "modele", id: m.id!, nom: m.nom })}><Trash2 aria-hidden /></Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="capteurs" className="pt-2">
            <StockPanel key={connecteurs.length} modeles={modeles} connecteurs={connecteurs} onChange={() => void charger()} />
          </TabsContent>
        </Tabs>
      </div>

      {edition?.type === "connecteur" && <ConnectorForm connecteur={edition.valeur} onClose={() => setEdition(null)} onSaved={enregistre} />}
      {edition?.type === "modele" && <ModelForm modele={edition.valeur} connecteurs={connecteurs} onClose={() => setEdition(null)} onSaved={enregistre} />}
      {edition?.type === "supprimer" && (
        <Confirmation
          titre={tr("Supprimer « {0} » ?", edition.nom)}
          description={edition.cible === "connecteur"
            ? tr("Le connecteur et ses identifiants seront supprimés définitivement.")
            : tr("Le modèle sera supprimé définitivement.")}
          action={tr("Supprimer")} enCours={!!enCours} erreur={actionErreur} onClose={() => setEdition(null)}
          onConfirm={() => void executer("supprimer", () => edition.cible === "connecteur"
            ? deviceManagerService.supprimerConnecteur(edition.id) : deviceManagerService.supprimerModele(edition.id))}
        />
      )}
      {edition?.type === "renouveler" && (
        <Confirmation
          titre={tr("Changer l'adresse de réception ?")}
          description={tr("L'adresse actuelle cessera aussitôt de fonctionner. Il faudra donner la nouvelle au fabricant.")}
          action={tr("Changer l'adresse")} enCours={!!enCours} erreur={actionErreur} onClose={() => setEdition(null)}
          onConfirm={() => void executer("renouveler", () => deviceManagerService.renouvelerReception(edition.id))}
        />
      )}
    </ApiLoadState>
  );
}

function EtatConnecteur({ connecteur }: { connecteur: Connecteur }) {
  if (!connecteur.actif) return <Badge variant="secondary" className="bg-slate-100 text-slate-600">{tr("Désactivé")}</Badge>;
  if (connecteur.derniereErreur) return <Badge variant="destructive">{tr("En erreur")}</Badge>;
  return connecteur.derniereLecture
    ? <Badge className="bg-green-50 text-green-700">{tr("Fonctionne")}</Badge>
    : <Badge className="bg-slate-100 text-slate-700">{tr("Pas encore utilisé")}</Badge>;
}

function Vide({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl border border-dashed py-12 text-center text-sm text-muted-foreground">{children}</p>;
}
