"use client";

import Link from "next/link";
import { Box, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { MonitoredObject } from "@/store/slices/objectsSlice";

const STATUS_STYLE = {
  active: "text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  warning: "text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
  inactive: "text-slate-500 bg-slate-500/10 border-slate-500/20",
} as const;

const STATUS_LABEL = {
  active: "Actif",
  warning: "Alerte",
  inactive: "Inactif",
} as const;

export function QuickObjectGrid({
  objects,
  limit = 4,
}: {
  objects: MonitoredObject[];
  limit?: number;
}) {
  const items = objects.slice(0, limit);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-semibold">Mes objets</CardTitle>
        <Link
          href="/objects"
          className="text-xs text-primary hover:underline flex items-center gap-0.5"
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
                className="flex items-start gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Box className="size-4 text-primary" aria-hidden />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-sm truncate">{obj.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{obj.type}</p>
                  <Badge
                    variant="outline"
                    className={`mt-1.5 text-[10px] ${STATUS_STYLE[obj.status]}`}
                  >
                    {STATUS_LABEL[obj.status]}
                  </Badge>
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
