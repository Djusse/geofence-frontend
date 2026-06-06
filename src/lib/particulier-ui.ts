/** Thème espace particulier — aligné sur la nouvelle charte marketing */

import { MARKETING, MARKETING_CTA, MARKETING_CTA_LG } from "@/lib/marketing-theme";

export const GF_APP_PARTICULIER = "gf-app-particulier";

export const PARTICULIER_BRAND = {
  orange: MARKETING.orange,
  orangeHover: MARKETING.orangeHover,
  orangeMuted: MARKETING.orangeMuted,
  night: MARKETING.night,
  nightHover: MARKETING.nightHover,
  offWhite: MARKETING.offWhite,
  white: MARKETING.white,
} as const;

/** CTA principal espace particulier — identique au CTA marketing */
export const PARTICULIER_RAINBOW_RING = MARKETING_CTA;

/**
 * Conservé pour rétrocompatibilité avec les composants existants qui
 * imbriquent un span "inner". Ces classes appliquent un fond transparent
 * pour ne pas écraser le style du wrapper.
 */
export const PARTICULIER_RAINBOW_INNER =
  "inline-flex items-center justify-center gap-2 text-sm font-bold text-white";

/** Variante large — pour la home / hero du dashboard */
export const PARTICULIER_RAINBOW_RING_LG = MARKETING_CTA_LG;

export const PARTICULIER_CARD =
  "rounded-2xl border border-[#eaeaec] bg-white shadow-sm shadow-[#061939]/10";
