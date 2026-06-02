/**
 * Plateforme admin and SuperAdmin platform types.
 * Requirements: 10.1–10.7, 11.1–11.7, 22.1–22.11
 */

import type { ModeleObjet, Plateforme, ConfigurationWebhook } from "./objects";

// ---------------------------------------------------------------------------
// Plateforme API keys
// ---------------------------------------------------------------------------

export interface CleApiPlateforme {
  id: string;
  plateformeId: string;
  nom: string;
  /** Masked key for display, e.g. gf_abc1…xyz9 */
  clePartielle: string;
  /** Full key — only returned once on creation */
  cleComplete?: string;
  expireAt?: string;
  estActive: boolean;
  createdAt: string;
  revokedAt?: string;
}

// ---------------------------------------------------------------------------
// Webhook delivery
// ---------------------------------------------------------------------------

export type StatutLivraisonWebhook = "succes" | "echec" | "retry";

export interface LivraisonWebhook {
  id: string;
  plateformeId: string;
  statut: StatutLivraisonWebhook;
  codeHttp?: number;
  tentative: number;
  maxTentatives: number;
  deliveredAt: string;
  messageErreur?: string;
  payloadType?: string;
}

export interface ConfigurationWebhookEtendue extends ConfigurationWebhook {
  nombreTentativesMax: number;
  alerteEmailApresEchec: boolean;
}

// ---------------------------------------------------------------------------
// Plateforme statistics
// ---------------------------------------------------------------------------

export interface StatistiquesPlateforme {
  utilisateursActifs: number;
  objetsSurveilles: number;
  mesuresAujourdhui: number;
  alertesAujourdhui: number;
  appareilsActifs: number;
  appareilsInactifs: number;
  tendanceMesures7j: { date: string; volume: number }[];
  tendanceAlertes7j: { date: string; volume: number }[];
}

// ---------------------------------------------------------------------------
// Platform accounts (SuperAdmin)
// ---------------------------------------------------------------------------

export interface ComptePlateforme {
  id: string;
  nom: string;
  emailContact: string;
  planNom: string;
  estActive: boolean;
  estSuspendue: boolean;
  raisonSuspension?: string;
  nombreUtilisateurs: number;
  nombreObjets: number;
  createdAt: string;
}

export interface CompteParticulier {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  planNom: string;
  estActive: boolean;
  estSuspendue: boolean;
  raisonSuspension?: string;
  nombreObjets: number;
  createdAt: string;
}

export interface AlerteSysteme {
  id: string;
  type: "webhook_echec" | "appareil_inactif" | "erreur_api";
  message: string;
  cible: string;
  statut: "ouvert" | "resolu";
  createdAt: string;
}

export interface StatistiquesPlateforme {
  plateformesActives: number;
  particuliersActifs: number;
  objetsSurveilles: number;
  mesuresAujourdhui: number;
  alertesAujourdhui: number;
  comptesSuspendus: number;
  croissanceInscriptions30j: { date: string; plateformes: number; particuliers: number }[];
  volumeMesures30j: { date: string; volume: number }[];
  repartitionPlans: { plan: string; count: number }[];
}

export interface RequeteSuspensionCompte {
  raison: string;
  dureeJours?: number;
}

// Re-export for convenience
export type { ModeleObjet, Plateforme };
