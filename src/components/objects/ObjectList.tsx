"use client";

/**
 * ObjectList — paginated grid/table of monitored objects with search and filters.
 *
 * Requirements: 3.1, 3.2, 3.8, 14.2, 24.5
 */

import { useState } from "react";
import Link from "next/link";
import { PlusCircle, Search, LayoutGrid, List, Filter } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ObjectCard } from "./ObjectCard";
import { ObjectForm } from "./ObjectForm";
import { ObjectDeleteDialog } from "./ObjectDeleteDialog";
import { useObjects } from "@/hooks/useObjects";
import { useSubscription } from "@/hooks/useSubscription";
import { LimitEnforcementBanner } from "@/components/subscriptions/LimitEnforcementBanner";
import type { MonitoredObject } from "@/store/slices/objectsSlice";

// ---------------------------------------------------------------------------
// Status filter pill component
// ---------------------------------------------------------------------------

const STATUS_FILTERS = [
  { value: "", label: "Tous" },
  { value: "active", label: "Actifs" },
  { value: "warning", label: "Alertes" },
  { value: "inactive", label: "Inactifs" },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ObjectList() {
  const {
    filteredItems,
    filters,
    activeCount,
    warningCount,
    inactiveCount,
    total,
    updateFilters,
    resetFilters,
    updateExistingObject,
    deleteObject,
  } = useObjects();

  const { verifier } = useSubscription();
  const limiteObjets = verifier("objets");

  // Local UI state
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [formOpen, setFormOpen] = useState(false);
  const [editingObject, setEditingObject] = useState<MonitoredObject | null>(null);
  const [deletingObject, setDeletingObject] = useState<MonitoredObject | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchValue, setSearchValue] = useState(filters.search ?? "");

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  function handleSearchChange(value: string) {
    setSearchValue(value);
    updateFilters({ ...filters, search: value || undefined });
  }

  function handleStatusFilter(status: string) {
    updateFilters({ ...filters, status: status || undefined });
  }

  function handleOpenEdit(obj: MonitoredObject) {
    setEditingObject(obj);
    setFormOpen(true);
  }

  function handleOpenDelete(obj: MonitoredObject) {
    setDeletingObject(obj);
  }

  async function handleFormSubmit(data: {
    nom: string;
    description: string;
    type: string;
  }) {
    if (!editingObject) return;
    setIsSubmitting(true);
    try {
      const updated: MonitoredObject = {
        ...editingObject,
        name: data.nom,
        description: data.description,
        type: data.type,
        updatedAt: new Date().toISOString(),
      };
      updateExistingObject(updated);
      setFormOpen(false);
      setEditingObject(null);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deletingObject) return;
    setIsDeleting(true);
    try {
      await new Promise((r) => setTimeout(r, 600));
      deleteObject(deletingObject.id);
      setDeletingObject(null);
    } finally {
      setIsDeleting(false);
    }
  }

  // ---------------------------------------------------------------------------
  // Render helpers
  // ---------------------------------------------------------------------------

  const activeFilter = filters.status ?? "";

  return (
    <div className="space-y-6">
      <LimitEnforcementBanner resultat={limiteObjets} />

      {/* ---- Header ---- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Mes objets</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {total} objet{total !== 1 ? "s" : ""} surveillé{total !== 1 ? "s" : ""}
          </p>
        </div>

        {limiteObjets.autorise ? (
          <Link
            href="/objects/new"
            className={cn(
              buttonVariants({ size: "sm" }),
              "gap-1.5 self-start sm:self-auto"
            )}
          >
            <PlusCircle className="size-4" />
            Créer un objet
          </Link>
        ) : (
          <Button
            size="sm"
            className="gap-1.5 self-start sm:self-auto"
            disabled
            title={limiteObjets.message}
          >
            <PlusCircle className="size-4" />
            Créer un objet
          </Button>
        )}
      </div>

      {/* ---- Stats row ---- */}
      <div className="flex flex-wrap gap-2">
        <span className="text-xs px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-medium border border-emerald-500/20">
          ● {activeCount} actif{activeCount !== 1 ? "s" : ""}
        </span>
        {warningCount > 0 && (
          <span className="text-xs px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 font-medium border border-amber-500/20">
            ▲ {warningCount} en alerte
          </span>
        )}
        <span className="text-xs px-3 py-1.5 rounded-full bg-slate-500/10 text-slate-600 dark:text-slate-400 font-medium border border-slate-500/20">
          ○ {inactiveCount} inactif{inactiveCount !== 1 ? "s" : ""}
        </span>
      </div>

      {/* ---- Search + filters toolbar ---- */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            id="objects-search"
            placeholder="Rechercher par nom, type…"
            value={searchValue}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-8"
          />
        </div>

        {/* Status filter pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <Filter className="size-4 text-muted-foreground flex-shrink-0" />
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => handleStatusFilter(f.value)}
              className={[
                "text-xs px-2.5 py-1 rounded-full border transition-colors font-medium",
                activeFilter === f.value
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background border-border text-muted-foreground hover:border-primary/50 hover:text-foreground",
              ].join(" ")}
            >
              {f.label}
            </button>
          ))}

          {(filters.search || filters.status) && (
            <button
              onClick={() => {
                resetFilters();
                setSearchValue("");
              }}
              className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-2 ml-1"
            >
              Réinitialiser
            </button>
          )}
        </div>

        {/* View mode toggles */}
        <div className="flex items-center gap-1 ml-auto border rounded-lg p-0.5">
          <button
            onClick={() => setViewMode("grid")}
            aria-label="Vue grille"
            className={[
              "p-1.5 rounded-md transition-colors",
              viewMode === "grid"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            ].join(" ")}
          >
            <LayoutGrid className="size-4" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            aria-label="Vue liste"
            className={[
              "p-1.5 rounded-md transition-colors",
              viewMode === "list"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            ].join(" ")}
          >
            <List className="size-4" />
          </button>
        </div>
      </div>

      {/* ---- Objects grid / list ---- */}
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center mb-4">
            <Search className="size-6 text-muted-foreground" />
          </div>
          <p className="font-medium">Aucun objet trouvé</p>
          <p className="text-sm text-muted-foreground mt-1">
            {filters.search || filters.status
              ? "Essayez de modifier vos filtres ou votre recherche."
              : "Commencez par créer votre premier objet surveillé."}
          </p>
          {!filters.search && !filters.status && limiteObjets.autorise && (
            <Link
              href="/objects/new"
              className={cn(buttonVariants({ size: "sm" }), "mt-4 gap-1.5")}
            >
              <PlusCircle className="size-4" />
              Créer un objet
            </Link>
          )}
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map((obj) => (
            <div key={obj.id} className="relative group/card">
              <ObjectCard object={obj} />
              {/* Quick action overlay on hover */}
              <div className="absolute top-4 right-8 opacity-0 group-hover/card:opacity-100 transition-opacity flex gap-1">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    handleOpenEdit(obj);
                  }}
                  className="p-1 rounded bg-background/90 border text-muted-foreground hover:text-foreground text-[10px] font-medium shadow-sm"
                  title="Modifier"
                >
                  Éditer
                </button>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    handleOpenDelete(obj);
                  }}
                  className="p-1 rounded bg-destructive/10 border border-destructive/20 text-destructive hover:bg-destructive/20 text-[10px] font-medium shadow-sm"
                  title="Supprimer"
                >
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* ---- List view ---- */
        <div className="border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 border-b">
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Nom</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">Type</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Statut</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">
                  Dernière mesure
                </th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">
                  Paramètres
                </th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((obj, i) => (
                <tr
                  key={obj.id}
                  className={`border-b last:border-0 hover:bg-muted/30 transition-colors ${
                    i % 2 === 0 ? "" : "bg-muted/10"
                  }`}
                >
                  <td className="px-4 py-3">
                    <a href={`/objects/${obj.id}`} className="font-medium hover:text-primary transition-colors">
                      {obj.name}
                    </a>
                    {obj.description && (
                      <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                        {obj.description}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground">
                    {obj.type}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant="outline"
                      className={
                        obj.status === "active"
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 text-xs"
                          : obj.status === "warning"
                          ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20 text-xs"
                          : "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20 text-xs"
                      }
                    >
                      {obj.status === "active"
                        ? "Actif"
                        : obj.status === "warning"
                        ? "Alerte"
                        : "Inactif"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs hidden md:table-cell">
                    {obj.lastMeasurementAt
                      ? new Date(obj.lastMeasurementAt).toLocaleString("fr-FR", {
                          day: "2-digit",
                          month: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Jamais"}
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground text-xs">
                    {obj.parametres?.length ?? 0} paramètre{(obj.parametres?.length ?? 0) !== 1 ? "s" : ""}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpenEdit(obj)}
                        className="text-xs text-muted-foreground hover:text-foreground"
                      >
                        Éditer
                      </button>
                      <button
                        onClick={() => handleOpenDelete(obj)}
                        className="text-xs text-destructive hover:text-destructive/80"
                      >
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ---- Modals ---- */}
      <ObjectForm
        open={formOpen}
        onOpenChange={setFormOpen}
        object={editingObject}
        onSubmit={handleFormSubmit}
        isLoading={isSubmitting}
      />

      {deletingObject && (
        <ObjectDeleteDialog
          open={!!deletingObject}
          onOpenChange={(open) => !open && setDeletingObject(null)}
          objectName={deletingObject.name}
          onConfirm={handleDeleteConfirm}
          isLoading={isDeleting}
        />
      )}
    </div>
  );
}

export default ObjectList;
