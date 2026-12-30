import { describe, expect, it } from "vitest";
import { celluleCsv, lireListeCapteurs } from "./device-manager-service";

describe("import et export des capteurs", () => {
  it("lit une liste collée ou un CSV, sans doublon ni ligne vide", () => {
    expect(lireListeCapteurs('AA:01;Frigo\n\n"AA:02","Congélateur"\r\nAA:03\nAA:01;Encore')).toEqual([
      { identifiant: "AA:01", nom: "Frigo" },
      { identifiant: "AA:02", nom: "Congélateur" },
      { identifiant: "AA:03", nom: undefined },
    ]);
  });

  it("neutralise les formules et les guillemets", () => {
    expect(celluleCsv('=1+1')).toBe(`"'=1+1"`);
    expect(celluleCsv('Sonde "A"')).toBe('"Sonde ""A"""');
    expect(celluleCsv(null)).toBe('""');
  });
});
