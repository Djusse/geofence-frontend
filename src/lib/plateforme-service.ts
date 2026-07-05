/**
 * Plateforme admin API service.
 * Mock data is only used when NEXT_PUBLIC_USE_MOCKS=true.
 * Requirements: 10.1–10.7, 23.1–23.9
 */

import apiClient, { USE_MOCKS } from "./api-client";
import type { ModeleObjet, Plateforme } from "@/types/objects";
import { TypeParametre } from "@/types/objects";
import type {
  AppareilInactif,
  CleApiPlateforme,
  LivraisonWebhook,
  ConfigurationWebhookEtendue,
  StatistiquesOrganisation,
} from "@/types/admin";

// ---------------------------------------------------------------------------
// Mock data (USE_MOCKS only)
// ---------------------------------------------------------------------------

export const PLATEFORME_MOCK: Plateforme = {
  id: "org-demo-1",
  nom: "AgriTech Solutions",
  description: "Surveillance agricole et logistique",
  emailContact: "admin@agritech-demo.fr",
  planAbonnementId: "plan-entreprise",
  estActive: true,
  createdAt: "2024-06-01T08:00:00Z",
  updatedAt: "2026-01-15T10:00:00Z",
};

export const TEMPLATES_MOCK: ModeleObjet[] = [
  {
    id: "tpl-1",
    plateformeId: "org-demo-1",
    nom: "Véhicule de flotte",
    description: "Camions et utilitaires avec GPS et température",
    typesParametres: [
      {
        nom: "Position",
        type: TypeParametre.GEOSPATIAL,
        obligatoire: true,
        capteurMobileId: "gps_position",
      },
      { nom: "Température cargo", type: TypeParametre.NUMERIQUE, obligatoire: true, unite: "°C" },
      {
        nom: "Statut moteur",
        type: TypeParametre.CHAINE,
        obligatoire: false,
        valeursAutorisees: ["ON", "OFF"],
      },
    ],
    createdAt: "2024-08-01T00:00:00Z",
    updatedAt: "2025-03-10T00:00:00Z",
  },
  {
    id: "tpl-2",
    plateformeId: "org-demo-1",
    nom: "Serre connectée",
    description: "Capteurs humidité et température en serre",
    typesParametres: [
      { nom: "Humidité sol", type: TypeParametre.NUMERIQUE, obligatoire: true, unite: "%" },
      { nom: "Température air", type: TypeParametre.NUMERIQUE, obligatoire: true, unite: "°C" },
    ],
    createdAt: "2024-09-15T00:00:00Z",
    updatedAt: "2024-09-15T00:00:00Z",
  },
];

let templatesStore = [...TEMPLATES_MOCK];

export const WEBHOOK_MOCK: ConfigurationWebhookEtendue = {
  id: "wh-1",
  plateformeId: "org-demo-1",
  url: "https://hooks.agritech-demo.fr/geofence/alerts",
  secret: "whsec_demo_••••••••",
  estActive: true,
  dernierTestAt: "2026-05-25T14:30:00Z",
  dernierTestReussi: true,
  nombreTentativesMax: 2,
  alerteEmailApresEchec: true,
  createdAt: "2024-08-01T00:00:00Z",
  updatedAt: "2026-05-20T00:00:00Z",
};

export const LIVRAISONS_WEBHOOK_MOCK: LivraisonWebhook[] = [
  {
    id: "liv-1",
    plateformeId: "org-demo-1",
    statut: "succes",
    codeHttp: 200,
    tentative: 1,
    maxTentatives: 2,
    deliveredAt: new Date(Date.now() - 3600_000).toISOString(),
    payloadType: "alerte",
  },
  {
    id: "liv-2",
    plateformeId: "org-demo-1",
    statut: "echec",
    codeHttp: 503,
    tentative: 2,
    maxTentatives: 2,
    deliveredAt: new Date(Date.now() - 7200_000).toISOString(),
    messageErreur: "Service unavailable",
    payloadType: "alerte",
  },
  {
    id: "liv-3",
    plateformeId: "org-demo-1",
    statut: "retry",
    tentative: 1,
    maxTentatives: 2,
    deliveredAt: new Date(Date.now() - 1800_000).toISOString(),
    messageErreur: "Timeout",
    payloadType: "alerte",
  },
];

export const CLES_API_ORG_MOCK: CleApiPlateforme[] = [
  {
    id: "key-org-1",
    plateformeId: "org-demo-1",
    nom: "Intégration ERP",
    clePartielle: "gf_org_a1b2…x9y0",
    estActive: true,
    createdAt: "2025-01-10T00:00:00Z",
  },
  {
    id: "key-org-2",
    plateformeId: "org-demo-1",
    nom: "Script backup",
    clePartielle: "gf_org_m3n4…p5q6",
    estActive: false,
    createdAt: "2024-11-01T00:00:00Z",
    revokedAt: "2025-06-01T00:00:00Z",
  },
];

let clesApiStore = [...CLES_API_ORG_MOCK];

export const APPAREILS_INACTIFS_MOCK: AppareilInactif[] = [
  {
    id: "dev-inact-1",
    nom: "Sonde B2",
    objetId: "obj-3",
    objetNom: "Serre Sud",
    utilisateurId: "user-12",
    derniereMesureAt: new Date(Date.now() - 72 * 3600_000).toISOString(),
    inactifDepuis: new Date(Date.now() - 72 * 3600_000).toISOString(),
  },
  {
    id: "dev-inact-2",
    nom: "GPS Flotte #7",
    objetId: "obj-7",
    objetNom: "Camion Nord",
    utilisateurId: "user-8",
    derniereMesureAt: new Date(Date.now() - 26 * 3600_000).toISOString(),
    inactifDepuis: new Date(Date.now() - 26 * 3600_000).toISOString(),
  },
  {
    id: "dev-inact-3",
    nom: "Capteur temp.",
    objetId: "obj-12",
    objetNom: "Entrepôt Est",
    utilisateurId: "user-3",
    inactifDepuis: new Date(Date.now() - 120 * 3600_000).toISOString(),
  },
];

export const STATS_ORG_MOCK: StatistiquesOrganisation = {
  utilisateursActifs: 24,
  objetsSurveilles: 142,
  mesuresAujourdhui: 12847,
  alertesAujourdhui: 18,
  appareilsActifs: 118,
  appareilsInactifs: 7,
  tendanceMesures7j: Array.from({ length: 7 }, (_, i) => ({
    date: new Date(Date.now() - (6 - i) * 86400_000).toISOString().slice(0, 10),
    volume: 9000 + Math.floor(Math.random() * 5000),
  })),
  tendanceAlertes7j: Array.from({ length: 7 }, (_, i) => ({
    date: new Date(Date.now() - (6 - i) * 86400_000).toISOString().slice(0, 10),
    volume: 10 + Math.floor(Math.random() * 15),
  })),
};

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

const plateformeService = {
  async obtenirPlateforme(): Promise<Plateforme> {
    if (USE_MOCKS) return { ...PLATEFORME_MOCK };
    const { data } = await apiClient.get<Plateforme>("/plateforme");
    return data;
  },

  async listerTemplates(): Promise<ModeleObjet[]> {
    if (USE_MOCKS) return [...templatesStore];
    const { data } = await apiClient.get<ModeleObjet[]>("/plateforme/templates");
    return data;
  },

  async creerTemplate(
    payload: Omit<ModeleObjet, "id" | "plateformeId" | "createdAt" | "updatedAt">
  ): Promise<ModeleObjet> {
    if (USE_MOCKS) {
      const tpl: ModeleObjet = {
        ...payload,
        id: `tpl-${Date.now()}`,
        plateformeId: PLATEFORME_MOCK.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      templatesStore = [...templatesStore, tpl];
      return tpl;
    }
    const { data } = await apiClient.post<ModeleObjet>(
      "/plateforme/templates",
      payload
    );
    return data;
  },

  async modifierTemplate(
    id: string,
    payload: Partial<ModeleObjet>
  ): Promise<ModeleObjet> {
    if (USE_MOCKS) {
      templatesStore = templatesStore.map((t) =>
        t.id === id ? { ...t, ...payload, updatedAt: new Date().toISOString() } : t
      );
      const updated = templatesStore.find((t) => t.id === id);
      if (!updated) throw new Error("Template introuvable");
      return updated;
    }
    const { data } = await apiClient.patch<ModeleObjet>(
      `/plateforme/templates/${id}`,
      payload
    );
    return data;
  },

  async supprimerTemplate(id: string): Promise<void> {
    if (USE_MOCKS) {
      templatesStore = templatesStore.filter((t) => t.id !== id);
      return;
    }
    await apiClient.delete(`/plateforme/templates/${id}`);
  },

  async obtenirWebhook(): Promise<ConfigurationWebhookEtendue> {
    if (USE_MOCKS) return { ...WEBHOOK_MOCK };
    const { data } = await apiClient.get<ConfigurationWebhookEtendue>(
      "/plateforme/webhook"
    );
    return data;
  },

  async mettreAJourWebhook(
    updates: Partial<ConfigurationWebhookEtendue>
  ): Promise<ConfigurationWebhookEtendue> {
    if (USE_MOCKS) {
      return { ...WEBHOOK_MOCK, ...updates, updatedAt: new Date().toISOString() };
    }
    const { data } = await apiClient.patch<ConfigurationWebhookEtendue>(
      "/plateforme/webhook",
      updates
    );
    return data;
  },

  async testerWebhook(): Promise<{ succes: boolean; codeHttp?: number; message?: string }> {
    if (USE_MOCKS) {
      return { succes: true, codeHttp: 200, message: "Payload de test livré avec succès." };
    }
    const { data } = await apiClient.post<{
      succes: boolean;
      codeHttp?: number;
      message?: string;
    }>("/plateforme/webhook/test");
    return data;
  },

  async listerLivraisonsWebhook(): Promise<LivraisonWebhook[]> {
    if (USE_MOCKS) return [...LIVRAISONS_WEBHOOK_MOCK];
    const { data } = await apiClient.get<LivraisonWebhook[]>(
      "/plateforme/webhook/livraisons"
    );
    return data;
  },

  async listerClesApi(): Promise<CleApiPlateforme[]> {
    if (USE_MOCKS) return [...clesApiStore];
    const { data } = await apiClient.get<CleApiPlateforme[]>(
      "/plateforme/cles-api"
    );
    return data;
  },

  async genererCleApi(nom: string, expireAt?: string): Promise<CleApiPlateforme> {
    if (USE_MOCKS) {
      const cle = `gf_org_${Math.random().toString(36).slice(2, 20)}`;
      const entry: CleApiPlateforme = {
        id: `key-org-${Date.now()}`,
        plateformeId: PLATEFORME_MOCK.id,
        nom,
        clePartielle: `${cle.slice(0, 12)}…${cle.slice(-4)}`,
        cleComplete: cle,
        expireAt,
        estActive: true,
        createdAt: new Date().toISOString(),
      };
      clesApiStore = [entry, ...clesApiStore];
      return entry;
    }
    const { data } = await apiClient.post<CleApiPlateforme>(
      "/plateforme/cles-api",
      { nom, expireAt }
    );
    return data;
  },

  async revoquerCleApi(id: string): Promise<void> {
    if (USE_MOCKS) {
      clesApiStore = clesApiStore.map((k) =>
        k.id === id
          ? { ...k, estActive: false, revokedAt: new Date().toISOString() }
          : k
      );
      return;
    }
    await apiClient.delete(`/plateforme/cles-api/${id}`);
  },

  async obtenirStatistiques(): Promise<StatistiquesOrganisation> {
    if (USE_MOCKS) return { ...STATS_ORG_MOCK };
    const { data } = await apiClient.get<StatistiquesOrganisation>(
      "/plateforme/statistiques"
    );
    return data;
  },

  async listerAppareilsInactifs(limite = 20): Promise<AppareilInactif[]> {
    if (USE_MOCKS) return [...APPAREILS_INACTIFS_MOCK];
    const { data } = await apiClient.get<AppareilInactif[]>(
      "/plateforme/appareils-inactifs",
      { params: { limite } }
    );
    return data;
  },
};

export default plateformeService;
