"use client";

/**
 * DeviceStatus — connectivity indicator for a device.
 * Requirements: 7.1, 7.2, 13.1
 */

import { Cpu, Wifi, WifiOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { StatutAppareil, type Appareil } from "@/types/objects";
import { cn } from "@/lib/utils";

export interface DeviceStatusProps {
  appareil: Appareil;
  /** Minutes without measurement before considered inactive (default: 60). */
  seuilInactiviteMinutes?: number;
  className?: string;
}

function formatRelative(iso?: string): string {
  if (!iso) return "Jamais";
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "À l'instant";
  if (m < 60) return `Il y a ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Il y a ${h} h`;
  return `Il y a ${Math.floor(h / 24)} j`;
}

function estInactif(appareil: Appareil, seuilMinutes: number): boolean {
  if (appareil.statut === StatutAppareil.INACTIF) return true;
  if (!appareil.derniereMesureAt) return true;
  const diffMs = Date.now() - new Date(appareil.derniereMesureAt).getTime();
  return diffMs > seuilMinutes * 60_000;
}

export function DeviceStatus({
  appareil,
  seuilInactiviteMinutes = 60,
  className,
}: DeviceStatusProps) {
  const inactif = estInactif(appareil, seuilInactiviteMinutes);
  const enLigne = !inactif && appareil.statut === StatutAppareil.ACTIF;

  return (
    <Card className={className}>
      <CardContent className="p-4 flex items-center gap-4">
        <div
          className={cn(
            "h-12 w-12 rounded-full flex items-center justify-center flex-shrink-0",
            enLigne
              ? "bg-emerald-500/15 text-emerald-600"
              : "bg-slate-500/15 text-slate-500"
          )}
        >
          <Cpu className="size-6" aria-hidden />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold truncate">{appareil.nom}</p>
          <p className="text-xs text-muted-foreground">{appareil.typeAppareil}</p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <Badge
              variant="outline"
              className={cn(
                "text-xs gap-1",
                enLigne
                  ? "text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                  : "text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/20"
              )}
            >
              {enLigne ? (
                <Wifi className="size-3" aria-hidden />
              ) : (
                <WifiOff className="size-3" aria-hidden />
              )}
              {enLigne ? "En ligne" : "Hors ligne"}
            </Badge>
            <span className="text-xs text-muted-foreground">
              Vu {formatRelative(appareil.derniereMesureAt)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default DeviceStatus;
