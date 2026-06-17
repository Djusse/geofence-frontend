"use client";

/**
 * ObjectList — paginated grid/table of monitored objects with search and filters.
 *
 * Requirements: 3.1, 3.2, 3.8, 14.2, 24.5
 */

import { useState, useEffect } from "react";
import Link from "next/link";
import { PlusCircle, Search, LayoutGrid, List, Filter, Pencil, Trash2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ObjectCard } from "./ObjectCard";
import { ObjectForm } from "./ObjectForm";
import { ObjectDeleteDialog } from "./ObjectDeleteDialog";
import { useObjects } from "@/hooks/useObjects";
import { useSubscription } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { useObjectPhotos } from "@/hooks/useObjectPhotos";
import { ParticulierRainbowLink } from "@/components/ui/ParticulierRainbowLink";
import { LimitEnforcementBanner } from "@/components/subscriptions/LimitEnforcementBanner";
import { OBJECT_STATUS_DOT, getObjectStatusLabel } from "@/lib/object-status-ui";
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";
import type { MonitoredObject } from "@/store/slices/objectsSlice";

// ---------------------------------------------------------------------------
// Status filter pill component
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ObjectList() {
  const app = useAppContent();
  const { locale } = useI18n();
  const o = app.objects;
  const STATUS_FILTERS = [
    { value: "", label: o.filters.all },
    { value: "active", label: o.filters.active },
    { value: "warning", label: o.filters.alerts },
    { value: "inactive", label: o.filters.inactive },
  ];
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
    loadObjects,
    persistObject,
    removeObjectFromApi,
    isLoading,
  } = useObjects();

  const { verifier } = useSubscription();
  const { isParticulier } = useAuth();
  const { photosByObjectId, getPhotos, uploadPhotos, deletePhoto, isLoading: photosLoading } =
    useObjectPhotos();
  const limiteObjets = verifier("objets");

  // Local UI state
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [formOpen, setFormOpen] = useState(false);
  const [editingObject, setEditingObject] = useState<MonitoredObject | null>(null);
  const [deletingObject, setDeletingObject] = useState<MonitoredObject | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchValue, setSearchValue] = useState(filters.search ?? "");

  useEffect(() => {
    void loadObjects();
  }, [loadObjects]);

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
      await persistObject({
        ...editingObject,
        name: data.nom,
        description: data.description,
        type: data.type,
      });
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
      await removeObjectFromApi(deletingObject.id);
      setDeletingObject(null);
    } finally {
      setIsDeleting(false);
    }
  }

  // ---------------------------------------------------------------------------
  // Render helpers
  // ---------------------------------------------------------------------------

  const activeFilter = filters.status ?? "";
  const neutral = isParticulier;

  const pillActive = neutral
    ? "bg-slate-900 text-white border-slate-900"
    : "bg-primary text-primary-foreground border-primary";
  const pillInactive = neutral
    ? "border-slate-200 bg-white text-muted-foreground hover:border-slate-300 hover:text-foreground"
    : "bg-background border-border text-muted-foreground hover:border-primary/50 hover:text-foreground";
  const toggleActive = neutral
    ? "bg-slate-900 text-white"
    : "bg-primary text-primary-foreground";
  const toggleInactive = "text-muted-foreground hover:text-foreground";

  const iconActionBase =
    "inline-flex size-8 shrink-0 items-center justify-center rounded-lg border shadow-sm transition-colors";
  const iconActionEdit = cn(
    iconActionBase,
    neutral
      ? "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
      : "border-border bg-background/90 text-muted-foreground hover:bg-muted hover:text-foreground"
  );
  const iconActionDelete = cn(
    iconActionBase,
    neutral
      ? "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
      : "border-destructive/20 bg-destructive/10 text-destructive hover:bg-destructive/20"
  );

  return (
    <div className="space-y-6">
      <LimitEnforcementBanner resultat={limiteObjets} />

      {/* ---- Header ---- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{o.title}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {o.stats.monitored(total)}
          </p>
        </div>

        {limiteObjets.autorise ? (
          isParticulier ? (
            <ParticulierRainbowLink
              href="/objects/new"
              className="self-start sm:self-auto"
              innerClassName="px-4 py-2 text-sm"
            >
              <PlusCircle className="size-4" />
              {o.create}
            </ParticulierRainbowLink>
          ) : (
            <Link
              href="/objects/new"
              className={cn(
                buttonVariants({ size: "sm" }),
                "gap-1.5 self-start sm:self-auto"
              )}
            >
              <PlusCircle className="size-4" />
              {o.create}
            </Link>
          )
        ) : (
          <Button
            size="sm"
            className="gap-1.5 self-start sm:self-auto"
            disabled
            title={limiteObjets.message}
          >
            <PlusCircle className="size-4" />
            {o.create}
          </Button>
        )}
      </div>

      {/* ---- Stats row ---- */}
      <div className="flex flex-wrap gap-2">
        {neutral ? (
          <>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-muted-foreground">
              <span className={cn("size-1.5 rounded-full", OBJECT_STATUS_DOT.active)} aria-hidden />
              {o.stats.active(activeCount)}
            </span>
            {warningCount > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-muted-foreground">
                <span className={cn("size-1.5 rounded-full", OBJECT_STATUS_DOT.warning)} aria-hidden />
                {o.stats.inAlert(warningCount)}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-muted-foreground">
              <span className={cn("size-1.5 rounded-full", OBJECT_STATUS_DOT.inactive)} aria-hidden />
              {o.stats.inactive(inactiveCount)}
            </span>
          </>
        ) : (
          <>
            <span className="text-xs px-3 py-1.5 rounded-full bg-[#f35704]/10 text-[#e04e03] dark:text-[#f35704] font-medium border border-[#f35704]/20">
              ● {o.stats.active(activeCount)}
            </span>
            {warningCount > 0 && (
              <span className="text-xs px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 font-medium border border-amber-500/20">
                ▲ {o.stats.inAlert(warningCount)}
              </span>
            )}
            <span className="text-xs px-3 py-1.5 rounded-full bg-slate-500/10 text-slate-600 dark:text-slate-400 font-medium border border-slate-500/20">
              ○ {o.stats.inactive(inactiveCount)}
            </span>
          </>
        )}
      </div>

      {/* ---- Search + filters toolbar ---- */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            id="objects-search"
            placeholder={o.searchPlaceholder}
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
              className={cn(
                "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                activeFilter === f.value ? pillActive : pillInactive
              )}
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
              {o.resetFilters}
            </button>
          )}
        </div>

        {/* View mode toggles */}
        <div
          className={cn(
            "ml-auto flex items-center gap-1 rounded-lg border p-0.5",
            neutral && "border-slate-200 bg-slate-50"
          )}
        >
          <button
            onClick={() => setViewMode("grid")}
            aria-label={o.viewGrid}
            className={cn(
              "rounded-md p-1.5 transition-colors",
              viewMode === "grid" ? toggleActive : toggleInactive
            )}
          >
            <LayoutGrid className="size-4" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            aria-label={o.viewList}
            className={cn(
              "rounded-md p-1.5 transition-colors",
              viewMode === "list" ? toggleActive : toggleInactive
            )}
          >
            <List className="size-4" />
          </button>
        </div>
      </div>

      {/* ---- Objects grid / list ---- */}
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center gf-empty-state rounded-xl border border-dashed">
          <div className="gf-empty-state-icon h-14 w-14 rounded-full bg-muted flex items-center justify-center mb-4">
            <Search className="size-6 text-muted-foreground" />
          </div>
          <p className="font-medium">{o.empty.title}</p>
          <p className="text-sm text-muted-foreground mt-1">
            {filters.search || filters.status ? o.empty.filtered : o.empty.cta}
          </p>
          {!filters.search && !filters.status && limiteObjets.autorise && (
            isParticulier ? (
              <ParticulierRainbowLink
                href="/objects/new"
                className="mt-4"
                innerClassName="px-4 py-2 text-sm"
              >
                <PlusCircle className="size-4" />
                {o.create}
              </ParticulierRainbowLink>
            ) : (
              <Link
                href="/objects/new"
                className={cn(buttonVariants({ size: "sm" }), "mt-4 gap-1.5")}
              >
                <PlusCircle className="size-4" />
                {o.create}
              </Link>
            )
          )}
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map((obj) => (
            <div key={obj.id} className="relative group/card">
              <ObjectCard
                object={obj}
                photos={photosByObjectId[obj.id] ? getPhotos(obj.id) : (obj.photos ?? [])}
                tone={neutral ? "neutral" : "color"}
              />
              {/* Quick action overlay on hover */}
              <div className="absolute top-4 right-3 flex gap-1.5 opacity-0 transition-opacity group-hover/card:opacity-100">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleOpenEdit(obj);
                  }}
                  className={iconActionEdit}
                  aria-label={o.editObject(obj.name)}
                  title={o.edit}
                >
                  <Pencil className="size-3.5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleOpenDelete(obj);
                  }}
                  className={iconActionDelete}
                  aria-label={`${o.delete} ${obj.name}`}
                  title={o.delete}
                >
                  <Trash2 className="size-3.5" aria-hidden />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* ---- List view ---- */
        <div
          className={cn(
            "overflow-hidden rounded-xl border",
            neutral ? "border-slate-200" : ""
          )}
        >
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 border-b">
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">{o.table.name}</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">{o.table.type}</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">{o.table.status}</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">
                  {o.table.lastMeasurement}
                </th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">
                  {o.table.parameters}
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
                    <a
                      href={`/objects/${obj.id}`}
                      className={cn(
                        "font-medium transition-colors",
                        neutral ? "text-slate-900 hover:text-slate-600" : "hover:text-primary"
                      )}
                    >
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
                    {neutral ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <span
                          className={cn("size-1.5 rounded-full", OBJECT_STATUS_DOT[obj.status])}
                          aria-hidden
                        />
                        {getObjectStatusLabel(locale, obj.status)}
                      </span>
                    ) : (
                      <Badge
                        variant="outline"
                        className={
                          obj.status === "active"
                            ? "bg-[#f35704]/10 text-[#e04e03] dark:text-[#f35704] border-[#f35704]/20 text-xs"
                            : obj.status === "warning"
                              ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20 text-xs"
                              : "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20 text-xs"
                        }
                      >
                        {getObjectStatusLabel(locale, obj.status)}
                      </Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs hidden md:table-cell">
                    {obj.lastMeasurementAt
                      ? new Date(obj.lastMeasurementAt).toLocaleString(toIntlLocale(locale), {
                          day: "2-digit",
                          month: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : app.common.never}
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground text-xs">
                    {o.parametersCount(obj.parametres?.length ?? 0)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(obj)}
                        className={iconActionEdit}
                        aria-label={o.editObject(obj.name)}
                        title={o.edit}
                      >
                        <Pencil className="size-3.5" aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenDelete(obj)}
                        className={iconActionDelete}
                        aria-label={`${o.delete} ${obj.name}`}
                        title={o.delete}
                      >
                        <Trash2 className="size-3.5" aria-hidden />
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
        photos={editingObject ? (photosByObjectId[editingObject.id] ? getPhotos(editingObject.id) : (editingObject.photos ?? [])) : []}
        photosLoading={photosLoading}
        onUploadPhotos={
          editingObject
            ? (files) => uploadPhotos(editingObject.id, files)
            : undefined
        }
        onDeletePhoto={
          editingObject
            ? (photoId) => deletePhoto(editingObject.id, photoId)
            : undefined
        }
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
