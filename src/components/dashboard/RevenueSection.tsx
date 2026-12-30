"use client";

/**
 * RevenueSection — revenus des abonnements, une carte par devise.
 *
 * Des montants de devises différentes ne s'additionnent pas : on choisit une devise pour voir
 * son évolution et ses plans. Les abonnements gratuits sont comptés à part.
 */

import { useState } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { intlLocale, tr } from "@/i18n/tr";
import { formaterMontant, normaliserDevisePlan } from "@/lib/plan-currency";
import { PLATEFORME_CHART } from "@/lib/plateforme-ui";
import { cn } from "@/lib/utils";
import type { ChiffreAffaires, TrancheDevise } from "@/types/admin";
import { DeviseAbonnement } from "@/types/subscriptions";

const nomDevise = (devise: string) => ({
  [DeviseAbonnement.EUR]: tr("Euros"),
  [DeviseAbonnement.USD]: tr("Dollars"),
  [DeviseAbonnement.FCFA]: tr("Francs CFA"),
})[normaliserDevisePlan(devise)];

const payants = (t: TrancheDevise) => t.repartitionParPlan.filter((p) => p.montantMensuel > 0);
const nombreAbonnes = (plans: { abonnementsActifs: number }[]) => plans.reduce((n, p) => n + p.abonnementsActifs, 0);
const abonnes = (n: number) => (n === 1 ? tr("1 abonné payant") : tr("{0} abonnés payants", n));

function mois(periode: string, style: "short" | "long") {
  const [annee, m] = periode.split("-").map(Number);
  return new Date(annee, m - 1, 1).toLocaleDateString(intlLocale(), style === "short" ? { month: "short" } : { month: "long", year: "numeric" });
}

export function RevenueSection({ chiffreAffaires }: { chiffreAffaires: ChiffreAffaires }) {
  const toutes = chiffreAffaires.parDevise ?? [];
  const tranches = toutes.filter((t) => t.mrr > 0 || t.evolution12Mois.some((p) => p.ca > 0));
  const gratuits = nombreAbonnes(toutes.flatMap((t) => t.repartitionParPlan.filter((p) => p.montantMensuel === 0)));
  const [choix, setChoix] = useState<string | null>(null);
  const tranche = tranches.find((t) => t.devise === choix) ?? tranches[0];

  const ligneGratuits = gratuits > 0 && (
    <p className="text-sm text-muted-foreground">
      {gratuits === 1 ? tr("Et 1 abonnement gratuit, non compté ici.") : tr("Et {0} abonnements gratuits, non comptés ici.", gratuits)}
    </p>
  );

  if (!tranche) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed px-6 py-16 text-center">
        <p className="font-semibold text-[#061939]">{tr("Aucun abonnement payant pour le moment")}</p>
        <p className="max-w-sm text-sm text-muted-foreground">{tr("Les revenus apparaîtront ici dès qu'un client choisira un plan payant.")}</p>
        {ligneGratuits}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div role={tranches.length > 1 ? "radiogroup" : undefined} aria-label={tr("Devise")}
        className={cn("grid gap-4", tranches.length === 2 && "sm:grid-cols-2", tranches.length > 2 && "sm:grid-cols-2 lg:grid-cols-3")}>
        {tranches.map((t) => (
          <CarteDevise key={t.devise} tranche={t} seule={tranches.length === 1} choisie={t === tranche} onChoisir={() => setChoix(t.devise)} />
        ))}
      </div>
      {(tranches.length > 1 || ligneGratuits) && (
        <div className="space-y-1">
          {tranches.length > 1 && (
            <p className="text-sm text-muted-foreground">
              {tr("Chaque devise est comptée séparément. Choisissez-en une pour voir son détail.")}
            </p>
          )}
          {ligneGratuits}
        </div>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Evolution tranche={tranche} />
        <Plans tranche={tranche} />
      </div>
    </div>
  );
}

function CarteDevise({ tranche: t, seule, choisie, onChoisir }: {
  tranche: TrancheDevise; seule: boolean; choisie: boolean; onChoisir: () => void;
}) {
  const precedent = t.evolution12Mois.at(-2)?.ca ?? 0;
  const variation = Math.round(t.variationMensuellePct);
  const contenu = (
    <>
      <span className="flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-[#061939]">{seule ? tr("Revenu mensuel") : nomDevise(t.devise)}</span>
        {precedent > 0 && variation !== 0 && (
          <span className={cn("inline-flex items-center gap-1 font-medium", variation > 0 ? "text-emerald-700" : "text-red-700")}
            title={tr("Par rapport au mois précédent")}>
            {variation > 0 ? <TrendingUp className="size-4" aria-hidden /> : <TrendingDown className="size-4" aria-hidden />}
            {variation > 0 ? "+" : "−"}{Math.abs(variation)} %
          </span>
        )}
      </span>
      <span className="mt-3 block text-3xl font-semibold tracking-tight text-[#061939]">
        {formaterMontant(t.mrr, t.devise)}
        <span className="ml-1.5 text-sm font-normal tracking-normal text-muted-foreground">{tr("par mois")}</span>
      </span>
      <span className="mt-2 block text-sm text-muted-foreground">
        {tr("{0} par an", formaterMontant(t.arr, t.devise))} · {abonnes(nombreAbonnes(payants(t)))}
      </span>
    </>
  );
  if (seule) return <div className="rounded-2xl border bg-white p-5">{contenu}</div>;
  return (
    <button type="button" role="radio" aria-checked={choisie} onClick={onChoisir}
      className={cn("rounded-2xl border bg-white p-5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
        choisie ? "border-[#061939] ring-1 ring-[#061939]" : "hover:border-slate-300")}>
      {contenu}
    </button>
  );
}

function Evolution({ tranche: t }: { tranche: TrancheDevise }) {
  return (
    <section className="rounded-2xl border bg-white p-5">
      <h2 className="text-sm font-semibold text-[#061939]">{tr("Revenu mensuel sur 12 mois")}</h2>
      <p className="text-sm text-muted-foreground">{nomDevise(t.devise)}</p>
      <div className="mt-4 h-64" aria-hidden>
        <ResponsiveContainer key={t.devise} width="100%" height="100%">
          <BarChart data={t.evolution12Mois} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} accessibilityLayer={false}>
            <CartesianGrid stroke={PLATEFORME_CHART.grid} vertical={false} />
            <XAxis dataKey="periode" axisLine={false} tickLine={false} tickFormatter={(p: string) => mois(p, "short")}
              tick={{ fontSize: 12, fill: PLATEFORME_CHART.axis }} interval="preserveStartEnd" />
            <YAxis axisLine={false} tickLine={false} width={44} tick={{ fontSize: 12, fill: PLATEFORME_CHART.axis }}
              tickFormatter={(v: number) => v.toLocaleString(intlLocale(), { notation: "compact", maximumFractionDigits: 1 })} tickCount={4} />
            <Tooltip cursor={{ fill: PLATEFORME_CHART.cursor }} content={({ active, payload }) => {
              const point = payload?.[0]?.payload as { periode: string; ca: number } | undefined;
              return active && point ? (
                <div className="rounded-xl border bg-white px-3 py-2 text-sm shadow-lg">
                  <p className="text-xs text-muted-foreground first-letter:uppercase">{mois(point.periode, "long")}</p>
                  <p className="font-semibold text-[#061939]">{formaterMontant(point.ca, t.devise)}</p>
                </div>
              ) : null;
            }} />
            <Bar dataKey="ca" fill={PLATEFORME_CHART.line} radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>{tr("Revenu mensuel sur 12 mois")}</caption>
        <tbody>
          {t.evolution12Mois.map((p) => <tr key={p.periode}><th scope="row">{mois(p.periode, "long")}</th><td>{formaterMontant(p.ca, t.devise)}</td></tr>)}
        </tbody>
      </table>
    </section>
  );
}

function Plans({ tranche: t }: { tranche: TrancheDevise }) {
  const plans = payants(t).sort((a, b) => b.montantMensuel - a.montantMensuel);
  return (
    <section className="rounded-2xl border bg-white p-5">
      <h2 className="text-sm font-semibold text-[#061939]">{tr("D'où vient ce revenu")}</h2>
      <p className="text-sm text-muted-foreground">{tr("Par plan, ce mois-ci")}</p>
      {plans.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{tr("Plus aucun abonné payant dans cette devise.")}</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {plans.map((p) => {
            const part = t.mrr > 0 ? (p.montantMensuel / t.mrr) * 100 : 0;
            return (
              <li key={p.plan}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate font-medium text-[#061939]">{p.plan}</span>
                  <span className="shrink-0 font-medium text-[#061939]">{formaterMontant(p.montantMensuel, t.devise)}</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-muted" aria-hidden>
                  <div className="h-full rounded-full bg-[#061939]" style={{ width: `${Math.max(part, 2)}%` }} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{abonnes(p.abonnementsActifs)} · {Math.round(part)} %</p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
