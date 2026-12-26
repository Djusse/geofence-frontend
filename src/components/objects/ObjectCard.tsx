"use client";

/**
 * ObjectCard — Carte objet avec zone photo, métadonnées et statut.
 */

import { tr } from "@/i18n/tr";
import Link from "next/link";
import { Clock, Cpu, Layers } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { OBJECT_STATUS_DOT, OBJECT_STATUS_LABEL } from "@/lib/object-status-ui";
import { cn } from "@/lib/utils";
import { ObjectCardMedia } from "./ObjectCardMedia";
import type { ObjectPhoto } from "@/types/object-photo";
import type { MonitoredObject } from "@/store/slices/objectsSlice";

function formatRelativeTime(isoDate?: string): string {
  if (!isoDate) return tr("Jamais");
  const diff = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return tr("À l'instant");
  if (minutes < 60) return tr("Il y a {0} min", minutes);
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return tr("Il y a {0} h", hours);
  const days = Math.floor(hours / 24);
  return tr("Il y a {0} j", days);
}

interface ObjectCardProps {
  object: MonitoredObject;
  photos?: ObjectPhoto[];
  tone?: "color" | "neutral";
}

export function ObjectCard({
  object,
  photos = [],
  tone = "color",
}: ObjectCardProps) {
  const neutral = tone === "neutral";
  const paramCount = object.parametres?.length ?? 0;
  const deviceActive = object.appareils?.some((a) => a.statut === "actif") ?? false;

  return (
    <Link
      href={`/objects/${object.id}`}
      className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card
        className={cn(
          "h-full cursor-pointer overflow-hidden p-0 gap-0",
          neutral
            ? "border-slate-200/80 shadow-none group-hover:border-slate-300 group-hover:shadow-sm"
            : "group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:shadow-lg"
        )}
      >
        <ObjectCardMedia
          photos={photos}
          objectName={object.name}
          status={object.status}
          neutral={neutral}
        />

        <CardContent className="space-y-2.5 p-4">
          <div className="min-w-0">
            <h3
              className={cn(
                "line-clamp-2 text-sm font-semibold leading-snug transition-colors",
                neutral
                  ? "text-slate-900 group-hover:text-slate-700"
                  : "group-hover:text-primary"
              )}
            >
              {object.name}
            </h3>
            {object.type && (
              <p className="mt-0.5 text-xs text-muted-foreground">{object.type}</p>
            )}
          </div>

          {object.description && (
            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {object.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-2.5 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={cn(
                  "size-1.5 shrink-0 rounded-full",
                  neutral
                    ? OBJECT_STATUS_DOT[object.status]
                    : object.status === "active"
                      ? "bg-[#f35704]"
                      : object.status === "warning"
                        ? "bg-amber-500"
                        : "bg-slate-400"
                )}
                aria-hidden
              />
              {OBJECT_STATUS_LABEL[object.status]}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3" aria-hidden />
              {formatRelativeTime(object.lastMeasurementAt)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Layers className="size-3" aria-hidden />
              {paramCount} param.
            </span>
            <span className="inline-flex items-center gap-1">
              <Cpu className="size-3" aria-hidden />
              {deviceActive ? tr("En ligne") : tr("Hors ligne")}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default ObjectCard;
