import { describe, expect, it } from "vitest";

import {
  parseTemplateValeursAutorisees,
  resolveTemplateMobileMappings,
} from "@/lib/template-mobile-mapping";
import { TypeParametre, type DefinitionTypeParametre } from "@/types/objects";

describe("resolveTemplateMobileMappings", () => {
  it("maps Position + Etat moteur like a Véhicule template", () => {
    const types: DefinitionTypeParametre[] = [
      { nom: "Position", type: TypeParametre.GEOSPATIAL, obligatoire: true },
      {
        nom: "État moteur",
        type: TypeParametre.CHAINE,
        obligatoire: false,
        valeursAutorisees: ["ON", "OFF"],
      },
    ];

    const { catalogue, fictifs } = resolveTemplateMobileMappings(types);

    expect(catalogue).toHaveLength(1);
    expect(catalogue[0]?.capteurId).toBe("gps_position");
    expect(catalogue[0]?.parametreNom).toBe("Position");

    expect(fictifs).toHaveLength(1);
    expect(fictifs[0]?.parametreNom).toBe("État moteur");
    expect(fictifs[0]?.valeursPossibles).toEqual(["ON", "OFF"]);
  });

  it("prefers explicit capteurMobileId over alias heuristics", () => {
    const types: DefinitionTypeParametre[] = [
      {
        nom: "Position",
        type: TypeParametre.GEOSPATIAL,
        obligatoire: true,
        capteurMobileId: "gps_position",
      },
      {
        nom: "Vitesse",
        type: TypeParametre.NUMERIQUE,
        obligatoire: true,
        capteurMobileId: "gps_vitesse",
      },
    ];

    const { catalogue, fictifs } = resolveTemplateMobileMappings(types);

    expect(catalogue.map((entry) => entry.capteurId)).toEqual([
      "gps_position",
      "gps_vitesse",
    ]);
    expect(fictifs).toHaveLength(0);
  });
});

describe("parseTemplateValeursAutorisees", () => {
  it("splits comma and semicolon separated values", () => {
    expect(parseTemplateValeursAutorisees("ON, OFF; EN_PANNE")).toEqual([
      "ON",
      "OFF",
      "EN_PANNE",
    ]);
  });
});
