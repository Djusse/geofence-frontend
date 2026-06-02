"use client";

import { Box, Bell, Wifi, WifiOff } from "lucide-react";
import { useAppSelector } from "@/store";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import { ActivityTimeline } from "@/components/dashboard/ActivityTimeline";
import { QuickObjectGrid } from "@/components/dashboard/QuickObjectGrid";
import { RecentAlertsTable } from "@/components/dashboard/RecentAlertsTable";
import { LazyAlertFrequencyChart } from "@/components/charts/LazyAlertFrequencyChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ActivityItem } from "@/components/dashboard/ActivityTimeline";
import type { Alert } from "@/store/slices/alertsSlice";

function buildFrequencyData(alerts: Alert[]) {
  const days: { date: string; critique: number; avertissement: number; info: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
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

const ACTIVITES_MOCK: ActivityItem[] = [
  {
    id: "1",
    type: "alerte",
    message: "Seuil de température dépassé",
    date: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    objetNom: "Serre principale",
  },
  {
    id: "2",
    type: "mesure",
    message: "Nouvelle mesure reçue",
    date: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    objetNom: "Camion livraison #3",
  },
  {
    id: "3",
    type: "objet_cree",
    message: "Objet créé avec succès",
    date: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    objetNom: "Nouveau capteur",
  },
];

export function UserDashboard() {
  const objects = useAppSelector((s) => s.objects.items);
  const alerts = useAppSelector((s) => s.alerts.items);
  const unreadCount = useAppSelector((s) => s.alerts.unreadCount);

  const actifs = objects.filter((o) => o.status === "active").length;
  const inactifs = objects.filter((o) => o.status === "inactive").length;
  const alertesAujourdhui = alerts.filter((a) => {
    const d = new Date(a.triggeredAt);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  }).length;

  const frequencyData = buildFrequencyData(alerts);

  return (
    <div className="space-y-6">
      <DashboardGrid colonnes={4}>
        <StatsCard titre="Mes objets" valeur={objects.length} icone={Box} variante="default" />
        <StatsCard
          titre="Alertes aujourd'hui"
          valeur={alertesAujourdhui}
          icone={Bell}
          variante="danger"
        />
        <StatsCard titre="Non lues" valeur={unreadCount} icone={Bell} variante="warning" />
        <StatsCard titre="Objets actifs" valeur={actifs} icone={Wifi} variante="success" />
        <StatsCard titre="Objets inactifs" valeur={inactifs} icone={WifiOff} variante="warning" />
      </DashboardGrid>

      <div className="grid gap-4 lg:grid-cols-2">
        <QuickObjectGrid objects={objects} />
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Fréquence des alertes — 7 jours</CardTitle>
          </CardHeader>
          <CardContent>
            <LazyAlertFrequencyChart data={frequencyData} hauteur={200} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <RecentAlertsTable alerts={alerts} objects={objects} />
        <ActivityTimeline activites={ACTIVITES_MOCK} />
      </div>
    </div>
  );
}

export default UserDashboard;
