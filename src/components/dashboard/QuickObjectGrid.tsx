"use client";

import Link from "next/link";
import { Box, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { OBJECT_STATUS_DOT, OBJECT_STATUS_LABEL } from "@/lib/object-status-ui";
import { cn } from "@/lib/utils";
import type { MonitoredObject } from "@/store/slices/objectsSlice";

const STATUS_STYLE = {
  active: "text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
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
  const items = objects.slice(0, limit);

  const statusClass = (status: keyof typeof STATUS_STYLE) =>
    tone === "neutral"
      ? "text-muted-foreground border-transparent bg-transparent px-0"
      : STATUS_STYLE[status];

  return (
    <Card className={cn(tone === "neutral" && "border-slate-200/80 shadow-none")}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-semibold text-slate-900">Mes objets</CardTitle>
        <Link
          href="/objects"
          className={cn(
            "text-xs hover:underline flex items-center gap-0.5",
            tone === "neutral" ? "text-slate-600" : "text-primary"
          )}
        >
          Voir tout <ChevronRight className="size-3" />
        </Link>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">
            Aucun objet.{" "}
            <Link href="/objects/new" className="text-primary underline">
              Créer un objet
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
                  <p className="font-medium text-sm truncate">{obj.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{obj.type}</p>
                  {tone === "neutral" ? (
                    <span className="mt-1.5 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <span
                        className={cn(
                          "size-1.5 shrink-0 rounded-full",
                          OBJECT_STATUS_DOT[obj.status]
                        )}
                        aria-hidden
                      />
                      {OBJECT_STATUS_LABEL[obj.status]}
                    </span>
                  ) : (
                    <Badge
                      variant="outline"
                      className={`mt-1.5 text-[10px] ${statusClass(obj.status)}`}
                    >
                      {STATUS_LABEL[obj.status]}
                    </Badge>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default QuickObjectGrid;
