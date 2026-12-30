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

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

export type FormatExport = "csv" | "json";
