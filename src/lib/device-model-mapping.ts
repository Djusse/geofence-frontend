import { tr } from "@/i18n/tr";
import type { MesureModele } from "./device-manager-service";

type ChampRecu = { chemin: string; valeur: unknown };

const LATITUDE = /^(lat|latitude|la)$/i;
const LONGITUDE = /^(lon|lng|long|longitude|lo)$/i;

function dernierNom(chemin: string): string {
  const parties = chemin.replace(/\['([^']*)']/g, ".$1").replace(/\[\d+]/g, "").split(".").filter(Boolean);
  const nom = parties.at(-1) ?? "";
  // « sensors.temperature.value » : c'est le nom précédent qui renseigne.
  return /^(value|valeur|val|v)$/i.test(nom) && parties.length > 1 ? parties.at(-2)! : nom;
}

function parent(chemin: string): string {
  return chemin.slice(0, Math.max(0, chemin.lastIndexOf(".")));
}

/** Propose une mesure à partir d'une valeur reçue : nom lisible, type, latitude et longitude réunies. */
export function mesureDepuisChamp(champ: ChampRecu, tous: ChampRecu[]): MesureModele {
  const nom = dernierNom(champ.chemin);
  if (LATITUDE.test(nom) || LONGITUDE.test(nom)) {
    const voisins = tous.filter((c) => parent(c.chemin) === parent(champ.chemin));
    const lat = voisins.find((c) => LATITUDE.test(dernierNom(c.chemin)));
    const lng = voisins.find((c) => LONGITUDE.test(dernierNom(c.chemin)));
    if (lat && lng) {
      return { nom: tr("Position"), type: "GEOSPATIAL", chemin: lat.chemin, cheminLongitude: lng.chemin };
    }
  }
  const lisible = nom.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").toLowerCase().trim();
  const numerique = typeof champ.valeur === "number"
    || (typeof champ.valeur === "string" && /^\s*[+-]?\d+([.,]\d+)?\s*(%|°?[a-z]{1,4})?\s*$/i.test(champ.valeur));
  return {
    nom: lisible ? lisible[0].toUpperCase() + lisible.slice(1) : tr("Mesure"),
    type: numerique ? "NUMERIC" : "STRING",
    chemin: champ.chemin,
  };
}
