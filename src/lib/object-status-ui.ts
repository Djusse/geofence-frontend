/** Styles statut objet — mode neutre (particulier) */

import type { Locale } from "@/i18n";
import { getAppContent } from "@/i18n/app";

export const OBJECT_STATUS_DOT = {
  active: "bg-[#f35704]",
  warning: "bg-slate-400",
  inactive: "bg-slate-300",
} as const;

export type ObjectStatusKey = keyof typeof OBJECT_STATUS_DOT;

/** @deprecated Use getObjectStatusLabel(locale, status) for i18n */
export const OBJECT_STATUS_LABEL = {
  active: "Actif",
  warning: "Alerte",
  inactive: "Inactif",
} as const;

export function getObjectStatusLabel(
  locale: Locale,
  status: ObjectStatusKey
): string {
  return getAppContent(locale).status.object[status];
}
