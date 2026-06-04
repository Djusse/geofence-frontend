/** Styles statut objet — mode neutre (particulier) */

export const OBJECT_STATUS_DOT = {
  active: "bg-[#157a62]",
  warning: "bg-slate-400",
  inactive: "bg-slate-300",
} as const;

export const OBJECT_STATUS_LABEL = {
  active: "Actif",
  warning: "Alerte",
  inactive: "Inactif",
} as const;

export type ObjectStatusKey = keyof typeof OBJECT_STATUS_DOT;
