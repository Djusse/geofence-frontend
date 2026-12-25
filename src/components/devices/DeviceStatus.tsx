"use client";

import { Cpu, Wifi, WifiOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { StatutAppareil, type Appareil } from "@/types/objects";
import { cn } from "@/lib/utils";
import { getDeviceProfile } from "@/lib/device-profiles";
import { useAppContent } from "@/hooks/useAppContent";
import { useNow } from "@/hooks/useNow";

export interface DeviceStatusProps {
  appareil: Appareil;
  seuilInactiviteMinutes?: number;
  className?: string;
}

function estInactif(appareil: Appareil, seuilMinutes: number, now: number): boolean {
  if (appareil.statut === StatutAppareil.INACTIF) return true;
  if (!appareil.derniereMesureAt) return true;
  const diffMs = now - new Date(appareil.derniereMesureAt).getTime();
  return diffMs > seuilMinutes * 60_000;
}

export function DeviceStatus({
  appareil,
  seuilInactiviteMinutes = 60,
  className,
}: DeviceStatusProps) {
  const d = useAppContent().devices;
  const rel = d.relative;
  const now = useNow();

  function formatRelative(iso?: string): string {
    if (!iso) return rel.never;
    const diff = now - new Date(iso).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return rel.justNow;
    if (m < 60) return rel.minutesAgo(m);
    const h = Math.floor(m / 60);
    if (h < 24) return rel.hoursAgo(h);
    return rel.daysAgo(Math.floor(h / 24));
  }

  const inactif = estInactif(appareil, seuilInactiviteMinutes, now);
  const enLigne = !inactif && appareil.statut === StatutAppareil.ACTIF;
  // L9.4 — le profil est un libellé produit (« Application mobile »), pas la
  // valeur technique `typeAppareil` (`mobile_app`) qui n'a aucun sens pour
  // l'utilisateur.
  const profil = getDeviceProfile(appareil.typeAppareil);

  return (
    <Card className={className}>
      <CardContent className="p-4 flex items-center gap-4">
        <div
          className={cn(
            "h-12 w-12 rounded-full flex items-center justify-center flex-shrink-0",
            enLigne
              ? "bg-[#f35704]/15 text-[#f35704]"
              : "bg-slate-500/15 text-slate-500"
          )}
        >
          <Cpu className="size-6" aria-hidden />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold truncate">{appareil.nom}</p>
          <p className="text-xs text-muted-foreground">{profil.label}</p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <Badge
              variant="outline"
              className={cn(
                "text-xs gap-1",
                enLigne
                  ? "text-[#e04e03] dark:text-[#f35704] bg-[#f35704]/10 border-[#f35704]/20"
                  : "text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/20"
              )}
            >
              {enLigne ? (
                <Wifi className="size-3" aria-hidden />
              ) : (
                <WifiOff className="size-3" aria-hidden />
              )}
              {enLigne ? d.status.online : d.status.offline}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {d.status.seen} {formatRelative(appareil.derniereMesureAt)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default DeviceStatus;
