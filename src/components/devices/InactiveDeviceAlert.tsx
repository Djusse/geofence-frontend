"use client";

import { AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { StatutAppareil, type Appareil } from "@/types/objects";
import { useAppContent } from "@/hooks/useAppContent";

export interface InactiveDeviceAlertProps {
  appareil: Appareil;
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
  const ia = useAppContent().devices.inactiveAlert;
  const minutes = minutesDepuis(appareil.derniereMesureAt);
  const inactif =
    appareil.statut === StatutAppareil.INACTIF ||
    minutes === null ||
    minutes >= seuilMinutes;

  if (!inactif) return null;

  const duree =
    minutes === null
      ? ia.noMeasurement
      : minutes < 60
        ? ia.durationMinutes(minutes)
        : ia.durationHours(Math.floor(minutes / 60));

  return (
    <Alert variant="destructive" className="border-amber-500/50 bg-amber-500/5">
      <AlertTriangle className="size-4 text-amber-600" aria-hidden />
      <AlertTitle className="text-amber-800 dark:text-amber-400">{ia.title}</AlertTitle>
      <AlertDescription className="text-amber-700 dark:text-amber-500/90">
        {ia.description(appareil.nom, duree)}
      </AlertDescription>
    </Alert>
  );
}

export default InactiveDeviceAlert;
