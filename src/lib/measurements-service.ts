/**
 * Measurements API service — GET /v1/objets/{id}/mesures
 *
 * Fetches measurement history for a given parameter of a monitored object.
 * The backend expects: parametreId, dateDebut (ISO), dateFin (ISO), limite.
 */

import apiClient, { USE_MOCKS } from "./api-client";
import type { PeriodeHistorique } from "@/components/objects/MeasurementHistoryPanel";

export interface MesureApi {
  id: string;
  parametreId: string;
  objetId: string;
  appareilId: string | null;
  valeur: number | string | null;
  timestamp: string;    // ISO 8601
  statut: string;
}

export interface MesureNumerique {
  timestamp: string;
  valeur: number;
}

export interface MesureChaine {
  timestamp: string;
  valeur: string;
}

/** Returns the [dateDebut, dateFin] ISO strings for a given period, ending now. */
export function periodeVersDateRange(periode: PeriodeHistorique): { dateDebut: string; dateFin: string } {
  const now = new Date();
  const dateFin = now.toISOString();

  const ms: Record<PeriodeHistorique, number> = {
    "1h":  1 * 60 * 60 * 1000,
    "24h": 24 * 60 * 60 * 1000,
    "7j":  7 * 24 * 60 * 60 * 1000,
    "30j": 30 * 24 * 60 * 60 * 1000,
  };

  const dateDebut = new Date(now.getTime() - ms[periode]).toISOString();
  return { dateDebut, dateFin };
}

/** Maps period to max number of points we want from backend. */
function periodeLimite(periode: PeriodeHistorique): number {
  const limits: Record<PeriodeHistorique, number> = {
    "1h":  60,
    "24h": 288,
    "7j":  500,
    "30j": 720,
  };
  return limits[periode];
}

const measurementsService = {
  /** Dernière valeur de chaque mesure de l'objet ; celles jamais reçues sont absentes. */
  async dernieresMesures(objetId: string): Promise<MesureApi[]> {
    if (USE_MOCKS) return [];
    const { data } = await apiClient.get<MesureApi[]>(`/objets/${objetId}/mesures/dernieres`);
    return data;
  },

  /**
   * Fetch numeric measurement history for one parameter.
   * Returns points sorted oldest → newest.
   */
  async listerMesuresNumeriques(
    objetId: string,
    parametreId: string,
    periode: PeriodeHistorique
  ): Promise<MesureNumerique[]> {
    const { dateDebut, dateFin } = periodeVersDateRange(periode);
    const limite = periodeLimite(periode);

    const { data } = await apiClient.get<MesureApi[]>(
      `/objets/${objetId}/mesures`,
      {
        params: { parametreId, dateDebut, dateFin, limite },
      }
    );

    return data
      .map((m) => ({
        timestamp: m.timestamp,
        valeur: typeof m.valeur === "number" ? m.valeur : parseFloat(String(m.valeur)),
      }))
      .filter((m) => !isNaN(m.valeur))
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  },

  /**
   * Fetch string measurement history for one parameter.
   */
  async listerMesuresChaine(
    objetId: string,
    parametreId: string,
    periode: PeriodeHistorique
  ): Promise<MesureChaine[]> {
    const { dateDebut, dateFin } = periodeVersDateRange(periode);
    const limite = periodeLimite(periode);

    const { data } = await apiClient.get<MesureApi[]>(
      `/objets/${objetId}/mesures`,
      {
        params: { parametreId, dateDebut, dateFin, limite },
      }
    );

    return data
      .map((m) => ({
        timestamp: m.timestamp,
        valeur: String(m.valeur ?? ""),
      }))
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  },

  /**
   * Fetch geospatial measurement history (returns raw measures for map rendering).
   */
  async listerMesuresGeospatiales(
    objetId: string,
    parametreId: string,
    periode: PeriodeHistorique
  ): Promise<MesureApi[]> {
    const { dateDebut, dateFin } = periodeVersDateRange(periode);
    const limite = periodeLimite(periode);

    const { data } = await apiClient.get<MesureApi[]>(
      `/objets/${objetId}/mesures`,
      {
        params: { parametreId, dateDebut, dateFin, limite },
      }
    );

    return data.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  },
};

export default measurementsService;
