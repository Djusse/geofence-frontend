"use client";

/**
 * AlertCard — Task 11.1
 *
 * Renders a single alert row in the alert list.
 * Displays severity badge, message, object, time, and read/unread state.
 *
 * Requirements: 6.1, 6.3, 6.8
 */

import { AlertTriangle, Info, CheckCircle2, Clock, Eye, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { Alert } from "@/store/slices/alertsSlice";
import type { MonitoredObject } from "@/store/slices/objectsSlice";

interface AlertCardProps {
  alert: Alert;
  object?: MonitoredObject;
  onMarkRead?: (id: string) => void;
  onDelete?: (id: string) => void;
  onClick?: () => void;
  selectable?: boolean;
  selected?: boolean;
  onSelectChange?: (id: string, selected: boolean) => void;
}

function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "À l'instant";
  if (m < 60) return `Il y a ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Il y a ${h} h`;
  return `Il y a ${Math.floor(h / 24)} j`;
}

const SEVERITY_CONFIG = {
  critical: {
    label: "Critique",
    icon: AlertTriangle,
    badge: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
    dot: "bg-red-500",
  },
  warning: {
    label: "Avertissement",
    icon: AlertTriangle,
    badge: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
    dot: "bg-amber-500",
  },
  info: {
    label: "Info",
    icon: Info,
    badge: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
    dot: "bg-blue-500",
  },
};

function getSeverityConfig(severity: string) {
  if (severity === "critical" || severity === "critique") return SEVERITY_CONFIG.critical;
  if (severity === "warning" || severity === "avertissement") return SEVERITY_CONFIG.warning;
  return SEVERITY_CONFIG.info;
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
}: AlertCardProps) {
  const cfg = getSeverityConfig(alert.severity);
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
      className={[
        "group flex items-start gap-3 rounded-xl border p-4 transition-all cursor-pointer",
        "hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        !alert.isRead ? "border-l-4" : "border",
        !alert.isRead && alert.severity === "critical" ? "border-l-red-500" :
        !alert.isRead && alert.severity === "warning" ? "border-l-amber-500" :
        !alert.isRead ? "border-l-blue-500" : "",
      ].join(" ")}
    >
      {selectable && (
        <Checkbox
          checked={selected}
          onCheckedChange={(checked) => onSelectChange?.(alert.id, checked === true)}
          onClick={(e) => e.stopPropagation()}
          aria-label="Sélectionner l'alerte"
          className="mt-1 shrink-0"
        />
      )}

      {/* Icon */}
      <div className={`flex-shrink-0 flex h-8 w-8 items-center justify-center rounded-lg ${cfg.badge}`}>
        <Icon className="size-4" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <Badge variant="outline" className={`text-[11px] ${cfg.badge}`}>
            {cfg.label}
          </Badge>
          {!alert.isRead && (
            <span className={`inline-block size-2 rounded-full ${cfg.dot}`} aria-label="Non lu" />
          )}
          {alert.resolvedAt && (
            <Badge variant="outline" className="text-[11px] text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20">
              <CheckCircle2 className="size-3 mr-1" />
              Résolu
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

      {/* Actions (visible on hover) */}
      <div className="flex-shrink-0 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {!alert.isRead && onMarkRead && (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-7"
            aria-label="Marquer comme lu"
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
            aria-label="Supprimer"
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
