"use client";

import { AlertTriangle, Info, CheckCircle2, Clock, Eye, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { Alert } from "@/store/slices/alertsSlice";
import type { MonitoredObject } from "@/store/slices/objectsSlice";
import { useAppContent } from "@/hooks/useAppContent";
import { useNow } from "@/hooks/useNow";
import { cn } from "@/lib/utils";

interface AlertCardProps {
  alert: Alert;
  object?: MonitoredObject;
  onMarkRead?: (id: string) => void;
  onDelete?: (id: string) => void;
  onClick?: () => void;
  selectable?: boolean;
  selected?: boolean;
  onSelectChange?: (id: string, selected: boolean) => void;
  tone?: "color" | "neutral";
}

function getSeverityConfig(
  severity: string,
  st: ReturnType<typeof useAppContent>["status"]["alertSeverity"]
) {
  if (severity === "critical" || severity === "critique") {
    return {
      label: st.critical,
      icon: AlertTriangle,
      badge: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
      dot: "bg-red-500",
    };
  }
  if (severity === "warning" || severity === "avertissement") {
    return {
      label: st.warning,
      icon: AlertTriangle,
      badge: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
      dot: "bg-amber-500",
    };
  }
  return {
    label: st.info,
    icon: Info,
    badge: "bg-[#eaeaec] text-[#061939] border-[#061939]/20",
    dot: "bg-[#061939]",
  };
}

export function AlertCard({
  alert,
  object,
  onMarkRead,
  onDelete,
  onClick,
  selectable,
  selected,
  onSelectChange,
  tone = "color",
}: AlertCardProps) {
  const neutral = tone === "neutral";
  const app = useAppContent();
  const c = app.alerts.card;
  const rel = app.devices.relative;
  const now = useNow();

  function formatRelative(iso: string): string {
    const diff = now - new Date(iso).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return rel.justNow;
    if (m < 60) return rel.minutesAgo(m);
    const h = Math.floor(m / 60);
    if (h < 24) return rel.hoursAgo(h);
    return rel.daysAgo(Math.floor(h / 24));
  }

  const cfg = getSeverityConfig(alert.severity, app.status.alertSeverity);
  const Icon = cfg.icon;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => {
        if (selectable && onSelectChange) {
          onSelectChange(alert.id, !selected);
        } else {
          onClick?.();
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          if (selectable && onSelectChange) onSelectChange(alert.id, !selected);
          else onClick?.();
        }
      }}
      className={cn(
        "group flex items-start gap-3 rounded-xl border p-4 transition-all cursor-pointer",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        neutral
          ? "border-slate-200/80 bg-white shadow-none hover:border-slate-300 hover:bg-slate-50/80"
          : "hover:bg-muted/40",
        !alert.isRead ? "border-l-4" : "border",
        !alert.isRead && alert.severity === "critical" && "border-l-red-500",
        !alert.isRead && alert.severity === "warning" && "border-l-amber-500",
        !alert.isRead &&
          alert.severity !== "critical" &&
          alert.severity !== "warning" &&
          (neutral ? "border-l-[#061939]" : "border-l-primary")
      )}
    >
      {selectable && (
        <Checkbox
          checked={selected}
          onCheckedChange={(checked) => onSelectChange?.(alert.id, checked === true)}
          onClick={(e) => e.stopPropagation()}
          aria-label={c.selectAria}
          className="mt-1 shrink-0"
        />
      )}

      <div className={`flex-shrink-0 flex h-8 w-8 items-center justify-center rounded-lg ${cfg.badge}`}>
        <Icon className="size-4" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <Badge variant="outline" className={`text-[11px] ${cfg.badge}`}>
            {cfg.label}
          </Badge>
          {!alert.isRead && (
            <span className={`inline-block size-2 rounded-full ${cfg.dot}`} aria-label={c.unreadAria} />
          )}
          {alert.resolvedAt && (
            <Badge variant="outline" className="text-[11px] text-[#e04e03] dark:text-[#f35704] bg-[#f35704]/10 border-[#f35704]/20">
              <CheckCircle2 className="size-3 mr-1" />
              {c.resolved}
            </Badge>
          )}
          {object && (
            <span className="text-xs text-muted-foreground truncate">{object.name}</span>
          )}
        </div>
        <p className="text-sm leading-snug line-clamp-2">{alert.message}</p>
        <div className="flex items-center gap-1 mt-1.5 text-xs text-muted-foreground">
          <Clock className="size-3" />
          <span>{formatRelative(alert.triggeredAt)}</span>
        </div>
      </div>

      <div className="flex-shrink-0 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {!alert.isRead && onMarkRead && (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-7"
            aria-label={c.markRead}
            onClick={(e) => { e.stopPropagation(); onMarkRead(alert.id); }}
          >
            <Eye className="size-3.5" />
          </Button>
        )}
        {onDelete && (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-7 text-muted-foreground hover:text-destructive"
            aria-label={c.delete}
            onClick={(e) => { e.stopPropagation(); onDelete(alert.id); }}
          >
            <Trash2 className="size-3.5" />
          </Button>
        )}
      </div>
    </div>
  );
}

export default AlertCard;
