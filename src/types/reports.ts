/**
 * Export and reporting types.
 * Requirements: 12.1–12.7, 19.1–19.3
 */

import type { PlageDate, FormatExport } from "./api";

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

export interface ResultatExport {
  mesures: LigneExportMesure[];
  total: number;
  tronque: boolean;
  limiteAppliquee: number;
}

export interface LigneExportMesure {
  id: string;
  objetId: string;
  objetNom?: string;
  parametreId: string;
  parametreNom?: string;
  valeur: string;
  unite?: string;
  statut: string;
  timestamp: string;
  appareilId?: string;
}

export interface OptionsExport {
  format: FormatExport;
  parametreIds: string[];
  objetIds?: string[];
  plageDate: PlageDate;
  inclureMetadonnees?: boolean;
  /** Max rows; if exceeded, tronque=true unless echantillonnage */
  limite?: number;
  echantillonnage?: boolean;
}

// ---------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------

export type PorteeRapport = "objet" | "utilisateur" | "plateforme" | "plateforme";

export interface StatistiquesResumeRapport {
  nombreMesures: number;
  nombreAlertes: number;
  objetsConcernes: number;
  moyenne?: number;
  minimum?: number;
  maximum?: number;
}

export interface SerieRapport {
  parametreId: string;
  parametreNom: string;
  unite?: string;
  points: { timestamp: string; valeur: number }[];
}

export interface RequeteRapport {
  portee: PorteeRapport;
  plageDate: PlageDate;
  titre?: string;
  parametreIds?: string[];
  objetIds?: string[];
  inclureStatistiques?: boolean;
  inclureSeries?: boolean;
  inclureAlertes?: boolean;
}

export interface RapportGenere {
  id: string;
  titre: string;
  portee: PorteeRapport;
  plageDate: PlageDate;
  genereLe: string;
  statistiques: StatistiquesResumeRapport;
  series?: SerieRapport[];
  alertesResume?: { severite: string; count: number }[];
}

// ---------------------------------------------------------------------------
// Scheduled reports
// ---------------------------------------------------------------------------

export type FrequenceRapport = "quotidien" | "hebdomadaire" | "mensuel";

export interface RapportPlanifie {
  id: string;
  titre: string;
  portee: PorteeRapport;
  frequence: FrequenceRapport;
  format: FormatExport;
  emailDestinataire: string;
  estActif: boolean;
  prochainEnvoiAt?: string;
  createdAt: string;
}

export interface RequeteCreerRapportPlanifie {
  titre: string;
  portee: PorteeRapport;
  frequence: FrequenceRapport;
  format: FormatExport;
  emailDestinataire: string;
}
