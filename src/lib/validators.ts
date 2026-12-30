/**
 * Validation utilities for all data models.
 * All functions are pure (no side effects).
 * Error messages are in French.
 *
 * Requirements: 4.8, 16.2, 18.3
 */

import { tr } from "@/i18n/tr";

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
