/**
 * Validation utilities for all data models.
 * All functions are pure (no side effects).
 * Error messages are in French.
 *
 * Requirements: 4.8, 16.2, 18.3
 */

import { tr } from "@/i18n/tr";
import type {
  ObjetSurveille,
  ParametreNumerique,
  ParametreGeospatialComplet,
  ParametreChaine,
} from "@/types";

// ---------------------------------------------------------------------------
// English-named API (required by task 4.2)
// These wrap the French-named implementations below.
// ---------------------------------------------------------------------------

/**
 * Validates an email address.
 * Returns an error message (string) if invalid, undefined if valid.
 */
export function validateEmail(email: string): string | undefined {
  return validerEmail(email) ?? undefined;
}

/**
 * Validates a password.
 * Minimum 8 characters, at least one uppercase letter and one digit.
 * Returns an error message if invalid, undefined if valid.
 */
export function validateMotDePasse(mdp: string): string | undefined {
  return validerMotDePasse(mdp) ?? undefined;
}

/**
 * Validates a monitored-object name (required, 1–100 chars).
 * Returns an error message if invalid, undefined if valid.
 */
export function validateNomObjet(nom: string): string | undefined {
  if (!nom || nom.trim().length === 0) {
    return tr("Le nom de l'objet est requis.");
  }
  if (nom.trim().length > 100) {
    return tr("Le nom de l'objet ne doit pas dépasser 100 caractères.");
  }
  return undefined;
}

/**
 * Validates a parameter name (required, 1–100 chars).
 * Returns an error message if invalid, undefined if valid.
 */
export function validateNomParametre(nom: string): string | undefined {
  if (!nom || nom.trim().length === 0) {
    return tr("Le nom du paramètre est requis.");
  }
  if (nom.trim().length < 2) {
    return tr("Le nom du paramètre doit contenir au moins 2 caractères.");
  }
  if (nom.trim().length > 100) {
    return tr("Le nom du paramètre ne doit pas dépasser 100 caractères.");
  }
  return undefined;
}

/**
 * Validates a numeric threshold value.
 * The value must be a finite number.
 * Returns an error message if invalid, undefined if valid.
 */
export function validateSeuilNumerique(valeur: unknown): string | undefined {
  if (typeof valeur !== "number" || isNaN(valeur) || !isFinite(valeur)) {
    return tr("Le seuil doit être un nombre valide.");
  }
  return undefined;
}

/**
 * Validates GeoJSON coordinates as [longitude, latitude].
 * Accepts an unknown value and checks structure + range.
 * Returns an error message if invalid, undefined if valid.
 */
export function validateCoordonnees(coords: unknown): string | undefined {
  if (!Array.isArray(coords) || coords.length < 2) {
    return tr("Les coordonnées doivent être un tableau [longitude, latitude].");
  }
  const [longitude, latitude] = coords as unknown[];
  if (typeof longitude !== "number" || isNaN(longitude)) {
    return tr("La longitude doit être un nombre valide.");
  }
  if (typeof latitude !== "number" || isNaN(latitude)) {
    return tr("La latitude doit être un nombre valide.");
  }
  if (longitude < -180 || longitude > 180) {
    return tr("La longitude doit être comprise entre -180 et 180.");
  }
  if (latitude < -90 || latitude > 90) {
    return tr("La latitude doit être comprise entre -90 et 90.");
  }
  return undefined;
}

/**
 * Validates a radius value in metres (must be a finite number > 0).
 * Returns an error message if invalid, undefined if valid.
 */
export function validateRayonMetres(rayon: unknown): string | undefined {
  if (typeof rayon !== "number" || isNaN(rayon) || !isFinite(rayon)) {
    return tr("Le rayon doit être un nombre valide.");
  }
  if (rayon <= 0) {
    return tr("Le rayon doit être supérieur à 0 mètre.");
  }
  return undefined;
}

/**
 * Validates a tolerance value in metres (must be a finite number > 0).
 * Returns an error message if invalid, undefined if valid.
 */
export function validateToleranceMetres(tolerance: unknown): string | undefined {
  if (typeof tolerance !== "number" || isNaN(tolerance) || !isFinite(tolerance)) {
    return tr("La tolérance doit être un nombre valide.");
  }
  if (tolerance <= 0) {
    return tr("La tolérance doit être supérieure à 0 mètre.");
  }
  return undefined;
}

/**
 * Validates a URL (http or https).
 * Returns an error message if invalid, undefined if valid.
 */
export function validateUrl(url: string): string | undefined {
  return validerUrl(url) ?? undefined;
}

/**
 * Validates a percentage value (must be a number between 0 and 100 inclusive).
 * Returns an error message if invalid, undefined if valid.
 */
export function validatePourcentage(val: unknown): string | undefined {
  if (typeof val !== "number" || isNaN(val) || !isFinite(val)) {
    return tr("Le pourcentage doit être un nombre valide.");
  }
  if (val < 0 || val > 100) {
    return tr("Le pourcentage doit être compris entre 0 et 100.");
  }
  return undefined;
}

// ---------------------------------------------------------------------------
// Primitive validators — return an error message or null
// ---------------------------------------------------------------------------

/**
 * Validates an email address.
 * Returns an error message if invalid, null if valid.
 */
export function validerEmail(email: string): string | null {
  if (!email || email.trim().length === 0) {
    return tr("L'adresse e-mail est requise.");
  }
  // RFC 5322 simplified pattern
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!pattern.test(email.trim())) {
    return tr("L'adresse e-mail n'est pas valide.");
  }
  if (email.length > 254) {
    return tr("L'adresse e-mail ne doit pas dépasser 254 caractères.");
  }
  return null;
}

/**
 * Validates a password.
 * Minimum 8 characters, at least one uppercase, one lowercase, one digit.
 * Returns an error message if invalid, null if valid.
 */
export function validerMotDePasse(mdp: string): string | null {
  if (!mdp || mdp.length === 0) {
    return tr("Le mot de passe est requis.");
  }
  if (mdp.length < 8) {
    return tr("Le mot de passe doit contenir au moins 8 caractères.");
  }
  if (!/[A-Z]/.test(mdp)) {
    return tr("Le mot de passe doit contenir au moins une lettre majuscule.");
  }
  if (!/[a-z]/.test(mdp)) {
    return tr("Le mot de passe doit contenir au moins une lettre minuscule.");
  }
  if (!/[0-9]/.test(mdp)) {
    return tr("Le mot de passe doit contenir au moins un chiffre.");
  }
  return null;
}

/**
 * Validates a name field (first name, last name, plateforme name, etc.).
 * @param nom   The value to validate.
 * @param champ The field label used in the error message (e.g. "Prénom").
 */
export function validerNom(nom: string, champ: string): string | null {
  if (!nom || nom.trim().length === 0) {
    return tr("{0} est requis(e).", champ);
  }
  if (nom.trim().length < 2) {
    return tr("{0} doit contenir au moins 2 caractères.", champ);
  }
  if (nom.trim().length > 100) {
    return tr("{0} ne doit pas dépasser 100 caractères.", champ);
  }
  return null;
}

/**
 * Validates a URL (http or https).
 * Returns an error message if invalid, null if valid.
 */
export function validerUrl(url: string): string | null {
  if (!url || url.trim().length === 0) {
    return tr("L'URL est requise.");
  }
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return tr("L'URL doit utiliser le protocole HTTP ou HTTPS.");
    }
  } catch {
    return tr("L'URL n'est pas valide.");
  }
  return null;
}

/**
 * Validates GeoJSON coordinates [longitude, latitude].
 * Longitude: -180 to 180, Latitude: -90 to 90.
 */
export function validerCoordonnees(coords: [number, number]): string | null {
  const [longitude, latitude] = coords;
  if (typeof longitude !== "number" || isNaN(longitude)) {
    return tr("La longitude doit être un nombre valide.");
  }
  if (typeof latitude !== "number" || isNaN(latitude)) {
    return tr("La latitude doit être un nombre valide.");
  }
  if (longitude < -180 || longitude > 180) {
    return tr("La longitude doit être comprise entre -180 et 180.");
  }
  if (latitude < -90 || latitude > 90) {
    return tr("La latitude doit être comprise entre -90 et 90.");
  }
  return null;
}

/**
 * Validates a radius value in metres (must be a finite positive number).
 */
export function validerRayon(rayon: number): string | null {
  if (typeof rayon !== "number" || isNaN(rayon)) {
    return tr("Le rayon doit être un nombre valide.");
  }
  if (!isFinite(rayon)) {
    return tr("Le rayon doit être un nombre fini.");
  }
  if (rayon <= 0) {
    return tr("Le rayon doit être supérieur à 0 mètre.");
  }
  return null;
}

/**
 * Validates a tolerance value in metres (must be a finite positive number).
 */
export function validerTolerance(tolerance: number): string | null {
  if (typeof tolerance !== "number" || isNaN(tolerance)) {
    return tr("La tolérance doit être un nombre valide.");
  }
  if (!isFinite(tolerance)) {
    return tr("La tolérance doit être un nombre fini.");
  }
  if (tolerance <= 0) {
    return tr("La tolérance doit être supérieure à 0 mètre.");
  }
  return null;
}

/**
 * Validates a numeric threshold range (min/max).
 * At least one of min or max must be provided, and min must be < max when both are given.
 */
export function validerSeuilNumerique(
  min?: number,
  max?: number
): string | null {
  if (min === undefined && max === undefined) {
    return tr("Au moins un seuil (minimum ou maximum) doit être défini.");
  }
  if (min !== undefined && (typeof min !== "number" || isNaN(min))) {
    return tr("Le seuil minimum doit être un nombre valide.");
  }
  if (max !== undefined && (typeof max !== "number" || isNaN(max))) {
    return tr("Le seuil maximum doit être un nombre valide.");
  }
  if (min !== undefined && max !== undefined && min >= max) {
    return tr("Le seuil minimum doit être strictement inférieur au seuil maximum.");
  }
  return null;
}

/**
 * Validates a time range in HH:mm format.
 * The start time must be strictly before the end time.
 */
export function validerPlageHoraire(debut: string, fin: string): string | null {
  const pattern = /^([01]\d|2[0-3]):([0-5]\d)$/;

  if (!debut || !pattern.test(debut)) {
    return tr("L'heure de début doit être au format HH:mm (ex. 08:30).");
  }
  if (!fin || !pattern.test(fin)) {
    return tr("L'heure de fin doit être au format HH:mm (ex. 17:00).");
  }

  const [debutH, debutM] = debut.split(":").map(Number);
  const [finH, finM] = fin.split(":").map(Number);
  const debutMinutes = debutH * 60 + debutM;
  const finMinutes = finH * 60 + finM;

  if (debutMinutes >= finMinutes) {
    return tr("L'heure de début doit être antérieure à l'heure de fin.");
  }
  return null;
}

// ---------------------------------------------------------------------------
// Seuil Dynamique & Tendance validators
// ---------------------------------------------------------------------------

/**
 * Interface interne représentant une plage horaire dans le formulaire.
 * Correspond à PlageHoraireForm défini dans ParameterForm.tsx.
 */
export interface PlageHoraireForm {
  heureDebut: string;
  heureFin: string;
  minActif: boolean;
  minValeur: string;
  maxActif: boolean;
  maxValeur: string;
}

/**
 * Convertit une heure au format "HH:mm" en minutes depuis minuit.
 * Retourne null si le format est invalide.
 */
function heureEnMinutes(heure: string): number | null {
  const pattern = /^([01]\d|2[0-3]):([0-5]\d)$/;
  if (!pattern.test(heure)) return null;
  const [h, m] = heure.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Détermine si deux plages horaires (en minutes depuis minuit) se chevauchent.
 * - Plage normale : debut < fin → couvre [debut, fin[
 * - Plage chevauchant minuit : debut > fin → couvre [debut, 1440[ ∪ [0, fin[
 */
function plagesSeChevauchent(
  debut1: number,
  fin1: number,
  debut2: number,
  fin2: number
): boolean {
  // Décompose chaque plage en segments [start, end[ (end exclusif)
  const segments1: Array<[number, number]> =
    debut1 < fin1
      ? [[debut1, fin1]]
      : [[debut1, 1440], [0, fin1]];

  const segments2: Array<[number, number]> =
    debut2 < fin2
      ? [[debut2, fin2]]
      : [[debut2, 1440], [0, fin2]];

  for (const [s1, e1] of segments1) {
    for (const [s2, e2] of segments2) {
      // Deux intervalles [s1, e1[ et [s2, e2[ se chevauchent si s1 < e2 && s2 < e1
      if (s1 < e2 && s2 < e1) return true;
    }
  }
  return false;
}

/**
 * Valide une collection de plages horaires pour une règle Seuil Dynamique.
 *
 * Règles :
 * - Au moins une plage doit exister.
 * - Chaque plage doit avoir au moins un toggle actif (minActif ou maxActif).
 * - Si les deux seuils sont renseignés, min doit être < max.
 * - Aucune plage ne doit chevaucher une autre (y compris les plages qui chevauchent minuit).
 *
 * @returns Un message d'erreur (string) ou null si valide.
 *
 * Requirements: R1.2
 */
export function validerPlagesHoraires(plages: PlageHoraireForm[]): string | null {
  if (!plages || plages.length === 0) {
    return tr("Au moins une plage horaire doit être configurée.");
  }

  // Convertir les plages en minutes et valider chaque plage individuellement
  const plagesEnMinutes: Array<{ debut: number; fin: number }> = [];

  for (let i = 0; i < plages.length; i++) {
    const plage = plages[i];
    const num = i + 1;

    // Valider le format des heures
    const debut = heureEnMinutes(plage.heureDebut);
    if (debut === null) {
      return tr("Plage {0} : l'heure de début doit être au format HH:mm (ex. 08:30).", num);
    }

    const fin = heureEnMinutes(plage.heureFin);
    if (fin === null) {
      return tr("Plage {0} : l'heure de fin doit être au format HH:mm (ex. 17:00).", num);
    }

    // Rejeter les plages où debut === fin (durée nulle)
    if (debut === fin) {
      return tr("Plage {0} : l'heure de début et l'heure de fin ne peuvent pas être identiques.", num);
    }

    // Au moins un toggle doit être actif
    if (!plage.minActif && !plage.maxActif) {
      return tr("Plage {0} : au moins un seuil (minimum ou maximum) doit être activé.", num);
    }

    // Si les deux seuils sont renseignés, min < max
    if (plage.minActif && plage.maxActif) {
      const min = parseFloat(plage.minValeur);
      const max = parseFloat(plage.maxValeur);
      if (!isNaN(min) && !isNaN(max) && min >= max) {
        return tr("Plage {0} : le seuil minimum doit être strictement inférieur au seuil maximum.", num);
      }
    }

    plagesEnMinutes.push({ debut, fin });
  }

  // Vérifier les chevauchements entre toutes les paires de plages
  for (let i = 0; i < plagesEnMinutes.length; i++) {
    for (let j = i + 1; j < plagesEnMinutes.length; j++) {
      const a = plagesEnMinutes[i];
      const b = plagesEnMinutes[j];
      if (plagesSeChevauchent(a.debut, a.fin, b.debut, b.fin)) {
        return tr("Les plages {0} et {1} se chevauchent.", i + 1, j + 1);
      }
    }
  }

  return null;
}

/**
 * Valide les champs d'une règle de type Tendance.
 *
 * Règles :
 * - typeTendance doit être "BAISSE", "HAUSSE" ou "VARIATION".
 * - pourcentage doit être un nombre entre 0.1 et 100.
 * - dureeMinutes doit être un entier ≥ 1.
 *
 * @returns Un objet Record<string, string> avec les erreurs par champ.
 *          Un objet vide signifie que les données sont valides.
 *
 * Requirements: R2.3
 */
export function validerTendance(
  typeTendance: string | null,
  pourcentage: string,
  dureeMinutes: string
): Record<string, string> {
  const erreurs: Record<string, string> = {};

  // Validation du type de tendance
  const typesValides = ["BAISSE", "HAUSSE", "VARIATION"];
  if (!typeTendance || !typesValides.includes(typeTendance)) {
    erreurs.typeTendance =
      tr("Le type de tendance est requis. Choisissez parmi : BAISSE, HAUSSE, VARIATION.");
  }

  // Validation du pourcentage
  const pct = parseFloat(pourcentage);
  if (pourcentage.trim() === "" || isNaN(pct)) {
    erreurs.pourcentage = tr("Le pourcentage doit être un nombre valide.");
  } else if (pct < 0.1 || pct > 100) {
    erreurs.pourcentage = tr("Le pourcentage doit être compris entre 0.1 et 100.");
  }

  // Validation de la durée
  const duree = Number(dureeMinutes);
  if (
    dureeMinutes.trim() === "" ||
    isNaN(duree) ||
    !Number.isInteger(duree)
  ) {
    erreurs.dureeMinutes = tr("La durée doit être un nombre entier valide.");
  } else if (duree < 1) {
    erreurs.dureeMinutes = tr("La durée doit être d'au moins 1 minute.");
  }

  return erreurs;
}

/**
 * Validates a string parameter value format (letters, accents included, digits, underscore, hyphen, space).
 * Same rule as `PossibleValue` on the server.
 */
export function validerFormatValeurChaine(valeur: string): string | null {
  if (!valeur || valeur.trim().length === 0) {
    return tr("La valeur est requise.");
  }
  if (valeur.length > 100) {
    return tr("La valeur ne doit pas dépasser 100 caractères.");
  }
  if (!/^[\p{L}\p{Nd}_\- ]+$/u.test(valeur)) {
    return tr("Caractères autorisés : lettres, chiffres, underscore, tiret et espace.");
  }
  return null;
}
/**
 * Validates that a string value belongs to a list of allowed values.
 * Returns an error message if the value is not in the list, null if valid.
 */
export function validerValeurChaine(
  valeur: string,
  valeursAutorisees: string[]
): string | null {
  const formatErr = validerFormatValeurChaine(valeur);
  if (formatErr) return formatErr;
  if (valeursAutorisees.length > 0 && !valeursAutorisees.includes(valeur)) {
    return tr("La valeur \"{0}\" n'est pas autorisée. Valeurs acceptées : {1}.", valeur, valeursAutorisees.join(", "));
  }
  return null;
}

// ---------------------------------------------------------------------------
// Model validators — return a Record<fieldName, errorMessage>
// ---------------------------------------------------------------------------

/**
 * Validates a monitored object (ObjetSurveille).
 * Returns an object mapping field names to error messages.
 * An empty object means the data is valid.
 */
export function validerObjet(
  objet: Partial<ObjetSurveille>
): Record<string, string> {
  const erreurs: Record<string, string> = {};

  const erreurNom = validerNom(objet.nom ?? "", tr("Le nom de l'objet"));
  if (erreurNom) erreurs.nom = erreurNom;

  if (objet.description !== undefined && objet.description.length > 500) {
    erreurs.description =
      tr("La description ne doit pas dépasser 500 caractères.");
  }

  if (!objet.type || objet.type.trim().length === 0) {
    erreurs.type = tr("Le type de l'objet est requis.");
  }

  return erreurs;
}

/**
 * Validates a numerical parameter configuration (ParametreNumerique).
 * Returns an object mapping field names to error messages.
 */
export function validerParametreNumerique(
  config: Partial<ParametreNumerique>
): Record<string, string> {
  const erreurs: Record<string, string> = {};

  const erreurNom = validerNom(config.nom ?? "", tr("Le nom du paramètre"));
  if (erreurNom) erreurs.nom = erreurNom;

  if (config.unite !== undefined && config.unite.length > 20) {
    erreurs.unite = tr("L'unité ne doit pas dépasser 20 caractères.");
  }

  if (!config.unite || config.unite.trim().length === 0) {
    erreurs.unite = tr("L'unité de mesure est requise pour un paramètre numérique.");
  }

  if (config.regles !== undefined && config.regles.length === 0) {
    erreurs.regles = tr("Au moins une règle d'alerte doit être configurée.");
  }

  if (config.regles !== undefined) {
    config.regles.forEach((regle, index) => {
      if ("valeur" in regle && typeof regle.valeur !== "number") {
        erreurs[`regles[${index}].valeur`] =
          tr("La valeur du seuil doit être un nombre.");
      }
      if ("deltaValeur" in regle && regle.deltaValeur <= 0) {
        erreurs[`regles[${index}].deltaValeur`] =
          tr("Le delta de valeur doit être supérieur à 0.");
      }
      if ("fenetreSecondes" in regle && regle.fenetreSecondes <= 0) {
        erreurs[`regles[${index}].fenetreSecondes`] =
          tr("La fenêtre temporelle doit être supérieure à 0 seconde.");
      }
      if ("plagesHoraires" in regle) {
        regle.plagesHoraires.forEach((plage, j) => {
          const erreurPlage = validerPlageHoraire(
            plage.heureDebut,
            plage.heureFin
          );
          if (erreurPlage) {
            erreurs[`regles[${index}].plagesHoraires[${j}]`] = erreurPlage;
          }
          const erreurSeuil = validerSeuilNumerique(
            plage.valeurMin,
            plage.valeurMax
          );
          if (erreurSeuil) {
            erreurs[`regles[${index}].plagesHoraires[${j}].seuil`] =
              erreurSeuil;
          }
        });
      }
    });
  }

  return erreurs;
}

/**
 * Validates a geospatial parameter configuration (ParametreGeospatialComplet).
 * Returns an object mapping field names to error messages.
 */
export function validerParametreGeospatial(
  config: Partial<ParametreGeospatialComplet>
): Record<string, string> {
  const erreurs: Record<string, string> = {};

  const erreurNom = validerNom(config.nom ?? "", tr("Le nom du paramètre"));
  if (erreurNom) erreurs.nom = erreurNom;

  if (config.configuration) {
    const { zonesCercle, zonesPolygone, trajetPredefini } =
      config.configuration;

    const hasZone =
      (zonesCercle?.length ?? 0) > 0 || (zonesPolygone?.length ?? 0) > 0;
    const hasTrajet = !!trajetPredefini;

    if (!hasZone && !hasTrajet) {
      erreurs.sections =
        tr("Au moins une section (zone géographique ou trajet) doit être configurée.");
    }

    zonesCercle?.forEach((zone, i) => {
      const erreurNomZone = validerNom(zone.nom, tr("La zone cercle {0}", i + 1));
      if (erreurNomZone) erreurs[`zonesCercle[${i}].nom`] = erreurNomZone;

      const erreurRayon = validerRayon(zone.rayonMetres);
      if (erreurRayon) erreurs[`zonesCercle[${i}].rayonMetres`] = erreurRayon;

      const coords: [number, number] = [
        zone.centre.coordinates[0],
        zone.centre.coordinates[1],
      ];
      const erreurCoords = validerCoordonnees(coords);
      if (erreurCoords) erreurs[`zonesCercle[${i}].centre`] = erreurCoords;
    });

    zonesPolygone?.forEach((zone, i) => {
      const erreurNomZone = validerNom(zone.nom, tr("La zone polygone {0}", i + 1));
      if (erreurNomZone) erreurs[`zonesPolygone[${i}].nom`] = erreurNomZone;

      const anneauExterieur = zone.polygone.coordinates[0];
      if (!anneauExterieur || anneauExterieur.length < 4) {
        erreurs[`zonesPolygone[${i}].polygone`] =
          tr("Le polygone doit avoir au moins 3 sommets (4 points avec la fermeture).");
      }
    });

    if (trajetPredefini) {
      const erreurTolerance = validerTolerance(
        trajetPredefini.toleranceMetres
      );
      if (erreurTolerance) erreurs["trajetPredefini.toleranceMetres"] = erreurTolerance;

      if (trajetPredefini.pointsPassage.length < 2) {
        erreurs["trajetPredefini.pointsPassage"] =
          tr("Le trajet doit comporter au moins 2 points de passage.");
      }
    }
  }

  return erreurs;
}

/**
 * Validates a string parameter configuration (ParametreChaine).
 * Returns an object mapping field names to error messages.
 */
export function validerParametreChaine(
  config: Partial<ParametreChaine>
): Record<string, string> {
  const erreurs: Record<string, string> = {};

  const erreurNom = validerNom(config.nom ?? "", tr("Le nom du paramètre"));
  if (erreurNom) erreurs.nom = erreurNom;

  if (config.configuration) {
    const { valeursAutorisees, valeursDeclenchantes } = config.configuration;

    if (valeursAutorisees.length === 0) {
      erreurs.valeursAutorisees =
        tr("Au moins une valeur doit être configurée pour ce paramètre.");
    }

    // Each triggering value must be in the allowed values list (if the list is non-empty)
    if (valeursAutorisees.length > 0) {
      valeursDeclenchantes.forEach((valeur, i) => {
        if (!valeursAutorisees.includes(valeur)) {
          erreurs[`valeursDeclenchantes[${i}]`] =
            tr("La valeur déclenchante \"{0}\" doit faire partie des valeurs autorisées.", valeur);
        }
      });
    }

    // Duplicate check for allowed values (case-insensitive)
    const normalisees = valeursAutorisees.map((v) => v.toLowerCase());
    const doublons = valeursAutorisees.filter(
      (v, idx) => normalisees.indexOf(v.toLowerCase()) !== idx
    );
    if (doublons.length > 0) {
      erreurs.valeursAutorisees = tr("Les valeurs autorisées contiennent des doublons : {0}.", [...new Set(doublons)].join(", "));
    }
  }

  return erreurs;
}
