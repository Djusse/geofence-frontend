import { fr } from "./locales/fr";
import type { Messages } from "./locales/fr";

export type { Messages };
import { en } from "./locales/en";

export type Locale = "fr" | "en";

export const LOCALES: Locale[] = ["fr", "en"];

export const LOCALE_LABELS: Record<Locale, string> = {
  fr: "Français",
  en: "English",
};

const dictionaries: Record<Locale, Messages> = { fr, en };

export function getMessages(locale: Locale): Messages {
  return dictionaries[locale] ?? fr;
}

export function isRtl(_locale: Locale): boolean {
  return false;
}

export function isValidLocale(value: string | null | undefined): value is Locale {
  return value === "fr" || value === "en";
}

export function detectBrowserLocale(): Locale {
  if (typeof navigator === "undefined") return "fr";
  const lang = navigator.language.toLowerCase();
  if (lang.startsWith("en")) return "en";
  return "fr";
}

export const LOCALE_STORAGE_KEY = "geofence_locale";
