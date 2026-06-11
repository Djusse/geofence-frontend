/**
 * SuperAdmin platform API service.
 * Mock data is only used when NEXT_PUBLIC_USE_MOCKS=true.
 * Requirements: 11.1–11.7, 22.1–22.11
 */

import apiClient, { USE_MOCKS } from "./api-client";
import type {
  ComptePlateforme,
  CompteParticulier,
  AlerteSysteme,
  InscriptionRecente,
  StatistiquesGlobales,
  RequeteSuspensionCompte,
} from "@/types/admin";
import { PLANS_MOCK, activePlansStore, updatePlansStore } from "./subscriptions-service";
import type { PlanAbonnement } from "@/types/subscriptions";

// ---------------------------------------------------------------------------
// Mock data (USE_MOCKS only)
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

export const INSCRIPTIONS_RECENTES_MOCK: InscriptionRecente[] = [
  ...PLATEFORMES_MOCK.map((p) => ({
    id: p.id,
    type: "plateforme" as const,
    nom: p.nom,
    email: p.emailContact,
    plan: p.planNom,
    date: p.createdAt,
    statut: (p.estSuspendue ? "suspendu" : "actif") as "actif" | "suspendu",
  })),
  ...PARTICULIERS_MOCK.map((u) => ({
    id: u.id,
    type: "particulier" as const,
    nom: `${u.prenom} ${u.nom}`,
    email: u.email,
    plan: u.planNom,
    date: u.createdAt,
    statut: (u.estSuspendue ? "suspendu" : "actif") as "actif" | "suspendu",
  })),
]
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  .slice(0, 20);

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

export const STATS_PLATEFORME_MOCK: StatistiquesGlobales = {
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

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

const platformService = {
  async listerPlateformes(): Promise<ComptePlateforme[]> {
    if (USE_MOCKS) return [...orgsStore];
    const { data } = await apiClient.get<ComptePlateforme[]>("/admin/plateformes");
    return data;
  },

  async listerParticuliers(): Promise<CompteParticulier[]> {
    if (USE_MOCKS) return [...usersStore];
    const { data } = await apiClient.get<CompteParticulier[]>("/admin/particuliers");
    return data;
  },

  async suspendrePlateforme(
    id: string,
    requete: RequeteSuspensionCompte
  ): Promise<ComptePlateforme> {
    if (USE_MOCKS) {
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
    const { data } = await apiClient.post<ComptePlateforme>(
      `/admin/plateformes/${id}/suspendre`,
      requete
    );
    return data;
  },

  async reactiverPlateforme(id: string): Promise<ComptePlateforme> {
    if (USE_MOCKS) {
      orgsStore = orgsStore.map((o) =>
        o.id === id
          ? { ...o, estSuspendue: false, estActive: true, raisonSuspension: undefined }
          : o
      );
      const updated = orgsStore.find((o) => o.id === id);
      if (!updated) throw new Error("Plateforme introuvable");
      return updated;
    }
    const { data } = await apiClient.post<ComptePlateforme>(
      `/admin/plateformes/${id}/reactiver`
    );
    return data;
  },

  async suspendreParticulier(
    id: string,
    requete: RequeteSuspensionCompte
  ): Promise<CompteParticulier> {
    if (USE_MOCKS) {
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
    const { data } = await apiClient.post<CompteParticulier>(
      `/admin/particuliers/${id}/suspendre`,
      requete
    );
    return data;
  },

  async reactiverParticulier(id: string): Promise<CompteParticulier> {
    if (USE_MOCKS) {
      usersStore = usersStore.map((u) =>
        u.id === id
          ? { ...u, estSuspendue: false, estActive: true, raisonSuspension: undefined }
          : u
      );
      const updated = usersStore.find((u) => u.id === id);
      if (!updated) throw new Error("Utilisateur introuvable");
      return updated;
    }
    const { data } = await apiClient.post<CompteParticulier>(
      `/admin/particuliers/${id}/reactiver`
    );
    return data;
  },

  async listerAlertesSysteme(): Promise<AlerteSysteme[]> {
    if (USE_MOCKS) return [...ALERTES_SYSTEME_MOCK];
    const { data } = await apiClient.get<AlerteSysteme[]>("/admin/alertes-systeme");
    return data;
  },

  async obtenirStatistiquesPlateforme(): Promise<StatistiquesGlobales> {
    if (USE_MOCKS) return { ...STATS_PLATEFORME_MOCK };
    const { data } = await apiClient.get<StatistiquesGlobales>("/admin/statistiques");
    return data;
  },

  async listerInscriptionsRecentes(limite = 20): Promise<InscriptionRecente[]> {
    if (USE_MOCKS) return [...INSCRIPTIONS_RECENTES_MOCK];
    const { data } = await apiClient.get<InscriptionRecente[]>(
      "/admin/inscriptions-recentes",
      { params: { limite } }
    );
    return data;
  },

  async listerPlansAdmin(): Promise<PlanAbonnement[]> {
    if (USE_MOCKS) return [...activePlansStore];
    const { data } = await apiClient.get<PlanAbonnement[]>("/admin/plans");
    return data;
  },

  async creerPlan(
    payload: Omit<PlanAbonnement, "id" | "createdAt" | "updatedAt">
  ): Promise<PlanAbonnement> {
    if (USE_MOCKS) {
      const now = new Date().toISOString();
      const nouveau: PlanAbonnement = {
        ...payload,
        id: `plan-custom-${Date.now()}`,
        createdAt: now,
        updatedAt: now,
      };
      updatePlansStore([...activePlansStore, nouveau]);
      return nouveau;
    }
    const { data } = await apiClient.post<PlanAbonnement>("/admin/plans", payload);
    return data;
  },

  async modifierPlan(
    id: string,
    payload: Partial<Omit<PlanAbonnement, "id" | "createdAt" | "updatedAt">>
  ): Promise<PlanAbonnement> {
    if (USE_MOCKS) {
      const now = new Date().toISOString();
      updatePlansStore(
        activePlansStore.map((p) =>
          p.id === id ? { ...p, ...payload, updatedAt: now } : p
        )
      );
      const updated = activePlansStore.find((p) => p.id === id);
      if (!updated) throw new Error("Plan introuvable");
      return updated;
    }
    const { data } = await apiClient.put<PlanAbonnement>(`/admin/plans/${id}`, payload);
    return data;
  },

  async supprimerPlan(id: string): Promise<void> {
    if (USE_MOCKS) {
      updatePlansStore(activePlansStore.filter((p) => p.id !== id));
      return;
    }
    await apiClient.delete(`/admin/plans/${id}`);
  },
};

export default platformService;
