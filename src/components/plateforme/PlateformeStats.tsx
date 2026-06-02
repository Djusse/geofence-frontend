"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, Bell, Box, Users, Wifi, WifiOff } from "lucide-react";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { StatistiquesPlateforme } from "@/types/admin";

export function PlateformeStats({ stats }: { stats: StatistiquesPlateforme }) {
  const mesuresChart = stats.tendanceMesures7j.map((d) => ({
    jour: new Date(d.date).toLocaleDateString("fr-FR", { weekday: "short" }),
    volume: d.volume,
  }));

  const alertesChart = stats.tendanceAlertes7j.map((d) => ({
    jour: new Date(d.date).toLocaleDateString("fr-FR", { weekday: "short" }),
    alertes: d.volume,
  }));

  return (
    <div className="space-y-6">
      <DashboardGrid colonnes={3}>
        <StatsCard titre="Utilisateurs actifs" valeur={stats.utilisateursActifs} icone={Users} />
        <StatsCard titre="Objets surveillés" valeur={stats.objetsSurveilles} icone={Box} />
        <StatsCard titre="Mesures aujourd'hui" valeur={stats.mesuresAujourdhui.toLocaleString("fr-FR")} icone={Activity} />
        <StatsCard titre="Alertes aujourd'hui" valeur={stats.alertesAujourdhui} icone={Bell} variante="danger" />
        <StatsCard titre="Appareils actifs" valeur={stats.appareilsActifs} icone={Wifi} variante="success" />
        <StatsCard titre="Appareils inactifs" valeur={stats.appareilsInactifs} icone={WifiOff} variante="warning" />
      </DashboardGrid>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Volume de mesures (7 jours)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mesuresChart}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="jour" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="volume" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Alertes (7 jours)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={alertesChart}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="jour" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="alertes" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default PlateformeStats;
