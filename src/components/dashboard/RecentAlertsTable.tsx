"use client";

import Link from "next/link";
import { Bell, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Alert } from "@/store/slices/alertsSlice";
import type { MonitoredObject } from "@/store/slices/objectsSlice";

const SEVERITE_STYLE = {
  critical: "text-destructive bg-destructive/10 border-destructive/20",
  warning: "text-amber-700 bg-amber-500/10 border-amber-500/20",
  info: "text-blue-700 bg-blue-500/10 border-blue-500/20",
} as const;

export function RecentAlertsTable({
  alerts,
  objects,
  limit = 5,
  titre = "Alertes récentes",
}: {
  alerts: Alert[];
  objects: MonitoredObject[];
  limit?: number;
  titre?: string;
}) {
  const recent = [...alerts]
    .sort((a, b) => new Date(b.triggeredAt).getTime() - new Date(a.triggeredAt).getTime())
    .slice(0, limit);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Bell className="size-4" aria-hidden />
          {titre}
        </CardTitle>
        <Link href="/alerts" className="text-xs text-primary hover:underline flex items-center gap-0.5">
          Centre d&apos;alertes <ChevronRight className="size-3" />
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        {recent.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">Aucune alerte récente.</p>
        ) : (
          <div className="divide-y">
            {recent.map((alert) => {
              const obj = objects.find((o) => o.id === alert.objectId);
              return (
                <div
                  key={alert.id}
                  className="flex items-start justify-between gap-3 px-4 py-3 text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <p className={`line-clamp-2 ${!alert.isRead ? "font-medium" : "text-muted-foreground"}`}>
                      {alert.message}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {obj?.name ?? alert.objectId} ·{" "}
                      {new Date(alert.triggeredAt).toLocaleString("fr-FR", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <Badge variant="outline" className={`shrink-0 text-[10px] ${SEVERITE_STYLE[alert.severity]}`}>
                    {alert.severity === "critical" ? "Critique" : alert.severity === "warning" ? "Alerte" : "Info"}
                  </Badge>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default RecentAlertsTable;
