/**
 * Builds canonical device ingestion URLs for the {@code /v1/mesures} API.
 */

import {
  getDevMeasurementBaseOverride,
  normalizeMeasurementBaseUrl,
} from "@/lib/measurement-dev-url";

const ENV_MEASUREMENT_BASE =
  process.env.NEXT_PUBLIC_MEASUREMENT_URL ??
  `${process.env.NEXT_PUBLIC_API_URL ?? "https://api.geofence.local/v1"}/mesures`;

function getMeasurementBase(): string {
  const override = getDevMeasurementBaseOverride();
  if (override) {
    return override;
  }
  return normalizeMeasurementBaseUrl(ENV_MEASUREMENT_BASE);
}

export function buildMeasurementIngestUrl(objetId: string, cleApi?: string): string {
  const path = `${getMeasurementBase().replace(/\/$/, "")}/${objetId}`;
  if (!cleApi) {
    return path;
  }
  return `${path}?apiKey=${encodeURIComponent(cleApi)}`;
}

export function buildMeasurementPingUrl(objetId: string, cleApi?: string): string {
  const path = `${getMeasurementBase().replace(/\/$/, "")}/${objetId}/ping`;
  if (!cleApi) {
    return path;
  }
  return `${path}?apiKey=${encodeURIComponent(cleApi)}`;
}
