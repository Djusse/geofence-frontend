/**
 * Subscription limit enforcement utilities.
 * Requirements: 8.8, 16.6
 */

import type { Abonnement } from "@/types/subscriptions";

export type RessourceLimitee =
  | "objets"
  | "parametres"
  | "appareils"
  | "alertes"
  | "api";

export interface ResultatVerificationLimite {
  autorise: boolean;
  ressource: RessourceLimitee;
  utilise: number;
  maximum: number;
  message?: string;
}

function obtenirMaximum(
  abonnement: Abonnement,
  ressource: RessourceLimitee
): number {
  const { limites } = abonnement;
  switch (ressource) {
    case "objets":
      return limites.maxObjets;
    case "parametres":
      return limites.maxParametresParObjet;
    case "appareils":
      return limites.maxAppareils;
    case "alertes":
      return limites.maxAlertesParJour;
    case "api":
      return limites.limiteTauxApiParMinute;
    default:
      return 0;
  }
}

function obtenirUtilisation(
  abonnement: Abonnement,
  ressource: RessourceLimitee
): number {
  const { utilisation } = abonnement;
  switch (ressource) {
    case "objets":
      return utilisation.objets;
    case "parametres":
      return utilisation.parametres;
    case "appareils":
      return utilisation.appareils;
    case "alertes":
      return utilisation.alertesAujourdhui;
    case "api":
      return utilisation.appelsApiAujourdhui;
    default:
      return 0;
  }
}

const LABELS: Record<RessourceLimitee, string> = {
  objets: "objets surveillés",
  parametres: "paramètres par objet",
  appareils: "appareils",
  alertes: "alertes par jour",
  api: "appels API par minute",
};

/**
 * Vérifie la limite de paramètres **par objet** (distinct de l'utilisation globale).
 */
export function verifierLimiteParametresObjet(
  abonnement: Abonnement,
  nombreParametresObjet: number,
  increment = 1
): ResultatVerificationLimite {
  const maximum = abonnement.limites.maxParametresParObjet;

  if (maximum === -1) {
    return {
      autorise: true,
      ressource: "parametres",
      utilise: nombreParametresObjet,
      maximum,
    };
  }

  const autorise = nombreParametresObjet + increment <= maximum;
  return {
    autorise,
    ressource: "parametres",
    utilise: nombreParametresObjet,
    maximum,
    message: autorise
      ? undefined
      : `Vous avez atteint la limite de ${maximum} paramètres par objet de votre abonnement.`,
  };
}

/**
 * Message spec pour la limite d'objets (création_objet_configuration.md §2.1).
 */
export function messageLimiteObjets(maximum: number): string {
  return `Vous avez atteint la limite de ${maximum} objets de votre abonnement. Passez à l'offre supérieure pour en créer davantage.`;
}

/**
 * Vérifie si une action est autorisée selon les limites d'abonnement.
 */
export function verifierLimite(
  abonnement: Abonnement,
  ressource: RessourceLimitee,
  increment = 1
): ResultatVerificationLimite {
  const maximum = obtenirMaximum(abonnement, ressource);
  const utilise = obtenirUtilisation(abonnement, ressource);

  if (maximum === -1) {
    return { autorise: true, ressource, utilise, maximum };
  }

  const autorise = utilise + increment <= maximum;
  return {
    autorise,
    ressource,
    utilise,
    maximum,
    message: autorise
      ? undefined
      : ressource === "objets"
        ? messageLimiteObjets(maximum)
        : `Limite atteinte : ${utilise}/${maximum} ${LABELS[ressource]}. Mettez à niveau votre abonnement pour continuer.`,
  };
}

/**
 * Retourne le pourcentage d'utilisation (0–100) pour une ressource.
 */
export function pourcentageUtilisation(
  abonnement: Abonnement,
  ressource: RessourceLimitee
): number {
  const maximum = obtenirMaximum(abonnement, ressource);
  if (maximum === -1 || maximum === 0) return 0;
  const utilise = obtenirUtilisation(abonnement, ressource);
  return Math.min(100, Math.round((utilise / maximum) * 100));
}
