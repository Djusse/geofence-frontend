import { describe, expect, it } from "vitest";

import {
  isDevOrLanMeasurementUrl,
  normalizeMeasurementBaseUrl,
} from "@/lib/measurement-dev-url";
import { buildMeasurementIngestUrl } from "@/lib/measurement-endpoint";

const OBJET_ID = "08e68bd4-4c57-4921-b859-7b4ba17fd863";
const API_KEY = "dev_watc25tcne7veoc1hwxj";

describe("normalizeMeasurementBaseUrl", () => {
  it("keeps a canonical measurement base", () => {
    expect(normalizeMeasurementBaseUrl("http://192.168.1.42:8080/v1/mesures")).toBe(
      "http://192.168.1.42:8080/v1/mesures",
    );
  });

  it("strips objetId and apiKey from a full ingest URL", () => {
    const full = `http://172.16.2.58:8080/v1/mesures/${OBJET_ID}?apiKey=${API_KEY}`;
    expect(normalizeMeasurementBaseUrl(full)).toBe(
      "http://172.16.2.58:8080/v1/mesures",
    );
  });

  it("strips trailing slash and /ping suffix", () => {
    expect(
      normalizeMeasurementBaseUrl(
        `http://172.16.2.58:8080/v1/mesures/${OBJET_ID}/ping?apiKey=${API_KEY}`,
      ),
    ).toBe("http://172.16.2.58:8080/v1/mesures");
  });
});

describe("isDevOrLanMeasurementUrl", () => {
  it("detects localhost and private LAN hosts", () => {
    expect(isDevOrLanMeasurementUrl("http://localhost:8080/v1/mesures/x")).toBe(true);
    expect(
      isDevOrLanMeasurementUrl(
        "http://172.16.2.58:8080/v1/mesures/7fcbd2a6-44c0-4b34-ae22-1859900fd2dd?apiKey=dev",
      ),
    ).toBe(true);
    expect(
      isDevOrLanMeasurementUrl(
        "https://api.geofence.local/v1/mesures/550e8400-e29b-41d4-a716-446655440000",
      ),
    ).toBe(false);
  });
});

describe("buildMeasurementIngestUrl", () => {
  it("builds a single canonical link from objetId and apiKey", () => {
    const url = buildMeasurementIngestUrl(OBJET_ID, API_KEY);
    expect(url).toBe(
      `https://api.geofence.local/v1/mesures/${OBJET_ID}?apiKey=${API_KEY}`,
    );
    expect(url.split(OBJET_ID)).toHaveLength(2);
  });
});
