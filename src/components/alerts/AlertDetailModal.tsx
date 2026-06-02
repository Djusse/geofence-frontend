"use client";

/**
 * AlertDetailModal — Task 11.3
 *
 * Full detail view for a single alert.
 * Displays: severity, message, object, parameter, timestamps, raw data, resolution status.
 *
 * Requirements: 6.6, 6.7, 6.8, 12.3
 */

import {
  AlertTriangle,
  Info,
  CheckCircle2,
  Clock,
  X,
  Database,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { Alert } from "@/store/slices/alertsSlice";
import type { MonitoredObject } from "@/store/slices/objectsSlice";

interface AlertDetailModalProps {
  alert: Alert | null;
  object?: MonitoredObject;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatFull(iso: string): string {
  return new Date(iso).toLocaleString("fr-FR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

const SEVERITY_CONFIG: Record<string, { label: string; icon: typeof AlertTriangle; badge: string }> = {
  critical: {
    label: "Critique",
    icon: AlertTriangle,
    badge: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
  },
  critique: {
    label: "Critique",
    icon: AlertTriangle,
    badge: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
  },
  warning: {
    label: "Avertissement",
    icon: AlertTriangle,
    badge: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
  },
  avertissement: {
    label: "Avertissement",
    icon: AlertTriangle,
    badge: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
  },
  info: {
    label: "Info",
    icon: Info,
    badge: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
  },
};

const TYPE_LABELS: Record<string, string> = {
  threshold: "Dépassement de seuil",
  zone: "Violation de zone",
  value: "Valeur déclenchante",
  device: "Appareil inactif",
};

export function AlertDetailModal({ alert, object, open, onOpenChange }: AlertDetailModalProps) {
  if (!alert) return null;

  const cfg = SEVERITY_CONFIG[alert.severity] ?? SEVERITY_CONFIG.info;
  const Icon = cfg.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className={`flex h-8 w-8 items-center justify-center rounded-lg flex-shrink-0 ${cfg.badge}`}>
              <Icon className="size-4" />
            </div>
            Détail de l&apos;alerte
          </DialogTitle>
          <DialogDescription>
            Informations complètes sur l&apos;événement déclenché.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Severity + type + status */}
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className={`${cfg.badge} text-xs`}>
              {cfg.label}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {TYPE_LABELS[alert.type] ?? alert.type}
            </Badge>
            {alert.isRead ? (
              <Badge variant="outline" className="text-xs text-muted-foreground">
                Lu
              </Badge>
            ) : (
              <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                Non lu
              </Badge>
            )}
            {alert.resolvedAt && (
              <Badge variant="outline" className="text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20">
                <CheckCircle2 className="size-3 mr-1" />
                Résolu
              </Badge>
            )}
          </div>

          {/* Message */}
          <div className="rounded-lg bg-muted/50 p-3 border">
            <p className="text-sm leading-relaxed">{alert.message}</p>
          </div>

          <Separator />

          {/* Metadata */}
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
            {object && (
              <>
                <dt className="text-muted-foreground font-medium">Objet</dt>
                <dd className="font-medium">{object.name}</dd>
              </>
            )}
            <dt className="text-muted-foreground font-medium">ID objet</dt>
            <dd className="font-mono text-xs text-muted-foreground">{alert.objectId}</dd>
            <dt className="text-muted-foreground font-medium">ID paramètre</dt>
            <dd className="font-mono text-xs text-muted-foreground">{alert.parameterId}</dd>
            <dt className="text-muted-foreground font-medium flex items-center gap-1">
              <Clock className="size-3.5" />
              Déclenché le
            </dt>
            <dd>{formatFull(alert.triggeredAt)}</dd>
            {alert.resolvedAt && (
              <>
                <dt className="text-muted-foreground font-medium">Résolu le</dt>
                <dd className="text-emerald-700 dark:text-emerald-400">{formatFull(alert.resolvedAt)}</dd>
              </>
            )}
          </dl>

          {/* Raw data */}
          {Object.keys(alert.data).length > 0 && (
            <>
              <Separator />
              <div>
                <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-2">
                  <Database className="size-3.5" />
                  Données brutes
                </p>
                <pre className="text-[11px] bg-muted rounded-lg p-3 overflow-x-auto text-muted-foreground">
                  {JSON.stringify(alert.data, null, 2)}
                </pre>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default AlertDetailModal;
