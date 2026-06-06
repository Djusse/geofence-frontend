"use client";

import Link from "next/link";
import { Box, Bell, Wifi, WifiOff, Users, Activity, ChevronRight } from "lucide-react";
import { useAppSelector } from "@/store";
import { useAppContent } from "@/hooks/useAppContent";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import { InactiveDevicesTable } from "@/components/dashboard/InactiveDevicesTable";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PlateformeAdminDashboard() {
  const app = useAppContent();
  const objects = useAppSelector((s) => s.objects.items);
  const s = app.dashboard.stats;
  const sc = app.dashboard.shortcuts;

  return (
    <div className="space-y-6">
      <DashboardGrid colonnes={3}>
        <StatsCard titre={s.users} valeur={24} icone={Users} tendance={{ valeur: 8, label: s.thisMonth }} variante="default" />
        <StatsCard titre={s.monitoredObjects} valeur={objects.length || 142} icone={Box} variante="default" />
        <StatsCard titre={s.measurementsToday} valeur="12 847" icone={Activity} variante="default" />
        <StatsCard titre={s.alertsToday} valeur={18} icone={Bell} variante="danger" />
        <StatsCard titre={s.activeDevices} valeur={118} icone={Wifi} variante="success" />
        <StatsCard titre={s.inactiveDevices} valeur={7} icone={WifiOff} variante="warning" />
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

      <InactiveDevicesTable />
    </div>
  );
}

export default PlateformeAdminDashboard;
