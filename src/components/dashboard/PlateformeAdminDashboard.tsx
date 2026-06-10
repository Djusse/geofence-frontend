"use client";

import Link from "next/link";
import { Box, Bell, Wifi, WifiOff, Users, Activity, ChevronRight, Loader2 } from "lucide-react";
import { useAppSelector } from "@/store";
import { useAppContent } from "@/hooks/useAppContent";
import { usePlateforme } from "@/hooks/usePlateforme";
import { useInactiveDevices } from "@/hooks/useInactiveDevices";
import { ApiLoadState } from "@/components/api/ApiLoadState";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import { InactiveDevicesTable } from "@/components/dashboard/InactiveDevicesTable";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";

export function PlateformeAdminDashboard() {
  const app = useAppContent();
  const { locale } = useI18n();
  const intl = toIntlLocale(locale);
  const objects = useAppSelector((s) => s.objects.items);
  const { statistiques, isLoading, error, recharger } = usePlateforme();
  const {
    appareils: appareilsInactifs,
    isLoading: inactifsLoading,
    error: inactifsError,
    recharger: rechargerInactifs,
  } = useInactiveDevices();
  const s = app.dashboard.stats;
  const sc = app.dashboard.shortcuts;

  const formatNumber = (value: number) => value.toLocaleString(intl);

  return (
    <ApiLoadState isLoading={isLoading} error={error} onRetry={recharger}>
      {statistiques && (
        <div className="space-y-6">
          <DashboardGrid colonnes={3}>
            <StatsCard
              titre={s.users}
              valeur={statistiques.utilisateursActifs}
              icone={Users}
              variante="default"
            />
            <StatsCard
              titre={s.monitoredObjects}
              valeur={objects.length || statistiques.objetsSurveilles}
              icone={Box}
              variante="default"
            />
            <StatsCard
              titre={s.measurementsToday}
              valeur={formatNumber(statistiques.mesuresAujourdhui)}
              icone={Activity}
              variante="default"
            />
            <StatsCard
              titre={s.alertsToday}
              valeur={statistiques.alertesAujourdhui}
              icone={Bell}
              variante="danger"
            />
            <StatsCard
              titre={s.activeDevices}
              valeur={statistiques.appareilsActifs}
              icone={Wifi}
              variante="success"
            />
            <StatsCard
              titre={s.inactiveDevices}
              valeur={statistiques.appareilsInactifs}
              icone={WifiOff}
              variante="warning"
            />
          </DashboardGrid>

          <div className="flex flex-wrap gap-2">
            <Link href="/templates" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
              {sc.templates} <ChevronRight className="size-3 ml-1" />
            </Link>
            <Link href="/cles-api" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
              {sc.apiKeys} <ChevronRight className="size-3 ml-1" />
            </Link>
            <Link href="/webhook" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
              {sc.webhook} <ChevronRight className="size-3 ml-1" />
            </Link>
            <Link href="/statistiques" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
              {sc.statistics} <ChevronRight className="size-3 ml-1" />
            </Link>
          </div>

          <ApiLoadState
            isLoading={inactifsLoading}
            error={inactifsError}
            onRetry={rechargerInactifs}
          >
            <InactiveDevicesTable appareils={appareilsInactifs} />
          </ApiLoadState>
        </div>
      )}
      {!statistiques && !isLoading && !error && (
        <div className="flex justify-center py-16 text-muted-foreground">
          <Loader2 className="size-6 animate-spin" aria-hidden />
        </div>
      )}
    </ApiLoadState>
  );
}

export default PlateformeAdminDashboard;
