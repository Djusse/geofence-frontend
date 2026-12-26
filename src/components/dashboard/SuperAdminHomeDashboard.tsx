"use client";

import Link from "next/link";
import {
  Building2,
  UserCheck,
  Box,
  Activity,
  Bell,
  ShieldAlert,
  ChevronRight,
} from "lucide-react";
import { useAppSelector } from "@/store";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";
import { ApiLoadState } from "@/components/api/ApiLoadState";
import { usePlatform } from "@/hooks/usePlatform";
import { useAppContent } from "@/hooks/useAppContent";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import { RecentRegistrationsTable } from "@/components/dashboard/RecentRegistrationsTable";
import { ActivityTimeline } from "@/components/dashboard/ActivityTimeline";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DefaultPasswordNotice } from "@/components/dashboard/DefaultPasswordNotice";
import { SystemAlertsTable } from "@/components/platform/SystemAlertsTable";
import { cn } from "@/lib/utils";
import type { ActivityItem } from "@/components/dashboard/ActivityTimeline";

export function SuperAdminHomeDashboard() {
  const app = useAppContent();
  const { locale } = useI18n();
  const alerts = useAppSelector((s) => s.alerts.items);
  const {
    statistiques,
    plateformes,
    particuliers,
    inscriptionsRecentes,
    alertes: alertesSysteme,
    isLoading,
    error,
    recharger,
  } = usePlatform();
  const s = app.dashboard.stats;
  const sc = app.dashboard.shortcuts;
  const sa = app.dashboard.superadminActivity;
  const intl = toIntlLocale(locale);

  // Événements réels : inscriptions et alertes système, du plus récent au plus ancien
  const activitePlateforme: ActivityItem[] = [
    ...inscriptionsRecentes.map((i) => ({
      id: `ins-${i.id}`,
      type: "objet_cree" as const,
      objetNom: i.nom,
      message: i.type === "plateforme" ? sa.newPlatform : sa.newIndividual,
      date: i.date,
    })),
    ...alertesSysteme.map((a) => ({
      id: `sys-${a.id}`,
      type: "alerte" as const,
      message: a.message,
      date: a.createdAt,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (isLoading || error) {
    return (
      <ApiLoadState isLoading={isLoading} error={error} onRetry={recharger}>
        {null}
      </ApiLoadState>
    );
  }

  const stats = statistiques;

  return (
    <div className="space-y-6">
      <DefaultPasswordNotice />
      <DashboardGrid colonnes={3}>
        <StatsCard
          titre={s.activePlatforms}
          valeur={stats?.plateformesActives ?? plateformes.filter((p) => p.estActive).length}
          icone={Building2}
          variante="default"
        />
        <StatsCard
          titre={s.activeIndividuals}
          valeur={stats?.particuliersActifs ?? particuliers.filter((u) => u.estActive).length}
          icone={UserCheck}
          variante="default"
        />
        <StatsCard
          titre={s.monitoredObjects}
          valeur={stats?.objetsSurveilles?.toLocaleString(intl) ?? "—"}
          icone={Box}
          variante="default"
        />
        <StatsCard
          titre={s.measurementsToday}
          valeur={stats?.mesuresAujourdhui?.toLocaleString(intl) ?? "—"}
          icone={Activity}
          variante="default"
        />
        <StatsCard
          titre={s.platformAlerts}
          valeur={stats?.alertesAujourdhui ?? alerts.length}
          icone={Bell}
          variante="danger"
        />
        <StatsCard
          titre={s.suspendedAccounts}
          valeur={
            stats?.comptesSuspendus ??
            plateformes.filter((p) => p.estSuspendue).length +
              particuliers.filter((u) => u.estSuspendue).length
          }
          icone={ShieldAlert}
          variante="warning"
        />
      </DashboardGrid>

      <div className="flex flex-wrap gap-2">
        <Link href="/plateformes" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
          {sc.platforms} <ChevronRight className="size-3 ml-1" />
        </Link>
        <Link href="/particuliers" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
          {sc.individuals} <ChevronRight className="size-3 ml-1" />
        </Link>
        <Link href="/abonnements" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
          {sc.subscriptions} <ChevronRight className="size-3 ml-1" />
        </Link>
        <Link href="/parametres" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
          {sc.settings} <ChevronRight className="size-3 ml-1" />
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <RecentRegistrationsTable inscriptions={inscriptionsRecentes} />
        <ActivityTimeline
          activites={activitePlateforme}
          titre={app.dashboard.activity.platformTitle}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">
            {sa.systemAlerts(alertesSysteme.filter((a) => a.statut === "ouvert").length)}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <SystemAlertsTable alertes={alertesSysteme} />
        </CardContent>
      </Card>
    </div>
  );
}

export default SuperAdminHomeDashboard;
