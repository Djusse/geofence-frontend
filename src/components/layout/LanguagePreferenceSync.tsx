"use client";

/**
 * Enregistre la langue de l'interface sur le compte : le serveur s'en sert pour les e-mails et
 * les notifications, envoyés quand l'utilisateur n'est pas là.
 */
import { useEffect } from "react";
import { useI18n } from "@/contexts/I18nProvider";
import { useAuth } from "@/hooks/useAuth";
import profileService from "@/lib/profile-service";
import { useAppDispatch } from "@/store";
import { mettreAJourUtilisateur } from "@/store/slices/authSlice";

export function LanguagePreferenceSync() {
  const { locale } = useI18n();
  const { utilisateur } = useAuth();
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!utilisateur?.preferences || utilisateur.preferences.langue === locale) return;
    void profileService
      .mettreAJourPreferences({ langue: locale }, utilisateur.preferences)
      .then((preferences) => dispatch(mettreAJourUtilisateur({ ...utilisateur, preferences })))
      // Sans effet visible : la prochaine ouverture réessaiera.
      .catch(() => undefined);
  }, [locale, utilisateur, dispatch]);

  return null;
}
