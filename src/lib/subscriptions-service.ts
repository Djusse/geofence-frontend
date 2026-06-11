/**
 * Subscriptions API service.
 * Mock data is only used when NEXT_PUBLIC_USE_MOCKS=true.
 * Plans conformes à la spec description_complete.md section 3.
 *
 * Requirements: 8.1–8.8
 */

import apiClient, { USE_MOCKS } from "./api-client";
import type {
  Abonnement,
  PlanAbonnement,
  EntreeHistoriqueAbonnement,
  RequeteChangementPlan,
} from "@/types/subscriptions";
import {
  PeriodeFacturation,
  StatutAbonnement,
  TypePlan,
} from "@/types/subscriptions";

// ---------------------------------------------------------------------------
// Mock data (USE_MOCKS only)
// ---------------------------------------------------------------------------

export const PLANS_MOCK: PlanAbonnement[] = [
  // ── Particuliers ──────────────────────────────────────────────────────────

  {
    id: "plan-particulier-gratuit",
    nom: "Gratuit",
    description: "Commencez gratuitement avec 2 objets et 2 paramètres par objet.",
    prix: 0,
    devise: "EUR",
    periodeFacturation: PeriodeFacturation.MENSUEL,
    typePlan: TypePlan.PARTICULIER,
    limites: {
      maxObjets: 2,
      maxParametresParObjet: 2,
      maxAppareils: 2,
      retentionDonneeJours: 30,
      maxAlertesParJour: 20,
      limiteTauxApiParMinute: 30,
    },
    fonctionnalites: [
      "2 objets surveillés",
      "2 paramètres par objet",
      "Notifications par email",
      "Historique 30 jours",
    ],
    estActif: true,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "plan-particulier-standard",
    nom: "Standard",
    description: "Idéal pour un usage personnel avancé avec 10 objets.",
    prix: 9.99,
    devise: "EUR",
    periodeFacturation: PeriodeFacturation.MENSUEL,
    typePlan: TypePlan.PARTICULIER,
    limites: {
      maxObjets: 10,
      maxParametresParObjet: 5,
      maxAppareils: 10,
      retentionDonneeJours: 90,
      maxAlertesParJour: 200,
      limiteTauxApiParMinute: 120,
    },
    fonctionnalites: [
      "10 objets surveillés",
      "5 paramètres par objet",
      "Notifications par email",
      "Historique 90 jours",
      "Export CSV/JSON",
      "Support par email",
    ],
    estActif: true,
    estRecommande: true,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "plan-particulier-premium",
    nom: "Premium",
    description: "Objets et paramètres illimités pour une surveillance totale.",
    prix: 29.99,
    devise: "EUR",
    periodeFacturation: PeriodeFacturation.MENSUEL,
    typePlan: TypePlan.PARTICULIER,
    limites: {
      maxObjets: -1,           // -1 = illimité
      maxParametresParObjet: -1,
      maxAppareils: -1,
      retentionDonneeJours: -1,
      maxAlertesParJour: -1,
      limiteTauxApiParMinute: 600,
    },
    fonctionnalites: [
      "Objets illimités",
      "Paramètres illimités",
      "Notifications par email",
      "Historique illimité",
      "Export CSV/JSON",
      "Support prioritaire",
    ],
    estActif: true,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },

  // ── Plateformes ───────────────────────────────────────────────────────────

  {
    id: "plan-plateforme-gratuit",
    nom: "Gratuit",
    description: "Démarrez gratuitement avec 5 utilisateurs et 3 objets par utilisateur.",
    prix: 0,
    devise: "EUR",
    periodeFacturation: PeriodeFacturation.MENSUEL,
    typePlan: TypePlan.PLATEFORME,
    limites: {
      maxObjets: 3,
      maxParametresParObjet: 2,
      maxAppareils: 3,
      retentionDonneeJours: 30,
      maxAlertesParJour: 50,
      maxUtilisateurs: 5,
      limiteTauxApiParMinute: 60,
    },
    fonctionnalites: [
      "5 utilisateurs maximum",
      "3 objets par utilisateur",
      "2 paramètres par objet",
      "Webhook configuré",
      "Templates personnalisés",
      "Historique 30 jours",
    ],
    estActif: true,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "plan-plateforme-business",
    nom: "Business",
    description: "Pour les plateformes en croissance avec jusqu'à 50 utilisateurs.",
    prix: 49.99,
    devise: "EUR",
    periodeFacturation: PeriodeFacturation.MENSUEL,
    typePlan: TypePlan.PLATEFORME,
    limites: {
      maxObjets: 20,
      maxParametresParObjet: 10,
      maxAppareils: 20,
      retentionDonneeJours: 180,
      maxAlertesParJour: 2000,
      maxUtilisateurs: 50,
      limiteTauxApiParMinute: 600,
    },
    fonctionnalites: [
      "50 utilisateurs maximum",
      "20 objets par utilisateur",
      "10 paramètres par objet",
      "Webhook configuré",
      "Templates personnalisés",
      "Clés API plateforme",
      "Historique 180 jours",
      "Support par email",
    ],
    estActif: true,
    estRecommande: true,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "plan-plateforme-enterprise",
    nom: "Enterprise",
    description: "Utilisateurs, objets et paramètres illimités pour les grandes plateformes.",
    prix: 199.99,
    devise: "EUR",
    periodeFacturation: PeriodeFacturation.MENSUEL,
    typePlan: TypePlan.PLATEFORME,
    limites: {
      maxObjets: -1,
      maxParametresParObjet: -1,
      maxAppareils: -1,
      retentionDonneeJours: -1,
      maxAlertesParJour: -1,
      maxUtilisateurs: -1,
      limiteTauxApiParMinute: -1,
    },
    fonctionnalites: [
      "Utilisateurs illimités",
      "Objets illimités",
      "Paramètres illimités",
      "Webhook configuré",
      "Templates personnalisés",
      "Clés API plateforme",
      "Historique illimité",
      "Support prioritaire dédié",
      "SLA garanti",
    ],
    estActif: true,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
];

export const ABONNEMENT_MOCK: Abonnement = {
  id: "sub-demo-1",
  utilisateurId: "user-demo",
  planId: "plan-particulier-gratuit",
  statut: StatutAbonnement.ACTIF,
  debutPeriodeActuelle: "2026-05-01T00:00:00Z",
  finPeriodeActuelle: "2026-06-01T00:00:00Z",
  limites: PLANS_MOCK[0].limites,
  utilisation: {
    objets: 1,
    parametres: 2,
    appareils: 1,
    alertesAujourdhui: 3,
    appelsApiAujourdhui: 12,
  },
  createdAt: "2026-01-15T08:00:00Z",
  updatedAt: "2026-05-01T00:00:00Z",
  plan: PLANS_MOCK[0],
};

export const HISTORIQUE_MOCK: EntreeHistoriqueAbonnement[] = [
  {
    id: "hist-1",
    abonnementId: "sub-demo-1",
    ancienPlanId: "plan-particulier-gratuit",
    nouveauPlanId: "plan-particulier-standard",
    raisonChangement: "Mise à niveau vers Standard",
    changedAt: "2026-02-01T00:00:00Z",
  },
  {
    id: "hist-2",
    abonnementId: "sub-demo-1",
    ancienPlanId: "plan-particulier-standard",
    nouveauPlanId: "plan-particulier-gratuit",
    raisonChangement: "Retour au plan gratuit",
    changedAt: "2026-05-01T00:00:00Z",
  },
];

// ---------------------------------------------------------------------------
// Mutable Store for Mocks
// ---------------------------------------------------------------------------

export let activePlansStore = [...PLANS_MOCK];

export function updatePlansStore(newStore: PlanAbonnement[]) {
  activePlansStore = newStore;
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

const subscriptionsService = {
  async obtenirAbonnement(): Promise<Abonnement> {
    if (USE_MOCKS) return { ...ABONNEMENT_MOCK };
    const { data } = await apiClient.get<Abonnement>("/abonnement");
    return data;
  },

  async listerPlans(typePlan?: TypePlan): Promise<PlanAbonnement[]> {
    if (USE_MOCKS) {
      return typePlan
        ? activePlansStore.filter((p) => p.typePlan === typePlan)
        : [...activePlansStore];
    }
    const { data } = await apiClient.get<PlanAbonnement[]>("/plans", {
      params: typePlan ? { typePlan } : undefined,
    });
    return data;
  },

  async changerPlan(requete: RequeteChangementPlan): Promise<Abonnement> {
    if (USE_MOCKS) {
      const nouveauPlan = activePlansStore.find((p) => p.id === requete.nouveauPlanId);
      return {
        ...ABONNEMENT_MOCK,
        planId: requete.nouveauPlanId,
        limites: nouveauPlan?.limites ?? ABONNEMENT_MOCK.limites,
        plan: nouveauPlan,
        updatedAt: new Date().toISOString(),
      };
    }
    const { data } = await apiClient.post<Abonnement>(
      "/abonnement/changer-plan",
      requete
    );
    return data;
  },

  async obtenirHistorique(): Promise<EntreeHistoriqueAbonnement[]> {
    if (USE_MOCKS) return [...HISTORIQUE_MOCK];
    const { data } = await apiClient.get<EntreeHistoriqueAbonnement[]>(
      "/abonnement/historique"
    );
    return data;
  },
};

export default subscriptionsService;
