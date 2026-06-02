"use client";

/**
 * InactiveDeviceAlert — warning when a device has not sent measurements recently.
 * Requirements: 7.7, 13.3
 */

import { AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { StatutAppareil, type Appareil } from "@/types/objects";

export interface InactiveDeviceAlertProps {
  appareil: Appareil;
  /** Minutes without measurement before showing alert (default: 60). */
  seuilMinutes?: number;
}

function minutesDepuis(iso?: string): number | null {
  if (!iso) return null;
  return Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
}

export function InactiveDeviceAlert({
  appareil,
  seuilMinutes = 60,
}: InactiveDeviceAlertProps) {
  const minutes = minutesDepuis(appareil.derniereMesureAt);
  const inactif =
    appareil.statut === StatutAppareil.INACTIF ||
    minutes === null ||
    minutes >= seuilMinutes;

  if (!inactif) return null;

  const duree =
    minutes === null
      ? "aucune mesure reçue"
      : minutes < 60
        ? `${minutes} minute${minutes > 1 ? "s" : ""}`
        : `${Math.floor(minutes / 60)} heure${minutes >= 120 ? "s" : ""}`;

  return (
    <Alert variant="destructive" className="border-amber-500/50 bg-amber-500/5">
      <AlertTriangle className="size-4 text-amber-600" aria-hidden />
      <AlertTitle className="text-amber-800 dark:text-amber-400">
        Appareil inactif
      </AlertTitle>
      <AlertDescription className="text-amber-700 dark:text-amber-500/90">
        L&apos;appareil <strong>{appareil.nom}</strong> n&apos;a pas envoyé de
        mesure depuis {duree}. Vérifiez la connectivité, la clé API et
        l&apos;alimentation du capteur.
      </AlertDescription>
    </Alert>
  );
}

export default InactiveDeviceAlert;
