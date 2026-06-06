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
import { PlateformeChartTooltip } from "@/components/charts/PlateformeChartTooltip";
import { PLATEFORME_CHART } from "@/lib/plateforme-ui";
import type { StatistiquesPlateforme } from "@/types/admin";
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";

const AXIS_TICK = { fontSize: 10, fill: PLATEFORME_CHART.axis };

export function GlobalStatistics({ stats }: { stats: StatistiquesPlateforme }) {
  const s = useAppContent().platform.statistics;
  const { locale } = useI18n();
  const intl = toIntlLocale(locale);

  const volumeData = stats.volumeMesures30j.slice(-14).map((d) => ({
    date: new Date(d.date).toLocaleDateString(intl, { day: "numeric", month: "short" }),
    volume: d.volume,
  }));

  const inscriptionsData = stats.croissanceInscriptions30j.slice(-14).map((d) => ({
    date: new Date(d.date).toLocaleDateString(intl, { day: "numeric", month: "short" }),
    orgs: d.plateformes,
    particuliers: d.particuliers,
  }));

  return (
    <div className="space-y-6">
      <DashboardGrid colonnes={3}>
        <StatsCard titre={s.activePlatforms} valeur={stats.plateformesActives} icone={Building2} />
        <StatsCard titre={s.activeIndividuals} valeur={stats.particuliersActifs} icone={UserCheck} />
        <StatsCard titre={s.monitoredObjects} valeur={stats.objetsSurveilles.toLocaleString(intl)} icone={Box} />
        <StatsCard titre={s.measurementsToday} valeur={stats.mesuresAujourdhui.toLocaleString(intl)} icone={Activity} />
        <StatsCard titre={s.alertsToday} valeur={stats.alertesAujourdhui} icone={Bell} variante="danger" />
        <StatsCard titre={s.suspendedAccounts} valeur={stats.comptesSuspendus} icone={ShieldAlert} variante="warning" />
      </DashboardGrid>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <span
                className="inline-flex size-7 items-center justify-center rounded-lg"
                style={{ background: "rgba(6, 25, 57, 0.12)", color: "#061939" }}
              >
                <Activity className="size-3.5" />
              </span>
              <CardTitle className="text-sm">{s.volume14d}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={volumeData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={PLATEFORME_CHART.grid}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    tick={AXIS_TICK}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tick={AXIS_TICK}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v: number) => v.toLocaleString(intl)}
                    width={52}
                  />
                  <Tooltip
                    cursor={{ stroke: PLATEFORME_CHART.grid, strokeWidth: 1 }}
                    content={<PlateformeChartTooltip valueLabel={s.series.volume} />}
                  />
                  <Line
                    type="monotone"
                    dataKey="volume"
                    name={s.series.volume}
                    stroke={PLATEFORME_CHART.line}
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{
                      r: 5,
                      fill: PLATEFORME_CHART.lineDot,
                      stroke: "#fff",
                      strokeWidth: 2,
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <span
                className="inline-flex size-7 items-center justify-center rounded-lg"
                style={{ background: "rgba(6, 25, 57, 0.12)", color: "#061939" }}
              >
                <UserCheck className="size-3.5" />
              </span>
              <CardTitle className="text-sm">{s.registrations14d}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={inscriptionsData} margin={{ top: 8, right: 8, left: 0, bottom: 4 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={PLATEFORME_CHART.grid}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    tick={AXIS_TICK}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tick={AXIS_TICK}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                    width={36}
                  />
                  <Tooltip
                    cursor={{ fill: PLATEFORME_CHART.cursor }}
                    content={<PlateformeChartTooltip />}
                  />
                  <Bar
                    dataKey="orgs"
                    name={s.series.platforms}
                    fill="#061939"
                    stackId="a"
                    radius={[0, 0, 0, 0]}
                    maxBarSize={40}
                  />
                  <Bar
                    dataKey="particuliers"
                    name={s.series.individuals}
                    fill="#4a5f7a"
                    stackId="a"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">{s.planDistribution}</CardTitle>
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
