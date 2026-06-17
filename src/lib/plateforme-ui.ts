/** Thème espace plateforme / superadmin — aligné sur la charte marketing */

import { MARKETING, MARKETING_CTA, MARKETING_CTA_LG } from "@/lib/marketing-theme";

export const GF_APP_PLATEFORME = "gf-app-plateforme";

export const PLATEFORME_BRAND = {
  orange: MARKETING.orange,
  orangeHover: MARKETING.orangeHover,
  orangeMuted: MARKETING.orangeMuted,
  night: MARKETING.night,
  nightHover: MARKETING.nightHover,
  offWhite: MARKETING.offWhite,
  white: MARKETING.white,
} as const;

/** CTA principal plateforme — identique au CTA marketing */
export const PLATEFORME_RAINBOW_RING = MARKETING_CTA;

/** @deprecated — fusionné dans PLATEFORME_RAINBOW_RING */
export const PLATEFORME_RAINBOW_INNER =
  "inline-flex items-center justify-center gap-2 text-sm font-bold text-white";

export const PLATEFORME_RAINBOW_RING_LG = MARKETING_CTA_LG;

export const PLATEFORME_CARD =
  "rounded-2xl border border-[#eaeaec] bg-white shadow-sm shadow-[#061939]/10";

/** Palette graphiques Recharts — différentes nuances de bleu nuit */
export const PLATEFORME_CHART = {
  volume: { start: "#1e3a5f", end: "#061939", active: "#0a2854" },
  alertes: { start: "#4a5f7a", end: "#1e3a5f", active: "#2d4d7a" },
  line: "#061939",
  lineDot: "#1e3a5f",
  grid: "#eaeaec",
  axis: "#4a5f7a",
  cursor: "rgba(6, 25, 57, 0.08)",
  cursorAlert: "rgba(74, 95, 122, 0.1)",
} as const;
