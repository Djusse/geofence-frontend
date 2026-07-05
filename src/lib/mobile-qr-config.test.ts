import { describe, expect, it } from "vitest";

import {
  buildMobileQrConfigPayload,
  resolveMobileQrMappings,
} from "@/lib/mobile-qr-config";
import { TypeParametre, type Parametre } from "@/types/objects";

const OBJET_ID = "550e8400-e29b-41d4-a716-446655440000";
const BASE = {
  objetId: OBJET_ID,
  estActif: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

function numerique(
  id: string,
  nom: string,
  overrides: Partial<Parametre> = {},
): Parametre {
  return {
    ...BASE,
    id,
    nom,
    type: TypeParametre.NUMERIQUE,
    regles: [],
    ...overrides,
  } as Parametre;
}

function geospatial(id: string, nom: string): Parametre {
  return {
    ...BASE,
    id,
    nom,
    type: TypeParametre.GEOSPATIAL,
    configuration: {
      zonesCercle: [],
      zonesPolygone: [],
    },
  } as Parametre;
}

function chaine(
  id: string,
  nom: string,
  valeursAutorisees: string[],
): Parametre {
  return {
    ...BASE,
    id,
    nom,
    type: TypeParametre.CHAINE,
    configuration: {
      valeursAutorisees,
      valeursDeclenchantes: [],
      severite: "avertissement",
    },
  } as Parametre;
}

describe("resolveMobileQrMappings", () => {
  it("maps parameters by alias name", () => {
    const result = resolveMobileQrMappings([
      geospatial("p1", "position"),
      numerique("p2", "batterie"),
    ]);

    expect(result.catalogue).toHaveLength(2);
    expect(result.catalogue.map((e) => e.capteurId).sort()).toEqual(
      ["batterie", "gps_position"].sort(),
    );
    expect(result.fictifs).toHaveLength(0);
  });

  it("maps a lone GEOSPATIAL parameter by type when alias is missing", () => {
    const result = resolveMobileQrMappings([geospatial("p1", "Coordonnées véhicule")]);

    expect(result.catalogue).toHaveLength(1);
    expect(result.catalogue[0]?.capteurId).toBe("gps_position");
    expect(result.fictifs).toHaveLength(0);
  });

  it("creates fictif sensors when NUMERIQUE parameters are ambiguous", () => {
    const result = resolveMobileQrMappings([
      numerique("p1", "température"),
      numerique("p2", "humidité"),
    ]);

    expect(result.catalogue).toHaveLength(0);
    expect(result.fictifs).toHaveLength(2);
    expect(result.fictifs.map((e) => e.parametreNom).sort()).toEqual(
      ["humidité", "température"].sort(),
    );
  });

  it("returns empty mappings when there are no active parameters", () => {
    const result = resolveMobileQrMappings([
      numerique("p1", "batterie", { estActif: false }),
    ]);

    expect(result.catalogue).toHaveLength(0);
    expect(result.fictifs).toHaveLength(0);
  });

  it("treats parameters without estActif as active (nested object summary)", () => {
    const result = resolveMobileQrMappings([
      {
        ...numerique("p1", "batterie"),
        estActif: undefined as unknown as boolean,
      },
      numerique("p2", "température"),
    ]);

    expect(result.catalogue).toHaveLength(1);
    expect(result.fictifs).toHaveLength(1);
  });
  it("includes CHAINE valeursPossibles in fictif entries", () => {
    const result = resolveMobileQrMappings([
      chaine("p1", "Etat moteur", ["En_regle", "En_panne", "Surchauffe"]),
    ]);

    expect(result.fictifs).toHaveLength(1);
    expect(result.fictifs[0]?.valeursPossibles).toEqual([
      "En_regle",
      "En_panne",
      "Surchauffe",
    ]);
  });
});

describe("buildMobileQrConfigPayload", () => {
  it("builds a v1 payload with canonical sending link", () => {
    const payload = buildMobileQrConfigPayload({
      objetId: OBJET_ID,
      objetNom: "Mon Téléphone",
      cleApi: "dev_test_key",
      parametres: [geospatial("p1", "position"), numerique("p2", "humidite")],
      generatedAt: "2026-07-04T09:00:00.000Z",
    });

    expect(payload.v).toBe(1);
    expect(payload.schema).toBe("geofence-mobile-config");
    expect(payload.objet.nom).toBe("Mon Téléphone");
    expect(payload.lienEnvoi).toContain(OBJET_ID);
    expect(payload.lienEnvoi).toContain("apiKey=dev_test_key");
    expect(payload.capteursCatalogue).toHaveLength(1);
    expect(payload.capteursFictifs).toHaveLength(1);
    expect(payload.capteursCatalogue.every((e) => e.activer)).toBe(true);
    expect(payload.transmissionIntervalSeconds).toBeUndefined();
  });

  it("maps explicit capteurMobileId before alias heuristics", () => {
    const result = resolveMobileQrMappings([
      numerique("p1", "temperature", { capteurMobileId: "batterie" }),
    ]);

    expect(result.catalogue).toHaveLength(1);
    expect(result.catalogue[0]?.capteurId).toBe("batterie");
    expect(result.fictifs).toHaveLength(0);
  });

  it("includes transmissionIntervalSeconds when requested", () => {
    const payload = buildMobileQrConfigPayload({
      objetId: OBJET_ID,
      objetNom: "Test",
      cleApi: "dev_key",
      parametres: [],
      includeTransmissionIntervalSeconds: true,
      suggestedTransmissionIntervalSeconds: 60,
    });

    expect(payload.transmissionIntervalSeconds).toBe(60);
  });
});
