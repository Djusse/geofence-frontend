/**
 * Modèle du formulaire « Que surveiller, et quand m'alerter ? ».
 *
 * Une mesure du formulaire correspond à un paramètre de l'API : ce fichier passe de l'un à
 * l'autre et résume une règle en une phrase. Aucune dépendance à React.
 */
import { tr } from "@/i18n/tr";
import { getDeviceSensor } from "@/lib/device-profiles";
import { inferCatalogSensorId } from "@/lib/mobile-qr-config";
import { contourSansCroisement } from "@/lib/zone-shape";
import { validerFormatValeurChaine, validerPlagesHoraires } from "@/lib/validators";
import { ActionRegleZone, TypeRegleZone, type ParametreGeospatial } from "@/types/geospatial";
import {
  DeviceKind, TypeParametre, TypeRegleAlerte,
  type Parametre, type RegleAlerteNumerique,
} from "@/types/objects";

export interface Point { lat: number; lng: number }
export type ModeAlerte = "aucune" | "limite" | "horaire" | "variation";
export type FormeZone = "cercle" | "polygone" | "trajet" | "aucune";
export type SensVariation = "baisse" | "hausse" | "variation";

export interface PlageForm { id: string; debut: string; fin: string; min: string; max: string }
export interface EtatForm { valeur: string; alerte: boolean }

export interface MeasureForm {
  type: TypeParametre;
  /** Capteur du téléphone, ou null pour une mesure personnalisée. */
  capteur: string | null;
  nom: string;
  unite: string;
  // Nombre
  mode: ModeAlerte;
  min: string;
  max: string;
  plages: PlageForm[];
  sens: SensVariation;
  pourcentage: string;
  minutes: string;
  /** Règles d'un autre genre déjà présentes : elles sont conservées. */
  autresRegles: RegleAlerteNumerique[];
  // État
  etats: EtatForm[];
  // Position
  forme: FormeZone;
  centre?: Point;
  rayon: number;
  contour: Point[];
  trajet: Point[];
  tolerance: number;
  sensZone: "sortie" | "entree";
  nomZone: string;
  /** Zones que le formulaire ne modifie pas : elles sont conservées. */
  autresZones: ParametreGeospatial;
}

export type ErreursMesure = Partial<Record<"nom" | "unite" | "alerte" | "etats" | "zone", string>>;

export const uid = () => Math.random().toString(36).slice(2, 9);
export const nouvellePlage = (): PlageForm => ({ id: uid(), debut: "08:00", fin: "18:00", min: "", max: "" });
const SANS_ZONE = (): ParametreGeospatial => ({ zonesCercle: [], zonesPolygone: [] });

export function capteurTelephone(id: string | null | undefined) {
  return getDeviceSensor(DeviceKind.MOBILE_APP, id);
}

/** Capteur du téléphone qui alimente un paramètre : choix enregistré, sinon déduit du nom. */
export function capteurDe(parametre: Parametre): string | null {
  const id = parametre.capteurMobileId ?? inferCatalogSensorId(parametre.nom, parametre.type);
  return capteurTelephone(id) ? id! : null;
}

/** Vrai si le téléphone n'a pas de capteur pour ce paramètre : l'application en tire une valeur au hasard. */
export function estSimulee(parametre: Parametre): boolean {
  return capteurDe(parametre) === null;
}

export function nouveauFormulaire(type: TypeParametre, capteur: string | null = null): MeasureForm {
  const definition = capteurTelephone(capteur);
  return {
    type, capteur,
    nom: definition?.label ?? "",
    unite: definition?.unit ?? "",
    mode: "limite",
    min: capteur === "batterie" ? "20" : "",
    max: "",
    plages: [nouvellePlage()],
    sens: "baisse", pourcentage: "", minutes: "",
    autresRegles: [],
    etats: (definition?.valeursPossibles ?? []).map((valeur) => ({ valeur, alerte: false })),
    forme: "cercle", rayon: 500, contour: [], trajet: [], tolerance: 100,
    sensZone: "sortie", nomZone: "", autresZones: SANS_ZONE(),
  };
}

// ---------------------------------------------------------------------------
// Paramètre existant → formulaire
// ---------------------------------------------------------------------------

const texte = (n: number | null | undefined) => (n == null ? "" : String(n));

export function formulaireDepuis(p: Parametre): MeasureForm {
  const f: MeasureForm = { ...nouveauFormulaire(p.type), capteur: capteurDe(p), nom: p.nom, min: "" };

  if (p.type === TypeParametre.NUMERIQUE) {
    const regles = p.regles ?? [];
    f.unite = p.unite ?? capteurTelephone(f.capteur)?.unit ?? "";
    const premier = regles[0]?.type;
    f.mode = premier === TypeRegleAlerte.SEUIL_DYNAMIQUE ? "horaire"
      : premier === TypeRegleAlerte.TENDANCE ? "variation"
        : premier ? "limite" : "aucune";
    for (const r of regles) {
      if (r.type !== premier) f.autresRegles.push(r);
      else if (r.type === TypeRegleAlerte.SEUIL_SIMPLE) f[r.direction] = texte(r.valeur);
      else if (r.type === TypeRegleAlerte.SEUIL_DYNAMIQUE) {
        f.plages = r.plagesHoraires.map((h) => ({
          id: uid(), debut: h.heureDebut.slice(0, 5), fin: h.heureFin.slice(0, 5),
          min: texte(h.valeurMin), max: texte(h.valeurMax),
        }));
      } else if (r.type === TypeRegleAlerte.TENDANCE) {
        f.sens = r.direction;
        f.pourcentage = texte(r.deltaValeur);
        f.minutes = String(Math.round(r.fenetreSecondes / 60));
      }
    }
  }

  if (p.type === TypeParametre.CHAINE) {
    const c = p.configuration;
    f.etats = (c?.valeursAutorisees ?? []).map((valeur) => ({
      valeur, alerte: (c.valeursDeclenchantes ?? []).includes(valeur),
    }));
  }

  if (p.type === TypeParametre.GEOSPATIAL) {
    const [cercle, ...cercles] = p.configuration?.zonesCercle ?? [];
    const [polygone, ...polygones] = p.configuration?.zonesPolygone ?? [];
    const trajet = p.configuration?.trajetPredefini;
    f.autresZones = { zonesCercle: cercles, zonesPolygone: polygones };
    const point = ([lng, lat]: number[]): Point => ({ lat, lng });
    if (cercle) {
      f.forme = "cercle";
      f.centre = point(cercle.centre.coordinates);
      f.rayon = cercle.rayonMetres;
      if (polygone) f.autresZones.zonesPolygone = [polygone, ...polygones];
    } else if (polygone) {
      f.forme = "polygone";
      f.contour = (polygone.polygone.coordinates[0] ?? []).slice(0, -1).map(point);
    } else if (trajet) {
      f.forme = "trajet";
      f.trajet = trajet.ligne.coordinates.map(point);
      f.tolerance = trajet.toleranceMetres;
    } else f.forme = "aucune";
    const zone = cercle ?? polygone;
    if (zone) {
      f.nomZone = zone.nom;
      f.sensZone = zone.regles?.[0]?.type === TypeRegleZone.ENTREE ? "entree" : "sortie";
      f.autresZones.trajetPredefini = trajet;
    } else if (trajet) f.nomZone = trajet.nom;
  }
  return f;
}

// ---------------------------------------------------------------------------
// Vérification
// ---------------------------------------------------------------------------

/** Accepte la virgule décimale ; null si le champ est vide, NaN si ce n'est pas un nombre. */
export function nombre(saisie: string): number | null {
  const t = saisie.trim().replace(",", ".");
  return t === "" ? null : Number(t);
}

export function verifierLimites(min: string, max: string): string | null {
  const a = nombre(min), b = nombre(max);
  if (a === null && b === null) return tr("Indiquez au moins une limite, ou choisissez « Jamais ».");
  if (Number.isNaN(a) || Number.isNaN(b)) return tr("Les limites doivent être des nombres.");
  if (a !== null && b !== null && a >= b) return tr("La limite basse doit être inférieure à la limite haute.");
  return null;
}

export function verifierEtat(valeur: string, existants: EtatForm[]): string | null {
  if (existants.some((e) => e.valeur.toLowerCase() === valeur.trim().toLowerCase())) return tr("Cet état existe déjà.");
  return validerFormatValeurChaine(valeur.trim());
}

export function verifier(f: MeasureForm): ErreursMesure {
  const e: ErreursMesure = {};
  const nom = f.nom.trim();
  if (nom.length < 2) e.nom = tr("Donnez un nom à cette mesure (2 caractères au moins).");

  if (f.type === TypeParametre.NUMERIQUE) {
    if (f.unite.trim().length > 20) e.unite = tr("L'unité ne peut pas dépasser 20 caractères.");
    let alerte: string | null = null;
    if (f.mode === "limite") alerte = verifierLimites(f.min, f.max);
    if (f.mode === "horaire") {
      alerte = f.plages.length === 0 ? tr("Ajoutez au moins un horaire.") : null;
      for (const p of f.plages) alerte ??= verifierLimites(p.min, p.max);
      alerte ??= validerPlagesHoraires(f.plages.map((p) => ({
        id: p.id, heureDebut: p.debut, heureFin: p.fin,
        minActif: nombre(p.min) !== null, minValeur: p.min, maxActif: nombre(p.max) !== null, maxValeur: p.max,
      })));
    }
    if (f.mode === "variation") {
      const pct = nombre(f.pourcentage), min = nombre(f.minutes);
      if (pct === null || !(pct >= 0.1 && pct <= 100)) alerte = tr("Indiquez un pourcentage entre 0,1 et 100.");
      else if (min === null || !Number.isInteger(min) || min < 1) alerte = tr("Indiquez une durée d'au moins 1 minute.");
    }
    if (alerte) e.alerte = alerte;
  }

  if (f.type === TypeParametre.CHAINE && f.etats.length === 0) e.etats = tr("Ajoutez au moins un état possible.");

  if (f.type === TypeParametre.GEOSPATIAL) {
    if (f.forme === "cercle" && !f.centre) e.zone = tr("Cliquez sur la carte pour placer la zone.");
    if (f.forme === "polygone" && contourSansCroisement(f.contour).length < 3) e.zone = tr("Placez au moins 3 points sur la carte.");
    if (f.forme === "trajet" && f.trajet.length < 2) e.zone = tr("Placez au moins le départ et l'arrivée sur la carte.");
  }
  return e;
}

// ---------------------------------------------------------------------------
// Formulaire → API
// ---------------------------------------------------------------------------

export function versParametre(f: MeasureForm, objetId: string): Partial<Parametre> {
  const now = new Date().toISOString();
  const base = {
    nom: f.nom.trim(), objetId, estActif: true,
    // `null` efface l'ancien capteur ; une clé absente le laisserait en place.
    capteurMobileId: (f.capteur ?? null) as string | undefined,
  };
  const communs = () => ({
    id: uid(), parametreId: "", severite: "avertissement" as const, estActif: true, createdAt: now, updatedAt: now,
  });

  if (f.type === TypeParametre.NUMERIQUE) {
    const genre = f.mode === "aucune" ? null : GENRE[f.mode];
    const regles: RegleAlerteNumerique[] = genre ? f.autresRegles.filter((r) => r.type !== genre) : [];
    if (f.mode === "limite") {
      const min = nombre(f.min), max = nombre(f.max);
      if (min !== null) regles.push({ ...communs(), type: TypeRegleAlerte.SEUIL_SIMPLE, direction: "min", valeur: min });
      if (max !== null) regles.push({ ...communs(), type: TypeRegleAlerte.SEUIL_SIMPLE, direction: "max", valeur: max });
    } else if (f.mode === "horaire") {
      regles.push({
        ...communs(), type: TypeRegleAlerte.SEUIL_DYNAMIQUE,
        plagesHoraires: f.plages.map((p) => ({
          heureDebut: p.debut, heureFin: p.fin,
          valeurMin: nombre(p.min) ?? undefined, valeurMax: nombre(p.max) ?? undefined,
        })),
      });
    } else if (f.mode === "variation") {
      regles.push({
        ...communs(), type: TypeRegleAlerte.TENDANCE, direction: f.sens,
        deltaValeur: nombre(f.pourcentage)!, fenetreSecondes: nombre(f.minutes)! * 60,
      });
    }
    return { ...base, type: TypeParametre.NUMERIQUE, unite: f.unite.trim(), regles };
  }

  if (f.type === TypeParametre.CHAINE) {
    return {
      ...base, type: TypeParametre.CHAINE,
      configuration: {
        valeursAutorisees: f.etats.map((e) => e.valeur),
        valeursDeclenchantes: f.etats.filter((e) => e.alerte).map((e) => e.valeur),
        severite: "avertissement",
      },
    };
  }

  const zone = (type: TypeRegleZone) => ({
    id: uid(), estActive: true, createdAt: now, updatedAt: now,
    regles: [{ type, action: ActionRegleZone.ALERTE, severite: "avertissement" as const }],
  });
  const sens = f.sensZone === "entree" ? TypeRegleZone.ENTREE : TypeRegleZone.SORTIE;
  const xy = (p: Point): [number, number] => [p.lng, p.lat];
  const configuration: ParametreGeospatial = f.forme === "aucune" ? SANS_ZONE() : {
    ...f.autresZones, zonesCercle: [...f.autresZones.zonesCercle], zonesPolygone: [...f.autresZones.zonesPolygone],
  };
  if (f.forme === "cercle" && f.centre) {
    configuration.zonesCercle.unshift({
      ...zone(sens), nom: f.nomZone.trim() || tr("Zone principale"),
      centre: { type: "Point", coordinates: xy(f.centre) }, rayonMetres: f.rayon,
    });
  } else if (f.forme === "polygone") {
    const contour = contourSansCroisement(f.contour);
    configuration.zonesPolygone.unshift({
      ...zone(sens), nom: f.nomZone.trim() || tr("Zone principale"),
      polygone: { type: "Polygon", coordinates: [[...contour, contour[0]].map(xy)] },
    });
  } else if (f.forme === "trajet") {
    configuration.trajetPredefini = {
      ...zone(TypeRegleZone.SORTIE), nom: f.nomZone.trim() || tr("Trajet principal"),
      ligne: { type: "LineString", coordinates: f.trajet.map(xy) },
      pointsPassage: f.trajet.map((p, i) => ({ position: xy(p), ordre: i + 1 })),
      toleranceMetres: f.tolerance,
    };
  }
  return { ...base, type: TypeParametre.GEOSPATIAL, configuration };
}

const GENRE: Record<Exclude<ModeAlerte, "aucune">, TypeRegleAlerte> = {
  limite: TypeRegleAlerte.SEUIL_SIMPLE,
  horaire: TypeRegleAlerte.SEUIL_DYNAMIQUE,
  variation: TypeRegleAlerte.TENDANCE,
};

// ---------------------------------------------------------------------------
// Textes
// ---------------------------------------------------------------------------

export function libelleEtat(valeur: string): string {
  switch (valeur) {
    case "EN_CHARGE": return tr("En charge");
    case "SUR_BATTERIE": return tr("Sur batterie");
    case "PLEINE": return tr("Pleine");
    case "FAIBLE": return tr("Faible");
    case "WIFI": return tr("Wi-Fi");
    case "MOBILE": return tr("Réseau mobile");
    case "MOBILE_4G": return "4G";
    case "MOBILE_3G": return "3G";
    case "HORS_LIGNE": return tr("Hors ligne");
    default: return valeur;
  }
}

export function formatDistance(metres: number): string {
  return metres < 1000 ? `${metres} m` : `${String(+(metres / 1000).toFixed(1)).replace(".", tr(","))} km`;
}

function resumeRegles(regles: RegleAlerteNumerique[], unite: string): string[] {
  const u = unite ? ` ${unite}` : "";
  const v = (n: number) => String(n).replace(".", tr(","));
  const min = regles.find((r) => r.type === TypeRegleAlerte.SEUIL_SIMPLE && r.direction === "min");
  const max = regles.find((r) => r.type === TypeRegleAlerte.SEUIL_SIMPLE && r.direction === "max");
  const bas = min && "valeur" in min ? v(min.valeur) + u : null;
  const haut = max && "valeur" in max ? v(max.valeur) + u : null;
  const phrases: string[] = [];
  if (bas && haut) phrases.push(tr("Alerte sous {0} ou au-dessus de {1}", bas, haut));
  else if (bas) phrases.push(tr("Alerte sous {0}", bas));
  else if (haut) phrases.push(tr("Alerte au-dessus de {0}", haut));
  for (const r of regles) {
    if (r.type === TypeRegleAlerte.SEUIL_DYNAMIQUE) phrases.push(tr("Alerte selon l'heure de la journée"));
    if (r.type === TypeRegleAlerte.TENDANCE) {
      const minutes = Math.round(r.fenetreSecondes / 60);
      phrases.push(r.direction === "baisse" ? tr("Alerte si baisse de {0} % en {1} min", v(r.deltaValeur), minutes)
        : r.direction === "hausse" ? tr("Alerte si hausse de {0} % en {1} min", v(r.deltaValeur), minutes)
          : tr("Alerte si variation de {0} % en {1} min", v(r.deltaValeur), minutes));
    }
  }
  return phrases;
}

/** Résume en une phrase quand un paramètre alerte ; null si ses règles ne sont pas chargées. */
export function resumeAlerte(p: Partial<Parametre>): string | null {
  const phrases: string[] = [];
  if (p.type === TypeParametre.NUMERIQUE) {
    if (!p.regles) return null;
    phrases.push(...resumeRegles(p.regles, p.unite ?? ""));
  } else if (p.type === TypeParametre.CHAINE) {
    if (!p.configuration) return null;
    const declenchantes = p.configuration.valeursDeclenchantes ?? [];
    if (declenchantes.length) phrases.push(tr("Alerte si : {0}", declenchantes.map(libelleEtat).join(", ")));
  } else if (p.type === TypeParametre.GEOSPATIAL) {
    if (!p.configuration) return null;
    const zones = [...(p.configuration.zonesCercle ?? []), ...(p.configuration.zonesPolygone ?? [])];
    if (zones.length === 1) {
      phrases.push(zones[0].regles?.[0]?.type === TypeRegleZone.ENTREE
        ? tr("Alerte s'il entre dans la zone") : tr("Alerte s'il sort de la zone"));
    } else if (zones.length > 1) phrases.push(tr("{0} zones surveillées", zones.length));
    if (p.configuration.trajetPredefini) phrases.push(tr("Alerte s'il s'écarte du trajet"));
  }
  return phrases.length ? phrases.join(" · ") : tr("Enregistrée, sans alerte");
}
