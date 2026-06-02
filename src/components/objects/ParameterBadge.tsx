"use client";

/**
 * ParameterBadge — compact inline badge for a parameter type.
 * Used in object detail and object card.
 */

import { Hash, MapPin, Type } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TypeParametre } from "@/types/objects";

const TYPE_CONFIG: Record<
  TypeParametre,
  { label: string; icon: React.ElementType; className: string }
> = {
  [TypeParametre.NUMERIQUE]: {
    label: "Numérique",
    icon: Hash,
    className:
      "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
  },
  [TypeParametre.GEOSPATIAL]: {
    label: "Géospatial",
    icon: MapPin,
    className:
      "bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-500/20",
  },
  [TypeParametre.CHAINE]: {
    label: "Chaîne",
    icon: Type,
    className:
      "bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/20",
  },
};

interface ParameterBadgeProps {
  type: TypeParametre;
}

export function ParameterBadge({ type }: ParameterBadgeProps) {
  const cfg = TYPE_CONFIG[type];
  const Icon = cfg.icon;
  return (
    <Badge
      variant="outline"
      className={`text-[11px] px-2 py-0.5 gap-1 font-medium ${cfg.className}`}
    >
      <Icon className="size-3" />
      {cfg.label}
    </Badge>
  );
}
