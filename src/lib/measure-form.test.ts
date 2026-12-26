import { describe, expect, it } from "vitest";
import { DeviceKind, TypeParametre, TypeRegleAlerte, type Parametre } from "@/types/objects";
import { capteurDe, formulaireDepuis, nouveauFormulaire, resumeAlerte, verifier, verifierEtat, versParametre, type MeasureForm } from "./measure-form";
import { resolveMobileQrMappings } from "./mobile-qr-config";
import { capteurTelephone } from "./measure-form";

const enregistre = (f: MeasureForm) => ({ id: "p1", createdAt: "", updatedAt: "", ...versParametre(f, "o1") }) as Parametre;
const allerRetour = (f: MeasureForm) => formulaireDepuis(enregistre(f));

describe("mesure chiffrée", () => {
  const vitesse = nouveauFormulaire(TypeParametre.NUMERIQUE, "gps_vitesse");

  it("reprend le nom et l'unité du capteur", () => {
    expect(vitesse).toMatchObject({ nom: "Vitesse", unite: "km/h", mode: "limite" });
    expect(capteurTelephone("gps_vitesse")?.type).toBe(TypeParametre.NUMERIQUE);
    expect(DeviceKind.MOBILE_APP).toBe("mobile_app");
  });

  it("exige au moins une limite, sauf si on ne veut pas d'alerte", () => {
    expect(verifier(vitesse).alerte).toBeDefined();
    expect(verifier({ ...vitesse, mode: "aucune" })).toEqual({});
    expect(verifier({ ...vitesse, max: "90" })).toEqual({});
    expect(verifier({ ...vitesse, min: "90", max: "10" }).alerte).toBeDefined();
    expect(verifier({ ...vitesse, max: "abc" }).alerte).toBeDefined();
  });

  it("accepte la virgule et résume la règle", () => {
    const p = versParametre({ ...vitesse, min: "2,5", max: "90" }, "o1");
    expect(resumeAlerte(p)).toBe("Alerte sous 2,5 km/h ou au-dessus de 90 km/h");
  });

  it("retrouve chaque genre de règle à la modification", () => {
    expect(allerRetour({ ...vitesse, max: "90" })).toMatchObject({ mode: "limite", min: "", max: "90" });
    expect(allerRetour({ ...vitesse, mode: "aucune" }).mode).toBe("aucune");
    expect(allerRetour({ ...vitesse, mode: "variation", sens: "hausse", pourcentage: "15", minutes: "10" }))
      .toMatchObject({ mode: "variation", sens: "hausse", pourcentage: "15", minutes: "10" });
    const horaire = allerRetour({ ...vitesse, mode: "horaire", plages: [{ id: "a", debut: "22:00", fin: "06:00", min: "", max: "0" }] });
    expect(horaire.plages).toMatchObject([{ debut: "22:00", fin: "06:00", min: "", max: "0" }]);
  });

  it("conserve les règles d'un autre genre", () => {
    const p = enregistre({ ...vitesse, max: "90" });
    const tendance = versParametre({ ...vitesse, mode: "variation", pourcentage: "5", minutes: "1" }, "o1");
    if (p.type !== TypeParametre.NUMERIQUE || tendance.type !== TypeParametre.NUMERIQUE) throw new Error();
    p.regles = [...p.regles, ...tendance.regles!];
    const sortie = versParametre({ ...formulaireDepuis(p), max: "80" }, "o1");
    expect("regles" in sortie && sortie.regles?.map((r) => r.type)).toEqual([TypeRegleAlerte.TENDANCE, TypeRegleAlerte.SEUIL_SIMPLE]);
  });

  it("garde le capteur du téléphone après un renommage", () => {
    const p = enregistre({ ...vitesse, nom: "Vitesse du camion", max: "90" });
    expect(capteurDe(p)).toBe("gps_vitesse");
    expect(resolveMobileQrMappings([p])).toMatchObject({ catalogue: [{ capteurId: "gps_vitesse" }], fictifs: [] });
  });
});

describe("état et position", () => {
  it("retrouve les états qui alertent", () => {
    const f = nouveauFormulaire(TypeParametre.CHAINE, "batterie_etat");
    f.etats = f.etats.map((e) => ({ ...e, alerte: e.valeur === "FAIBLE" }));
    expect(allerRetour(f).etats).toEqual(f.etats);
    expect(resumeAlerte(versParametre(f, "o1"))).toBe("Alerte si : Faible");
  });

  it("garde les autres zones quand on modifie la première", () => {
    const f = { ...nouveauFormulaire(TypeParametre.GEOSPATIAL, "gps_position"), centre: { lat: 3.8, lng: 11.5 }, sensZone: "entree" as const };
    const p = enregistre(f);
    if (p.type !== TypeParametre.GEOSPATIAL) throw new Error();
    p.configuration.zonesCercle.push({ ...p.configuration.zonesCercle[0], nom: "Garage" });
    const relu = formulaireDepuis(p);
    expect(relu).toMatchObject({ forme: "cercle", centre: { lat: 3.8, lng: 11.5 }, rayon: 500, sensZone: "entree" });
    const sortie = versParametre({ ...relu, rayon: 1000 }, "o1");
    if (sortie.type !== TypeParametre.GEOSPATIAL) throw new Error();
    expect(sortie.configuration!.zonesCercle.map((z) => [z.nom, z.rayonMetres])).toEqual([["Zone principale", 1000], ["Garage", 500]]);
  });

  it("ferme le contour et refuse un tracé incomplet", () => {
    const f = { ...nouveauFormulaire(TypeParametre.GEOSPATIAL), nom: "Zone", forme: "polygone" as const, contour: [{ lat: 0, lng: 0 }, { lat: 0, lng: 1 }] };
    expect(verifier(f).zone).toBeDefined();
    f.contour.push({ lat: 1, lng: 1 });
    expect(allerRetour(f).contour).toEqual(f.contour);
    expect(resumeAlerte(versParametre({ ...f, forme: "aucune" }, "o1"))).toBe("Enregistrée, sans alerte");
  });
});

describe("verifierEtat", () => {
  it("accepte les accents, comme le serveur, et refuse les doublons et la ponctuation", () => {
    expect(verifierEtat("fermé", [])).toBeNull();
    expect(verifierEtat("Fermé", [{ valeur: "fermé", alerte: false }])).not.toBeNull();
    expect(verifierEtat("ouvert!", [])).not.toBeNull();
  });
});
