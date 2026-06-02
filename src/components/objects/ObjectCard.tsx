"use client";

/**
 * ObjectCard — Card component for a single monitored object.
 *
 * Displays status badge, last measurement, parameter count, and device
 * status. Clicking the card navigates to the object detail view.
 *
 * Requirements: 3.1, 3.2, 3.5
 */

import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  WifiOff,
  Cpu,
  ChevronRight,
  Clock,
  Layers,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { MonitoredObject } from "@/store/slices/objectsSlice";

// ---------------------------------------------------------------------------
// Status helpers
// ---------------------------------------------------------------------------

type Status = MonitoredObject["status"];

const STATUS_CONFIG: Record<
  Status,
  { label: string; icon: React.ElementType; className: string; dotClass: string }
> = {
  active: {
    label: "Actif",
    icon: Activity,
    className:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    dotClass: "bg-emerald-500",
  },
  warning: {
    label: "Avertissement",
    icon: AlertTriangle,
    className:
      "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
    dotClass: "bg-amber-500",
  },
  inactive: {
    label: "Inactif",
    icon: WifiOff,
    className:
      "bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/30",
    dotClass: "bg-slate-500",
  },
};

function formatRelativeTime(isoDate?: string): string {
  if (!isoDate) return "Jamais";
  const diff = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "À l\u0027instant";
  if (minutes < 60) return `Il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Il y a ${hours} h`;
  const days = Math.floor(hours / 24);
  return `Il y a ${days} j`;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface ObjectCardProps {
  object: MonitoredObject;
}

export function ObjectCard({ object }: ObjectCardProps) {
  const statusCfg = STATUS_CONFIG[object.status];
  const StatusIcon = statusCfg.icon;

  const paramCount = object.parametres?.length ?? 0;
  const deviceActive = object.appareils?.some((a) => a.statut === "actif") ?? false;  return (
    <Link href={`/objects/${object.id}`} className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl">
      <Card className="h-full overflow-hidden transition-all duration-200 group-hover:shadow-lg group-hover:-translate-y-0.5 group-hover:border-primary/40 cursor-pointer">
        {/* Status accent line */}
        <div
          className={`h-1 w-full ${statusCfg.dotClass} opacity-80 transition-opacity group-hover:opacity-100`}
        />

        <CardHeader className="pb-2 pt-4 px-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                {object.name}
              </h3>
              {object.type && (
                <span className="text-xs text-muted-foreground mt-0.5 block">{object.type}</span>
              )}
            </div>
            <ChevronRight className="size-4 text-muted-foreground flex-shrink-0 mt-0.5 transition-transform group-hover:translate-x-0.5" />
          </div>
        </CardHeader>

        <CardContent className="px-4 pb-4 space-y-3">
          {/* Description */}
          {object.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
              {object.description}
            </p>
          )}

          {/* Status badge */}
          <div>
            <Badge
              variant="outline"
              className={`text-[11px] px-2 py-0.5 gap-1 font-medium ${statusCfg.className}`}
            >
              <span className={`size-1.5 rounded-full ${statusCfg.dotClass} animate-pulse`} />
              <StatusIcon className="size-3" />
              {statusCfg.label}
            </Badge>
          </div>

          {/* Stats row */}
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {/* Last measurement */}
            <span className="flex items-center gap-1">
              <Clock className="size-3" />
              {formatRelativeTime(object.lastMeasurementAt)}
            </span>

            {/* Parameters count */}
            <span className="flex items-center gap-1">
              <Layers className="size-3" />
              {paramCount} paramètre{paramCount !== 1 ? "s" : ""}
            </span>

            {/* Device indicator */}
            <span className={`flex items-center gap-1 ${deviceActive ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"}`}>
              <Cpu className="size-3" />
              {deviceActive ? "En ligne" : "Hors ligne"}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default ObjectCard;
