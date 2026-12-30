/**
 * Report generation API service.
 * Mock data is only used when NEXT_PUBLIC_USE_MOCKS=true.
 * Requirements: 12.2–12.6, 19.2, 19.3
 */

import { intlLocale, tr } from "@/i18n/tr";
import apiClient, { USE_MOCKS } from "./api-client";
import type {
  RapportGenere,
  RequeteRapport,
  RapportPlanifie,
  RequeteCreerRapportPlanifie,
  SerieRapport,
} from "@/types/reports";
import { STATS_ORG_MOCK } from "./plateforme-service";
import { STATS_PLATEFORME_MOCK } from "./platform-service";

// ---------------------------------------------------------------------------
// Mock data (USE_MOCKS only)
// ---------------------------------------------------------------------------

let rapportsPlanifiesStore: RapportPlanifie[] = [
  {
    id: "sched-1",
    get titre() { return tr("Résumé hebdomadaire plateforme"); },
    portee: "plateforme",
    frequence: "hebdomadaire",
    format: "csv",
    emailDestinataire: "admin@example.fr",
    estActif: true,
    prochainEnvoiAt: new Date(Date.now() + 3 * 86400_000).toISOString(),
    createdAt: "2025-06-01T00:00:00Z",
  },
];

function genererSeriesMock(parametreIds?: string[]): SerieRapport[] {
  const ids = parametreIds?.length ? parametreIds : ["param-1"];
  return ids.map((id, idx) => {
    const points = Array.from({ length: 24 }, (_, i) => ({
      timestamp: new Date(Date.now() - (23 - i) * 3600_000).toISOString(),
      valeur: 20 + idx * 2 + Math.sin(i / 2) * 3,
    }));
    return {
      parametreId: id,
      parametreNom: tr("Paramètre {0}", idx + 1),
      unite: "°C",
      points,
    };
  });
}

function buildRapportMock(requete: RequeteRapport): RapportGenere {
  const statsBase = {
    nombreMesures: 0,
    nombreAlertes: 0,
    objetsConcernes: 0,
    moyenne: undefined as number | undefined,
    minimum: undefined as number | undefined,
    maximum: undefined as number | undefined,
  };

  if (requete.portee === "plateforme") {
    statsBase.nombreMesures = STATS_ORG_MOCK.mesuresAujourdhui;
    statsBase.nombreAlertes = STATS_ORG_MOCK.alertesAujourdhui;
    statsBase.objetsConcernes = STATS_ORG_MOCK.objetsSurveilles;
  } else if (requete.portee === "global") {
    statsBase.nombreMesures = STATS_PLATEFORME_MOCK.mesuresAujourdhui;
    statsBase.nombreAlertes = STATS_PLATEFORME_MOCK.alertesAujourdhui;
    statsBase.objetsConcernes = STATS_PLATEFORME_MOCK.objetsSurveilles;
  } else {
    statsBase.nombreMesures = 1240;
    statsBase.nombreAlertes = 18;
    statsBase.objetsConcernes = requete.objetIds?.length ?? 3;
    statsBase.moyenne = 23.4;
    statsBase.minimum = 18.2;
    statsBase.maximum = 31.8;
  }

  const series = requete.inclureSeries !== false ? genererSeriesMock(requete.parametreIds) : undefined;

  return {
    id: `rapport-${Date.now()}`,
    titre:
      requete.titre ??
      `Rapport ${requete.portee} — ${new Date(requete.plageDate.debut).toLocaleDateString(intlLocale())}`,
    portee: requete.portee,
    plageDate: requete.plageDate,
    genereLe: new Date().toISOString(),
    statistiques: statsBase,
    series,
    alertesResume: requete.inclureAlertes
      ? [
          { severite: "warning", count: 12 },
          { severite: "critical", count: 3 },
        ]
      : undefined,
  };
}

const reportsService = {
  async genererRapport(requete: RequeteRapport): Promise<RapportGenere> {
    if (USE_MOCKS) {
      return buildRapportMock(requete);
    }
    const { data } = await apiClient.post<RapportGenere>("/rapports/generer", requete);
    return data;
  },

  async listerRapportsPlanifies(): Promise<RapportPlanifie[]> {
    if (USE_MOCKS) {
      return [...rapportsPlanifiesStore];
    }
    const { data } = await apiClient.get<RapportPlanifie[]>("/rapports/planifies");
    return data;
  },

  async creerRapportPlanifie(
    requete: RequeteCreerRapportPlanifie
  ): Promise<RapportPlanifie> {
    if (USE_MOCKS) {
      const entry: RapportPlanifie = {
        id: `sched-${Date.now()}`,
        ...requete,
        estActif: true,
        prochainEnvoiAt: new Date(Date.now() + 86400_000).toISOString(),
        createdAt: new Date().toISOString(),
      };
      rapportsPlanifiesStore = [...rapportsPlanifiesStore, entry];
      return entry;
    }
    const { data } = await apiClient.post<RapportPlanifie>(
      "/rapports/planifies",
      requete
    );
    return data;
  },

  async supprimerRapportPlanifie(id: string): Promise<void> {
    if (USE_MOCKS) {
      rapportsPlanifiesStore = rapportsPlanifiesStore.filter((r) => r.id !== id);
      return;
    }
    await apiClient.delete(`/rapports/planifies/${id}`);
  },

  async basculerRapportPlanifie(id: string, actif: boolean): Promise<void> {
    if (USE_MOCKS) {
      rapportsPlanifiesStore = rapportsPlanifiesStore.map((r) =>
        r.id === id ? { ...r, estActif: actif } : r
      );
      return;
    }
    await apiClient.patch(`/rapports/planifies/${id}`, { estActif: actif });
  },
};

export default reportsService;
