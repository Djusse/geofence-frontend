/**
 * Locale-aware formatting — Requirements 15.3, 15.4, 15.5
 */

import type { Locale } from "@/i18n";

const LOCALE_MAP: Record<Locale, string> = {
  fr: "fr-FR",
  en: "en-US",
  ar: "ar-SA",
};

export function toIntlLocale(locale: Locale): string {
  return LOCALE_MAP[locale] ?? "fr-FR";
}

export function formatDate(
  value: string | Date,
  locale: Locale,
  options?: Intl.DateTimeFormatOptions
): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat(toIntlLocale(locale), {
    dateStyle: "medium",
    timeStyle: "short",
    ...options,
  }).format(d);
}

export function formatDateShort(value: string | Date, locale: Locale): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat(toIntlLocale(locale), {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatNumber(
  value: number,
  locale: Locale,
  options?: Intl.NumberFormatOptions
): string {
  return new Intl.NumberFormat(toIntlLocale(locale), options).format(value);
}

export function formatPercent(value: number, locale: Locale): string {
  return new Intl.NumberFormat(toIntlLocale(locale), {
    style: "percent",
    maximumFractionDigits: 1,
  }).format(value / 100);
}

/** Convertit une valeur selon l'unité préférée (ex. m → km pour distances) */
export function formatMeasurement(
  value: number,
  unit: string,
  locale: Locale,
  options?: { convertDistance?: boolean }
): string {
  if (options?.convertDistance && unit === "m" && value >= 1000) {
    const km = value / 1000;
    return `${formatNumber(km, locale, { maximumFractionDigits: 2 })} km`;
  }
  return `${formatNumber(value, locale, { maximumFractionDigits: 2 })} ${unit}`;
}

export function formatRelativeTime(
  value: string | Date,
  locale: Locale
): string {
  const d = typeof value === "string" ? new Date(value) : value;
  const diffMs = Date.now() - d.getTime();
  const diffSec = Math.round(diffMs / 1000);

  const rtf = new Intl.RelativeTimeFormat(toIntlLocale(locale), {
    numeric: "auto",
  });

  if (Math.abs(diffSec) < 60) return rtf.format(-diffSec, "second");
  const diffMin = Math.round(diffSec / 60);
  if (Math.abs(diffMin) < 60) return rtf.format(-diffMin, "minute");
  const diffHour = Math.round(diffMin / 60);
  if (Math.abs(diffHour) < 24) return rtf.format(-diffHour, "hour");
  const diffDay = Math.round(diffHour / 24);
  return rtf.format(-diffDay, "day");
}
