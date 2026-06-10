/**
 * Subscription, plan, and usage limit types.
 * Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8
 */

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export enum StatutAbonnement {
  ACTIF = "actif",
  SUSPENDU = "suspendu",
  ANNULE = "annule",
}

export enum PeriodeFacturation {
  MENSUEL = "mensuel",
  ANNUEL = "annuel",
}

export enum TypePlan {
  PARTICULIER = "particulier",
  PLATEFORME = "plateforme",
}

/** Devises configurables par le SuperAdmin pour les plans. */
export enum DeviseAbonnement {
  EUR = "EUR",
  USD = "USD",
  FCFA = "FCFA",
}

// ---------------------------------------------------------------------------
// Limits and usage
// ---------------------------------------------------------------------------

export interface LimitesAbonnement {
  maxObjets: number;
  maxParametresParObjet: number;
  maxAppareils: number;
  retentionDonneeJours: number;
  maxAlertesParJour: number;
  /** Only applicable to plateforme plans. */
  maxUtilisateurs?: number;
  limiteTauxApiParMinute: number;
}

export interface UtilisationAbonnement {
  objets: number;
  parametres: number;
  appareils: number;
  alertesAujourdhui: number;
  appelsApiAujourdhui: number;
  /** Only applicable to plateforme plans. */
  utilisateurs?: number;
}

// ---------------------------------------------------------------------------
// Subscription plan
// ---------------------------------------------------------------------------

export interface PlanAbonnement {
  id: string;
  nom: string;
  description: string;
  prix: number;
  devise: string;
  periodeFacturation: PeriodeFacturation;
  typePlan: TypePlan;
  limites: LimitesAbonnement;
  fonctionnalites: string[];
  estActif: boolean;
  estRecommande?: boolean;
  createdAt: string;
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// Subscription
// ---------------------------------------------------------------------------

export interface Abonnement {
  id: string;
  /** Set for individual users. */
  utilisateurId?: string;
  /** Set for plateforme plans. */
  plateformeId?: string;
  planId: string;
  statut: StatutAbonnement;
  debutPeriodeActuelle: string;
  finPeriodeActuelle: string;
  limites: LimitesAbonnement;
  utilisation: UtilisationAbonnement;
  createdAt: string;
  updatedAt: string;

  // Optional populated relationships
  plan?: PlanAbonnement;
}

// ---------------------------------------------------------------------------
// Subscription history
// ---------------------------------------------------------------------------

export interface EntreeHistoriqueAbonnement {
  id: string;
  abonnementId: string;
  ancienPlanId: string;
  nouveauPlanId: string;
  raisonChangement?: string;
  changedAt: string;
}

// ---------------------------------------------------------------------------
// Plan change request
// ---------------------------------------------------------------------------

export interface RequeteChangementPlan {
  nouveauPlanId: string;
  /** If true, the change takes effect at the end of the current period. */
  effectifFinPeriode: boolean;
}
