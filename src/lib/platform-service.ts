/**
 * SuperAdmin platform API service with mock fallback.
 * Requirements: 11.1–11.7, 22.1–22.11
 */

import apiClient from "./api-client";
import type {
  ComptePlateforme,
  CompteParticulier,
  AlerteSysteme,
  StatistiquesPlateforme,
  RequeteSuspensionCompte,
} from "@/types/admin";
import { PLANS_MOCK } from "./subscriptions-service";
import type { PlanAbonnement } from "@/types/subscriptions";

// ---------------------------------------------------------------------------
// Mock data
// ---------------------------------------------------------------------------

export const PLATEFORMES_MOCK: ComptePlateforme[] = [
  {
    id: "org-1",
    nom: "AgriTech Solutions",
    emailContact: "admin@agritech.fr",
    planNom: "Entreprise",
    estActive: true,
    estSuspendue: false,
    nombreUtilisateurs: 24,
    nombreObjets: 142,
    createdAt: "2024-06-01T08:00:00Z",
  },
  {
    id: "org-2",
    nom: "LogiTrans Europe",
    emailContact: "it@logitrans.eu",
    planNom: "Entreprise",
    estActive: true,
    estSuspendue: false,
    nombreUtilisateurs: 56,
    nombreObjets: 380,
    createdAt: "2023-11-15T00:00:00Z",
  },
  {
    id: "org-3",
    nom: "GreenHouse Co",
    emailContact: "ops@greenhouse.co",
    planNom: "Pro",
    estActive: false,
    estSuspendue: true,
    raisonSuspension: "Impayé — 2 relances",
    nombreUtilisateurs: 8,
    nombreObjets: 45,
    createdAt: "2025-02-01T00:00:00Z",
  },
];

export const PARTICULIERS_MOCK: CompteParticulier[] = [
  {
    id: "user-101",
    prenom: "Marie",
    nom: "Dupont",
    email: "marie.dupont@email.fr",
    planNom: "Starter",
    estActive: true,
    estSuspendue: false,
    nombreObjets: 3,
    createdAt: "2025-08-12T00:00:00Z",
  },
  {
    id: "user-102",
    prenom: "Jean",
    nom: "Martin",
    email: "jean.martin@email.fr",
    planNom: "Pro",
    estActive: true,
    estSuspendue: false,
    nombreObjets: 12,
    createdAt: "2024-03-20T00:00:00Z",
  },
  {
    id: "user-103",
    prenom: "Alex",
    nom: "Bernard",
    email: "alex.b@email.fr",
    planNom: "Starter",
    estActive: false,
    estSuspendue: true,
    raisonSuspension: "Violation des CGU",
    nombreObjets: 1,
    createdAt: "2026-01-05T00:00:00Z",
  },
];

export const ALERTES_SYSTEME_MOCK: AlerteSysteme[] = [
  {
    id: "sys-1",
    type: "webhook_echec",
    message: "Webhook GreenHouse Co — 2 tentatives échouées",
    cible: "org-3",
    statut: "ouvert",
    createdAt: new Date(Date.now() - 3600_000).toISOString(),
  },
  {
    id: "sys-2",
    type: "appareil_inactif",
    message: "12 appareils inactifs > 48h sur la plateforme",
    cible: "plateforme",
    statut: "ouvert",
    createdAt: new Date(Date.now() - 7200_000).toISOString(),
  },
  {
    id: "sys-3",
    type: "erreur_api",
    message: "Pic d'erreurs 5xx sur /mesures (résolu)",
    cible: "api",
    statut: "resolu",
    createdAt: new Date(Date.now() - 86400_000).toISOString(),
  },
];

export const STATS_PLATEFORME_MOCK: StatistiquesPlateforme = {
  plateformesActives: 38,
  particuliersActifs: 1204,
  objetsSurveilles: 8431,
  mesuresAujourdhui: 284920,
  alertesAujourdhui: 347,
  comptesSuspendus: 5,
  croissanceInscriptions30j: Array.from({ length: 30 }, (_, i) => ({
    date: new Date(Date.now() - (29 - i) * 86400_000).toISOString().slice(0, 10),
    plateformes: Math.floor(Math.random() * 3),
    particuliers: 2 + Math.floor(Math.random() * 8),
  })),
  volumeMesures30j: Array.from({ length: 30 }, (_, i) => ({
    date: new Date(Date.now() - (29 - i) * 86400_000).toISOString().slice(0, 10),
    volume: 200000 + Math.floor(Math.random() * 100000),
  })),
  repartitionPlans: [
    { plan: "Starter", count: 680 },
    { plan: "Pro", count: 420 },
    { plan: "Entreprise", count: 38 },
  ],
};

let orgsStore = [...PLATEFORMES_MOCK];
let usersStore = [...PARTICULIERS_MOCK];
let plansStore = [...PLANS_MOCK];

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

const platformService = {
  async listerPlateformes(): Promise<ComptePlateforme[]> {
    try {
      const { data } = await apiClient.get<ComptePlateforme[]>("/admin/plateformes");
      return data;
    } catch {
      return [...orgsStore];
    }
  },

  async listerParticuliers(): Promise<CompteParticulier[]> {
    try {
      const { data } = await apiClient.get<CompteParticulier[]>("/admin/particuliers");
      return data;
    } catch {
      return [...usersStore];
    }
  },

  async suspendrePlateforme(
    id: string,
    requete: RequeteSuspensionCompte
  ): Promise<ComptePlateforme> {
    try {
      const { data } = await apiClient.post<ComptePlateforme>(
        `/admin/plateformes/${id}/suspendre`,
        requete
      );
      return data;
    } catch {
      orgsStore = orgsStore.map((o) =>
        o.id === id
          ? {
              ...o,
              estSuspendue: true,
              estActive: false,
              raisonSuspension: requete.raison,
            }
          : o
      );
      const updated = orgsStore.find((o) => o.id === id);
      if (!updated) throw new Error("Plateforme introuvable");
      return updated;
    }
  },

  async reactiverPlateforme(id: string): Promise<ComptePlateforme> {
    try {
      const { data } = await apiClient.post<ComptePlateforme>(
        `/admin/plateformes/${id}/reactiver`
      );
      return data;
    } catch {
      orgsStore = orgsStore.map((o) =>
        o.id === id
          ? { ...o, estSuspendue: false, estActive: true, raisonSuspension: undefined }
          : o
      );
      const updated = orgsStore.find((o) => o.id === id);
      if (!updated) throw new Error("Plateforme introuvable");
      return updated;
    }
  },

  async suspendreParticulier(
    id: string,
    requete: RequeteSuspensionCompte
  ): Promise<CompteParticulier> {
    try {
      const { data } = await apiClient.post<CompteParticulier>(
        `/admin/particuliers/${id}/suspendre`,
        requete
      );
      return data;
    } catch {
      usersStore = usersStore.map((u) =>
        u.id === id
          ? {
              ...u,
              estSuspendue: true,
              estActive: false,
              raisonSuspension: requete.raison,
            }
          : u
      );
      const updated = usersStore.find((u) => u.id === id);
      if (!updated) throw new Error("Utilisateur introuvable");
      return updated;
    }
  },

  async reactiverParticulier(id: string): Promise<CompteParticulier> {
    try {
      const { data } = await apiClient.post<CompteParticulier>(
        `/admin/particuliers/${id}/reactiver`
      );
      return data;
    } catch {
      usersStore = usersStore.map((u) =>
        u.id === id
          ? { ...u, estSuspendue: false, estActive: true, raisonSuspension: undefined }
          : u
      );
      const updated = usersStore.find((u) => u.id === id);
      if (!updated) throw new Error("Utilisateur introuvable");
      return updated;
    }
  },

  async listerAlertesSysteme(): Promise<AlerteSysteme[]> {
    try {
      const { data } = await apiClient.get<AlerteSysteme[]>("/admin/alertes-systeme");
      return data;
    } catch {
      return [...ALERTES_SYSTEME_MOCK];
    }
  },

  async obtenirStatistiquesPlateforme(): Promise<StatistiquesPlateforme> {
    try {
      const { data } = await apiClient.get<StatistiquesPlateforme>(
        "/admin/statistiques"
      );
      return data;
    } catch {
      return { ...STATS_PLATEFORME_MOCK };
    }
  },

  async listerPlansAdmin(): Promise<PlanAbonnement[]> {
    try {
      const { data } = await apiClient.get<PlanAbonnement[]>("/admin/plans");
      return data;
    } catch {
      return [...plansStore];
    }
  },

  async creerPlan(payload: Omit<PlanAbonnement, "id" | "createdAt" | "updatedAt">): Promise<PlanAbonnement> {
    try {
      const { data } = await apiClient.post<PlanAbonnement>("/admin/plans", payload);
      return data;
    } catch {
      const now = new Date().toISOString();
      const nouveau: PlanAbonnement = {
        ...payload,
        id: `plan-custom-${Date.now()}`,
        createdAt: now,
        updatedAt: now,
      };
      plansStore = [...plansStore, nouveau];
      return nouveau;
    }
  },

  async modifierPlan(id: string, payload: Partial<Omit<PlanAbonnement, "id" | "createdAt" | "updatedAt">>): Promise<PlanAbonnement> {
    try {
      const { data } = await apiClient.put<PlanAbonnement>(`/admin/plans/${id}`, payload);
      return data;
    } catch {
      const now = new Date().toISOString();
      plansStore = plansStore.map((p) =>
        p.id === id ? { ...p, ...payload, updatedAt: now } : p
      );
      const updated = plansStore.find((p) => p.id === id);
      if (!updated) throw new Error("Plan introuvable");
      return updated;
    }
  },

  async supprimerPlan(id: string): Promise<void> {
    try {
      await apiClient.delete(`/admin/plans/${id}`);
    } catch {
      // best-effort: remove locally
    }
    plansStore = plansStore.filter((p) => p.id !== id);
  },
};

export default platformService;
