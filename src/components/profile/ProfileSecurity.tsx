"use client";

/** ProfileSecurity — connexions récentes et déconnexion des autres appareils. */

import { useCallback, useEffect, useState } from "react";
import { Message, MessageErreur } from "@/components/device-manager/shared";
import { Button } from "@/components/ui/button";
import { intlLocale, tr } from "@/i18n/tr";
import { messageErreur } from "@/lib/device-manager-service";
import profileService from "@/lib/profile-service";
import type { EntreeHistoriqueConnexion } from "@/types/auth";
import { Bloc, Ligne } from "./rows";

const VISIBLES = 3;

export function ProfileSecurity() {
  const [connexions, setConnexions] = useState<EntreeHistoriqueConnexion[] | null>(null);
  const [toutes, setToutes] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [succes, setSucces] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const charger = useCallback(() => profileService.obtenirHistoriqueConnexions()
    .then((c) => { setConnexions(c); setErreur(null); })
    .catch((e) => setErreur(messageErreur(e, tr("Impossible de charger vos connexions.")))), []);

  useEffect(() => { void charger(); }, [charger]);

  async function deconnecterAutres() {
    setEnCours(true);
    setSucces(false);
    setErreur(null);
    try {
      await profileService.deconnecterAutresSessions();
      setSucces(true);
      await charger();
    } catch (e) {
      setErreur(messageErreur(e, tr("La déconnexion a échoué. Réessayez.")));
    } finally {
      setEnCours(false);
    }
  }

  const visibles = toutes ? connexions ?? [] : (connexions ?? []).slice(0, VISIBLES);
  const cachees = (connexions?.length ?? 0) - visibles.length;

  return (
    <div className="space-y-3">
      <Bloc titre={tr("Sécurité")}>
        <Ligne titre={tr("Autres appareils")} detail={tr("Ferme votre compte partout ailleurs que sur cet appareil.")} action={
          <Button type="button" variant="outline" size="sm" disabled={enCours} onClick={() => void deconnecterAutres()}>
            {enCours ? tr("Déconnexion…") : tr("Déconnecter")}
          </Button>
        } />
        <Ligne titre={tr("Connexions récentes")}>
          {!connexions && !erreur && <p className="text-sm text-muted-foreground">{tr("Chargement…")}</p>}
          {connexions?.length === 0 && <p className="text-sm text-muted-foreground">{tr("Aucune connexion enregistrée.")}</p>}
          <ul className="space-y-2">
            {visibles.map((c) => (
              <li key={c.id} className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm">
                <span className="min-w-0 text-[#061939]">
                  {c.appareil}
                  {c.estSessionActive && <span className="ml-2 text-xs font-medium text-emerald-700">{tr("Cet appareil")}</span>}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(c.connectedAt).toLocaleString(intlLocale(), { dateStyle: "medium", timeStyle: "short" })} · {c.adresseIp}
                </span>
              </li>
            ))}
          </ul>
          {cachees > 0 && (
            <Button type="button" variant="link" size="sm" className="mt-1 h-auto p-0" onClick={() => setToutes(true)}>
              {tr("Afficher les {0} autres", cachees)}
            </Button>
          )}
        </Ligne>
      </Bloc>
      {succes && <Message>{tr("Les autres appareils ont été déconnectés.")}</Message>}
      {erreur && <MessageErreur>{erreur}</MessageErreur>}
    </div>
  );
}
