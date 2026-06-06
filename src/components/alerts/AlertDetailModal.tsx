"use client";

import {
  AlertTriangle,
  Info,
  CheckCircle2,
  Clock,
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
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";

interface AlertDetailModalProps {
  alert: Alert | null;
  object?: MonitoredObject;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AlertDetailModal({ alert, object, open, onOpenChange }: AlertDetailModalProps) {
  const app = useAppContent();
  const dm = app.alerts.detailModal;
  const st = app.status.alertSeverity;
  const { locale } = useI18n();

  if (!alert) return null;

  const severityConfig = {
    critical: {
      label: st.critical,
      icon: AlertTriangle,
      badge: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
    },
    critique: {
      label: st.critical,
      icon: AlertTriangle,
      badge: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
    },
    warning: {
      label: st.warning,
      icon: AlertTriangle,
      badge: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
    },
    avertissement: {
      label: st.warning,
      icon: AlertTriangle,
      badge: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
    },
    info: {
      label: st.info,
      icon: Info,
      badge: "bg-[#eaeaec] text-[#061939] border-[#061939]/20",
    },
  };

  const cfg = severityConfig[alert.severity as keyof typeof severityConfig] ?? severityConfig.info;
  const Icon = cfg.icon;

  const typeLabels: Record<string, string> = {
    threshold: dm.types.threshold,
    zone: dm.types.zone,
    value: dm.types.value,
    device: dm.types.device,
  };

  function formatFull(iso: string): string {
    return new Date(iso).toLocaleString(toIntlLocale(locale), {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className={`flex h-8 w-8 items-center justify-center rounded-lg flex-shrink-0 ${cfg.badge}`}>
              <Icon className="size-4" />
            </div>
            {dm.title}
          </DialogTitle>
          <DialogDescription>{dm.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className={`${cfg.badge} text-xs`}>
              {cfg.label}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {typeLabels[alert.type] ?? alert.type}
            </Badge>
            {alert.isRead ? (
              <Badge variant="outline" className="text-xs text-muted-foreground">
                {dm.read}
              </Badge>
            ) : (
              <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                {dm.unread}
              </Badge>
            )}
            {alert.resolvedAt && (
              <Badge variant="outline" className="text-xs text-[#e04e03] dark:text-[#f35704] bg-[#f35704]/10 border-[#f35704]/20">
                <CheckCircle2 className="size-3 mr-1" />
                {app.alerts.card.resolved}
              </Badge>
            )}
          </div>

          <div className="rounded-lg bg-muted/50 p-3 border">
            <p className="text-sm leading-relaxed">{alert.message}</p>
          </div>

          <Separator />

          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
            {object && (
              <>
                <dt className="text-muted-foreground font-medium">{dm.object}</dt>
                <dd className="font-medium">{object.name}</dd>
              </>
            )}
            <dt className="text-muted-foreground font-medium">{dm.objectId}</dt>
            <dd className="font-mono text-xs text-muted-foreground">{alert.objectId}</dd>
            <dt className="text-muted-foreground font-medium">{dm.parameterId}</dt>
            <dd className="font-mono text-xs text-muted-foreground">{alert.parameterId}</dd>
            <dt className="text-muted-foreground font-medium flex items-center gap-1">
              <Clock className="size-3.5" />
              {dm.triggeredAt}
            </dt>
            <dd>{formatFull(alert.triggeredAt)}</dd>
            {alert.resolvedAt && (
              <>
                <dt className="text-muted-foreground font-medium">{dm.resolvedAt}</dt>
                <dd className="text-[#e04e03] dark:text-[#f35704]">{formatFull(alert.resolvedAt)}</dd>
              </>
            )}
          </dl>

          {Object.keys(alert.data).length > 0 && (
            <>
              <Separator />
              <div>
                <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-2">
                  <Database className="size-3.5" />
                  {dm.rawData}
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
