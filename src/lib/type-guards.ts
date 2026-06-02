/**
 * TypeScript type guards and runtime type checking utilities.
 * All functions are pure (no side effects).
 *
 * Requirements: 4.8, 16.2, 18.3
 */

import type {
  Utilisateur,
  ObjetSurveille,
  Parametre,
  ParametreNumerique,
  ParametreGeospatialComplet,
  ParametreChaine,
  ValeurMesure,
  MesureGeospatiale,
  PointGeoJSON,
  PolygoneGeoJSON,
  LigneGeoJSON,
  ZoneCercleAvecRegles,
  ZonePolygoneAvecRegles,
} from "@/types";
import { TypeParametre } from "@/types";

// ---------------------------------------------------------------------------
// English-named API (required by task 4.2)
// These are aliases for the French-named implementations below.
// ---------------------------------------------------------------------------

/** @see estUtilisateur */
export const isUtilisateur = (val: unknown): val is Utilisateur =>
  estUtilisateur(val);

/** @see estObjetSurveille */
export const isObjetSurveille = (val: unknown): val is ObjetSurveille =>
  estObjetSurveille(val);

/** @see estParametreNumerique */
export const isParametreNumerique = (p: Parametre): p is ParametreNumerique =>
  estParametreNumerique(p);

/** @see estParametreGeospatial */
export const isParametreGeospatial = (
  p: Parametre
): p is ParametreGeospatialComplet => estParametreGeospatial(p);

/** @see estParametreChaine */
export const isParametreChaine = (p: Parametre): p is ParametreChaine =>
  estParametreChaine(p);

/** @see estMesureGeospatiale */
export const isMesureGeospatiale = (val: unknown): val is MesureGeospatiale => {
  if (typeof val !== "object" || val === null) return false;
  const m = val as Record<string, unknown>;
  return (
    typeof m.position === "object" &&
    m.position !== null &&
    isPointGeoJSON(m.position)
  );
};

/** Returns true if `obj` is a valid GeoJSON Point. */
export function isPointGeoJSON(obj: unknown): obj is PointGeoJSON {
  return estPointGeoJSON(obj);
}

/** Returns true if `obj` is a valid GeoJSON Polygon. */
export function isPolygoneGeoJSON(obj: unknown): obj is PolygoneGeoJSON {
  if (typeof obj !== "object" || obj === null) return false;
  const p = obj as Record<string, unknown>;
  return p.type === "Polygon" && Array.isArray(p.coordinates);
}

/** Returns true if `obj` is a valid GeoJSON LineString. */
export function isLigneGeoJSON(obj: unknown): obj is LigneGeoJSON {
  if (typeof obj !== "object" || obj === null) return false;
  const l = obj as Record<string, unknown>;
  if (l.type !== "LineString" || !Array.isArray(l.coordinates)) return false;
  return (l.coordinates as unknown[]).every(
    (c) =>
      Array.isArray(c) &&
      c.length >= 2 &&
      typeof c[0] === "number" &&
      typeof c[1] === "number"
  );
}

// ---------------------------------------------------------------------------
// User / auth
// ---------------------------------------------------------------------------

/**
 * Returns true if `obj` is a valid Utilisateur.
 */
export function estUtilisateur(obj: unknown): obj is Utilisateur {
  if (typeof obj !== "object" || obj === null) return false;
  const u = obj as Record<string, unknown>;
  return (
    typeof u.id === "string" &&
    typeof u.email === "string" &&
    typeof u.prenom === "string" &&
    typeof u.nom === "string" &&
    typeof u.role === "string" &&
    typeof u.preferences === "object" &&
    u.preferences !== null &&
    typeof u.createdAt === "string" &&
    typeof u.updatedAt === "string"
  );
}

// ---------------------------------------------------------------------------
// Monitored object
// ---------------------------------------------------------------------------

/**
 * Returns true if `obj` is a valid ObjetSurveille.
 */
export function estObjetSurveille(obj: unknown): obj is ObjetSurveille {
  if (typeof obj !== "object" || obj === null) return false;
  const o = obj as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    typeof o.nom === "string" &&
    typeof o.type === "string" &&
    typeof o.utilisateurId === "string" &&
    typeof o.statut === "string" &&
    typeof o.createdAt === "string" &&
    typeof o.updatedAt === "string"
  );
}

// ---------------------------------------------------------------------------
// Parameter discriminated union guards
// ---------------------------------------------------------------------------

/**
 * Returns true if `p` is a ParametreNumerique (type === NUMERIQUE).
 */
export function estParametreNumerique(p: Parametre): p is ParametreNumerique {
  return p.type === TypeParametre.NUMERIQUE;
}

/**
 * Returns true if `p` is a ParametreGeospatialComplet (type === GEOSPATIAL).
 */
export function estParametreGeospatial(
  p: Parametre
): p is ParametreGeospatialComplet {
  return p.type === TypeParametre.GEOSPATIAL;
}

/**
 * Returns true if `p` is a ParametreChaine (type === CHAINE).
 */
export function estParametreChaine(p: Parametre): p is ParametreChaine {
  return p.type === TypeParametre.CHAINE;
}

// ---------------------------------------------------------------------------
// Measurement value guards
// ---------------------------------------------------------------------------

/**
 * Returns true if `v` is a MesureGeospatiale (as opposed to number or string).
 */
export function estMesureGeospatiale(v: ValeurMesure): v is MesureGeospatiale {
  if (typeof v !== "object" || v === null) return false;
  // Cast through unknown to avoid overlap error between MesureGeospatiale and Record<string, unknown>
  const m = v as unknown as Record<string, unknown>;
  return (
    typeof m.position === "object" &&
    m.position !== null &&
    estPointGeoJSON(m.position)
  );
}

// ---------------------------------------------------------------------------
// GeoJSON geometry guards
// ---------------------------------------------------------------------------

/**
 * Returns true if `obj` is a valid GeoJSON Point.
 */
export function estPointGeoJSON(obj: unknown): obj is PointGeoJSON {
  if (typeof obj !== "object" || obj === null) return false;
  const p = obj as Record<string, unknown>;
  if (p.type !== "Point") return false;
  if (!Array.isArray(p.coordinates)) return false;
  if (p.coordinates.length < 2) return false;
  return (
    typeof p.coordinates[0] === "number" &&
    typeof p.coordinates[1] === "number"
  );
}

// ---------------------------------------------------------------------------
// Zone guards
// ---------------------------------------------------------------------------

/**
 * Returns true if `zone` is a ZoneCercleAvecRegles.
 */
export function estZoneCercle(zone: unknown): zone is ZoneCercleAvecRegles {
  if (typeof zone !== "object" || zone === null) return false;
  const z = zone as Record<string, unknown>;
  return (
    typeof z.id === "string" &&
    typeof z.nom === "string" &&
    typeof z.rayonMetres === "number" &&
    estPointGeoJSON(z.centre) &&
    Array.isArray(z.regles) &&
    typeof z.estActive === "boolean"
  );
}

/**
 * Returns true if `zone` is a ZonePolygoneAvecRegles.
 */
export function estZonePolygone(zone: unknown): zone is ZonePolygoneAvecRegles {
  if (typeof zone !== "object" || zone === null) return false;
  const z = zone as Record<string, unknown>;
  if (
    typeof z.id !== "string" ||
    typeof z.nom !== "string" ||
    !Array.isArray(z.regles) ||
    typeof z.estActive !== "boolean"
  ) {
    return false;
  }
  // Check the nested polygone GeoJSON structure
  if (typeof z.polygone !== "object" || z.polygone === null) return false;
  const poly = z.polygone as Record<string, unknown>;
  return poly.type === "Polygon" && Array.isArray(poly.coordinates);
}
