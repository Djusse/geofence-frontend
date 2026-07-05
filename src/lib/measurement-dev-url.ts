/**
 * Override local de l'URL de mesure pour tests sur téléphone physique (Phase 4).
 */

const STORAGE_KEY = "geofence.devMeasurementBase";

const UUID_SEGMENT =
  /\/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}(\/.*)?$/i;

/**
 * Normalise une base d'ingestion : origin + chemin jusqu'à `/mesures`, sans UUID ni query.
 * Accepte aussi une URL complète collée par erreur (objetId + apiKey).
 */
export function normalizeMeasurementBaseUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) {
    return "";
  }

  try {
    const parsed = new URL(trimmed);
    parsed.search = "";
    parsed.hash = "";

    let pathname = parsed.pathname.replace(/\/$/, "");
    pathname = pathname.replace(UUID_SEGMENT, "");
    pathname = pathname.replace(/\/ping$/i, "");

    if (!pathname.endsWith("/mesures")) {
      const mesuresIndex = pathname.toLowerCase().lastIndexOf("/mesures");
      if (mesuresIndex >= 0) {
        pathname = pathname.slice(0, mesuresIndex + "/mesures".length);
      }
    }

    return `${parsed.origin}${pathname}`.replace(/\/$/, "");
  } catch {
    return trimmed
      .replace(/\?.*$/, "")
      .replace(UUID_SEGMENT, "")
      .replace(/\/ping$/i, "")
      .replace(/\/$/, "");
  }
}

export function getDevMeasurementBaseOverride(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  const value = localStorage.getItem(STORAGE_KEY)?.trim();
  if (!value) {
    return null;
  }
  return normalizeMeasurementBaseUrl(value) || null;
}

export function setDevMeasurementBaseOverride(baseUrl: string | null): void {
  if (typeof window === "undefined") {
    return;
  }
  const trimmed = baseUrl?.trim();
  if (trimmed) {
    localStorage.setItem(STORAGE_KEY, normalizeMeasurementBaseUrl(trimmed));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

const PRIVATE_IP =
  /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[0-1])\.)/;

/** URL d'ingestion probablement inaccessible depuis un téléphone sans override LAN. */
export function isDevOrLanMeasurementUrl(url: string): boolean {
  if (/localhost|127\.0\.0\.1/i.test(url)) {
    return true;
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "http:" && PRIVATE_IP.test(parsed.hostname)) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}
