"use client";

import Link from "next/link";
import { Box, Bell, Wifi, WifiOff, Users, Activity, ChevronRight } from "lucide-react";
import { useAppSelector } from "@/store";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import { RecentAlertsTable } from "@/components/dashboard/RecentAlertsTable";
import { InactiveDevicesTable } from "@/components/dashboard/InactiveDevicesTable";
import { LazyAlertFrequencyChart } from "@/components/charts/LazyAlertFrequencyChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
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

export function PlateformeAdminDashboard() {
  const objects = useAppSelector((s) => s.objects.items);
  const alerts = useAppSelector((s) => s.alerts.items);
  const frequencyData = buildFrequencyData(alerts);

  return (
    <div className="space-y-6">
      <DashboardGrid colonnes={3}>
        <StatsCard titre="Utilisateurs" valeur={24} icone={Users} tendance={{ valeur: 8, label: "ce mois" }} variante="default" />
        <StatsCard titre="Objets surveillés" valeur={objects.length || 142} icone={Box} variante="default" />
        <StatsCard titre="Mesures aujourd'hui" valeur="12 847" icone={Activity} variante="default" />
        <StatsCard titre="Alertes aujourd'hui" valeur={18} icone={Bell} variante="danger" />
        <StatsCard titre="Dispositifs actifs" valeur={118} icone={Wifi} variante="success" />
        <StatsCard titre="Dispositifs inactifs" valeur={7} icone={WifiOff} variante="warning" />
      </DashboardGrid>

      <div className="flex flex-wrap gap-2">
        <Link href="/templates" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
          Templates <ChevronRight className="size-3 ml-1" />
        </Link>
        <Link href="/cles-api" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
          Clés API <ChevronRight className="size-3 ml-1" />
        </Link>
        <Link href="/webhook" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
          Webhook <ChevronRight className="size-3 ml-1" />
        </Link>
        <Link href="/statistiques" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
          Statistiques <ChevronRight className="size-3 ml-1" />
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Alertes plateforme — 7 jours</CardTitle>
          </CardHeader>
          <CardContent>
            <LazyAlertFrequencyChart data={frequencyData} hauteur={220} />
          </CardContent>
        </Card>
        <RecentAlertsTable alerts={alerts} objects={objects} titre="Alertes récentes (org)" />
      </div>

      <InactiveDevicesTable />
    </div>
  );
}

export default PlateformeAdminDashboard;
