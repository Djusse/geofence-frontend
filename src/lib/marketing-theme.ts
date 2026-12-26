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

/** Bouton courant : bleu nuit. L'orange reste un détail (icônes, coches, liserés). */
export const MARKETING_CTA =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#061939] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0d2a52] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f35704]";

/** Seul bouton orange, réservé à l'action en haut de page. Texte bleu nuit : contraste 5:1. */
export const MARKETING_CTA_LG =
  "w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#f35704] px-7 py-3 text-base font-semibold text-[#061939] transition-colors hover:bg-[#ff7a33] min-h-[52px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#061939]";

export const MARKETING_CTA_OUTLINE_LG =
  "w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#d4d4d8] bg-white px-7 py-3 text-base font-semibold text-[#061939] transition-colors hover:border-[#061939] min-h-[52px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f35704]";

/** @deprecated alias — préférer MARKETING_CTA */
export const MARKETING_CTA_INNER = MARKETING_CTA;

/** @deprecated alias — préférer MARKETING_CTA_LG */
export const MARKETING_CTA_INNER_LG = MARKETING_CTA_LG;

export const MARKETING_BADGE =
  "border border-[#f35704]/20 bg-[#f35704]/10 text-[#f35704]";

export const MARKETING_ICON_ACCENT = "text-[#f35704]";

export const MARKETING_CHECK = "text-[#f35704]";

export const MARKETING_LINK =
  "text-[15px] font-semibold text-[#c24403] underline-offset-4 transition-colors hover:underline";
