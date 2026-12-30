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

/** Points d'un graphique ou d'une carte : au-delà, le serveur échantillonne toute la période en gardant les pics. */
const POINTS_GRAPHIQUE = 600;
/** Lignes de la liste des valeurs reçues ; l'export donne la totalité. */
const VALEURS_RECENTES = 200;

async function lister(
  objetId: string,
  parametreId: string,
  periode: PeriodeHistorique,
  options: { limite: number; echantillonnage?: boolean },
): Promise<MesureApi[]> {
  const { data } = await apiClient.get<MesureApi[]>(`/objets/${objetId}/mesures`, {
    params: { parametreId, ...periodeVersDateRange(periode), ...options },
  });
  return data.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
}

const measurementsService = {
  /** Dernière valeur de chaque mesure de l'objet ; celles jamais reçues sont absentes. */
  async dernieresMesures(objetId: string): Promise<MesureApi[]> {
    if (USE_MOCKS) return [];
    const { data } = await apiClient.get<MesureApi[]>(`/objets/${objetId}/mesures/dernieres`);
    return data;
  },

  /** Les valeurs les plus récentes de la période, toutes, même répétées ; la plus ancienne d'abord. */
  valeursRecentes(objetId: string, parametreId: string, periode: PeriodeHistorique): Promise<MesureApi[]> {
    return lister(objetId, parametreId, periode, { limite: VALEURS_RECENTES });
  },

  /** Points répartis sur toute la période, pour tracer une courbe ou un trajet. */
  pointsDeLaPeriode(objetId: string, parametreId: string, periode: PeriodeHistorique): Promise<MesureApi[]> {
    return lister(objetId, parametreId, periode, { limite: POINTS_GRAPHIQUE, echantillonnage: true });
  },
};

export default measurementsService;
