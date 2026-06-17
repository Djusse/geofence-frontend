/**
 * Onboarding progress — persisted in localStorage per user.
 * Requirements: 20.1, 25.7, 25.10
 */

const STORAGE_PREFIX = "geofence_onboarding_";

export interface EtapeOnboardingDef {
  id: string;
  cible: string;
}

export interface EtapeOnboarding extends EtapeOnboardingDef {
  titre: string;
  description: string;
}

export const ETAPES_ONBOARDING_PARTICULIER: EtapeOnboardingDef[] = [
  { id: "dashboard",    cible: "[data-onboarding='nav-dashboard']" },
  { id: "objects",      cible: "[data-onboarding='nav-objects']" },
  { id: "alerts",       cible: "[data-onboarding='nav-alerts']" },
  { id: "rapports",     cible: "[data-onboarding='nav-rapports']" },
  { id: "subscription", cible: "[data-onboarding='nav-subscription']" },
  { id: "profil",       cible: "[data-onboarding='nav-profil']" },
];

export const ETAPES_ONBOARDING_PLATEFORME: EtapeOnboardingDef[] = [
  { id: "dashboard",    cible: "[data-onboarding='nav-dashboard']" },
  { id: "templates",    cible: "[data-onboarding='nav-templates']" },
  { id: "api-keys",     cible: "[data-onboarding='nav-api-keys']" },
  { id: "webhook",      cible: "[data-onboarding='nav-webhook']" },
  { id: "stats",        cible: "[data-onboarding='nav-stats']" },
  { id: "rapports",     cible: "[data-onboarding='nav-rapports']" },
  { id: "subscription", cible: "[data-onboarding='nav-subscription']" },
];

export const ETAPES_ONBOARDING_SUPERADMIN: EtapeOnboardingDef[] = [
  { id: "dashboard",       cible: "[data-onboarding='nav-dashboard']" },
  { id: "plateformes",     cible: "[data-onboarding='nav-plateformes']" },
  { id: "particuliers",    cible: "[data-onboarding='nav-particuliers']" },
  { id: "abonnements",     cible: "[data-onboarding='nav-abonnements']" },
  { id: "chiffre-affaires",cible: "[data-onboarding='nav-chiffre-affaires']" },
  { id: "stats",           cible: "[data-onboarding='nav-stats']" },
  { id: "rapports",        cible: "[data-onboarding='nav-rapports']" },
  { id: "parametres",      cible: "[data-onboarding='nav-parametres']" },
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
