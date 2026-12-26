/**
 * Data transformation and formatting utilities.
 * All functions are pure (no side effects).
 *
 * Requirements: 4.8, 16.2, 18.3
 */

import { intlLocale, tr } from "@/i18n/tr";
import type {
  ValeurMesure,
  RegleAlerteNumerique,
  StatutMesure,
  Alerte,
  Mesure,
  PointGeoJSON,
} from "@/types";
import { TypeAlerte, TypeRegleAlerte } from "@/types";
import { estMesureGeospatiale } from "./type-guards";

// ---------------------------------------------------------------------------
// English-named API (required by task 4.2)
// ---------------------------------------------------------------------------

/**
 * Formats a measurement value for display.
 * - number  → "42.5 °C" (with optional unit)
 * - string  → the string as-is
 * - MesureGeospatiale → "3.8634° N, 11.5165° E"
 */
export function formatValeurMesure(valeur: ValeurMesure, unite?: string): string {
  return formaterValeurMesure(valeur, unite);
}

/**
 * Formats an ISO 8601 date string in French.
 * @param dateStr ISO 8601 date string.
 * @param locale  Locale string (default: "fr-FR").
 */
export function formatDate(dateStr: string, locale: string = intlLocale()): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return tr("Date invalide");
  return d.toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Formats an ISO 8601 date string as a relative time expression.
 * Examples: "il y a 5 minutes", "hier", "il y a 2 jours".
 */
export function formatDateRelative(dateStr: string): string {
  return formaterDate(dateStr, "relatif");
}

/**
 * Formats a GeoJSON Point as a human-readable coordinate string.
 * Example: "3.8634° N, 11.5165° E"
 */
export function formatCoordonnees(point: PointGeoJSON): string {
  return coordonneesVersTexte([
    point.coordinates[0],
    point.coordinates[1],
  ]);
}

/**
 * Formats a distance in metres to a human-readable string.
 * < 1000 m → "150 m", ≥ 1000 m → "2.3 km"
 */
export function formatDistanceMetres(metres: number): string {
  return formaterDistance(metres);
}

/**
 * Formats a duration in seconds to a human-readable string.
 * Examples: 300 → "5 min", 9000 → "2h 30min"
 */
export function formatDureeSecondes(secondes: number): string {
  return formaterDuree(secondes);
}

/**
 * Returns the formatted display value for a Mesure, taking its type into account.
 * Delegates to formaterValeurMesure with the parameter unit when available.
 */
export function mesureToDisplayValue(mesure: Mesure): string {
  return formaterValeurMesure(mesure.valeur);
}

/**
 * Returns a human-readable message describing an Alerte.
 * Falls back to the alert's own `message` field when no specific template matches.
 */
export function alerteToDisplayMessage(alerte: Alerte): string {
  const { type, donnees, message } = alerte;

  switch (type) {
    case TypeAlerte.SEUIL: {
      const d = donnees as { valeurMesuree: number; valeurSeuil: number; direction: "min" | "max" };
      const direction = d.direction === "min" ? tr("en dessous du seuil minimum") : tr("au-dessus du seuil maximum");
      return tr("Valeur mesurée ({0}) {1} ({2}).", d.valeurMesuree, direction, d.valeurSeuil);
    }
    case TypeAlerte.ZONE: {
      const d = donnees as { evenement: string; nomZone: string };
      const evenements: Record<string, string> = {
        entree: tr("Entrée dans la zone"),
        sortie: tr("Sortie de la zone"),
        interieur: tr("Présence à l'intérieur de la zone"),
        exterieur: tr("Présence à l'extérieur de la zone"),
      };
      const label = evenements[d.evenement] ?? d.evenement;
      return `${label} « ${d.nomZone} ».`;
    }
    case TypeAlerte.VALEUR: {
      const d = donnees as { valeurMesuree: ValeurMesure };
      return tr("Valeur inattendue détectée : {0}.", formaterValeurMesure(d.valeurMesuree));
    }
    case TypeAlerte.APPAREIL: {
      const d = donnees as { statutAppareil: string; dureeInactiviteSecondes?: number };
      if (d.dureeInactiviteSecondes !== undefined) {
        return tr("Appareil {0} depuis {1}.", d.statutAppareil, formaterDuree(d.dureeInactiviteSecondes));
      }
      return tr("Appareil {0}.", d.statutAppareil);
    }
    case TypeAlerte.TRAJET: {
      const d = donnees as { deviationMetres: number; toleranceMetres: number; nomTrajet: string };
      return tr("Déviation de {0} du trajet « {1} » (tolérance : {2}).", formaterDistance(d.deviationMetres), d.nomTrajet, formaterDistance(d.toleranceMetres));
    }
    default:
      return message;
  }
}

// ---------------------------------------------------------------------------
// Measurement / value formatting
// ---------------------------------------------------------------------------

/**
 * Formats a measurement value for display.
 * - number  → "42.5 °C" (with optional unit)
 * - string  → the string as-is
 * - MesureGeospatiale → "3.8634° N, 11.5165° E"
 */
export function formaterValeurMesure(
  valeur: ValeurMesure,
  unite?: string
): string {
  if (typeof valeur === "number") {
    const formatted = Number.isInteger(valeur)
      ? valeur.toString()
      : valeur.toFixed(2);
    return unite ? `${formatted} ${unite}` : formatted;
  }
  if (typeof valeur === "string") {
    return valeur;
  }
  if (estMesureGeospatiale(valeur)) {
    return coordonneesVersTexte([
      valeur.position.coordinates[0],
      valeur.position.coordinates[1],
    ]);
  }
  return String(valeur);
}

// ---------------------------------------------------------------------------
// Date / time formatting
// ---------------------------------------------------------------------------

/**
 * Formats an ISO 8601 date string for display.
 * @param date   ISO 8601 date string.
 * @param format 'court' → "12/06/2025", 'long' → "12 juin 2025 à 14:30", 'relatif' → "il y a 3 min".
 */
export function formaterDate(
  date: string,
  format: "court" | "long" | "relatif" = "long"
): string {
  const d = new Date(date);
  if (isNaN(d.getTime())) {
    return tr("Date invalide");
  }

  if (format === "court") {
    return d.toLocaleDateString(intlLocale(), {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }

  if (format === "long") {
    return d.toLocaleDateString(intlLocale(), {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // relatif
  const maintenant = Date.now();
  const diffMs = maintenant - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return tr("à l'instant");
  if (diffSec < 3600) {
    const min = Math.floor(diffSec / 60);
    return tr("il y a {0} min", min);
  }
  if (diffSec < 86400) {
    const h = Math.floor(diffSec / 3600);
    return tr("il y a {0} h", h);
  }
  const jours = Math.floor(diffSec / 86400);
  if (jours === 1) return tr("hier");
  if (jours < 30) return tr("il y a {0} jours", jours);
  if (jours < 365) {
    const mois = Math.floor(jours / 30);
    return tr("il y a {0} mois", mois);
  }
  const ans = Math.floor(jours / 365);
  return ans > 1 ? tr("il y a {0} ans", ans) : tr("il y a {0} an", ans);
}

/**
 * Formats a duration in seconds to a human-readable string.
 * Examples: 9000 → "2h 30min", 45 → "45s", 3600 → "1h"
 */
export function formaterDuree(secondes: number): string {
  if (secondes < 0) return "0s";

  const s = Math.floor(secondes);
  const heures = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const secs = s % 60;

  const parties: string[] = [];
  if (heures > 0) parties.push(`${heures}h`);
  if (minutes > 0) parties.push(`${minutes}min`);
  if (secs > 0 && heures === 0) parties.push(`${secs}s`);
  if (parties.length === 0) return "0s";

  return parties.join(" ");
}

// ---------------------------------------------------------------------------
// Distance / speed formatting
// ---------------------------------------------------------------------------

/**
 * Formats a distance in metres to a human-readable string.
 * < 1000 m → "500 m", ≥ 1000 m → "1.5 km"
 */
export function formaterDistance(metres: number): string {
  if (metres < 0) return "0 m";
  if (metres < 1000) {
    return `${Math.round(metres)} m`;
  }
  const km = metres / 1000;
  return `${parseFloat(km.toFixed(1))} km`;
}

/**
 * Formats a speed in km/h to a human-readable string.
 * Example: 45.7 → "45.7 km/h"
 */
export function formaterVitesse(kmh: number): string {
  if (kmh < 0) return "0 km/h";
  return `${parseFloat(kmh.toFixed(1))} km/h`;
}

// ---------------------------------------------------------------------------
// Geospatial formatting
// ---------------------------------------------------------------------------

/**
 * Converts GeoJSON coordinates [longitude, latitude] to a human-readable string.
 * Example: [11.5165, 3.8634] → "3.8634° N, 11.5165° E"
 */
export function coordonneesVersTexte(coords: [number, number]): string {
  const [longitude, latitude] = coords;

  const latAbs = Math.abs(latitude).toFixed(4);
  const latDir = latitude >= 0 ? "N" : "S";

  const lonAbs = Math.abs(longitude).toFixed(4);
  const lonDir = longitude >= 0 ? "E" : "O";

  return `${latAbs}° ${latDir}, ${lonAbs}° ${lonDir}`;
}

// ---------------------------------------------------------------------------
// Alert / measurement status
// ---------------------------------------------------------------------------

/**
 * Determines the measurement status (normal / avertissement / critique)
 * by evaluating a numeric value against a list of alert rules.
 *
 * Rules are evaluated in order; the first matching rule wins.
 * If no rule matches, the status is "normal".
 */
export function mesureVersStatut(
  valeur: number,
  regles: RegleAlerteNumerique[]
): StatutMesure {
  for (const regle of regles) {
    if (!regle.estActif) continue;

    if (regle.type === TypeRegleAlerte.SEUIL_SIMPLE) {
      const depasse =
        regle.direction === "min"
          ? valeur < regle.valeur
          : valeur > regle.valeur;
      if (depasse) return regle.severite;
    }

    if (regle.type === TypeRegleAlerte.SEUIL_DYNAMIQUE) {
      const maintenant = new Date();
      const heureActuelle =
        maintenant.getHours() * 60 + maintenant.getMinutes();

      for (const plage of regle.plagesHoraires) {
        const [dH, dM] = plage.heureDebut.split(":").map(Number);
        const [fH, fM] = plage.heureFin.split(":").map(Number);
        const debut = dH * 60 + dM;
        const fin = fH * 60 + fM;

        if (heureActuelle >= debut && heureActuelle < fin) {
          if (plage.valeurMin !== undefined && valeur < plage.valeurMin) {
            return regle.severite;
          }
          if (plage.valeurMax !== undefined && valeur > plage.valeurMax) {
            return regle.severite;
          }
        }
      }
    }
    // TypeRegleAlerte.TENDANCE requires historical data — skip in this pure function
  }

  return "normal";
}

// ---------------------------------------------------------------------------
// Alert aggregation helpers
// ---------------------------------------------------------------------------

/**
 * Groups alerts by day (YYYY-MM-DD) over the last `jours` days.
 * Returns a record mapping each date string to the number of alerts on that day.
 * Days with no alerts are included with a count of 0.
 */
export function alertesParJour(
  alertes: Alerte[],
  jours: number
): Record<string, number> {
  const resultat: Record<string, number> = {};

  // Pre-fill all days in the range with 0
  const maintenant = new Date();
  for (let i = jours - 1; i >= 0; i--) {
    const d = new Date(maintenant);
    d.setDate(d.getDate() - i);
    const cle = d.toISOString().slice(0, 10);
    resultat[cle] = 0;
  }

  const dateDebut = new Date(maintenant);
  dateDebut.setDate(dateDebut.getDate() - jours);

  for (const alerte of alertes) {
    const d = new Date(alerte.declencheeAt);
    if (d >= dateDebut) {
      const cle = d.toISOString().slice(0, 10);
      if (cle in resultat) {
        resultat[cle] += 1;
      }
    }
  }

  return resultat;
}

/**
 * Groups alerts by their associated object ID.
 * Returns a record mapping each object ID to its list of alerts.
 */
export function grouperParObjet(alertes: Alerte[]): Record<string, Alerte[]> {
  const resultat: Record<string, Alerte[]> = {};

  for (const alerte of alertes) {
    if (!resultat[alerte.objetId]) {
      resultat[alerte.objetId] = [];
    }
    resultat[alerte.objetId].push(alerte);
  }

  return resultat;
}
