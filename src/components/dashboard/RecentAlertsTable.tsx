"use client";

import Link from "next/link";
import { Bell, ChevronRight, AlertCircle, Info, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Alert } from "@/store/slices/alertsSlice";
import type { MonitoredObject } from "@/store/slices/objectsSlice";
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";

export function RecentAlertsTable({
  alerts,
  objects,
  limit = 5,
  titre,
}: {
  alerts: Alert[];
  objects: MonitoredObject[];
  limit?: number;
  titre?: string;
}) {
  const app = useAppContent();
  const ra = app.dashboard.recentAlerts;
  const st = app.status.alertSeverity;
  const { locale } = useI18n();
  const intl = toIntlLocale(locale);

  const SEVERITE_CONFIG = {
    critical: {
      badge: "text-destructive bg-destructive/10 border-destructive/20",
      dot: "bg-destructive",
      icon: AlertCircle,
      iconColor: "text-destructive",
      label: st.critical,
      row: "hover:bg-destructive/[0.03]",
    },
    warning: {
      badge: "text-amber-700 bg-amber-500/10 border-amber-500/20",
      dot: "bg-amber-500",
      icon: AlertTriangle,
      iconColor: "text-amber-600 dark:text-amber-500",
      label: st.warning,
      row: "hover:bg-amber-500/[0.03]",
    },
    info: {
      badge: "text-[#061939] bg-[#eaeaec] border-[#061939]/20",
      dot: "bg-[#061939]",
      icon: Info,
      iconColor: "text-[#061939]",
      label: st.info,
      row: "hover:bg-[#061939]/[0.03]",
    },
  } as const;

  const recent = [...alerts]
    .sort((a, b) => new Date(b.triggeredAt).getTime() - new Date(a.triggeredAt).getTime())
    .slice(0, limit);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary/10">
            <Bell className="size-3.5 text-primary" aria-hidden />
          </span>
          {titre ?? ra.title}
        </CardTitle>
        <Link
          href="/alerts"
          className="group/link flex items-center gap-0.5 rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
        >
          {ra.viewAll}
          <ChevronRight className="size-3 transition-transform group-hover/link:translate-x-0.5" />
        </Link>
      </CardHeader>

      <CardContent className="p-0">
        {recent.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {ra.empty}
          </p>
        ) : (
          <div className="divide-y divide-border/60">
            {recent.map((alert) => {
              const obj = objects.find((o) => o.id === alert.objectId);
              const cfg = SEVERITE_CONFIG[alert.severity];
              const SeverityIcon = cfg.icon;

              return (
                <div
                  key={alert.id}
                  className={cn(
                    "group/row flex items-start gap-3 px-4 py-3 text-sm transition-colors duration-150",
                    cfg.row
                  )}
                >
                  <div className="mt-0.5 flex shrink-0 flex-col items-center gap-1">
                    <span
                      className={cn("mt-1.5 h-1.5 w-1.5 rounded-full", cfg.dot)}
                      aria-hidden
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        "line-clamp-2 leading-snug",
                        !alert.isRead ? "font-medium text-foreground" : "text-muted-foreground"
                      )}
                    >
                      {alert.message}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground/80">
                      <SeverityIcon className={cn("size-3 shrink-0", cfg.iconColor)} aria-hidden />
                      <span className="truncate">{obj?.name ?? alert.objectId}</span>
                      <span aria-hidden>·</span>
                      <time dateTime={alert.triggeredAt}>
                        {new Date(alert.triggeredAt).toLocaleString(intl, {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </time>
                    </p>
                  </div>

                  <Badge
                    variant="outline"
                    className={cn("shrink-0 text-[10px] font-semibold", cfg.badge)}
                  >
                    {cfg.label}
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
