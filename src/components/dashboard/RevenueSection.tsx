"use client";

/**
 * RevenueSection — chiffre d'affaires SuperAdmin depuis GET /v1/admin/chiffre-affaires.
 *
 * Affiche un bloc KPI + graphique + répartition par plan pour chaque devise trouvée.
 * Quand tous les abonnements partagent la même devise, un seul bloc est affiché.
 * Quand plusieurs devises coexistent, chaque devise a son propre bloc indépendant.
 */

import { tr } from "@/i18n/tr";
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
import type { ChiffreAffaires, TrancheDevise } from "@/types/admin";
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function createCurrencyFormat(locale: string, currency: string, compact = false) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: compact ? 1 : 0,
    ...(compact ? { notation: "compact" as const } : {}),
  });
}

function periodeVersLabel(periode: string, locale: string): string {
  const [year, month] = periode.split("-").map(Number);
  if (!year || !month) return periode;
  return new Date(year, month - 1, 1).toLocaleDateString(locale, { month: "short" });
}

// ---------------------------------------------------------------------------
// KPI card
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Single-currency block
// ---------------------------------------------------------------------------

interface TrancheSectionProps {
  tranche: TrancheDevise;
  locale: string;
  showCurrencyLabel: boolean;
}

function TrancheSection({ tranche, locale, showCurrencyLabel }: TrancheSectionProps) {
  const rev = useAppContent().dashboard.revenue;

  const fmt = useMemo(
    () => createCurrencyFormat(locale, tranche.devise),
    [locale, tranche.devise]
  );
  const fmtCompact = useMemo(
    () => createCurrencyFormat(locale, tranche.devise, true),
    [locale, tranche.devise]
  );

  const evolution = useMemo(
    () =>
      tranche.evolution12Mois.map((point) => ({
        mois: periodeVersLabel(point.periode, locale),
        ca: point.ca,
      })),
    [tranche.evolution12Mois, locale]
  );

  const variation = Math.round(tranche.variationMensuellePct);

  // Currency symbol for tooltip (e.g. "€", "$", "Fr.")
  const currencySymbol = useMemo(() => {
    try {
      const parts = new Intl.NumberFormat(locale, {
        style: "currency",
        currency: tranche.devise,
      }).formatToParts(0);
      return parts.find((p) => p.type === "currency")?.value ?? tranche.devise;
    } catch {
      return tranche.devise;
    }
  }, [locale, tranche.devise]);

  return (
    <div className="space-y-4">
      {showCurrencyLabel && (
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground border border-border rounded px-2 py-0.5">
            {tranche.devise}
          </span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <RevenueKpi
          titre={rev.monthly}
          valeur={fmt.format(tranche.mrr)}
          icone={Banknote}
          tendance={
            variation !== 0
              ? { valeur: variation, label: rev.vsPreviousMonth }
              : undefined
          }
        />
        <RevenueKpi
          titre={rev.annualEstimated}
          valeur={fmt.format(tranche.arr)}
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
                  tickFormatter={(v: number) => fmtCompact.format(v)}
                  width={56}
                />
                <Tooltip
                  cursor={{ stroke: PLATEFORME_CHART.grid, strokeWidth: 1 }}
                  content={
                    <PlateformeChartTooltip
                      valueLabel={rev.revenueLabel}
                      unit={` ${currencySymbol}`}
                    />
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

      {tranche.repartitionParPlan.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {tr("Répartition par plan")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-6">
              {tranche.repartitionParPlan.map((plan) => (
                <div key={plan.plan} className="min-w-[120px]">
                  <p className="text-2xl font-bold tabular-nums">
                    {fmt.format(plan.montantMensuel)}
                  </p>
                  <p className="text-sm font-medium">{plan.plan}</p>
                  <p className="text-xs text-muted-foreground">
                    {plan.abonnementsActifs !== 1
                      ? tr("{0} abonnements", plan.abonnementsActifs)
                      : tr("{0} abonnement", plan.abonnementsActifs)}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

interface RevenueSectionProps {
  chiffreAffaires: ChiffreAffaires;
}

export function RevenueSection({ chiffreAffaires }: RevenueSectionProps) {
  const { locale } = useI18n();
  const intl = toIntlLocale(locale);

  // Use parDevise if available (new multi-currency API), fall back to legacy flat fields
  const tranches: TrancheDevise[] = useMemo(() => {
    if (chiffreAffaires.parDevise && chiffreAffaires.parDevise.length > 0) {
      return chiffreAffaires.parDevise;
    }
    // Backwards compat: build a single tranche from flat fields
    return [
      {
        devise: chiffreAffaires.devise ?? "EUR",
        mrr: chiffreAffaires.mrr,
        arr: chiffreAffaires.arr,
        variationMensuellePct: chiffreAffaires.variationMensuellePct,
        evolution12Mois: chiffreAffaires.evolution12Mois,
        repartitionParPlan: chiffreAffaires.repartitionParPlan,
      },
    ];
  }, [chiffreAffaires]);

  const multiDevise = tranches.length > 1;

  return (
    <section className="space-y-8">
      {tranches.map((tranche) => (
        <TrancheSection
          key={tranche.devise}
          tranche={tranche}
          locale={intl}
          showCurrencyLabel={multiDevise}
        />
      ))}
    </section>
  );
}

export default RevenueSection;
