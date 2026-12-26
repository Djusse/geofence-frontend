/**
 * Locale-aware formatting — Requirements 15.3, 15.4, 15.5
 */

import type { Locale } from "@/i18n";

const LOCALE_MAP: Record<Locale, string> = {
  fr: "fr-FR",
  en: "en-US",
};

export function toIntlLocale(locale: Locale): string {
  return LOCALE_MAP[locale] ?? "fr-FR";
}
