"use client";

/**
 * PersonalDevicePanel — appareil d'un objet, vu par un particulier.
 *
 * Une seule chose à faire à la fois : scanner le QR code tant que le téléphone n'a rien
 * envoyé, puis voir s'il fonctionne. Les réglages rares restent en bas, en une ligne.
 */

import { useEffect, useRef, useState } from "react";
import { QrCode, Smartphone } from "lucide-react";
import { tr } from "@/i18n/tr";
import { Confirmation, MessageErreur } from "@/components/device-manager/shared";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAppContent } from "@/hooks/useAppContent";
import { useNow } from "@/hooks/useNow";
import { messageErreur } from "@/lib/device-manager-service";
import objectsService from "@/lib/objects-service";
import { cn } from "@/lib/utils";
import type { Appareil, Parametre } from "@/types/objects";
import { HardwareDeviceForm } from "./HardwareDeviceForm";
import { INTERVAL_DEFAULT } from "./DeviceModePicker";
import { MobileSetupQrCard } from "./MobileSetupQrCard";

const RYTHMES = [10, 30, 60, 300, 900, 3600];

function libelleRythme(s: number): string {
  if (s % 3600 === 0) return tr("Toutes les {0} h", s / 3600);
  if (s % 60 === 0) return tr("Toutes les {0} min", s / 60);
  return tr("Toutes les {0} s", s);
}

export function PersonalDevicePanel({ objetId, objetNom, parametres, appareil, onUpdate }: {
  objetId: string;
  objetNom: string;
  parametres: Parametre[];
  appareil: Appareil;
  onUpdate: (appareil: Appareil) => void;
}) {
  const rel = useAppContent().devices.relative;
  const now = useNow();
  const estCapteur = appareil.typeAppareil === "hardware_sensor";
  const [mode, setMode] = useState<"telephone" | "capteur">(estCapteur ? "capteur" : "telephone");
  const [qrDemande, setQrDemande] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<"deconnecter" | "telephone" | null>(null);

  // Après un changement d'appareil, les anciennes mesures ne prouvent plus rien.
  const [depuis, setDepuis] = useState("");
  const vu = appareil.derniereMesureAt && appareil.derniereMesureAt > depuis ? appareil.derniereMesureAt : undefined;
  const minutes = vu ? Math.floor((now - new Date(vu).getTime()) / 60_000) : null;
  const rythme = appareil.transmissionIntervalSeconds ?? INTERVAL_DEFAULT;
  // Trois envois manqués, et au moins cinq minutes : une coupure brève n'est pas une panne.
  const enLigne = minutes !== null && minutes < Math.max(5, Math.ceil((3 * rythme) / 60));

  // Pendant l'appairage, l'écran confirme de lui-même l'arrivée de la première mesure.
  const surArrivee = useRef(onUpdate);
  useEffect(() => { surArrivee.current = onUpdate; });
  const attente = mode === "telephone" && !estCapteur && !enLigne;
  useEffect(() => {
    if (!attente) return;
    let courant = true;
    const intervalle = setInterval(() => {
      void objectsService.obtenirAppareil(objetId).then((a) => {
        if (courant && a?.derniereMesureAt && a.derniereMesureAt > (vu ?? depuis)) {
          setQrDemande(false);
          surArrivee.current(a);
        }
      });
    }, 5_000);
    return () => { courant = false; clearInterval(intervalle); };
  }, [attente, objetId, vu, depuis]);

  async function executer(action: () => Promise<Appareil>, repli: string): Promise<boolean> {
    setEnCours(true);
    setErreur(null);
    try {
      onUpdate(await action());
      return true;
    } catch (e) {
      setErreur(messageErreur(e, repli));
      return false;
    } finally {
      setEnCours(false);
    }
  }

  if (mode === "capteur") {
    return (
      <div className="max-w-2xl space-y-3">
        <HardwareDeviceForm objetId={objetId} onSuccess={onUpdate} />
        <Button type="button" variant="link" size="sm" className="px-0 text-muted-foreground"
          onClick={() => { setErreur(null); if (estCapteur) setConfirmation("telephone"); else setMode("telephone"); }}>
          {tr("Utiliser plutôt un téléphone")}
        </Button>
        {confirmation === "telephone" && (
          <Confirmation titre={tr("Utiliser un téléphone à la place ?")} action={tr("Utiliser un téléphone")} enCours={enCours} erreur={erreur}
            description={tr("Le capteur sera détaché de cet objet. Vous pourrez l'associer de nouveau avec son code.")}
            onClose={() => setConfirmation(null)}
            onConfirm={() => void executer(
              () => objectsService.modifierAppareil(objetId, { typeAppareil: "mobile_app" }),
              tr("Le changement n'a pas été enregistré. Réessayez."),
            ).then((ok) => { if (ok) { setDepuis(new Date().toISOString()); setConfirmation(null); setMode("telephone"); } })} />
        )}
      </div>
    );
  }

  const montrerQr = !vu || qrDemande;
  const relatif = minutes === null ? "" : minutes < 1 ? rel.justNow : minutes < 60 ? rel.minutesAgo(minutes)
    : minutes < 1440 ? rel.hoursAgo(Math.floor(minutes / 60)) : rel.daysAgo(Math.floor(minutes / 1440));

  return (
    <div className="max-w-2xl space-y-3">
      <section className="divide-y rounded-xl border bg-white">
        <div className="flex items-center gap-3 p-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-[#061939]">
            <Smartphone className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1" role="status">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#061939]">
              <span aria-hidden className={cn("size-2 rounded-full", enLigne ? "bg-green-600" : vu ? "bg-amber-500" : "animate-pulse bg-slate-400 motion-reduce:animate-none")} />
              {enLigne ? tr("Téléphone connecté") : vu ? tr("Téléphone silencieux") : tr("Connectez votre téléphone")}
            </p>
            <p className="text-xs text-muted-foreground">
              {!vu ? tr("En attente de la première mesure…")
                : enLigne ? tr("Dernière mesure : {0}", relatif)
                : tr("Dernière mesure : {0}. Ouvrez l'application Yowfencer sur le téléphone.", relatif)}
            </p>
          </div>
          {vu && !qrDemande && (
            <Button type="button" variant="outline" size="sm" onClick={() => setQrDemande(true)}>
              <QrCode aria-hidden />{tr("Afficher le QR code")}
            </Button>
          )}
        </div>

        {montrerQr && (
          <div className="p-4">
            {/* La clé et le rythme font partie de la configuration : un changement demande un nouveau QR code. */}
            <MobileSetupQrCard key={`${appareil.cleApi}:${rythme}`} simple objetId={objetId} objetNom={objetNom}
              cleApi={appareil.cleApi} parametres={parametres} typeAppareil={appareil.typeAppareil}
              transmissionIntervalSeconds={rythme} />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 p-4">
          <div>
            <Label htmlFor="rythme-envoi" className="text-sm">{tr("Envoi des mesures")}</Label>
            {vu && <p className="text-xs text-muted-foreground">{tr("Après un changement, scannez de nouveau le QR code.")}</p>}
          </div>
          <Select value={String(rythme)} disabled={enCours}
            onValueChange={(v) => {
              if (!v || Number(v) === rythme) return;
              void executer(
                () => objectsService.modifierAppareil(objetId, { transmissionIntervalSeconds: Number(v) }),
                tr("Le changement n'a pas été enregistré. Réessayez."),
              ).then((ok) => { if (ok) setQrDemande(true); });
            }}>
            <SelectTrigger id="rythme-envoi" className="w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              {[...new Set([...RYTHMES, rythme])].sort((a, b) => a - b).map((s) => (
                <SelectItem key={s} value={String(s)}>{libelleRythme(s)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </section>

      {erreur && !confirmation && <MessageErreur>{erreur}</MessageErreur>}

      <div className="flex flex-wrap gap-x-6">
        <Button type="button" variant="link" size="sm" className="px-0 text-muted-foreground" onClick={() => { setErreur(null); setMode("capteur"); }}>
          {tr("Utiliser plutôt un capteur")}
        </Button>
        {vu && (
          <Button type="button" variant="link" size="sm" className="px-0 text-muted-foreground" onClick={() => { setErreur(null); setConfirmation("deconnecter"); }}>
            {tr("Téléphone perdu ? Le déconnecter")}
          </Button>
        )}
      </div>

      {confirmation === "deconnecter" && (
        <Confirmation titre={tr("Déconnecter ce téléphone ?")} action={tr("Déconnecter")} enCours={enCours} erreur={erreur}
          description={tr("Il ne pourra plus envoyer de mesures. Pour connecter un téléphone, il faudra scanner un nouveau QR code.")}
          onClose={() => setConfirmation(null)}
          onConfirm={() => void executer(
            () => objectsService.regenererCleApi(objetId),
            tr("Le téléphone n'a pas été déconnecté. Réessayez."),
          ).then((ok) => { if (ok) { setDepuis(new Date().toISOString()); setConfirmation(null); } })} />
      )}
    </div>
  );
}
