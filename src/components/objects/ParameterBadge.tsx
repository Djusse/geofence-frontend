"use client";

import { Hash, MapPin, Type } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TypeParametre } from "@/types/objects";
import { useAppContent } from "@/hooks/useAppContent";

const TYPE_STYLE: Record<
  TypeParametre,
  { icon: React.ElementType; className: string }
> = {
  [TypeParametre.NUMERIQUE]: {
    icon: Hash,
    className:
      "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
  },
  [TypeParametre.GEOSPATIAL]: {
    icon: MapPin,
    className:
      "bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-500/20",
  },
  [TypeParametre.CHAINE]: {
    icon: Type,
    className:
      "bg-[#f35704]/10 text-[#e04e03] dark:text-[#f35704] border-[#f35704]/20",
  },
};

interface ParameterBadgeProps {
  type: TypeParametre;
}

export function ParameterBadge({ type }: ParameterBadgeProps) {
  const types = useAppContent().objects.parameters.types;
  const cfg = TYPE_STYLE[type];
  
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
    <Badge
      variant="outline"
      className={`text-[11px] px-2 py-0.5 gap-1 font-medium ${cfg.className}`}
    >
      <Icon className="size-3" />
      {label}
    </Badge>
  );
}
