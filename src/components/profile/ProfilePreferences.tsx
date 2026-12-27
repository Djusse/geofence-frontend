"use client";

/** ProfilePreferences — langue et e-mails reçus. */

import { useState } from "react";
import { MessageErreur } from "@/components/device-manager/shared";
import { Segments } from "@/components/objects/measure/Segments";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/contexts/I18nProvider";
import { useAuth } from "@/hooks/useAuth";
import { LOCALE_LABELS, LOCALES } from "@/i18n";
import { tr } from "@/i18n/tr";
import { messageErreur } from "@/lib/device-manager-service";
import profileService from "@/lib/profile-service";
import { useAppDispatch } from "@/store";
import { mettreAJourUtilisateur } from "@/store/slices/authSlice";
import { Bloc, Ligne } from "./rows";

export function ProfilePreferences() {
  const { utilisateur, isSuperAdmin } = useAuth();
  const { locale, setLocale } = useI18n();
  const dispatch = useAppDispatch();
  const [enCours, setEnCours] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  if (!utilisateur) return null;

  async function regler(cle: "notificationsEmail" | "resumeJournalier", valeur: boolean) {
    if (!utilisateur) return;
    setEnCours(cle);
    setErreur(null);
    try {
      const prefs = await profileService.mettreAJourPreferences({ [cle]: valeur }, utilisateur.preferences);
      dispatch(mettreAJourUtilisateur({ ...utilisateur, preferences: { ...utilisateur.preferences, ...prefs } }));
    } catch (e) {
      setErreur(messageErreur(e, tr("Ce réglage n'a pas été enregistré. Réessayez.")));
    } finally {
      setEnCours(null);
    }
  }

  // Le superAdmin n'a pas d'objet : ses e-mails se règlent dans Paramètres.
  const reglages = isSuperAdmin ? [] : [
    { cle: "notificationsEmail" as const, titre: tr("Alertes par e-mail"), detail: tr("Un e-mail à chaque alerte.") },
    { cle: "resumeJournalier" as const, titre: tr("Résumé quotidien"), detail: tr("Un e-mail par jour avec l'activité de vos objets.") },
  ];

  return (
    <div className="space-y-3">
      <Bloc titre={tr("Préférences")}>
        <Ligne titre={tr("Langue")} action={
          <Segments label={tr("Langue")} value={locale} onChange={setLocale}
            options={LOCALES.map((l) => ({ value: l, label: LOCALE_LABELS[l] }))} />
        } />
        {reglages.map(({ cle, titre, detail }) => (
          <Ligne key={cle} titre={<label htmlFor={cle}>{titre}</label>} detail={detail} action={
            <Switch id={cle} checked={utilisateur.preferences[cle] ?? false} disabled={enCours === cle}
              onCheckedChange={(v) => void regler(cle, v)} />
          } />
        ))}
      </Bloc>
      {erreur && <MessageErreur>{erreur}</MessageErreur>}
    </div>
  );
}
