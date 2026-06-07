"use client";

import { Box, Bell, Wifi, WifiOff } from "lucide-react";
import { useEffect } from "react";
import { useAppSelector } from "@/store";
import { useObjects } from "@/hooks/useObjects";
import { useAlertsLoader } from "@/hooks/useAlertsLoader";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import { QuickObjectGrid } from "@/components/dashboard/QuickObjectGrid";
import { LazyAlertFrequencyChart } from "@/components/charts/LazyAlertFrequencyChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppContent } from "@/hooks/useAppContent";
import type { Alert } from "@/store/slices/alertsSlice";

function buildFrequencyData(alerts: Alert[], locale: string) {
  const days: { date: string; critique: number; avertissement: number; info: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toLocaleDateString(locale, { day: "2-digit", month: "short" });
    const dayAlerts = alerts.filter((a) => {
      const ad = new Date(a.triggeredAt);
      return (
        ad.getDate() === d.getDate() &&
        ad.getMonth() === d.getMonth() &&
        ad.getFullYear() === d.getFullYear()
      );
    });
    days.push({
      date: key,
      critique: dayAlerts.filter((a) => a.severity === "critical").length,
      avertissement: dayAlerts.filter((a) => a.severity === "warning").length,
      info: dayAlerts.filter((a) => a.severity === "info").length,
    });
  }
  return days;
}

export function UserDashboard() {
  const app = useAppContent();
  const { locale } = useI18n();
  const { loadObjects } = useObjects();
  useAlertsLoader();
  const objects = useAppSelector((s) => s.objects.items);
  const alerts = useAppSelector((s) => s.alerts.items);
  const unreadCount = useAppSelector((s) => s.alerts.unreadCount);

  useEffect(() => {
    void loadObjects();
  }, [loadObjects]);

  const actifs = objects.filter((o) => o.status === "active").length;
  const inactifs = objects.filter((o) => o.status === "inactive").length;
  const frequencyData = buildFrequencyData(alerts, toIntlLocale(locale));

  return (
    <div className="space-y-6">
      <DashboardGrid colonnes={4}>
        <StatsCard titre={app.dashboard.stats.myObjects} valeur={objects.length} icone={Box} tone="neutral" />
        <StatsCard titre={app.dashboard.stats.unread} valeur={unreadCount} icone={Bell} tone="neutral" />
        <StatsCard titre={app.dashboard.stats.activeObjects} valeur={actifs} icone={Wifi} tone="neutral" />
        <StatsCard titre={app.dashboard.stats.inactiveObjects} valeur={inactifs} icone={WifiOff} tone="neutral" />
      </DashboardGrid>

      <div className="grid gap-4 lg:grid-cols-2">
        <QuickObjectGrid objects={objects} tone="neutral" />
        <Card className="border-slate-200/80 shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-slate-900">
              {app.dashboard.charts.alertFrequency7d}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <LazyAlertFrequencyChart data={frequencyData} hauteur={200} palette="muted" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default UserDashboard;
