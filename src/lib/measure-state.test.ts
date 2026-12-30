import { describe, expect, it } from "vitest";
import { estEnDirect, etatMesure } from "./measure-state";
import { TypeParametre, TypeRegleAlerte, type Parametre } from "@/types/objects";

const p = (x: object) => ({ id: "p", nom: "m", ...x }) as unknown as Parametre;
const cercle = (type: string) => p({
  type: TypeParametre.GEOSPATIAL,
  configuration: {
    zonesPolygone: [],
    zonesCercle: [{ nom: "z", estActive: true, rayonMetres: 500, centre: { type: "Point", coordinates: [11.5, 3.86] }, regles: [{ type }] }],
  },
});
const ici = JSON.stringify({ lat: 3.8601, lng: 11.5 }), loin = JSON.stringify({ Position: { lat: 3.9, lng: 11.5 } });

describe("etatMesure", () => {
  it("compare un nombre à ses limites", () => {
    const v = p({ type: TypeParametre.NUMERIQUE, unite: "km/h", regles: [{ type: TypeRegleAlerte.SEUIL_SIMPLE, direction: "max", valeur: 45 }] });
    expect(etatMesure(v, 30).verdict?.alerte).toBe(false);
    expect(etatMesure(v, 46).verdict?.alerte).toBe(true);
    expect(etatMesure(p({ type: TypeParametre.NUMERIQUE, regles: [] }), 46).verdict).toBeUndefined();
  });

  it("signale une zone quittée ou interdite", () => {
    expect(etatMesure(cercle("SORTIE"), ici).verdict?.alerte).toBe(false);
    expect(etatMesure(cercle("SORTIE"), loin).verdict?.alerte).toBe(true);
    expect(etatMesure(cercle("ENTREE"), ici).verdict?.alerte).toBe(true);
    expect(etatMesure(cercle("ENTREE"), loin).verdict?.alerte).toBe(false);
  });

  it("signale un état surveillé", () => {
    const e = p({ type: TypeParametre.CHAINE, configuration: { valeursAutorisees: ["ouvert", "fermé"], valeursDeclenchantes: ["ouvert"] } });
    expect(etatMesure(e, "ouvert").verdict?.alerte).toBe(true);
    expect(etatMesure(e, "fermé").verdict?.alerte).toBe(false);
  });
});

it("un appareil est en direct tant qu'il n'a pas manqué trois envois", () => {
  const t = Date.parse("2026-12-27T10:00:00Z");
  expect(estEnDirect("2026-12-27T09:59:00Z", 30, t)).toBe(true);
  expect(estEnDirect("2026-12-27T09:50:00Z", 30, t)).toBe(false);
  expect(estEnDirect("2026-12-27T09:50:00Z", 300, t)).toBe(true);
  expect(estEnDirect(null, 30, t)).toBe(false);
});
