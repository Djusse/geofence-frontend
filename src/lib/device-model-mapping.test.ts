import { describe, expect, it } from "vitest";
import { mesureDepuisChamp } from "./device-model-mapping";

describe("mesureDepuisChamp", () => {
  it("devine le nom et le type", () => {
    expect(mesureDepuisChamp({ chemin: "data.outsideTemp", valeur: 4.2 }, [])).toEqual({ nom: "Outside temp", type: "NUMERIC", chemin: "data.outsideTemp" });
    expect(mesureDepuisChamp({ chemin: "sensors.humidity.value", valeur: "55 %" }, [])).toMatchObject({ nom: "Humidity", type: "NUMERIC" });
    expect(mesureDepuisChamp({ chemin: "state['door.open']", valeur: "yes" }, [])).toMatchObject({ type: "STRING" });
    expect(mesureDepuisChamp({ chemin: "at", valeur: "2026-12-26T09:00:00Z" }, [])).toMatchObject({ type: "STRING" });
  });

  it("réunit latitude et longitude, quel que soit le champ choisi", () => {
    const champs = [{ chemin: "gps.lat", valeur: 3.8 }, { chemin: "gps.lon", valeur: 11.5 }];
    for (const champ of champs) {
      expect(mesureDepuisChamp(champ, champs)).toMatchObject({ type: "GEOSPATIAL", chemin: "gps.lat", cheminLongitude: "gps.lon" });
    }
    expect(mesureDepuisChamp(champs[0], [champs[0]])).toMatchObject({ type: "NUMERIC" });
  });
});
