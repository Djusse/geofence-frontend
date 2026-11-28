"use client";

/**
 * ObjectDetailTabs — tabbed detail view for a single monitored object.
 *
 * Tabs: Vue d'ensemble · Paramètres · Appareil · Historique · Alertes
 *
 * Requirements: 3.5, 3.6, 4.1, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6
 */

import { Fragment, useState, useEffect, useCallback } from "react";
import {
  Activity,
  AlertTriangle,
  Cpu,
  Edit2,
  MapPin,
  Type,
  Plus,
  Trash2,
  Clock,
  Layers,
  Info,
  Loader2,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { DeviceManagementPanel } from "@/components/devices/DeviceManagementPanel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import Image from "next/image";
import { ParameterBadge } from "./ParameterBadge";
import { ParameterForm } from "./ParameterForm";
import type { MonitoredObject } from "@/store/slices/objectsSlice";
import { TypeParametre } from "@/types/objects";
import type { Parametre } from "@/types/objects";
import { useAppSelector, useAppDispatch } from "@/store";
import { useAlertsActions } from "@/hooks/useAlertsActions";
import { MeasurementHistoryPanel } from "./MeasurementHistoryPanel";
import { AlertCard } from "@/components/alerts/AlertCard";
import { AlertDetailModal } from "@/components/alerts/AlertDetailModal";
import type { Alert } from "@/store/slices/alertsSlice";
import { useSubscription } from "@/hooks/useSubscription";
import { verifierLimiteParametresObjet } from "@/lib/subscription-limits";
import objectsService from "@/lib/objects-service";
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";

// ---------------------------------------------------------------------------
// Tab: Vue d'ensemble
// ---------------------------------------------------------------------------

function TabOverview({ object }: { object: MonitoredObject }) {
  const ov = useAppContent().objects.detail.overview;
  const dev = useAppContent().devices;
  const { locale } = useI18n();
  const intl = toIntlLocale(locale);

  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const photos = object.photos ?? [];
  const currentPhoto = selectedPhotoIndex !== null ? photos[selectedPhotoIndex] : null;

  const handlePrevious = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (selectedPhotoIndex !== null) {
      setSelectedPhotoIndex((selectedPhotoIndex - 1 + photos.length) % photos.length);
    }
  }, [selectedPhotoIndex, photos.length]);

  const handleNext = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (selectedPhotoIndex !== null) {
      setSelectedPhotoIndex((selectedPhotoIndex + 1) % photos.length);
    }
  }, [selectedPhotoIndex, photos.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedPhotoIndex === null) return;
      if (e.key === "ArrowLeft") handlePrevious();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedPhotoIndex, handlePrevious, handleNext]);

  function formatDate(iso?: string) {
    if (!iso) return "—";
    return new Date(iso).toLocaleString(intl, {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function formatRelative(iso?: string) {
    if (!iso) return dev.relative.never;
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return dev.relative.justNow;
    if (m < 60) return dev.relative.minutesAgo(m);
    const h = Math.floor(m / 60);
    if (h < 24) return dev.relative.hoursAgo(h);
    return dev.relative.daysAgo(Math.floor(h / 24));
  }

  const paramCount = object.parametres?.length ?? 0;
  const deviceActive = object.appareils?.some((a) => a.statut === "actif") ?? false;

  const info = [
    { label: ov.id, value: object.id, mono: true },
    { label: ov.type, value: object.type },
    { label: ov.createdAt, value: formatDate(object.createdAt) },
    { label: ov.modifiedAt, value: formatDate(object.updatedAt) },
    { label: ov.lastMeasurement, value: formatRelative(object.lastMeasurementAt) },
  ];

  return (
    <div className="space-y-5">
      {/* Info table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">{ov.generalInfo}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {object.description && (
            <>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {object.description}
              </p>
              <Separator />
            </>
          )}
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
            {info.map(({ label, value, mono }) => (
              <Fragment key={label}>
                <dt className="text-muted-foreground font-medium">{label}</dt>
                <dd className={mono ? "font-mono text-xs text-muted-foreground" : ""}>
                  {value}
                </dd>
              </Fragment>
            ))}
          </dl>
        </CardContent>
      </Card>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-1.5">
            <Layers className="size-4" />
            <span className="text-xs font-medium">{ov.parameters}</span>
          </div>
          <p className="text-2xl font-bold">{paramCount}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-1.5">
            <Cpu className="size-4" />
            <span className="text-xs font-medium">{ov.device}</span>
          </div>
          <Badge
            variant="outline"
            className={
              deviceActive
                ? "text-[#e04e03] dark:text-[#f35704] bg-[#f35704]/10 border-[#f35704]/20"
                : "text-slate-500 bg-slate-500/10 border-slate-500/20"
            }
          >
            {deviceActive ? dev.status.online : dev.status.offline}
          </Badge>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-1.5">
            <Clock className="size-4" />
            <span className="text-xs font-medium">{ov.lastMeasurement}</span>
          </div>
          <p className="text-xs font-medium">
            {formatRelative(object.lastMeasurementAt)}
          </p>
        </Card>
      </div>

      {/* Galerie de photos */}
      {(object.photos ?? []).length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Galerie photos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {photos.map((photo, index) => (
                <div 
                  key={photo.id} 
                  className="relative aspect-square rounded-lg overflow-hidden border bg-slate-100 cursor-pointer group"
                  onClick={() => setSelectedPhotoIndex(index)}
                >
                  <Image
                    src={photo.url}
                    alt={photo.alt ?? object.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Popup de visualisation (Lightbox) */}
      <Dialog open={selectedPhotoIndex !== null} onOpenChange={(open) => !open && setSelectedPhotoIndex(null)}>
        <DialogContent className="max-w-5xl p-0 bg-transparent border-none shadow-none focus-visible:outline-none">
          <DialogTitle className="sr-only">Visualisation de la photo</DialogTitle>
          <DialogDescription className="sr-only">Vue agrandie de la photo de l'objet</DialogDescription>
          {currentPhoto && (
            <div className="relative w-full h-[85vh] flex items-center justify-center group/lightbox">
              <button 
                onClick={() => setSelectedPhotoIndex(null)}
                className="absolute top-0 right-0 z-50 p-2 text-white bg-black/50 hover:bg-black/80 rounded-full m-2 transition-colors"
                aria-label="Fermer"
              >
                <X className="size-5" />
              </button>

              {photos.length > 1 && (
                <>
                  <button
                    onClick={handlePrevious}
                    className="absolute left-4 z-50 p-2 text-white bg-black/30 hover:bg-black/70 rounded-full backdrop-blur-sm transition-all opacity-0 group-hover/lightbox:opacity-100"
                    aria-label="Photo précédente"
                  >
                    <ChevronLeft className="size-8" />
                  </button>

                  <button
                    onClick={handleNext}
                    className="absolute right-4 z-50 p-2 text-white bg-black/30 hover:bg-black/70 rounded-full backdrop-blur-sm transition-all opacity-0 group-hover/lightbox:opacity-100"
                    aria-label="Photo suivante"
                  >
                    <ChevronRight className="size-8" />
                  </button>

                  <div className="absolute top-4 left-4 z-50 px-3 py-1 text-sm text-white bg-black/50 rounded-full backdrop-blur-sm">
                    {selectedPhotoIndex! + 1} / {photos.length}
                  </div>
                </>
              )}

              <div className="relative w-full h-full">
                <Image
                  src={currentPhoto.url}
                  alt={currentPhoto.alt ?? object.name}
                  fill
                  className="object-contain"
                  unoptimized
                />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helpers de couleur par type de paramètre (thème particulier)
// ---------------------------------------------------------------------------

const PARAM_TYPE_CONFIG = {
  [TypeParametre.NUMERIQUE]: {
    icon: Activity,
    barClass: "bg-border",
    iconBg: "bg-muted",
    iconColor: "text-muted-foreground",
  },
  [TypeParametre.GEOSPATIAL]: {
    icon: MapPin,
    barClass: "bg-border",
    iconBg: "bg-muted",
    iconColor: "text-muted-foreground",
  },
  [TypeParametre.CHAINE]: {
    icon: Type,
    barClass: "bg-border",
    iconBg: "bg-muted",
    iconColor: "text-muted-foreground",
  },
} as const;

// ---------------------------------------------------------------------------
// Tab: Paramètres
// ---------------------------------------------------------------------------

function TabParameters({
  object,
  onAddParameter,
  onEditParameter,
  onDeleteParameter,
  deletingParamId,
  isLoadingParam,
  canAddParameter,
  limitMessage,
}: {
  object: MonitoredObject;
  onAddParameter: () => void;
  onEditParameter: (param: Parametre) => void;
  onDeleteParameter: (parametreId: string) => void;
  deletingParamId: string | null;
  isLoadingParam: boolean;
  canAddParameter: boolean;
  limitMessage?: string;
}) {
  const p = useAppContent().objects;
  const dp = p.detail.params;
  const parametres = object.parametres ?? [];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {dp.configured(parametres.length)}
        </p>
        <Button
          size="sm"
          onClick={onAddParameter}
          className="gap-1.5 shrink-0 rounded-full"
          disabled={!canAddParameter}
          title={limitMessage}
        >
          <Plus className="size-4" />
          {dp.addParameter}
        </Button>
      </div>

      {/* État vide */}
      {parametres.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-muted/30 py-14 text-center px-6">
          <div className="flex size-14 items-center justify-center rounded-full bg-muted ring-8 ring-muted/40">
            <Layers className="size-6 text-muted-foreground" />
          </div>
          <div className="space-y-1">
            <p className="font-semibold text-sm">{dp.emptyTitle}</p>
            <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">{dp.emptyDesc}</p>
          </div>
          <Button
            size="sm"
            onClick={onAddParameter}
            className="gap-1.5 rounded-full"
            disabled={!canAddParameter}
            title={limitMessage}
          >
            <Plus className="size-4" />
            {dp.addParameter}
          </Button>
          {!canAddParameter && limitMessage && (
            <p className="text-xs text-destructive max-w-sm">{limitMessage}</p>
          )}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {parametres.map((param: Parametre) => {
            const cfg = PARAM_TYPE_CONFIG[param.type] ?? PARAM_TYPE_CONFIG[TypeParametre.NUMERIQUE];
            const TypeIcon = cfg.icon;
            const isDeleting = deletingParamId === param.id;

            return (
              <div
                key={param.id}
                className="group relative flex flex-col rounded-2xl border border-border bg-white shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden"
              >
                {/* Séparateur haut discret */}
                <div className="h-px w-full bg-border" />

                <div className="flex flex-1 flex-col gap-3 p-4">
                  {/* Ligne titre */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`flex size-8 shrink-0 items-center justify-center rounded-xl ${cfg.iconBg}`}>
                        <TypeIcon className={`size-4 ${cfg.iconColor}`} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-[#061939] leading-tight truncate">
                          {param.nom}
                        </p>
                        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                          <ParameterBadge
                            type={param.type}
                            capteurMobileId={param.capteurMobileId}
                          />
                          {!param.estActif && (
                            <Badge variant="outline" className="text-[10px] text-muted-foreground">
                              {dp.disabled}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => onEditParameter(param)}
                        disabled={isLoadingParam || deletingParamId !== null}
                        className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:text-[#061939] hover:bg-[#f7f7f9] transition-colors disabled:opacity-50"
                        aria-label={p.editObject(param.nom)}
                      >
                        {isLoadingParam ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Edit2 className="size-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteParameter(param.id)}
                        disabled={isDeleting}
                        className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-50"
                        aria-label={`${p.delete} ${param.nom}`}
                      >
                        {isDeleting ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="size-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Description */}
                  {param.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {param.description}
                    </p>
                  )}

                  {/* Métadonnées type-specific */}
                  <div className="flex flex-wrap items-center gap-2 mt-auto pt-2 border-t border-[#f0f0f2]">
                    {/* Numérique */}
                    {param.type === TypeParametre.NUMERIQUE && (
                      <>
                        {"unite" in param && param.unite && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-mono font-medium text-muted-foreground">
                            {param.unite}
                          </span>
                        )}
                        {"regles" in param && param.regles.length > 0 && (
                          <span className="text-[11px] text-muted-foreground">
                            {dp.thresholds(param.regles.length)}
                          </span>
                        )}
                      </>
                    )}

                    {/* Géospatial */}
                    {param.type === TypeParametre.GEOSPATIAL && "configuration" in param && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                        <MapPin className="size-3" />
                        {dp.zones(
                          (param.configuration.zonesCercle?.length ?? 0) +
                            (param.configuration.zonesPolygone?.length ?? 0),
                          !!param.configuration.trajetPredefini
                        )}
                      </span>
                    )}

                    {/* Chaîne */}
                    {param.type === TypeParametre.CHAINE && "configuration" in param && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Type className="size-3" />
                        {param.configuration.valeursAutorisees.length === 0
                          ? dp.allValuesAccepted
                          : dp.valuesAllowed(param.configuration.valeursAutorisees.length)}
                      </span>
                    )}

                    {/* ID complet */}
                    <span
                      className="ml-auto font-mono text-[10px] text-muted-foreground/50 select-all cursor-text"
                      title="ID du paramètre"
                    >
                      {param.id}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab: Alerts
// ---------------------------------------------------------------------------

function TabAlerts({ object }: { object: MonitoredObject }) {
  const da = useAppContent().objects.detail.alerts;
  const { markRead, deleteAlert } = useAlertsActions();
  const alerts = useAppSelector((state) =>
    state.alerts.items.filter((a) => a.objectId === object.id)
  );

  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);

  if (alerts.length === 0) {
    return (
      <Card className="py-12">
        <div className="flex flex-col items-center gap-3 text-center text-muted-foreground">
          <AlertTriangle className="size-10 opacity-30" />
          <p className="text-sm font-medium">{da.emptyTitle}</p>
          <p className="text-xs max-w-xs">{da.emptyDesc}</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {alerts.map((alert) => (
        <AlertCard
          key={alert.id}
          alert={alert}
          object={object}
          onMarkRead={(id) => void markRead(id)}
          onDelete={(id) => void deleteAlert(id)}
          onClick={() => {
            void markRead(alert.id).then(() => setSelectedAlert(alert));
          }}
        />
      ))}

      <AlertDetailModal
        alert={selectedAlert}
        object={object}
        open={!!selectedAlert}
        onOpenChange={(open) => {
          if (!open) setSelectedAlert(null);
        }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

interface ObjectDetailTabsProps {
  object: MonitoredObject;
  onObjectUpdate: (updated: MonitoredObject) => void;
  defaultTab?: string;
}

export function ObjectDetailTabs({
  object,
  onObjectUpdate,
  defaultTab = "overview",
}: ObjectDetailTabsProps) {
  const tabs = useAppContent().objects.detail.tabs;
  const [paramFormOpen, setParamFormOpen] = useState(false);
  const [editingParam, setEditingParam] = useState<Parametre | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingParam, setIsLoadingParam] = useState(false);
  const [deletingParamId, setDeletingParamId] = useState<string | null>(null);
  const { abonnement } = useSubscription();

  const limiteParams = abonnement
    ? verifierLimiteParametresObjet(abonnement, object.parametres?.length ?? 0)
    : { autorise: true, ressource: "parametres" as const, utilise: 0, maximum: -1 };

  async function handleAddParameter(payload: Partial<Parametre>) {
    setIsSubmitting(true);
    try {
      const created = await objectsService.creerParametre(
        object.id,
        payload as Parameters<typeof objectsService.creerParametre>[1]
      );

      const updatedObject: MonitoredObject = {
        ...object,
        parametres: [...(object.parametres ?? []), created],
        updatedAt: new Date().toISOString(),
      };
      onObjectUpdate(updatedObject);
      setParamFormOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleEditParameter(payload: Partial<Parametre>) {
    if (!editingParam) return;
    setIsSubmitting(true);
    try {
      const updated = await objectsService.modifierParametre(
        object.id,
        editingParam.id,
        payload as Parameters<typeof objectsService.modifierParametre>[2]
      );
      const updatedObject: MonitoredObject = {
        ...object,
        parametres: (object.parametres ?? []).map((p) =>
          p.id === editingParam.id ? updated : p
        ),
        updatedAt: new Date().toISOString(),
      };
      onObjectUpdate(updatedObject);
      setParamFormOpen(false); // Fermer le modal après succès
    } catch (err) {
      console.error('Erreur lors de la modification du paramètre:', err);
      // modifierParametre has no mock fallback — update locally as best-effort
      const updatedObject: MonitoredObject = {
        ...object,
        parametres: (object.parametres ?? []).map((p) =>
          p.id === editingParam.id ? { ...p, ...payload } as Parametre : p
        ),
        updatedAt: new Date().toISOString(),
      };
      onObjectUpdate(updatedObject);
      setParamFormOpen(false); // Fermer le modal même en cas d'erreur
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteParameter(parametreId: string) {
    setDeletingParamId(parametreId);
    try {
      await objectsService.supprimerParametre(object.id, parametreId);
    } catch {
      // best-effort: remove locally even if API fails
    } finally {
      const updatedObject: MonitoredObject = {
        ...object,
        parametres: (object.parametres ?? []).filter((p) => p.id !== parametreId),
        updatedAt: new Date().toISOString(),
      };
      onObjectUpdate(updatedObject);
      setDeletingParamId(null);
    }
  }

  async function openEditForm(param: Parametre) {
    setIsLoadingParam(true);
    try {
      const fullParam = await objectsService.obtenirParametre(object.id, param.id);
      setEditingParam(fullParam);
      setParamFormOpen(true);
    } catch (err) {
      console.error('Erreur lors du chargement du paramètre:', err);
      setEditingParam(param);
      setParamFormOpen(true);
    } finally {
      setIsLoadingParam(false);
    }
  }

  function openAddForm() {
    setEditingParam(null);
    setParamFormOpen(true);
  }

  return (
    <>
      <Tabs defaultValue={defaultTab} className="space-y-4">
        <TabsList className="flex-wrap h-auto gap-1">
          <TabsTrigger value="overview" className="gap-1.5">
            <Info className="size-3.5" />
            {tabs.overview}
          </TabsTrigger>
          <TabsTrigger value="parameters" className="gap-1.5">
            <Layers className="size-3.5" />
            {tabs.parameters}
            {(object.parametres?.length ?? 0) > 0 && (
              <span className="ml-1 text-[10px] bg-primary/15 text-primary rounded-full px-1.5 py-0.5 font-semibold">
                {object.parametres?.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="device" className="gap-1.5">
            {tabs.device}
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-1.5">
            <Activity className="size-3.5" />
            {tabs.history}
          </TabsTrigger>
          <TabsTrigger value="alerts" className="gap-1.5">
            <AlertTriangle className="size-3.5" />
            {tabs.alerts}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <TabOverview object={object} />
        </TabsContent>

        <TabsContent value="parameters">
          <TabParameters
            object={object}
            onAddParameter={openAddForm}
            onEditParameter={openEditForm}
            onDeleteParameter={handleDeleteParameter}
            deletingParamId={deletingParamId}
            isLoadingParam={isLoadingParam}
            canAddParameter={limiteParams.autorise}
            limitMessage={limiteParams.message}
          />
        </TabsContent>

        <TabsContent value="device">
          <DeviceManagementPanel
            objetId={object.id}
            objetNom={object.name}
            parametres={object.parametres ?? []}
            appareil={object.appareils?.[0]}
            onAppareilUpdate={(appareil) => {
              onObjectUpdate({
                ...object,
                appareils: [appareil],
              });
            }}
          />
        </TabsContent>

        <TabsContent value="history">
          <MeasurementHistoryPanel object={object} />
        </TabsContent>

        <TabsContent value="alerts">
          <TabAlerts object={object} />
        </TabsContent>
      </Tabs>

      <ParameterForm
        open={paramFormOpen}
        onOpenChange={(open) => {
          setParamFormOpen(open);
          if (!open) setEditingParam(null);
        }}
        objectId={object.id}
        initialData={editingParam ?? undefined}
        onSubmit={editingParam ? handleEditParameter : handleAddParameter}
        isLoading={isSubmitting}
      />
    </>
  );
}

export default ObjectDetailTabs;
