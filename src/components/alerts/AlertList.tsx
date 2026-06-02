"use client";

/**
 * AlertList — Task 11.1
 *
 * Full alert management center with:
 *  - Filters: object, severity, type, read status, date range
 *  - Bulk operations: mark all read
 *  - Pagination
 *  - Alert detail modal
 *
 * Requirements: 6.1, 6.2, 6.7, 6.8, 6.9
 */

import { useState, useMemo } from "react";
import {
  Bell,
  Filter,
  CheckCheck,
  Search,
  X,
  Trash2,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  markAlertAsRead,
  markAllAlertsAsRead,
  markAlertsAsReadBulk,
  removeAlert,
  removeAlertsBulk,
  clearFilters,
} from "@/store/slices/alertsSlice";
import type { Alert, AlertSeverity, AlertType } from "@/store/slices/alertsSlice";
import { AlertCard } from "./AlertCard";
import { AlertDetailModal } from "./AlertDetailModal";
import { LazyAlertFrequencyChart } from "@/components/charts/LazyAlertFrequencyChart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// ---------------------------------------------------------------------------
// Generate alert frequency data from last 7 days
// ---------------------------------------------------------------------------

function buildFrequencyData(alerts: Alert[]) {
  const days: { date: string; critique: number; avertissement: number; info: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
    const dayAlerts = alerts.filter((a) => {
      const ad = new Date(a.triggeredAt);
      return (
        ad.getDate() === d.getDate() &&
        ad.getMonth() === d.getMonth() &&
        ad.getFullYear() === d.getFullYear()
      );
    });
    days.push({
      date: key,
      critique: dayAlerts.filter((a) => a.severity === "critical").length,
      avertissement: dayAlerts.filter((a) => a.severity === "warning").length,
      info: dayAlerts.filter((a) => a.severity === "info").length,
    });
  }
  return days;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const PAGE_SIZE = 8;

type FiltrePeriode = "all" | "today" | "7d" | "30d";

function alertDansPeriode(triggeredAt: string, periode: FiltrePeriode): boolean {
  if (periode === "all") return true;
  const d = new Date(triggeredAt);
  const now = new Date();
  if (periode === "today") return d.toDateString() === now.toDateString();
  const jours = periode === "7d" ? 7 : 30;
  return now.getTime() - d.getTime() <= jours * 86400_000;
}

export function AlertList() {
  const dispatch = useAppDispatch();
  const alerts = useAppSelector((s) => s.alerts.items);
  const unreadCount = useAppSelector((s) => s.alerts.unreadCount);
  const objects = useAppSelector((s) => s.objects.items);

  const [search, setSearch] = useState("");
  const [filterSeverity, setFilterSeverity] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterRead, setFilterRead] = useState<string>("all");
  const [filterObject, setFilterObject] = useState<string>("all");
  const [filterPeriod, setFilterPeriod] = useState<FiltrePeriode>("all");
  const [page, setPage] = useState(1);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Apply filters
  const filtered = useMemo(() => {
    return alerts.filter((a) => {
      if (filterSeverity !== "all" && a.severity !== filterSeverity) return false;
      if (filterType !== "all" && a.type !== filterType) return false;
      if (filterRead === "unread" && a.isRead) return false;
      if (filterRead === "read" && !a.isRead) return false;
      if (filterObject !== "all" && a.objectId !== filterObject) return false;
      if (!alertDansPeriode(a.triggeredAt, filterPeriod)) return false;
      if (search) {
        const q = search.toLowerCase();
        if (!a.message.toLowerCase().includes(q) && !a.objectId.includes(q)) return false;
      }
      return true;
    });
  }, [alerts, filterSeverity, filterType, filterRead, filterObject, filterPeriod, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const frequencyData = useMemo(() => buildFrequencyData(alerts), [alerts]);

  const hasActiveFilters =
    filterSeverity !== "all" ||
    filterType !== "all" ||
    filterRead !== "all" ||
    filterObject !== "all" ||
    filterPeriod !== "all" ||
    search !== "";

  function handleClearFilters() {
    setFilterSeverity("all");
    setFilterType("all");
    setFilterRead("all");
    setFilterObject("all");
    setFilterPeriod("all");
    setSearch("");
    setPage(1);
    setSelectedIds(new Set());
    dispatch(clearFilters());
  }

  function toggleSelect(id: string, checked: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function handleBulkMarkRead() {
    if (selectedIds.size === 0) return;
    dispatch(markAlertsAsReadBulk([...selectedIds]));
    setSelectedIds(new Set());
    setSelectionMode(false);
  }

  function handleBulkDelete() {
    if (selectedIds.size === 0) return;
    dispatch(removeAlertsBulk([...selectedIds]));
    setSelectedIds(new Set());
    setSelectionMode(false);
  }

  function selectAllOnPage() {
    const ids = paginated.map((a) => a.id);
    setSelectedIds(new Set(ids));
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Centre d&apos;alertes</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {alerts.length} alerte{alerts.length !== 1 ? "s" : ""}
            {unreadCount > 0 && (
              <span className="ml-2 text-primary font-medium">· {unreadCount} non lue{unreadCount !== 1 ? "s" : ""}</span>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={selectionMode ? "secondary" : "outline"}
            size="sm"
            onClick={() => {
              setSelectionMode((m) => !m);
              setSelectedIds(new Set());
            }}
          >
            {selectionMode ? "Annuler la sélection" : "Sélection multiple"}
          </Button>
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => dispatch(markAllAlertsAsRead())}
              className="gap-1.5"
              id="btn-mark-all-read"
            >
              <CheckCheck className="size-4" />
              Tout marquer comme lu
            </Button>
          )}
        </div>
      </div>

      {selectionMode && (
        <div className="flex flex-wrap items-center gap-2 p-3 rounded-lg border bg-muted/30">
          <span className="text-sm text-muted-foreground">
            {selectedIds.size} sélectionnée{selectedIds.size !== 1 ? "s" : ""}
          </span>
          <Button variant="ghost" size="sm" onClick={selectAllOnPage}>
            Tout sélectionner (page)
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={selectedIds.size === 0}
            onClick={handleBulkMarkRead}
            className="gap-1"
          >
            <CheckCheck className="size-3.5" />
            Marquer comme lues
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={selectedIds.size === 0}
            onClick={handleBulkDelete}
            className="gap-1 text-destructive hover:text-destructive"
          >
            <Trash2 className="size-3.5" />
            Supprimer
          </Button>
        </div>
      )}

      {/* Alert frequency chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Fréquence des alertes — 7 derniers jours</CardTitle>
        </CardHeader>
        <CardContent>
          <LazyAlertFrequencyChart data={frequencyData} hauteur={180} />
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4 pb-4">
          <div className="flex flex-wrap gap-3 items-end">
            {/* Search */}
            <div className="relative flex-1 min-w-[180px]">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
              <Input
                id="alert-search"
                placeholder="Rechercher…"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="pl-8 h-8 text-sm"
              />
            </div>

            {/* Severity */}
            <Select value={filterSeverity} onValueChange={(v) => { if (v) { setFilterSeverity(v); setPage(1); } }}>
              <SelectTrigger id="filter-severity" className="h-8 text-sm w-[150px]">
                <SelectValue placeholder="Sévérité" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes sévérités</SelectItem>
                <SelectItem value="critical">Critique</SelectItem>
                <SelectItem value="warning">Avertissement</SelectItem>
                <SelectItem value="info">Info</SelectItem>
              </SelectContent>
            </Select>

            {/* Type */}
            <Select value={filterType} onValueChange={(v) => { if (v) { setFilterType(v); setPage(1); } }}>
              <SelectTrigger id="filter-type" className="h-8 text-sm w-[170px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous types</SelectItem>
                <SelectItem value="threshold">Seuil</SelectItem>
                <SelectItem value="zone">Zone</SelectItem>
                <SelectItem value="value">Valeur</SelectItem>
                <SelectItem value="device">Appareil</SelectItem>
              </SelectContent>
            </Select>

            {/* Read status */}
            <Select value={filterRead} onValueChange={(v) => { if (v) { setFilterRead(v); setPage(1); } }}>
              <SelectTrigger id="filter-read" className="h-8 text-sm w-[140px]">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="unread">Non lues</SelectItem>
                <SelectItem value="read">Lues</SelectItem>
              </SelectContent>
            </Select>

            {/* Period */}
            <Select value={filterPeriod} onValueChange={(v) => { if (v) { setFilterPeriod(v as FiltrePeriode); setPage(1); } }}>
              <SelectTrigger id="filter-period" className="h-8 text-sm w-[140px]">
                <SelectValue placeholder="Période" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toute période</SelectItem>
                <SelectItem value="today">Aujourd&apos;hui</SelectItem>
                <SelectItem value="7d">7 derniers jours</SelectItem>
                <SelectItem value="30d">30 derniers jours</SelectItem>
              </SelectContent>
            </Select>

            {/* Object */}
            <Select value={filterObject} onValueChange={(v) => { if (v) { setFilterObject(v); setPage(1); } }}>
              <SelectTrigger id="filter-object" className="h-8 text-sm w-[180px]">
                <SelectValue placeholder="Objet" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les objets</SelectItem>
                {objects.map((o) => (
                  <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Clear */}
            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 gap-1 text-muted-foreground"
                onClick={handleClearFilters}
              >
                <X className="size-3.5" />
                Réinitialiser
              </Button>
            )}
          </div>

          {hasActiveFilters && (
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <Filter className="size-3" />
              {filtered.length} résultat{filtered.length !== 1 ? "s" : ""} sur {alerts.length}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Alert list */}
      <div className="space-y-2">
        {paginated.length === 0 ? (
          <div className="rounded-xl border border-dashed py-16 flex flex-col items-center gap-3 text-center text-muted-foreground">
            <Bell className="size-10 opacity-30" />
            <p className="text-sm font-medium">Aucune alerte trouvée</p>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                Réinitialiser les filtres
              </Button>
            )}
          </div>
        ) : (
          paginated.map((alert) => (
            <AlertCard
              key={alert.id}
              alert={alert}
              object={objects.find((o) => o.id === alert.objectId)}
              selectable={selectionMode}
              selected={selectedIds.has(alert.id)}
              onSelectChange={toggleSelect}
              onMarkRead={(id) => dispatch(markAlertAsRead(id))}
              onDelete={(id) => dispatch(removeAlert(id))}
              onClick={
                selectionMode
                  ? undefined
                  : () => {
                      dispatch(markAlertAsRead(alert.id));
                      setSelectedAlert(alert);
                    }
              }
            />
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Précédent
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Suivant
          </Button>
        </div>
      )}

      {/* Detail modal */}
      <AlertDetailModal
        alert={selectedAlert}
        object={selectedAlert ? objects.find((o) => o.id === selectedAlert.objectId) : undefined}
        open={!!selectedAlert}
        onOpenChange={(open) => { if (!open) setSelectedAlert(null); }}
      />
    </div>
  );
}

export default AlertList;
