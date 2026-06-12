/**
 * Alerts API service — /v1/alertes
 */

import apiClient from "./api-client";
import type { ReponsePaginee } from "@/types/api";
import type { Alert, AlertSeverity } from "@/store/slices/alertsSlice";

export interface AlerteApi {
  id: string;
  objetId: string;
  parametreId: string;
  parametreNom: string;
  typeParametre: string;
  plateformeId: string;
  severite: string;
  message: string;
  valeurDeclenchement?: string;
  estLue: boolean;
  declencheeAt: string;
  lueAt?: string | null;
}

export interface FiltresAlertesApi {
  objetId?: string;
  parametreId?: string;
  severite?: AlertSeverity;
  estLue?: boolean;
  dateDebut?: string;
  dateFin?: string;
}

function mapSeverite(severite: string): AlertSeverity {
  switch (severite.toLowerCase()) {
    case "critique":
      return "critical";
    case "avertissement":
      return "warning";
    default:
      return "info";
  }
}

function severiteVersApi(severity?: AlertSeverity): string | undefined {
  switch (severity) {
    case "critical":
      return "critique";
    case "warning":
      return "avertissement";
    case "info":
      return "info";
    default:
      return undefined;
  }
}

function typeParametreVersAlertType(typeParam?: string): import("@/store/slices/alertsSlice").AlertType {
  switch (typeParam?.toUpperCase()) {
    case "NUMERIC":
      return "threshold";
    case "GEOSPATIAL":
      return "zone";
    case "STRING":
      return "value";
    default:
      return "device";
  }
}

export function alerteApiVersAlert(alerte: AlerteApi): Alert {
  return {
    id: alerte.id,
    parameterId: alerte.parametreId,
    objectId: alerte.objetId,
    userId: alerte.plateformeId,
    type: typeParametreVersAlertType(alerte.typeParametre),
    severity: mapSeverite(alerte.severite),
    message: alerte.message,
    data: {
      parametreNom: alerte.parametreNom,
      typeParametre: alerte.typeParametre,
      valeurDeclenchement: alerte.valeurDeclenchement,
    },
    isRead: alerte.estLue,
    triggeredAt: alerte.declencheeAt,
    resolvedAt: alerte.lueAt ?? undefined,
  };
}

const alertsService = {
  async listerAlertes(
    filtres: FiltresAlertesApi = {},
    page = 1,
    limite = 50
  ): Promise<ReponsePaginee<Alert>> {
    const { data } = await apiClient.get<ReponsePaginee<AlerteApi>>("/alertes", {
      params: {
        page,
        limite,
        objetId: filtres.objetId,
        parametreId: filtres.parametreId,
        severite: severiteVersApi(filtres.severite),
        estLue: filtres.estLue,
        dateDebut: filtres.dateDebut,
        dateFin: filtres.dateFin,
      },
    });

    return {
      ...data,
      elements: data.elements.map(alerteApiVersAlert),
    };
  },

  async marquerLue(alerteId: string): Promise<void> {
    await apiClient.post(`/alertes/${alerteId}/marquer-lue`);
  },

  async marquerNonLue(alerteId: string): Promise<void> {
    await apiClient.post(`/alertes/${alerteId}/marquer-non-lue`);
  },

  async marquerToutesLues(): Promise<void> {
    await apiClient.post("/alertes/marquer-toutes-lues");
  },

  async supprimerAlerte(alerteId: string): Promise<void> {
    await apiClient.delete(`/alertes/${alerteId}`);
  },
};

export default alertsService;
