/**
 * Measurement types for all parameter kinds.
 * Requirements: 5.1, 5.2, 5.3, 5.7
 */

import type { MesureGeospatiale } from "./geospatial";

// ---------------------------------------------------------------------------
// Measurement value union
// ---------------------------------------------------------------------------

/**
 * The raw value of a measurement, discriminated by parameter type.
 * - number  → NUMERIQUE parameter
 * - string  → CHAINE parameter
 * - MesureGeospatiale → GEOSPATIAL parameter
 */
export type ValeurMesure = number | string | MesureGeospatiale;

// ---------------------------------------------------------------------------
// Measurement status
// ---------------------------------------------------------------------------

export type StatutMesure = "normal" | "avertissement" | "critique";

// ---------------------------------------------------------------------------
// Measurement
// ---------------------------------------------------------------------------

export interface Mesure {
  id: string;
  parametreId: string;
  objetId: string;
  appareilId: string;
  valeur: ValeurMesure;
  timestamp: string;
  statut: StatutMesure;
  /** Arbitrary extra metadata sent by the device (e.g. firmware version). */
  metadonnees?: Record<string, string | number | boolean>;
}

// ---------------------------------------------------------------------------
// Real-time update envelope
// ---------------------------------------------------------------------------

export type TypeMiseAJour = "mesure" | "alerte" | "statut" | "appareil";
export type SourceMiseAJour = "polling" | "sse" | "manuel";

export interface MiseAJourTempsReel {
  type: TypeMiseAJour;
  donnees: Mesure | Record<string, unknown>;
  timestamp: string;
  source: SourceMiseAJour;
}

// ---------------------------------------------------------------------------
// Polling response
// ---------------------------------------------------------------------------

export interface ReponsePollling {
  mesures: Mesure[];
  alertes?: unknown[];
  statutsAppareils?: unknown[];
  timestamp: string;
  /** Suggested next poll interval in milliseconds. */
  prochainPollMs?: number;
}

// ---------------------------------------------------------------------------
// Query parameters for fetching measurements
// ---------------------------------------------------------------------------

export type IntervalleAgregation = "brut" | "minute" | "heure" | "jour";

export interface ParamRequeteMesures {
  parametreId: string;
  dateDebut: string;
  dateFin: string;
  intervalle?: IntervalleAgregation;
  limite?: number;
}

// ---------------------------------------------------------------------------
// Polling configuration
// ---------------------------------------------------------------------------

export interface ConfigurationPriorite {
  /** Polling interval in milliseconds. */
  intervalleMs: number;
  nombreRetentatives: number;
  delaiRetentativeMs: number;
}

export interface ConfigurationPolling {
  /** Critical parameters (position, status): ~5 s. */
  critique: ConfigurationPriorite;
  /** Standard parameters (temperature, fuel): ~30 s. */
  standard: ConfigurationPriorite;
  /** Low-priority parameters: ~5 min. */
  faiblePriorite: ConfigurationPriorite;
}

export interface ParamsPolling {
  parametreIds: string[];
  intervalleMs: number;
  onMiseAJour: (donnees: Mesure[]) => void;
  onErreur?: (erreur: Error) => void;
}

export interface StatutPolling {
  abonnementsActifs: number;
  dernierPollAt: string | null;
  prochainPollAt: string | null;
  erreurs: ErreurPolling[];
}

export interface ErreurPolling {
  abonnementId: string;
  message: string;
  timestamp: string;
  nombreTentatives: number;
}
