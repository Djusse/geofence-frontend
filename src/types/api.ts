/**
 * Generic API request/response types.
 * Requirements: 19.1, 19.2, 19.3, 19.4, 19.5, 19.6
 */

// ---------------------------------------------------------------------------
// Pagination
// ---------------------------------------------------------------------------

export interface ParamsPagination {
  page: number;
  limite: number;
  triPar?: string;
  ordreTri?: "asc" | "desc";
}

export interface ReponsePaginee<T> {
  elements: T[];
  total: number;
  page: number;
  limite: number;
  totalPages: number;
  aSuivant: boolean;
  aPrecedent: boolean;
}

// ---------------------------------------------------------------------------
// Date range
// ---------------------------------------------------------------------------

export interface PlageDate {
  debut: string;
  fin: string;
}

// ---------------------------------------------------------------------------
// API error
// ---------------------------------------------------------------------------

export interface ErreurApi {
  message: string;
  code?: string;
  statut?: number;
  details?: Record<string, string | string[]>;
}

export interface ErreurConviviale {
  message: string;
  action: "redirectionConnexion" | "afficherPermissions" | "reessayerPlus" | "aucune";
  severite: "info" | "avertissement" | "erreur";
}

// ---------------------------------------------------------------------------
// Generic API response wrapper
// ---------------------------------------------------------------------------

export interface ReponseApi<T> {
  succes: boolean;
  donnees?: T;
  erreur?: ErreurApi;
  timestamp: string;
}

// ---------------------------------------------------------------------------
// Sorting / filtering helpers
// ---------------------------------------------------------------------------

export interface OptionsRequete {
  pagination?: ParamsPagination;
  plageDate?: PlageDate;
  recherche?: string;
}

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

export type FormatExport = "csv" | "json";

export interface RequeteExport {
  format: FormatExport;
  parametreIds: string[];
  plageDate: PlageDate;
  inclureMetadonnees?: boolean;
}

// ---------------------------------------------------------------------------
// Notification (in-app)
// ---------------------------------------------------------------------------

export type TypeNotification = "info" | "succes" | "avertissement" | "erreur";

export interface Notification {
  id: string;
  type: TypeNotification;
  titre: string;
  message: string;
  estLue: boolean;
  lien?: string;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Modal state (UI)
// ---------------------------------------------------------------------------

export interface EtatModal {
  id: string;
  estOuvert: boolean;
  donnees?: Record<string, unknown>;
}
