"use client";

/**
 * Titre de l'onglet dans la langue choisie. Les métadonnées Next sont rendues côté serveur, qui
 * ignore la préférence (gardée dans le navigateur) : on traduit le titre après coup.
 */
import { useEffect } from "react";
import { useI18n } from "@/contexts/I18nProvider";
import { msg } from "@/i18n/tr";
import { EN } from "@/i18n/ui-en";

/** Chaque morceau de titre défini dans les `metadata` des pages. */
const TITLES = [
  msg("Alertes"),
  msg("Fonctionnalités"),
  msg("Politique de confidentialité"),
  msg("Documentation API"),
  msg("Tarifs"),
  msg("Conditions générales d'utilisation"),
  msg("Réinitialisation du mot de passe"),
  msg("Vérification e-mail"),
  msg("Connexion"),
  msg("Créer un compte"),
  msg("Plateforme de monitoring intelligent"),
];

export function translateTitle(title: string, locale: "fr" | "en"): string {
  return title
    .split(/( \| | — )/)
    .map((part) => {
      const french = TITLES.find((t) => part === t || part === EN[t]);
      if (!french) return part;
      return locale === "en" ? (EN[french] ?? french) : french;
    })
    .join("");
}

export function LocalizedTitle() {
  const { locale } = useI18n();

  useEffect(() => {
    const apply = () => {
      const next = translateTitle(document.title, locale);
      if (next !== document.title) document.title = next;
    };
    apply();
    // Next réécrit <title> à chaque navigation : on repasse derrière lui.
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
  }, [locale]);

  return null;
}
