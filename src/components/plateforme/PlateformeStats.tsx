"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, Bell, Box, Users, Wifi, WifiOff } from "lucide-react";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlateformeChartTooltip } from "@/components/charts/PlateformeChartTooltip";
import { PLATEFORME_CHART } from "@/lib/plateforme-ui";
import type { StatistiquesOrganisation } from "@/types/admin";
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";

const AXIS_TICK = { fontSize: 11, fill: PLATEFORME_CHART.axis };

function ChartGradients() {
  return (
    <defs>
      <linearGradient id="plateforme-volume-gradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={PLATEFORME_CHART.volume.start} />
        <stop offset="100%" stopColor={PLATEFORME_CHART.volume.end} />
      </linearGradient>
      <linearGradient id="plateforme-alertes-gradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={PLATEFORME_CHART.alertes.start} />
        <stop offset="100%" stopColor={PLATEFORME_CHART.alertes.end} />
      </linearGradient>
    </defs>
  );
}

export function PlateformeStats({ stats }: { stats: StatistiquesOrganisation }) {
  const s = useAppContent().platform.statistics;
  const { locale } = useI18n();
  const intl = toIntlLocale(locale);

  const mesuresChart = stats.tendanceMesures7j.map((d) => ({
    jour: new Date(d.date).toLocaleDateString(intl, { weekday: "short" }),
    volume: d.volume,
  }));

  const alertesChart = stats.tendanceAlertes7j.map((d) => ({
    jour: new Date(d.date).toLocaleDateString(intl, { weekday: "short" }),
    alertes: d.volume,
  }));

  const maxVolume = Math.max(...mesuresChart.map((d) => d.volume), 0);
  const maxAlertes = Math.max(...alertesChart.map((d) => d.alertes), 0);

  return (
    <div className="space-y-6">
      <DashboardGrid colonnes={3}>
        <StatsCard titre={s.activeUsers} valeur={stats.utilisateursActifs} icone={Users} />
        <StatsCard titre={s.monitoredObjects} valeur={stats.objetsSurveilles} icone={Box} />
        <StatsCard titre={s.measurementsToday} valeur={stats.mesuresAujourdhui.toLocaleString(intl)} icone={Activity} />
        <StatsCard titre={s.alertsToday} valeur={stats.alertesAujourdhui} icone={Bell} variante="danger" />
        <StatsCard titre={s.activeDevices} valeur={stats.appareilsActifs} icone={Wifi} variante="success" />
        <StatsCard titre={s.inactiveDevices} valeur={stats.appareilsInactifs} icone={WifiOff} variante="warning" />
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
              <CardTitle className="text-sm">{s.measures7d}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mesuresChart} margin={{ top: 8, right: 8, left: 0, bottom: 4 }}>
                  <ChartGradients />
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={PLATEFORME_CHART.grid}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="jour"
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
                    cursor={{ fill: PLATEFORME_CHART.cursor }}
                    content={
                      <PlateformeChartTooltip valueLabel={s.series.volume} />
                    }
                  />
                  <Bar
                    dataKey="volume"
                    name={s.series.volume}
                    fill="url(#plateforme-volume-gradient)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={44}
                    activeBar={{ fill: PLATEFORME_CHART.volume.active, opacity: 0.85 }}
                  >
                    {mesuresChart.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={
                          entry.volume === maxVolume && maxVolume > 0
                            ? PLATEFORME_CHART.volume.active
                            : "url(#plateforme-volume-gradient)"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <span
                className="inline-flex size-7 items-center justify-center rounded-lg"
                style={{ background: `${PLATEFORME_CHART.alertes.end}14`, color: PLATEFORME_CHART.alertes.end }}
              >
                <Bell className="size-3.5" />
              </span>
              <CardTitle className="text-sm">{s.alerts7d}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={alertesChart} margin={{ top: 8, right: 8, left: 0, bottom: 4 }}>
                  <ChartGradients />
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={PLATEFORME_CHART.grid}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="jour"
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
                    cursor={{ fill: PLATEFORME_CHART.cursorAlert }}
                    content={
                      <PlateformeChartTooltip
                        valueLabel={s.series.alerts}
                        unit=""
                      />
                    }
                  />
                  <Bar
                    dataKey="alertes"
                    name={s.series.alerts}
                    fill="url(#plateforme-alertes-gradient)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={44}
                    activeBar={{ fill: PLATEFORME_CHART.alertes.active, opacity: 0.85 }}
                  >
                    {alertesChart.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={
                          entry.alertes === maxAlertes && maxAlertes > 0
                            ? PLATEFORME_CHART.alertes.active
                            : "url(#plateforme-alertes-gradient)"
                        }
                      />
                    ))}
                  </Bar>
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
