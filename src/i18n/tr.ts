/**
 * Traduction des textes écrits directement dans le code : le français sert de clé.
 *
 *   tr("Aucune mesure")            → « No measurement » en anglais
 *   tr("Il y a {0} min", minutes)  → les {n} sont remplacés par les arguments
 *
 * Chaque clé doit figurer dans `ui-en.ts` (vérifié par `tr.test.ts`). La langue active
 * est posée par `I18nProvider`, qui remonte l'arbre quand elle change.
 */
import type { Locale } from "@/i18n";
import { EN } from "./ui-en";

let active: Locale = "fr";

export function setActiveLocale(locale: Locale): void {
  active = locale;
}

export function getActiveLocale(): Locale {
  return active;
}

/** Locale au format `Intl`, pour les dates et les nombres. */
export function intlLocale(): string {
  return active === "en" ? "en-GB" : "fr-FR";
}

export function tr(french: string, ...args: unknown[]): string {
  const text = active === "en" ? (EN[french] ?? french) : french;
  if (args.length === 0) return text;
  return text.replace(/\{(\d+)\}/g, (_, index: string) => String(args[Number(index)] ?? ""));
}

/** Marque un texte à traduire plus tard (constante de module), sans le traduire. */
export const msg = (french: string): string => french;
