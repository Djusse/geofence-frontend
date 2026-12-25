/**
 * Device manager types.
 *
 * The platform distinguishes two kinds of devices:
 *  - `MOBILE_APP`      : the Yeofencer mobile application installed on a phone.
 *                        Pairing is done by scanning a QR code, and the
 *                        available sensors are the physical sensors embedded in
 *                        the smartphone (see `DEVICE_PROFILES`).
 *  - `HARDWARE_SENSOR` : a dedicated hardware probe paired through a physical
 *                        provisioning process. It never uses a QR code.
 *
 * `DeviceKind` itself lives in `types/objects.ts` next to the other device
 * enums, so the profile registry can be built on it without a circular import.
 *
 * @see plans/plan-plateforme-mobile-qr-envoi-parametres.md §4
 */

import type { DeviceKind, TypeParametre } from "./objects";

export type { DeviceKind } from "./objects";
export { DeviceKind as DeviceKindEnum } from "./objects";

/** How the device is associated with the monitored object. */
export type DevicePairingMethod = "qr_code" | "hardware_provisioning";

/** One physical sensor exposed by a device profile. */
export interface DeviceSensorDefinition {
  /** Catalog identifier used by the mobile app (e.g. `gps_position`). */
  id: string;
  /** Human readable French label. */
  label: string;
  /** Parameter type automatically deduced from this sensor. */
  type: TypeParametre;
  /** Measurement unit, when relevant. */
  unit?: string;
  /** Ionicons icon name used by both the mobile app and the dashboard. */
  icon: string;
  /** Allowed values for `CHAINE` sensors. */
  valeursPossibles?: string[];
}

/** Static description of a kind of device. */
export interface DeviceProfile {
  kind: DeviceKind;
  /** Human readable French label. */
  label: string;
  /** Short French description shown in the UI. */
  description: string;
  pairingMethod: DevicePairingMethod;
  /** Sensors physically provided by the device. */
  sensors: DeviceSensorDefinition[];
  /** Whether the user may attach a custom, simulated quantity ("Autre"). */
  allowsCustomSimulatedSensors: boolean;
  /** Whether a QR code is meaningful for this device kind. */
  supportsQrCode: boolean;
}
