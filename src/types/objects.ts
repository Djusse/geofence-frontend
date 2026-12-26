/**
 * Monitored object, parameter, device, and plateforme types.
 * Requirements: 3.1, 3.2, 3.3, 3.4, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 7.1
 */

import type { ParametreGeospatial } from "./geospatial";
import type { ObjectPhoto } from "./object-photo";

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

/** The three parameter types supported by the platform (in French as per spec). */
export enum TypeParametre {
  NUMERIQUE = "NUMERIQUE",
  GEOSPATIAL = "GEOSPATIAL",
  CHAINE = "CHAINE",
}

/** Status of a monitored object. */
export enum StatutObjet {
  ACTIF = "actif",
  INACTIF = "inactif",
  AVERTISSEMENT = "avertissement",
}

/** Status of a device. */
export enum StatutAppareil {
  ACTIF = "actif",
  INACTIF = "inactif",
  ERREUR = "erreur",
}

/**
 * Kind of device attached to a monitored object.
 *
 * - `MOBILE_APP`      : the Yowfencer mobile app on a smartphone (QR pairing,
 *                       physical sensors of the phone).
 * - `HARDWARE_SENSOR` : a dedicated hardware probe (physical provisioning,
 *                       no QR code).
 *
 * Declared here (next to the other device enums) so that `types/devices.ts`
 * can build the profile registry on top of it without a circular import.
 */
export enum DeviceKind {
  MOBILE_APP = "mobile_app",
  HARDWARE_SENSOR = "hardware_sensor",
}

// ---------------------------------------------------------------------------
// Alert rule types (used in parameter configuration)
// ---------------------------------------------------------------------------

/** The five alert rule types supported by the platform. */
export enum TypeRegleAlerte {
  SEUIL_SIMPLE = "SEUIL_SIMPLE",
  SEUIL_DYNAMIQUE = "SEUIL_DYNAMIQUE",
  TENDANCE = "TENDANCE",
  ZONE = "ZONE",
  TRAJET = "TRAJET",
}

// ---------------------------------------------------------------------------
// Numerical parameter configuration
// ---------------------------------------------------------------------------

/** A simple threshold rule for a numerical parameter. */
export interface SeuilSimple {
  type: TypeRegleAlerte.SEUIL_SIMPLE;
  id: string;
  parametreId: string;
  /** "min" triggers when value falls below `valeur`; "max" when it exceeds it. */
  direction: "min" | "max";
  valeur: number;
  severite: "avertissement" | "critique";
  estActif: boolean;
  createdAt: string;
  updatedAt: string;
}

/** A time-range-based dynamic threshold rule. */
export interface SeuilDynamique {
  type: TypeRegleAlerte.SEUIL_DYNAMIQUE;
  id: string;
  parametreId: string;
  /** Time ranges with their own thresholds (e.g. night vs day). */
  plagesHoraires: PlageHoraireAvecSeuil[];
  severite: "avertissement" | "critique";
  estActif: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PlageHoraireAvecSeuil {
  /** Start time in HH:mm format (24h). */
  heureDebut: string;
  /** End time in HH:mm format (24h). */
  heureFin: string;
  valeurMin?: number;
  valeurMax?: number;
}

/** A trend detection rule for a numerical parameter. */
export interface RegleTendance {
  type: TypeRegleAlerte.TENDANCE;
  id: string;
  parametreId: string;
  /** Direction of the trend to detect. */
  direction: "hausse" | "baisse" | "variation";
  /** Minimum change in value to trigger the rule (percentage). */
  deltaValeur: number;
  /** Time window in seconds over which the trend is measured. */
  fenetreSecondes: number;
  severite: "avertissement" | "critique";
  estActif: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Union of all numerical alert rule types. */
export type RegleAlerteNumerique = SeuilSimple | SeuilDynamique | RegleTendance;

// ---------------------------------------------------------------------------
// String parameter configuration
// ---------------------------------------------------------------------------

export interface ConfigurationChaine {
  /** Exhaustive list of allowed values (empty = any value allowed). */
  valeursAutorisees: string[];
  /** Subset of allowed values that trigger an alert when measured. */
  valeursDeclenchantes: string[];
  severite: "avertissement" | "critique";
}

// ---------------------------------------------------------------------------
// Parameter
// ---------------------------------------------------------------------------

interface ParametreBase {
  id: string;
  objetId: string;
  nom: string;
  description?: string;
  /** Mapping explicite vers un capteur catalogue mobile (Phase 4). */
  capteurMobileId?: string;
  estActif: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ParametreNumerique extends ParametreBase {
  type: TypeParametre.NUMERIQUE;
  unite?: string;
  regles: RegleAlerteNumerique[];
}

export interface ParametreGeospatialComplet extends ParametreBase {
  type: TypeParametre.GEOSPATIAL;
  configuration: ParametreGeospatial;
}

export interface ParametreChaine extends ParametreBase {
  type: TypeParametre.CHAINE;
  configuration: ConfigurationChaine;
}

/** Discriminated union of all parameter types. */
export type Parametre =
  | ParametreNumerique
  | ParametreGeospatialComplet
  | ParametreChaine;

// ---------------------------------------------------------------------------
// Device
// ---------------------------------------------------------------------------

export interface Appareil {
  id: string;
  objetId: string;
  nom: string;
  /** Kind of device; drives the profile, the sensors and the pairing method. */
  typeAppareil: DeviceKind;
  /**
   * L6 — fréquence d'envoi imposée au dispositif, en secondes (5..86400).
   * Définie à la création et non modifiable depuis le mobile : elle est
   * embarquée dans le QR et appliquée telle quelle par l'application.
   */
  transmissionIntervalSeconds: number;
  cleApi: string;
  statut: StatutAppareil;
  derniereMesureAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StatutConnexionAppareil {
  appareilId: string;
  statut: "en_ligne" | "hors_ligne" | "erreur";
  dernierVu: string;
  niveauBatterie?: number;
  forceSignal?: number;
  erreurs?: string[];
}

// ---------------------------------------------------------------------------
// Monitored object
// ---------------------------------------------------------------------------

export interface ObjetSurveille {
  id: string;
  nom: string;
  description?: string;
  type: string;
  utilisateurId: string;
  plateformeId?: string;
  statut: StatutObjet;
  createdAt: string;
  updatedAt: string;
  derniereMesureAt?: string;

  // Optional populated relationships
  parametres?: Parametre[];
  appareils?: Appareil[];
  photos?: ObjectPhoto[];
}

// ---------------------------------------------------------------------------
// Plateforme
// ---------------------------------------------------------------------------

export interface Plateforme {
  id: string;
  nom: string;
  description?: string;
  emailContact: string;
  planAbonnementId: string;
  estActive: boolean;
  createdAt: string;
  updatedAt: string;

  // Optional populated relationships
  configurationWebhook?: ConfigurationWebhook;
}

export interface ConfigurationWebhook {
  id: string;
  plateformeId: string;
  url: string;
  secret?: string;
  estActive: boolean;
  dernierTestAt?: string;
  dernierTestReussi?: boolean;
  createdAt: string;
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// Object template (for plateformes)
// ---------------------------------------------------------------------------

export interface DefinitionTypeParametre {
  nom: string;
  type: TypeParametre;
  obligatoire: boolean;
  unite?: string;
  /** Hint mobile : capteur catalogue explicite (ex. gps_position). */
  capteurMobileId?: string;
  /** Hint mobile : valeurs CHAINE par défaut propagées à l'instanciation. */
  valeursAutorisees?: string[];
}

export interface ModeleObjet {
  id: string;
  plateformeId: string;
  nom: string;
  description?: string;
  typesParametres: DefinitionTypeParametre[];
  createdAt: string;
  updatedAt: string;
}
