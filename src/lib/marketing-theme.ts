/** Charte graphique landing / marketing Yeofencer */

export const GF_MARKETING = "gf-marketing";

export const MARKETING = {
  orange: "#f35704",
  orangeHover: "#e04e03",
  orangeLight: "#fde8dc",
  orangeMuted: "rgba(243, 87, 4, 0.12)",
  night: "#061939",
  nightHover: "#0a2854",
  nightLight: "#0d2a52",
  offWhite: "#eaeaec",
  white: "#ffffff",
  border: "#d4d4d8",
} as const;

/** Boutons CTA pleins — bleu nuit + bordure orange fine */
export const MARKETING_CTA =
  "inline-flex items-center justify-center gap-2 rounded-full border border-[#f35704] bg-[#061939] px-5 py-2 text-sm font-bold text-white transition-all hover:bg-[#0a2854] hover:border-[#f35704] hover:scale-[1.02] active:scale-[0.98] shadow-sm shadow-[#061939]/15";

export const MARKETING_CTA_LG =
  "w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#f35704] bg-[#061939] hover:bg-[#0a2854] hover:border-[#f35704] px-8 py-3 text-sm font-bold text-white transition-all duration-300 hover:scale-105 active:scale-95 shadow-md shadow-[#061939]/20 min-h-[48px]";

/** @deprecated alias — préférer MARKETING_CTA */
export const MARKETING_CTA_INNER = MARKETING_CTA;

/** @deprecated alias — préférer MARKETING_CTA_LG */
export const MARKETING_CTA_INNER_LG = MARKETING_CTA_LG;

export const MARKETING_BADGE =
  "border border-[#f35704]/20 bg-[#f35704]/10 text-[#f35704]";

export const MARKETING_ICON_ACCENT = "text-[#f35704]";

export const MARKETING_CHECK = "text-[#f35704]";

export const MARKETING_LINK =
  "text-sm font-semibold text-[#f35704] transition-colors hover:text-[#e04e03]";
