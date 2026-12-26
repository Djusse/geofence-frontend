"use client";

/**
 * ConnectorForm — comment joindre l'API d'un fabricant, sans code. L'essai interroge
 * réellement l'API et propose ensuite les champs trouvés dans la réponse.
 */

import { useState } from "react";
import { Loader2, PlugZap } from "lucide-react";
import { intlLocale, tr } from "@/i18n/tr";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import deviceManagerService, {
  messageErreur, type Connecteur, type ResultatEssai, type TypeAuthentification,
} from "@/lib/device-manager-service";
import { Champ, MessageErreur, ReponseEssai } from "./shared";

const VIDE: Connecteur = {
  nom: "", mode: "PULL", urlBase: "", intervalleSecondes: 300, actif: true,
  reglages: {}, authentification: { type: "NONE" },
};

export function ConnectorForm({
  connecteur, onClose, onSaved,
}: {
  connecteur: Connecteur | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<Connecteur>(connecteur ?? VIDE);
  const [secret, setSecret] = useState("");
  const [minutes, setMinutes] = useState(String((connecteur ?? VIDE).intervalleSecondes / 60));
  const [identifiant, setIdentifiant] = useState("");
  const [exemple, setExemple] = useState("");
  const [liste, setListe] = useState<ResultatEssai | null>(null);
  const [mesures, setMesures] = useState<ResultatEssai | null>(null);
  const [enCours, setEnCours] = useState<"liste" | "mesures" | "enregistrer" | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const r = form.reglages;
  const a = form.authentification;
  const pull = form.mode === "PULL";
  const session = a.type === "LOGIN" || a.type === "OAUTH2";

  const set = (champs: Partial<Connecteur>) => setForm((f) => ({ ...f, ...champs }));
  const setR = (champs: Partial<Connecteur["reglages"]>) =>
    setForm((f) => ({ ...f, reglages: { ...f.reglages, ...champs } }));
  const setA = (champs: Partial<Connecteur["authentification"]>) =>
    setForm((f) => ({ ...f, authentification: { ...f.authentification, ...champs } }));

  function payload(): Connecteur {
    return {
      ...form,
      intervalleSecondes: Math.round(Number(minutes.replace(",", ".")) * 60) || 0,
      authentification: { ...a, secret: secret || null },
    };
  }

  async function essayer(cible: "liste" | "mesures") {
    setEnCours(cible);
    setErreur(null);
    const setResultat = cible === "liste" ? setListe : setMesures;
    setResultat(null);
    try {
      const resultat = await deviceManagerService.essayer({
        connecteurId: form.id,
        connecteur: payload(),
        cible,
        identifiant: identifiant || undefined,
        exemple: pull ? undefined : exemple,
      });
      setResultat(resultat);
      if (cible === "liste" && !identifiant && resultat.capteurs[0]) {
        setIdentifiant(resultat.capteurs[0].identifiant);
      }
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
      await deviceManagerService.enregistrerConnecteur(payload());
      onSaved();
    } catch (err) {
      setErreur(messageErreur(err));
      setEnCours(null);
    }
  }

  const champsListe = liste?.champs.map((c) => c.chemin);
  const champsMesures = mesures?.champs.map((c) => c.chemin);

  return (
    <Dialog open onOpenChange={(open) => !open && !enCours && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{connecteur ? tr("Modifier le connecteur") : tr("Ajouter un connecteur")}</DialogTitle>
          <DialogDescription>
            {tr("Un connecteur décrit comment récupérer les mesures d'un fabricant. Ces informations se trouvent dans la documentation de son API.")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={(e) => void enregistrer(e)} className="space-y-6">
          <section className="grid gap-4 sm:grid-cols-2">
            <Champ label={tr("Nom du fabricant")} requis value={form.nom} onChange={(nom) => set({ nom })} maxLength={120} />
            <div className="space-y-1.5">
              <Label>{tr("Récupération des mesures")}</Label>
              <Select value={form.mode} onValueChange={(mode) => set({ mode: mode as Connecteur["mode"] })}>
                <SelectTrigger className="w-full" aria-label={tr("Récupération des mesures")}><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="PULL">{tr("Yowfencer interroge l'API du fabricant")}</SelectItem>
                  <SelectItem value="PUSH">{tr("Le fabricant ou le capteur envoie ses mesures")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </section>

          {pull && (
            <>
              <section className="space-y-4">
                <h3 className="font-medium">{tr("Connexion à l'API")}</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Champ label={tr("Adresse de l'API")} requis value={form.urlBase ?? ""} placeholder="https://api.fabricant.com/v1"
                    onChange={(urlBase) => set({ urlBase })} />
                  <div className="space-y-1.5">
                    <Label>{tr("Authentification")}</Label>
                    <Select value={a.type} onValueChange={(type) => setA({ type: type as TypeAuthentification })}>
                      <SelectTrigger className="w-full" aria-label={tr("Authentification")}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NONE">{tr("Aucune")}</SelectItem>
                        <SelectItem value="HEADER_KEY">{tr("Clé API dans un en-tête")}</SelectItem>
                        <SelectItem value="QUERY_KEY">{tr("Clé API dans l'adresse")}</SelectItem>
                        <SelectItem value="BEARER">{tr("Jeton permanent (Bearer)")}</SelectItem>
                        <SelectItem value="BASIC">{tr("Identifiant et mot de passe (Basic)")}</SelectItem>
                        <SelectItem value="LOGIN">{tr("Connexion qui renvoie un jeton")}</SelectItem>
                        <SelectItem value="OAUTH2">{tr("OAuth2 (client credentials)")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {(a.type === "HEADER_KEY" || a.type === "QUERY_KEY") && (
                    <Champ label={a.type === "HEADER_KEY" ? tr("Nom de l'en-tête") : tr("Nom du paramètre")} requis
                      value={a.nom ?? ""} placeholder={a.type === "HEADER_KEY" ? "X-Api-Key" : "api_key"} onChange={(nom) => setA({ nom })} />
                  )}
                  {(a.type === "BASIC" || session) && (
                    <Champ label={a.type === "OAUTH2" ? "Client ID" : tr("Identifiant du compte")} requis
                      value={a.nom ?? ""} onChange={(nom) => setA({ nom })} />
                  )}
                  {a.type !== "NONE" && (
                    <Champ label={a.type === "BASIC" || a.type === "LOGIN" ? tr("Mot de passe") : a.type === "OAUTH2" ? "Client secret" : tr("Clé ou jeton")}
                      type="password" autoComplete="new-password" requis={!a.secretDefini} value={secret} onChange={setSecret}
                      placeholder={a.secretDefini ? "••••••••" : undefined}
                      aide={a.secretDefini ? tr("Déjà enregistré. Laissez vide pour le conserver.") : tr("Chiffré avant d'être enregistré, puis jamais réaffiché.")} />
                  )}
                  {session && (
                    <>
                      <Champ label={tr("Adresse de connexion")} requis value={a.cheminConnexion ?? ""}
                        placeholder={a.type === "OAUTH2" ? "/oauth/token" : "/auth/login"} onChange={(cheminConnexion) => setA({ cheminConnexion })} />
                      <Champ label={tr("Emplacement du jeton dans la réponse")} value={a.cheminJeton ?? ""}
                        placeholder={a.type === "OAUTH2" ? "access_token" : "token"} onChange={(cheminJeton) => setA({ cheminJeton })} />
                    </>
                  )}
                  {a.type === "LOGIN" && (
                    <>
                      <Champ label={tr("Champ de l'identifiant")} value={a.champIdentifiant ?? ""} placeholder="username"
                        onChange={(champIdentifiant) => setA({ champIdentifiant })} />
                      <Champ label={tr("Champ du mot de passe")} value={a.champSecret ?? ""} placeholder="password"
                        onChange={(champSecret) => setA({ champSecret })} />
                    </>
                  )}
                </div>
              </section>

              <section className="space-y-4">
                <div>
                  <h3 className="font-medium">{tr("Liste des capteurs (facultatif)")}</h3>
                  <p className="text-xs text-muted-foreground">{tr("Permet d'importer les capteurs en un clic. Sinon, vous saisirez leurs identifiants.")}</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Champ label={tr("Adresse de la liste")} value={r.adresseListe ?? ""} placeholder="/devices" onChange={(adresseListe) => setR({ adresseListe })} />
                  <Champ label={tr("Emplacement de la liste")} value={r.cheminListe ?? ""} placeholder="data.devices" suggestions={liste?.listes}
                    onChange={(cheminListe) => setR({ cheminListe })} aide={tr("Vide si la réponse est directement la liste.")} />
                  <Champ label={tr("Champ de l'identifiant du capteur")} value={r.cheminIdentifiant ?? ""} placeholder="id" suggestions={champsListe}
                    onChange={(cheminIdentifiant) => setR({ cheminIdentifiant })} />
                  <Champ label={tr("Champ du nom")} value={r.cheminNom ?? ""} placeholder="name" suggestions={champsListe}
                    onChange={(cheminNom) => setR({ cheminNom })} />
                </div>
                <Button type="button" variant="outline" disabled={!!enCours || !r.adresseListe} onClick={() => void essayer("liste")}>
                  {enCours === "liste" ? <Loader2 className="animate-spin" aria-hidden /> : <PlugZap aria-hidden />}
                  {tr("Essayer la liste")}
                </Button>
                {liste && (
                  <ReponseEssai resultat={liste} resume={liste.capteurs.length
                    ? tr("{0} capteur(s) trouvé(s) : {1}", liste.capteurs.length, liste.capteurs.slice(0, 3).map((c) => c.nom || c.identifiant).join(", "))
                    : tr("L'API répond. Choisissez maintenant les champs parmi les suggestions, puis essayez de nouveau.")} />
                )}
              </section>
            </>
          )}

          <section className="space-y-4">
            <div>
              <h3 className="font-medium">{tr("Mesures")}</h3>
              <p className="text-xs text-muted-foreground">
                {pull
                  ? tr("{id} est remplacé par l'identifiant du capteur, {depuis} par la date de la dernière mesure connue.")
                  : tr("Après l'enregistrement, vous obtiendrez une adresse à donner au fabricant ou à saisir dans le capteur.")}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {pull && (
                <Champ label={tr("Adresse des mesures")} requis value={r.adresseMesures ?? ""} placeholder="/devices/{id}/latest"
                  onChange={(adresseMesures) => setR({ adresseMesures })} />
              )}
              <Champ label={tr("Emplacement des relevés")} value={r.cheminReleves ?? ""} placeholder="data.readings" suggestions={mesures?.listes}
                onChange={(cheminReleves) => setR({ cheminReleves })} aide={tr("Vide si la réponse est directement le relevé.")} />
              <Champ label={tr("Champ de la date de mesure")} value={r.cheminDate ?? ""} placeholder="timestamp" suggestions={champsMesures}
                onChange={(cheminDate) => setR({ cheminDate })} aide={tr("Recommandé : évite d'enregistrer deux fois la même mesure.")} />
              <Champ label={tr("Champ de l'identifiant du capteur")} requis={!pull} value={r.cheminCapteurReleve ?? ""} placeholder="device_id" suggestions={champsMesures}
                onChange={(cheminCapteurReleve) => setR({ cheminCapteurReleve })}
                aide={pull ? tr("Seulement si une même réponse contient plusieurs capteurs.") : undefined} />
              <Champ label={tr("Fuseau horaire")} value={r.fuseau ?? ""} placeholder="UTC" suggestions={["UTC", "Africa/Douala", "Europe/Paris"]}
                onChange={(fuseau) => setR({ fuseau })} aide={tr("Utilisé si les dates du fabricant n'en précisent pas.")} />
              {pull && (
                <Champ label={tr("Lecture toutes les (minutes)")} requis type="number" min="0.5" max="1440" step="0.5" value={minutes} onChange={setMinutes} />
              )}
            </div>
            {pull ? (
              <div className="flex flex-wrap items-end gap-3">
                <Champ label={tr("Identifiant d'un capteur pour l'essai")} value={identifiant} onChange={setIdentifiant}
                  suggestions={liste?.capteurs.map((c) => c.identifiant)} className="w-full sm:w-72" />
                <Button type="button" variant="outline" disabled={!!enCours || !r.adresseMesures} onClick={() => void essayer("mesures")}>
                  {enCours === "mesures" ? <Loader2 className="animate-spin" aria-hidden /> : <PlugZap aria-hidden />}
                  {tr("Essayer les mesures")}
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="connecteur-exemple">{tr("Exemple de message envoyé (facultatif)")}</Label>
                <Textarea id="connecteur-exemple" rows={4} className="font-mono text-xs" value={exemple} onChange={(e) => setExemple(e.target.value)}
                  placeholder='{"device_id": "A1", "timestamp": 1798275600, "temp": 4.2}' />
                <Button type="button" variant="outline" disabled={!!enCours || !exemple.trim()} onClick={() => void essayer("mesures")}>
                  {tr("Analyser l'exemple")}
                </Button>
              </div>
            )}
            {mesures && (
              <ReponseEssai resultat={mesures} resume={mesures.nombreReleves
                ? mesures.dateMesure
                  ? tr("{0} relevé(s) trouvé(s), le dernier daté du {1}.", mesures.nombreReleves, new Date(mesures.dateMesure).toLocaleString(intlLocale()))
                  : tr("{0} relevé(s) trouvé(s), sans date reconnue.", mesures.nombreReleves)
                : tr("L'API répond, mais aucun relevé n'a été trouvé à cet emplacement pour ce capteur.")} />
            )}
          </section>

          <div className="flex items-center gap-2">
            <Switch id="connecteur-actif" checked={form.actif} onCheckedChange={(actif) => set({ actif })} />
            <Label htmlFor="connecteur-actif">{tr("Connecteur actif")}</Label>
          </div>

          {erreur && <MessageErreur>{erreur}</MessageErreur>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={!!enCours}>{tr("Annuler")}</Button>
            <Button type="submit" disabled={!!enCours}>
              {enCours === "enregistrer" && <Loader2 className="animate-spin" aria-hidden />}
              {tr("Enregistrer")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
