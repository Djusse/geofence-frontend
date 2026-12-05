"use client";

import { Hash, MapPin, Type } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DeviceKind, TypeParametre } from "@/types/objects";
import { useAppContent } from "@/hooks/useAppContent";
import { getDeviceSensor } from "@/lib/device-profiles";

const TYPE_STYLE: Record<
  TypeParametre,
  { icon: React.ElementType; className: string }
> = {
  [TypeParametre.NUMERIQUE]: {
    icon: Hash,
    className: "bg-muted text-muted-foreground border-border",
  },
  [TypeParametre.GEOSPATIAL]: {
    icon: MapPin,
    className: "bg-muted text-muted-foreground border-border",
  },
  [TypeParametre.CHAINE]: {
    icon: Type,
    className: "bg-muted text-muted-foreground border-border",
  },
};

interface ParameterBadgeProps {
  type: TypeParametre;
  /**
   * Capteur mobile associé au paramètre. Sert à signaler une grandeur simulée
   * (décision A4) : un `capteurMobileId` absent du catalogue physique du
   * téléphone ne peut être produit que par simulation.
   */
  capteurMobileId?: string | null;
}

/**
 * Vrai si le paramètre décrit une grandeur qui n'est fournie par aucun capteur
 * physique du téléphone, donc nécessairement simulée côté application mobile.
 */
export function isSimulatedParameter(
  capteurMobileId: string | null | undefined,
): boolean {
  const trimmed = capteurMobileId?.trim();
  if (!trimmed) {
    return false;
  }
  return getDeviceSensor(DeviceKind.MOBILE_APP, trimmed) === undefined;
}

export function ParameterBadge({ type, capteurMobileId }: ParameterBadgeProps) {
  const types = useAppContent().objects.parameters.types;
  const pd = useAppContent().objects.parameters.dialog;
  const cfg = TYPE_STYLE[type];
  const simulated = isSimulatedParameter(capteurMobileId);
  
  // Defensive check: if type is not recognized, show a generic badge
  if (!cfg) {
    console.warn(`Unknown parameter type: ${type}`);
    return (
      <Badge variant="outline" className="text-[11px] px-2 py-0.5 gap-1 font-medium">
        <Hash className="size-3" />
        {String(type)}
      </Badge>
    );
  }
  
  const Icon = cfg.icon;
  const label =
    type === TypeParametre.NUMERIQUE
      ? types.numeric
      : type === TypeParametre.GEOSPATIAL
        ? types.geospatial
        : types.string;

  return (
    <>
      <Badge
        variant="outline"
        className={`text-[11px] px-2 py-0.5 gap-1 font-medium ${cfg.className}`}
      >
        <Icon className="size-3" />
        {label}
      </Badge>
      {simulated && (
        <Badge
          variant="outline"
          title={pd.simulatedHint}
          className="text-[11px] px-2 py-0.5 gap-1 font-semibold border-red-500/50 bg-red-500/10 text-red-600 dark:text-red-400"
        >
          {pd.simulatedBadge}
        </Badge>
      )}
    </>
  );
}
