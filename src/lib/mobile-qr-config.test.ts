import { describe, expect, it } from "vitest";

import {
  MOBILE_QR_COMPACT_MAX_BYTES,
  MOBILE_QR_MAX_BYTES,
  buildMobileQrConfigPayload,
  buildMobileQrContent,
  compactMobileQrConfigPayload,
  resolveMobileQrMappings,
  serializeCompactMobileQrConfig,
  serializeMobileQrConfig,
} from "@/lib/mobile-qr-config";
import { TypeParametre, TypeRegleAlerte, type Parametre } from "@/types/objects";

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
      transmissionIntervalSeconds: 30,
    });

    expect(payload.v).toBe(1);
    expect(payload.schema).toBe("geofence-mobile-config");
    expect(payload.objet.nom).toBe("Mon Téléphone");
    expect(payload.lienEnvoi).toContain(OBJET_ID);
    expect(payload.lienEnvoi).toContain("apiKey=dev_test_key");
    expect(payload.capteursCatalogue).toHaveLength(1);
    expect(payload.capteursFictifs).toHaveLength(1);
    expect(payload.capteursCatalogue.every((e) => e.activer)).toBe(true);
    // L6 : l'intervalle est désormais toujours présent, jamais optionnel.
    expect(payload.transmissionIntervalSeconds).toBe(30);
  });

  it("maps explicit capteurMobileId before alias heuristics", () => {
    const result = resolveMobileQrMappings([
      numerique("p1", "temperature", { capteurMobileId: "batterie" }),
    ]);

    expect(result.catalogue).toHaveLength(1);
    expect(result.catalogue[0]?.capteurId).toBe("batterie");
    expect(result.fictifs).toHaveLength(0);
  });

  it("carries the device-imposed transmissionIntervalSeconds", () => {
    const payload = buildMobileQrConfigPayload({
      objetId: OBJET_ID,
      objetNom: "Test",
      cleApi: "dev_key",
      parametres: [],
      transmissionIntervalSeconds: 60,
    });

    expect(payload.transmissionIntervalSeconds).toBe(60);
  });

  it("returns an explicit error variant instead of a silent link-only fallback (L8.1)", () => {
    // Un paramètre CHAINE par type de capteur suffit à dépasser le plafond :
    // on force un volume important de valeurs possibles pour dépasser 2 Ko.
    const bulky = Array.from({ length: 40 }, (_, index) =>
      chaine(
        `p${index}`,
        `etat_${index}`,
        Array.from({ length: 30 }, (_, i) => `valeur_${index}_${i}`),
      ),
    );

    const result = buildMobileQrContent({
      objetId: OBJET_ID,
      objetNom: "Objet volumineux",
      cleApi: "dev_key",
      parametres: bulky,
      transmissionIntervalSeconds: 300,
    });

    expect(result.kind).toBe("error");
    if (result.kind !== "error") {
      throw new Error("expected error variant");
    }
    // Aucun contenu affichable : l'appelant ne peut pas rendre un QR amputé.
    expect(result).not.toHaveProperty("content");
    expect(result.reason).toBe("size-limit");
    expect(result.observedBytes).toBeGreaterThan(result.maxBytes);
    // L8.6 : `maxBytes` décrit désormais le plafond de la forme compacte, le
    // seul repli encore envisageable une fois la forme complète écartée.
    expect(result.maxBytes).toBe(MOBILE_QR_COMPACT_MAX_BYTES);
    // Le payload complet reste exposé pour le diagnostic.
    expect(result.payload.transmissionIntervalSeconds).toBe(300);
  });

  it("falls back to the compact encoding before giving up (L8.6)", () => {
    // Volume calibré par mesure réelle plutôt que par un compte magique : on
    // ajoute des paramètres jusqu'à dépasser la forme complète, puis on vérifie
    // que la forme compacte, elle, tient encore.
    const build = (parametres: Parametre[]) =>
      buildMobileQrConfigPayload({
        objetId: OBJET_ID,
        objetNom: "Objet dense",
        cleApi: "dev_key",
        parametres,
        transmissionIntervalSeconds: 300,
      });
    const bytes = (value: string) => new TextEncoder().encode(value).length;

    const parametres: Parametre[] = [];
    let payload = build(parametres);
    while (bytes(serializeMobileQrConfig(payload)) <= MOBILE_QR_MAX_BYTES) {
      const index = parametres.length;
      parametres.push(
        chaine(
          `p${index}`,
          `etat_${index}`,
          Array.from({ length: 12 }, (_, i) => `valeur_${index}_${i}`),
        ),
      );
      payload = build(parametres);
    }

    // Préconditions : la forme compacte doit réellement sauver ce payload.
    expect(bytes(serializeCompactMobileQrConfig(payload))).toBeLessThanOrEqual(
      MOBILE_QR_COMPACT_MAX_BYTES,
    );

    const result = buildMobileQrContent({
      objetId: OBJET_ID,
      objetNom: "Objet dense",
      cleApi: "dev_key",
      parametres,
      transmissionIntervalSeconds: 300,
    });

    expect(result.kind).toBe("config");
    if (result.kind !== "config") {
      throw new Error("expected compact config variant");
    }
    expect(result.encoding).toBe("compact");
    // Compact : marqueur de forme, pas de clé `schema`.
    expect(result.content).toContain('"c":1');
    expect(result.content).not.toContain("geofence-mobile-config");
    // Rien de fonctionnel n'est perdu : mappings et intervalle sont présents.
    expect(result.content).toContain('"i":300');
    expect(result.payload.capteursFictifs).toHaveLength(parametres.length);
  });

  it("keeps the full encoding when the payload fits (L8.6)", () => {
    const result = buildMobileQrContent({
      objetId: OBJET_ID,
      objetNom: "Mon Téléphone",
      cleApi: "dev_key",
      parametres: [geospatial("p1", "position")],
      transmissionIntervalSeconds: 30,
    });

    expect(result.kind).toBe("config");
    if (result.kind !== "config") {
      throw new Error("expected config variant");
    }
    // La compaction n'est jamais appliquée par confort : elle reste un repli.
    expect(result.encoding).toBe("full");
    expect(result.content).toContain("geofence-mobile-config");
  });

  it("still returns a renderable config QR for a normal payload (L8.1)", () => {
    const result = buildMobileQrContent({
      objetId: OBJET_ID,
      objetNom: "Mon Téléphone",
      cleApi: "dev_key",
      parametres: [geospatial("p1", "position"), numerique("p2", "humidite")],
      transmissionIntervalSeconds: 30,
    });

    expect(result.kind).toBe("config");
    if (result.kind !== "config") {
      throw new Error("expected config variant");
    }
    expect(result.content).toContain("geofence-mobile-config");
    expect(result.payload.transmissionIntervalSeconds).toBe(30);
  });

  it("projects the full payload onto a functionally equivalent compact form (L8.6)", () => {
    const payload = buildMobileQrConfigPayload({
      objetId: OBJET_ID,
      objetNom: "Objet dense",
      cleApi: "dev_key",
      parametres: [
        geospatial("p1", "position"),
        chaine("p2", "Etat moteur", ["En_regle", "En_panne"]),
      ],
      generatedAt: "2026-07-04T09:00:00.000Z",
      transmissionIntervalSeconds: 120,
    });

    const compact = compactMobileQrConfigPayload(payload);

    expect(compact.c).toBe(1);
    expect(compact.v).toBe(1);
    expect(compact.o).toBe(OBJET_ID);
    expect(compact.l).toBe(payload.lienEnvoi);
    // L6 : l'intervalle imposé survit à la compaction, il n'est jamais omis.
    expect(compact.i).toBe(120);
    expect(compact.d?.t).toBe("mobile_app");
    expect(compact.k).toHaveLength(1);
    expect(compact.k?.[0]?.k).toBe("gps_position");
    // Les valeurs possibles des paramètres CHAINE sont conservées telles quelles.
    expect(compact.f?.[0]?.v).toEqual(["En_regle", "En_panne"]);
    // Seule la métadonnée de diagnostic est abandonnée.
    expect(compact).not.toHaveProperty("generatedAt");
  });

  it("clamps an out-of-range transmissionIntervalSeconds (L6)", () => {
    const tooSmall = buildMobileQrConfigPayload({
      objetId: OBJET_ID,
      objetNom: "Test",
      cleApi: "dev_key",
      parametres: [],
      transmissionIntervalSeconds: 1,
    });
    const tooLarge = buildMobileQrConfigPayload({
      objetId: OBJET_ID,
      objetNom: "Test",
      cleApi: "dev_key",
      parametres: [],
      transmissionIntervalSeconds: 90_000,
    });

    expect(tooSmall.transmissionIntervalSeconds).toBe(5);
    expect(tooLarge.transmissionIntervalSeconds).toBe(86_400);
  });
});

describe("limites d'alerte", () => {
  const seuil = (direction: "min" | "max", valeur: number) => ({ type: TypeRegleAlerte.SEUIL_SIMPLE, direction, valeur });

  it("sont transmises au téléphone, y compris dans le QR compact", () => {
    const parametres = [
      numerique("p1", "Pression", { regles: [seuil("min", 200), seuil("max", 800)] } as Partial<Parametre>),
      numerique("p2", "Débit"),
    ];
    const { fictifs } = resolveMobileQrMappings(parametres);
    expect(fictifs[0].limites).toEqual({ min: 200, max: 800 });
    expect(fictifs[1]).not.toHaveProperty("limites");

    const payload = buildMobileQrConfigPayload({
      objetId: OBJET_ID, objetNom: "Cuve", cleApi: "k", parametres, transmissionIntervalSeconds: 30,
    });
    expect(compactMobileQrConfigPayload(payload).f?.[0].m).toEqual({ min: 200, max: 800 });
  });
});
