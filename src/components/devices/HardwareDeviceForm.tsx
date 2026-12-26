"use client";

/**
 * HardwareDeviceForm — associe un capteur physique avec le code inscrit sur son boîtier,
 * puis montre son état. Les paramètres de l'objet sont créés automatiquement.
 */

import { useEffect, useState } from "react";
import { BatteryMedium, CheckCircle2, Cpu, Loader2 } from "lucide-react";
import { intlLocale, tr } from "@/i18n/tr";
import { MessageErreur, StatutCapteurBadge } from "@/components/device-manager/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import deviceManagerService, {
  messageErreur, type EtatCapteur, type ResultatActivation,
} from "@/lib/device-manager-service";
import type { Appareil } from "@/types/objects";

export interface HardwareDeviceFormProps {
  objetId: string;
  onSuccess: (appareil: Appareil) => void;
}

export function HardwareDeviceForm({ objetId, onSuccess }: HardwareDeviceFormProps) {
  const [etat, setEtat] = useState<EtatCapteur | null>(null);
  const [version, setVersion] = useState(0);
  const [code, setCode] = useState("");
  const [remplacer, setRemplacer] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [resultat, setResultat] = useState<ResultatActivation | null>(null);

  const attente = etat?.statut === "en_attente";
  useEffect(() => {
    let courant = true;
    const charger = () => deviceManagerService.etat(objetId)
      .then((e) => { if (courant) setEtat(e); })
      .catch(() => { /* L'état est un complément : le formulaire reste utilisable. */ });
    void charger();
    // Juste après l'activation, la première mesure arrive en quelques secondes.
    const intervalle = setInterval(() => void charger(), attente ? 5_000 : 60_000);
    return () => { courant = false; clearInterval(intervalle); };
  }, [objetId, version, attente]);

  async function activer(e: React.FormEvent) {
    e.preventDefault();
    setEnCours(true);
    setErreur(null);
    try {
      const r = await deviceManagerService.activer(objetId, code.trim());
      setResultat(r);
      setCode("");
      setRemplacer(false);
      setVersion((v) => v + 1);
      onSuccess(r.appareil);
    } catch (err) {
      setErreur(messageErreur(err, tr("Impossible d'associer le capteur. Vérifiez le code et réessayez.")));
    } finally {
      setEnCours(false);
    }
  }

  const associe = etat?.associe ?? false;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
            <Cpu className="size-5 text-muted-foreground" aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <CardTitle className="text-sm">
              {associe ? [etat?.fabricant, etat?.modele].filter(Boolean).join(" · ") : tr("Associer un capteur")}
            </CardTitle>
            <CardDescription className="mt-0.5 text-xs">
              {associe ? tr("Code {0}", etat?.codeActivation) : tr("Saisissez le code d'activation inscrit sur le boîtier.")}
            </CardDescription>
          </div>
          {etat?.statut && <StatutCapteurBadge statut={etat.statut} />}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {resultat && (
          <p className="flex items-start gap-2 text-sm text-green-700" role="status">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
            {tr("Capteur associé. Ses mesures arriveront automatiquement.")}
          </p>
        )}

        {associe && etat && (
          <div className="space-y-2 text-sm">
            <p className="text-muted-foreground">
              {tr("Mesures :")} <span className="text-foreground">{etat.mesures.join(", ")}</span>
            </p>
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span>
                {etat.dernierContact
                  ? tr("Dernier contact : {0}", new Date(etat.dernierContact).toLocaleString(intlLocale(), { dateStyle: "short", timeStyle: "short" }))
                  : tr("En attente de la première mesure…")}
              </span>
              {etat.batterie != null && (
                <span className="inline-flex items-center gap-1"><BatteryMedium className="size-3.5" aria-hidden />{etat.batterie} %</span>
              )}
            </p>
            {etat.mesuresNonEnregistrees.length > 0 && (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
                {tr("Non enregistré, faute de place dans votre abonnement : {0}. Ces mesures s'ajouteront d'elles-mêmes avec un plan supérieur.", etat.mesuresNonEnregistrees.join(", "))}
              </p>
            )}
            {(etat.statut === "erreur" || etat.statut === "silencieux") && (
              <p className="text-xs text-muted-foreground">
                {tr("Aucune mesure récente. Vérifiez que le capteur est allumé et connecté au Wi-Fi.")}
              </p>
            )}
          </div>
        )}

        {associe && !remplacer ? (
          <Button type="button" variant="outline" size="sm" onClick={() => { setRemplacer(true); setResultat(null); }}>
            {tr("Remplacer le capteur")}
          </Button>
        ) : (
          <form onSubmit={(e) => void activer(e)} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="code-activation">{tr("Code d'activation")}</Label>
              <Input id="code-activation" className="font-mono uppercase placeholder:normal-case" placeholder="YF-XXXX-XXXX-XXXX"
                value={code} onChange={(e) => { setCode(e.target.value); setErreur(null); }}
                disabled={enCours} autoComplete="off" spellCheck={false} aria-invalid={!!erreur} />
            </div>
            {erreur && <MessageErreur>{erreur}</MessageErreur>}
            <div className="flex gap-2">
              <Button type="submit" disabled={enCours || !code.trim()}>
                {enCours && <Loader2 className="animate-spin" aria-hidden />}
                {enCours ? tr("Association en cours…") : tr("Associer le capteur")}
              </Button>
              {remplacer && <Button type="button" variant="ghost" onClick={() => setRemplacer(false)}>{tr("Annuler")}</Button>}
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

export default HardwareDeviceForm;
