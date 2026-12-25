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
import { useNow } from "@/hooks/useNow";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import { RecentRegistrationsTable } from "@/components/dashboard/RecentRegistrationsTable";
import { ActivityTimeline } from "@/components/dashboard/ActivityTimeline";
import { buttonVariants } from "@/components/ui/button";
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
    isLoading,
    error,
    recharger,
  } = usePlatform();
  const s = app.dashboard.stats;
  const sc = app.dashboard.shortcuts;
  const sa = app.dashboard.superadminActivity;
  const intl = toIntlLocale(locale);
  const now = useNow();

  const activitePlateforme: ActivityItem[] = [
    {
      id: "p1",
      type: "objet_cree",
      message: sa.activePlatforms(
        plateformes.filter((p) => p.estActive && !p.estSuspendue).length
      ),
      date: new Date(now - 2 * 3600_000).toISOString(),
    },
    {
      id: "p2",
      type: "alerte",
      message: sa.suspendedPlatforms(
        plateformes.filter((p) => p.estSuspendue).length
      ),
      date: new Date(now - 6 * 3600_000).toISOString(),
    },
    {
      id: "p3",
      type: "mesure",
      message: sa.activeIndividuals(
        particuliers.filter((u) => u.estActive && !u.estSuspendue).length
      ),
      date: new Date(now - 12 * 3600_000).toISOString(),
    },
    {
      id: "p4",
      type: "dispositif_inactif",
      message: sa.suspendedIndividuals(
        particuliers.filter((u) => u.estSuspendue).length
      ),
      date: new Date(now - 24 * 3600_000).toISOString(),
    },
  ];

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
      <DashboardGrid colonnes={3}>
        <StatsCard
          titre={s.activePlatforms}
          valeur={stats?.plateformesActives ?? plateformes.filter((p) => p.estActive).length}
          icone={Building2}
          tendance={{ valeur: 12, label: s.thisMonth }}
          variante="default"
        />
        <StatsCard
          titre={s.activeIndividuals}
          valeur={stats?.particuliersActifs ?? particuliers.filter((u) => u.estActive).length}
          icone={UserCheck}
          tendance={{ valeur: 7, label: s.thisMonth }}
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
    </div>
  );
}

export default SuperAdminHomeDashboard;
