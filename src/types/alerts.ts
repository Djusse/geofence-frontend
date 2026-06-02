/**
 * Alert and alert rule types.
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8
 */

import type { ValeurMesure } from "./measurements";

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export enum SeveriteAlerte {
  INFO = "info",
  AVERTISSEMENT = "avertissement",
  CRITIQUE = "critique",
}

export enum TypeAlerte {
  SEUIL = "seuil",
  ZONE = "zone",
  VALEUR = "valeur",
  APPAREIL = "appareil",
  TRAJET = "trajet",
}

// ---------------------------------------------------------------------------
// Alert data payload (discriminated by type)
// ---------------------------------------------------------------------------

export interface DonneesAlerteSeuil {
  type: TypeAlerte.SEUIL;
  valeurMesuree: number;
  valeurSeuil: number;
  direction: "min" | "max";
}

export interface DonneesAlerteZone {
  type: TypeAlerte.ZONE;
  evenement: "entree" | "sortie" | "interieur" | "exterieur";
  nomZone: string;
  zoneId: string;
}

export interface DonneesAlerteValeur {
  type: TypeAlerte.VALEUR;
  valeurMesuree: ValeurMesure;
  valeurAttendue?: ValeurMesure;
}

export interface DonneesAlerteAppareil {
  type: TypeAlerte.APPAREIL;
  statutAppareil: "hors_ligne" | "erreur";
  dureeInactiviteSecondes?: number;
}

export interface DonneesAlerteTrajet {
  type: TypeAlerte.TRAJET;
  deviationMetres: number;
  toleranceMetres: number;
  nomTrajet: string;
  trajetId: string;
}

export type DonneesAlerte =
  | DonneesAlerteSeuil
  | DonneesAlerteZone
  | DonneesAlerteValeur
  | DonneesAlerteAppareil
  | DonneesAlerteTrajet;

// ---------------------------------------------------------------------------
// Alert
// ---------------------------------------------------------------------------

export interface Alerte {
  id: string;
  parametreId: string;
  objetId: string;
  utilisateurId: string;
  type: TypeAlerte;
  severite: SeveriteAlerte;
  message: string;
  donnees: DonneesAlerte;
  estLue: boolean;
  declencheeAt: string;
  resolueAt?: string;
}

// ---------------------------------------------------------------------------
// Alert rule (generic, for display/configuration purposes)
// ---------------------------------------------------------------------------

export interface RegleAlerte {
  id: string;
  parametreId: string;
  nom: string;
  description?: string;
  estActive: boolean;
  severite: SeveriteAlerte;
  createdAt: string;
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// Alert filters
// ---------------------------------------------------------------------------

export interface FiltresAlertes {
  objetId?: string;
  parametreId?: string;
  severite?: SeveriteAlerte;
  type?: TypeAlerte;
  estLue?: boolean;
  dateDebut?: string;
  dateFin?: string;
}

// ---------------------------------------------------------------------------
// Webhook delivery
// ---------------------------------------------------------------------------

export enum StatutLivraisonWebhook {
  SUCCES = "succes",
  ECHEC = "echec",
  EN_ATTENTE = "en_attente",
}

export interface LivraisonWebhook {
  id: string;
  alerteId: string;
  plateformeId: string;
  url: string;
  statut: StatutLivraisonWebhook;
  codeReponseHttp?: number;
  nombreTentatives: number;
  /** Maximum retries before notifying the Plateforme_Admin by email. */
  maxTentatives: 2;
  prochaineTentativeAt?: string;
  createdAt: string;
  updatedAt: string;
}
