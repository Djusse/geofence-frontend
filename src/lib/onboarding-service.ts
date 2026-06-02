/**
 * Onboarding progress — persisted in localStorage per user.
 * Requirements: 20.1, 25.7, 25.10
 */

const STORAGE_PREFIX = "geofence_onboarding_";

export interface EtapeOnboarding {
  id: string;
  titre: string;
  description: string;
  /** CSS selector or data-onboarding attribute value */
  cible: string;
}

export const ETAPES_ONBOARDING_PARTICULIER: EtapeOnboarding[] = [
  {
    id: "dashboard",
    titre: "Tableau de bord",
    description:
      "Consultez vos KPIs, l'activité récente et un aperçu rapide de vos objets surveillés.",
    cible: "[data-onboarding='dashboard']",
  },
  {
    id: "objects",
    titre: "Vos objets",
    description:
      "Créez et gérez vos objets connectés, configurez leurs paramètres et consultez l'historique.",
    cible: "[data-onboarding='nav-objects']",
  },
  {
    id: "alerts",
    titre: "Centre d'alertes",
    description:
      "Visualisez et filtrez les alertes déclenchées par vos règles de surveillance.",
    cible: "[data-onboarding='nav-alerts']",
  },
  {
    id: "subscription",
    titre: "Abonnement",
    description:
      "Suivez votre utilisation par rapport aux limites de votre plan et changez de formule si besoin.",
    cible: "[data-onboarding='nav-subscription']",
  },
];

export interface ProgressionOnboarding {
  etapesCompletees: string[];
  termine: boolean;
  ignore: boolean;
}

function storageKey(userId: string): string {
  return `${STORAGE_PREFIX}${userId}`;
}

export function lireProgression(userId: string): ProgressionOnboarding {
  if (typeof window === "undefined") {
    return { etapesCompletees: [], termine: false, ignore: false };
  }
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return { etapesCompletees: [], termine: false, ignore: false };
    return JSON.parse(raw) as ProgressionOnboarding;
  } catch {
    return { etapesCompletees: [], termine: false, ignore: false };
  }
}

export function sauvegarderProgression(
  userId: string,
  progression: ProgressionOnboarding
): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(storageKey(userId), JSON.stringify(progression));
}

export function doitAfficherOnboarding(userId: string): boolean {
  const p = lireProgression(userId);
  return !p.termine && !p.ignore;
}

export function pourcentageCompletion(
  progression: ProgressionOnboarding,
  totalEtapes: number
): number {
  if (progression.termine) return 100;
  if (totalEtapes === 0) return 0;
  return Math.round((progression.etapesCompletees.length / totalEtapes) * 100);
}
