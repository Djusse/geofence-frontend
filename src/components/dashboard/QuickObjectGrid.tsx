"use client";

import Link from "next/link";
import { Box, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { OBJECT_STATUS_DOT } from "@/lib/object-status-ui";
import { useI18n } from "@/contexts/I18nProvider";
import { getObjectStatusLabel } from "@/lib/object-status-ui";
import { useAppContent } from "@/hooks/useAppContent";
import { cn } from "@/lib/utils";
import type { MonitoredObject } from "@/store/slices/objectsSlice";

const STATUS_STYLE = {
  active: "text-[#e04e03] dark:text-[#f35704] bg-[#f35704]/10 border-[#f35704]/20",
  warning: "text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
  inactive: "text-slate-500 bg-slate-500/10 border-slate-500/20",
} as const;

export function QuickObjectGrid({
  objects,
  limit = 4,
  tone = "color",
}: {
  objects: MonitoredObject[];
  limit?: number;
  tone?: "color" | "neutral";
}) {
  const app = useAppContent();
  const { locale } = useI18n();
  const items = objects.slice(0, limit);

  const statusClass = (status: keyof typeof STATUS_STYLE) =>
    tone === "neutral"
      ? "text-muted-foreground border-transparent bg-transparent px-0"
      : STATUS_STYLE[status];

  return (
    <Card className={cn(tone === "neutral" && "border-slate-200/80 shadow-none")}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-semibold text-slate-900">
          {app.dashboard.quickObjects.title}
        </CardTitle>
        <Link
          href="/objects"
          className={cn(
            "text-xs hover:underline flex items-center gap-0.5",
            tone === "neutral" ? "text-slate-600" : "text-primary"
          )}
        >
          {app.dashboard.quickObjects.viewAll} <ChevronRight className="size-3" />
        </Link>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">
            {app.dashboard.quickObjects.empty}{" "}
            <Link href="/objects/new" className="text-primary underline">
              {app.dashboard.quickObjects.create}
            </Link>
          </p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {items.map((obj) => (
              <Link
                key={obj.id}
                href={`/objects/${obj.id}`}
                className={cn(
                  "gf-object-link flex items-start gap-3 p-3 rounded-xl border transition-colors",
                  "hover:bg-muted/50"
                )}
              >
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                    tone === "neutral" ? "bg-slate-100" : "bg-primary/10"
                  )}
                >
                  <Box
                    className={cn(
                      "size-4",
                      tone === "neutral" ? "text-slate-500" : "text-primary"
                    )}
                    aria-hidden
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{obj.name}</p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span
                      className={cn("size-1.5 rounded-full", OBJECT_STATUS_DOT[obj.status])}
                      aria-hidden
                    />
                    <Badge
                      variant="outline"
                      className={cn("text-[10px] px-1.5 py-0 h-5 font-normal", statusClass(obj.status))}
                    >
                      {getObjectStatusLabel(locale, obj.status)}
                    </Badge>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
