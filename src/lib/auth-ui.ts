/** Styles partagés des pages d'authentification (alignés sur le marketing) */

export const AUTH_RAINBOW_RING =
  "relative inline-flex items-center justify-center rounded-full p-[1.5px] bg-gradient-to-tr from-[#2fd5aa] via-[#fbbf24] to-[#f43f5e] shadow-[0_0_15px_rgba(47,213,170,0.15)] hover:shadow-[0_0_25px_rgba(244,63,94,0.25)] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none disabled:hover:scale-100";

export const AUTH_RAINBOW_INNER =
  "inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0d111d] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#161a27]";

export const AUTH_CARD =
  "w-full rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-200/40 sm:p-8";

export const AUTH_BRAND = {
  green: "#157a62",
  greenLight: "#1fa882",
  greenMint: "#2fd5aa",
} as const;
