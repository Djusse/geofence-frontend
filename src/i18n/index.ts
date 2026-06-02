import { fr } from "./locales/fr";
import type { Messages } from "./locales/fr";

export type { Messages };
import { en } from "./locales/en";
import { ar } from "./locales/ar";

export type Locale = "fr" | "en" | "ar";

export const LOCALES: Locale[] = ["fr", "en", "ar"];

export const LOCALE_LABELS: Record<Locale, string> = {
  fr: "Français",
  en: "English",
  ar: "العربية",
};

export const RTL_LOCALES: Locale[] = ["ar"];

const dictionaries: Record<Locale, Messages> = { fr, en, ar };

export function getMessages(locale: Locale): Messages {
  return dictionaries[locale] ?? fr;
}

export function isRtl(locale: Locale): boolean {
  return RTL_LOCALES.includes(locale);
}

export function detectBrowserLocale(): Locale {
  if (typeof navigator === "undefined") return "fr";
  const lang = navigator.language.toLowerCase();
  if (lang.startsWith("ar")) return "ar";
  if (lang.startsWith("en")) return "en";
  return "fr";
}

export const LOCALE_STORAGE_KEY = "geofence_locale";
