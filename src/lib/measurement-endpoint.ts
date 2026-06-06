/**
 * Builds canonical device ingestion URLs for the {@code /v1/mesures} API.
 */

const DEFAULT_MEASUREMENT_BASE =
  process.env.NEXT_PUBLIC_MEASUREMENT_URL ??
  `${process.env.NEXT_PUBLIC_API_URL ?? "https://api.geofence.local/v1"}/mesures`;

export function buildMeasurementIngestUrl(objetId: string, cleApi?: string): string {
  const path = `${DEFAULT_MEASUREMENT_BASE.replace(/\/$/, "")}/${objetId}`;
  if (!cleApi) {
    return path;
  }
  return `${path}?apiKey=${encodeURIComponent(cleApi)}`;
}

export function buildMeasurementPingUrl(objetId: string, cleApi?: string): string {
  const path = `${DEFAULT_MEASUREMENT_BASE.replace(/\/$/, "")}/${objetId}/ping`;
  if (!cleApi) {
    return path;
  }
  return `${path}?apiKey=${encodeURIComponent(cleApi)}`;
}
