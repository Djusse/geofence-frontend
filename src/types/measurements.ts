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
