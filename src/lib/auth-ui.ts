/** Styles partagés des pages d'authentification — charte marketing */

import { MARKETING, MARKETING_CTA, MARKETING_LINK } from "@/lib/marketing-theme";

export const GF_AUTH = "gf-auth";

export const AUTH_CTA = `${MARKETING_CTA} w-full`;

export const AUTH_LINK = MARKETING_LINK;

export const AUTH_CARD =
  "w-full rounded-2xl border border-[#eaeaec] bg-white p-6 shadow-xl shadow-[#061939]/8 sm:p-8";

export const AUTH_BRAND = {
  orange: MARKETING.orange,
  orangeHover: MARKETING.orangeHover,
  night: MARKETING.night,
  nightHover: MARKETING.nightHover,
  offWhite: MARKETING.offWhite,
} as const;

export const AUTH_ACCENT_TEXT = "text-[#f35704]";
export const AUTH_ACCENT_BG = "bg-[#f35704]/10";
export const AUTH_ACCENT_BORDER = "border-[#f35704]/25";
export const AUTH_ACCENT_RING = "focus-visible:ring-[#f35704]/40";

export const AUTH_SELECTED =
  "border-[#f35704] bg-[#f35704]/5 shadow-md shadow-[#f35704]/10";

export const AUTH_HOVER_BORDER = "hover:border-[#f35704]/40 hover:bg-[#fafafa]";

export const AUTH_STEP_ACTIVE =
  "bg-gradient-to-br from-[#f35704] to-[#061939] text-white shadow-sm";

export const AUTH_STEP_LINE = "bg-[#f35704]/50";

export const AUTH_PLAN_RECOMMENDED =
  "bg-gradient-to-r from-[#f35704] to-[#061939]";

/** @deprecated — utiliser AUTH_CTA */
export const AUTH_RAINBOW_RING = AUTH_CTA;
/** @deprecated — plus d'anneau interne */
export const AUTH_RAINBOW_INNER = "";
