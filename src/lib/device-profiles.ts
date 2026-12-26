/**
 * Registre statique des profils de dispositifs.
 *
 * Décision A2 / A5 du plan : le profil d'un device est fixé par son type et
 * déclaré en code. Il n'y a pas de table de profils en base — le registre est
 * partagé entre le dashboard, l'API de template et la génération du QR.
 *
 * @see plans/plan-plateforme-mobile-qr-envoi-parametres.md §4
 */

import { tr } from "@/i18n/tr";
import type { DeviceProfile, DeviceSensorDefinition } from "@/types/devices";
import { DeviceKind, TypeParametre } from "@/types/objects";

/**
 * Les 8 capteurs physiques du smartphone.
 * Doit rester strictement aligné sur :
 *  - `geofence-mobile/constants/sensors.ts` (`SENSOR_CATALOG`)
 *  - `MOBILE_CATALOG_SENSOR_IDS` de `@/lib/mobile-qr-config`
 *  - `MOBILE_CATALOG_SENSOR_IDS` de `MobileQrConfigBuilder.java`
 */
export const MOBILE_APP_SENSORS: readonly DeviceSensorDefinition[] = [
  {
    id: "gps_position",
    get label() { return tr("Position GPS"); },
    type: TypeParametre.GEOSPATIAL,
    icon: "location",
  },
  {
    id: "gps_vitesse",
    get label() { return tr("Vitesse"); },
    type: TypeParametre.NUMERIQUE,
    unit: "km/h",
    icon: "speedometer",
  },
  {
    id: "gps_altitude",
    get label() { return tr("Altitude"); },
    type: TypeParametre.NUMERIQUE,
    unit: "m",
    icon: "trending-up",
  },
  {
    id: "gps_cap",
    get label() { return tr("Cap / Direction"); },
    type: TypeParametre.NUMERIQUE,
    unit: "°",
    icon: "compass",
  },
  {
    id: "accelerometre",
    get label() { return tr("Accélération"); },
    type: TypeParametre.NUMERIQUE,
    unit: "m/s²",
    icon: "pulse",
  },
  {
    id: "batterie",
    get label() { return tr("Niveau de batterie"); },
    type: TypeParametre.NUMERIQUE,
    unit: "%",
    icon: "battery-charging",
  },
  {
    id: "batterie_etat",
    get label() { return tr("État de charge"); },
    type: TypeParametre.CHAINE,
    icon: "battery-half",
    valeursPossibles: ["EN_CHARGE", "SUR_BATTERIE", "PLEINE", "FAIBLE"],
  },
  {
    id: "reseau_type",
    get label() { return tr("Type de connexion"); },
    type: TypeParametre.CHAINE,
    icon: "wifi",
    valeursPossibles: ["WIFI", "MOBILE_4G", "MOBILE_3G", "HORS_LIGNE"],
  },
];

/** Profil de l'application mobile Yowfencer (appairage par QR code). */
export const MOBILE_APP_PROFILE: DeviceProfile = {
  kind: DeviceKind.MOBILE_APP,
  get label() { return tr("Application mobile"); },
  get description() { return tr("Smartphone équipé de l'application Yowfencer. Appairage par QR code, capteurs physiques du téléphone."); },
  pairingMethod: "qr_code",
  sensors: [...MOBILE_APP_SENSORS],
  allowsCustomSimulatedSensors: true,
  supportsQrCode: true,
};

/**
 * Profil d'un capteur matériel dédié.
 * L'appairage se fait par provisioning physique (numéro de série) : aucun QR.
 * La liste de capteurs réels dépend de l'équipement et est déclarée par le
 * partenaire ; le registre n'en impose donc aucun (décision A8).
 */
export const HARDWARE_SENSOR_PROFILE: DeviceProfile = {
  kind: DeviceKind.HARDWARE_SENSOR,
  get label() { return tr("Capteur matériel"); },
  get description() { return tr("Boîtier ou sonde dédiée, appairée par provisioning physique (numéro de série). Aucun QR code."); },
  pairingMethod: "hardware_provisioning",
  sensors: [],
  allowsCustomSimulatedSensors: false,
  supportsQrCode: false,
};

/** Registre de tous les profils connus, indexé par `DeviceKind`. */
export const DEVICE_PROFILES: Readonly<Record<DeviceKind, DeviceProfile>> = {
  [DeviceKind.MOBILE_APP]: MOBILE_APP_PROFILE,
  [DeviceKind.HARDWARE_SENSOR]: HARDWARE_SENSOR_PROFILE,
};

/** Profil utilisé quand un appareil n'expose pas de type exploitable. */
export const DEFAULT_DEVICE_KIND = DeviceKind.MOBILE_APP;

/**
 * Bornes de l'intervalle d'envoi, strictement alignées sur le backend
 * (`Device.MIN_TRANSMISSION_INTERVAL_SECONDS` / `MAX_…`, migration V22).
 */
export const TRANSMISSION_INTERVAL_MIN_SECONDS = 5;
export const TRANSMISSION_INTERVAL_MAX_SECONDS = 86_400;
export const TRANSMISSION_INTERVAL_DEFAULT_SECONDS = 30;

/**
 * Normalise l'intervalle d'envoi porté par un dispositif.
 *
 * Le backend le garantit désormais présent et borné (L6). Ce garde-fou couvre
 * les réponses anciennes ou partielles sans jamais inventer une valeur
 * aberrante : une valeur absente retombe sur le défaut serveur, une valeur
 * hors bornes est ramenée dans l'intervalle autorisé.
 */
export function normalizeTransmissionIntervalSeconds(value: unknown): number {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed)) {
    return TRANSMISSION_INTERVAL_DEFAULT_SECONDS;
  }
  const rounded = Math.round(parsed);
  if (rounded < TRANSMISSION_INTERVAL_MIN_SECONDS) {
    return TRANSMISSION_INTERVAL_MIN_SECONDS;
  }
  if (rounded > TRANSMISSION_INTERVAL_MAX_SECONDS) {
    return TRANSMISSION_INTERVAL_MAX_SECONDS;
  }
  return rounded;
}

/**
 * Normalise une valeur libre (`typeAppareil`, champ JSON, query param) vers un
 * `DeviceKind` connu. Tolère la casse, les tirets et les anciens libellés.
 */
export function normalizeDeviceKind(value: unknown): DeviceKind {
  if (typeof value !== "string") {
    return DEFAULT_DEVICE_KIND;
  }
  const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, "_");
  switch (normalized) {
    case DeviceKind.MOBILE_APP:
    case "mobile":
    case "smartphone":
    case "application_mobile":
      return DeviceKind.MOBILE_APP;
    case DeviceKind.HARDWARE_SENSOR:
    case "hardware":
    case "sensor":
    case "capteur":
    case "capteur_materiel":
    case "hardware_provisioning":
      return DeviceKind.HARDWARE_SENSOR;
    default:
      return DEFAULT_DEVICE_KIND;
  }
}

/** Retourne le profil correspondant au type de device fourni. */
export function getDeviceProfile(kind: DeviceKind | string | null | undefined): DeviceProfile {
  return DEVICE_PROFILES[normalizeDeviceKind(kind)];
}

/** Vrai si le device accepte un QR code d'appairage. */
export function deviceSupportsQrCode(kind: DeviceKind | string | null | undefined): boolean {
  return getDeviceProfile(kind).supportsQrCode;
}

/** Vrai si le device autorise des grandeurs personnalisées « Autre » (simulées). */
export function deviceAllowsCustomSimulatedSensors(
  kind: DeviceKind | string | null | undefined,
): boolean {
  return getDeviceProfile(kind).allowsCustomSimulatedSensors;
}

/**
 * Retrouve la définition d'un capteur physique dans un profil.
 * Retourne `undefined` pour l'option « Autre » ou un identifiant inconnu.
 */
export function getDeviceSensor(
  kind: DeviceKind | string | null | undefined,
  sensorId: string | null | undefined,
): DeviceSensorDefinition | undefined {
  if (!sensorId) {
    return undefined;
  }
  return getDeviceProfile(kind).sensors.find((sensor) => sensor.id === sensorId);
}

/**
 * Déduit le type de paramètre à créer à partir du capteur choisi.
 * Retourne `null` pour « Autre » : le type doit alors être saisi par l'utilisateur.
 */
export function deduceParameterType(
  kind: DeviceKind | string | null | undefined,
  sensorId: string | null | undefined,
): TypeParametre | null {
  return getDeviceSensor(kind, sensorId)?.type ?? null;
}
