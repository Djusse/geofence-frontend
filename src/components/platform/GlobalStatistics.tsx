"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  Bell,
  Box,
  Building2,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { StatistiquesPlateforme } from "@/types/admin";

export function GlobalStatistics({ stats }: { stats: StatistiquesPlateforme }) {
  const volumeData = stats.volumeMesures30j.slice(-14).map((d) => ({
    date: new Date(d.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }),
    volume: d.volume,
  }));

  const inscriptionsData = stats.croissanceInscriptions30j.slice(-14).map((d) => ({
    date: new Date(d.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }),
    orgs: d.plateformes,
    particuliers: d.particuliers,
  }));

  return (
    <div className="space-y-6">
      <DashboardGrid colonnes={3}>
        <StatsCard titre="Plateformes actives" valeur={stats.plateformesActives} icone={Building2} />
        <StatsCard titre="Particuliers actifs" valeur={stats.particuliersActifs} icone={UserCheck} />
        <StatsCard titre="Objets surveillés" valeur={stats.objetsSurveilles.toLocaleString("fr-FR")} icone={Box} />
        <StatsCard titre="Mesures aujourd'hui" valeur={stats.mesuresAujourdhui.toLocaleString("fr-FR")} icone={Activity} />
        <StatsCard titre="Alertes aujourd'hui" valeur={stats.alertesAujourdhui} icone={Bell} variante="danger" />
        <StatsCard titre="Comptes suspendus" valeur={stats.comptesSuspendus} icone={ShieldAlert} variante="warning" />
      </DashboardGrid>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Volume de mesures (14 derniers jours)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={volumeData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="volume" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Nouvelles inscriptions (14 jours)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={inscriptionsData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="orgs" name="Plateformes" fill="hsl(var(--primary))" stackId="a" />
                  <Bar dataKey="particuliers" name="Particuliers" fill="#8b5cf6" stackId="a" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Répartition des plans</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            {stats.repartitionPlans.map((p) => (
              <div key={p.plan} className="text-center min-w-[80px]">
                <p className="text-2xl font-bold">{p.count}</p>
                <p className="text-xs text-muted-foreground">{p.plan}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default GlobalStatistics;
