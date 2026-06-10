"use client";

/**
 * RevenueSection — chiffre d'affaires SuperAdmin depuis GET /v1/admin/chiffre-affaires.
 */

import { useMemo } from "react";
import { Banknote, TrendingUp, type LucideIcon } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlateformeChartTooltip } from "@/components/charts/PlateformeChartTooltip";
import { PLATEFORME_CHART } from "@/lib/plateforme-ui";
import type { ChiffreAffaires } from "@/types/admin";
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";

function createEurFormat(locale: string, compact = false) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
    ...(compact
      ? { notation: "compact" as const, maximumFractionDigits: 1 }
      : {}),
  });
}

interface RevenueSectionProps {
  chiffreAffaires: ChiffreAffaires;
}

interface RevenuePoint {
  mois: string;
  ca: number;
}

function periodeVersLabel(periode: string, locale: string): string {
  const [year, month] = periode.split("-").map(Number);
  if (!year || !month) return periode;
  return new Date(year, month - 1, 1).toLocaleDateString(locale, { month: "short" });
}

interface RevenueKpiProps {
  titre: string;
  valeur: string;
  icone: LucideIcon;
  tendance?: { valeur: number; label: string };
}

function RevenueKpi({ titre, valeur, icone: Icone, tendance }: RevenueKpiProps) {
  return (
    <Card className="relative overflow-hidden border-l-[3px] border-l-[#061939]/40 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {titre}
        </CardTitle>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#061939]/10 text-[#061939]">
          <Icone className="h-5 w-5" aria-hidden />
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-3xl font-bold tabular-nums text-[#061939]">{valeur}</p>
        {tendance && (
          <div className="mt-2 flex items-center gap-1 text-xs text-[#061939]">
            <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="font-medium">
              {tendance.valeur > 0 ? "+" : ""}
              {tendance.valeur}%
            </span>
            <span className="text-muted-foreground">{tendance.label}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function RevenueSection({ chiffreAffaires }: RevenueSectionProps) {
  const rev = useAppContent().dashboard.revenue;
  const { locale } = useI18n();
  const intl = toIntlLocale(locale);
  const formatEur = useMemo(() => createEurFormat(intl), [intl]);
  const formatEurCompact = useMemo(() => createEurFormat(intl, true), [intl]);

  const evolution: RevenuePoint[] = useMemo(
    () =>
      chiffreAffaires.evolution12Mois.map((point) => ({
        mois: periodeVersLabel(point.periode, intl),
        ca: point.ca,
      })),
    [chiffreAffaires.evolution12Mois, intl]
  );

  const variationMensuelle = Math.round(chiffreAffaires.variationMensuellePct);

  return (
    <section className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <RevenueKpi
          titre={rev.monthly}
          valeur={formatEur.format(chiffreAffaires.mrr)}
          icone={Banknote}
          tendance={
            variationMensuelle !== 0
              ? { valeur: variationMensuelle, label: rev.vsPreviousMonth }
              : undefined
          }
        />
        <RevenueKpi
          titre={rev.annualEstimated}
          valeur={formatEur.format(chiffreAffaires.arr)}
          icone={TrendingUp}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {rev.evolution12m}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={evolution}
                margin={{ top: 10, right: 12, bottom: 4, left: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={PLATEFORME_CHART.grid}
                  vertical={false}
                />
                <XAxis
                  dataKey="mois"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: PLATEFORME_CHART.axis }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: PLATEFORME_CHART.axis }}
                  tickFormatter={(v: number) => formatEurCompact.format(v)}
                  width={56}
                />
                <Tooltip
                  cursor={{ stroke: PLATEFORME_CHART.grid, strokeWidth: 1 }}
                  content={
                    <PlateformeChartTooltip valueLabel={rev.revenueLabel} unit=" €" />
                  }
                />
                <Line
                  type="monotone"
                  dataKey="ca"
                  name={rev.revenueLabel}
                  stroke={PLATEFORME_CHART.line}
                  strokeWidth={2.5}
                  dot={{
                    r: 4,
                    fill: PLATEFORME_CHART.lineDot,
                    stroke: "#fff",
                    strokeWidth: 2,
                  }}
                  activeDot={{
                    r: 6,
                    fill: PLATEFORME_CHART.line,
                    stroke: "#fff",
                    strokeWidth: 2,
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {chiffreAffaires.repartitionParPlan.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Répartition par plan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-6">
              {chiffreAffaires.repartitionParPlan.map((plan) => (
                <div key={plan.plan} className="min-w-[120px]">
                  <p className="text-2xl font-bold tabular-nums">
                    {formatEur.format(plan.montantMensuel)}
                  </p>
                  <p className="text-sm font-medium">{plan.plan}</p>
                  <p className="text-xs text-muted-foreground">
                    {plan.abonnementsActifs} abonnement
                    {plan.abonnementsActifs !== 1 ? "s" : ""}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </section>
  );
}

export default RevenueSection;
