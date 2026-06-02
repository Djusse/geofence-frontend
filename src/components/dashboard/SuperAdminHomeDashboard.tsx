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
  Loader2,
} from "lucide-react";
import { useAppSelector } from "@/store";
import { usePlatform } from "@/hooks/usePlatform";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import { RecentRegistrationsTable } from "@/components/dashboard/RecentRegistrationsTable";
import { ActivityTimeline } from "@/components/dashboard/ActivityTimeline";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ActivityItem } from "@/components/dashboard/ActivityTimeline";

export function SuperAdminHomeDashboard() {
  const alerts = useAppSelector((s) => s.alerts.items);
  const { statistiques, plateformes, particuliers, isLoading } = usePlatform();

  // Activité dérivée des données réelles
  const activitePlateforme: ActivityItem[] = [
    {
      id: "p1",
      type: "objet_cree",
      message: `${plateformes.filter((p) => p.estActive && !p.estSuspendue).length} plateforme(s) active(s) sur la plateforme`,
      date: new Date(Date.now() - 2 * 3600_000).toISOString(),
    },
    {
      id: "p2",
      type: "alerte",
      message: `${plateformes.filter((p) => p.estSuspendue).length} compte(s) plateforme suspendu(s)`,
      date: new Date(Date.now() - 6 * 3600_000).toISOString(),
    },
    {
      id: "p3",
      type: "mesure",
      message: `${particuliers.filter((u) => u.estActive && !u.estSuspendue).length} particulier(s) actif(s)`,
      date: new Date(Date.now() - 12 * 3600_000).toISOString(),
    },
    {
      id: "p4",
      type: "dispositif_inactif",
      message: `${particuliers.filter((u) => u.estSuspendue).length} particulier(s) suspendu(s) en attente de revue`,
      date: new Date(Date.now() - 24 * 3600_000).toISOString(),
    },
  ];

  if (isLoading) {
    return (
      <div className="flex justify-center py-16 text-muted-foreground">
        <Loader2 className="size-6 animate-spin" aria-hidden />
      </div>
    );
  }

  const stats = statistiques;

  return (
    <div className="space-y-6">
      <DashboardGrid colonnes={3}>
        <StatsCard
          titre="Plateformes actives"
          valeur={stats?.plateformesActives ?? plateformes.filter((p) => p.estActive).length}
          icone={Building2}
          tendance={{ valeur: 12, label: "ce mois" }}
          variante="default"
        />
        <StatsCard
          titre="Particuliers actifs"
          valeur={stats?.particuliersActifs ?? particuliers.filter((u) => u.estActive).length}
          icone={UserCheck}
          tendance={{ valeur: 7, label: "ce mois" }}
          variante="default"
        />
        <StatsCard
          titre="Objets surveillés"
          valeur={stats?.objetsSurveilles?.toLocaleString("fr-FR") ?? "—"}
          icone={Box}
          variante="default"
        />
        <StatsCard
          titre="Mesures aujourd'hui"
          valeur={stats?.mesuresAujourdhui?.toLocaleString("fr-FR") ?? "—"}
          icone={Activity}
          variante="default"
        />
        <StatsCard
          titre="Alertes plateforme"
          valeur={stats?.alertesAujourdhui ?? alerts.length}
          icone={Bell}
          variante="danger"
        />
        <StatsCard
          titre="Comptes suspendus"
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
          Plateformes <ChevronRight className="size-3 ml-1" />
        </Link>
        <Link href="/particuliers" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
          Particuliers <ChevronRight className="size-3 ml-1" />
        </Link>
        <Link href="/abonnements" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
          Plans <ChevronRight className="size-3 ml-1" />
        </Link>
        <Link href="/parametres" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
          Paramètres <ChevronRight className="size-3 ml-1" />
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <RecentRegistrationsTable />
        <ActivityTimeline activites={activitePlateforme} titre="Activité plateforme" />
      </div>
    </div>
  );
}

export default SuperAdminHomeDashboard;
