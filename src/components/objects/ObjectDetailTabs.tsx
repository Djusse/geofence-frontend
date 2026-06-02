"use client";

/**
 * ObjectDetailTabs — tabbed detail view for a single monitored object.
 *
 * Tabs: Vue d'ensemble · Paramètres · Appareil · Historique · Alertes
 *
 * Requirements: 3.5, 3.6, 4.1, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6
 */

import { Fragment, useState } from "react";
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
} from "lucide-react";
import { DeviceManagementPanel } from "@/components/devices/DeviceManagementPanel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ParameterBadge } from "./ParameterBadge";
import { ParameterForm } from "./ParameterForm";
import type { MonitoredObject } from "@/store/slices/objectsSlice";
import { TypeParametre } from "@/types/objects";
import type { Parametre } from "@/types/objects";
import { useAppSelector, useAppDispatch } from "@/store";
import { markAlertAsRead, removeAlert } from "@/store/slices/alertsSlice";
import { MeasurementHistoryPanel } from "./MeasurementHistoryPanel";
import { AlertCard } from "@/components/alerts/AlertCard";
import { AlertDetailModal } from "@/components/alerts/AlertDetailModal";
import type { Alert } from "@/store/slices/alertsSlice";
import { useSubscription } from "@/hooks/useSubscription";
import { verifierLimiteParametresObjet } from "@/lib/subscription-limits";
import objectsService from "@/lib/objects-service";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDate(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatRelative(iso?: string) {
  if (!iso) return "Jamais";
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "À l\u0027instant";
  if (m < 60) return `Il y a ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Il y a ${h} h`;
  return `Il y a ${Math.floor(h / 24)} j`;
}

// ---------------------------------------------------------------------------
// Tab: Vue d'ensemble
// ---------------------------------------------------------------------------

function TabOverview({ object }: { object: MonitoredObject }) {
  const paramCount = object.parametres?.length ?? 0;
  const deviceActive = object.appareils?.some((a) => a.statut === "actif") ?? false;

  const info = [
    { label: "Identifiant", value: object.id, mono: true },
    { label: "Type", value: object.type },
    { label: "Créé le", value: formatDate(object.createdAt) },
    { label: "Modifié le", value: formatDate(object.updatedAt) },
    {
      label: "Dernière mesure",
      value: formatRelative(object.lastMeasurementAt),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Info table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Informations générales</CardTitle>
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
            <span className="text-xs font-medium">Paramètres</span>
          </div>
          <p className="text-2xl font-bold">{paramCount}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-1.5">
            <Cpu className="size-4" />
            <span className="text-xs font-medium">Appareil</span>
          </div>
          <Badge
            variant="outline"
            className={
              deviceActive
                ? "text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                : "text-slate-500 bg-slate-500/10 border-slate-500/20"
            }
          >
            {deviceActive ? "En ligne" : "Hors ligne"}
          </Badge>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-1.5">
            <Clock className="size-4" />
            <span className="text-xs font-medium">Dernière mesure</span>
          </div>
          <p className="text-xs font-medium">
            {formatRelative(object.lastMeasurementAt)}
          </p>
        </Card>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab: Paramètres
// ---------------------------------------------------------------------------

function TabParameters({
  object,
  onAddParameter,
  onEditParameter,
  onDeleteParameter,
  deletingParamId,
  canAddParameter,
  limitMessage,
}: {
  object: MonitoredObject;
  onAddParameter: () => void;
  onEditParameter: (param: Parametre) => void;
  onDeleteParameter: (parametreId: string) => void;
  deletingParamId: string | null;
  canAddParameter: boolean;
  limitMessage?: string;
}) {
  const parametres = object.parametres ?? [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {parametres.length} paramètre{parametres.length !== 1 ? "s" : ""} configuré
          {parametres.length !== 1 ? "s" : ""}
        </p>
        <Button
          size="sm"
          onClick={onAddParameter}
          className="gap-1.5 shrink-0"
          disabled={!canAddParameter}
          title={limitMessage}
        >
          <Plus className="size-4" />
          Ajouter un paramètre
        </Button>
      </div>

      {parametres.length === 0 ? (
        <Card className="py-12">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
              <Layers className="size-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">Aucun paramètre</p>
              <p className="text-sm text-muted-foreground mt-1 max-w-md">
                Cet objet n&apos;a pas encore de paramètres. Ajoutez un paramètre
                pour commencer la surveillance.
              </p>
            </div>
            <Button
              size="sm"
              onClick={onAddParameter}
              className="gap-1.5 mt-1"
              disabled={!canAddParameter}
              title={limitMessage}
            >
              <Plus className="size-4" />
              Ajouter un paramètre
            </Button>
            {!canAddParameter && limitMessage && (
              <p className="text-xs text-destructive max-w-sm">{limitMessage}</p>
            )}
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {parametres.map((param: Parametre) => (
            <Card key={param.id} className="overflow-hidden">
              <div
                className={`h-1 ${
                  param.type === TypeParametre.NUMERIQUE
                    ? "bg-blue-500"
                    : param.type === TypeParametre.GEOSPATIAL
                    ? "bg-violet-500"
                    : "bg-teal-500"
                }`}
              />
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-medium text-sm">{param.nom}</h4>
                      <ParameterBadge type={param.type} />
                      {!param.estActif && (
                        <Badge variant="outline" className="text-[11px] text-muted-foreground">
                          Désactivé
                        </Badge>
                      )}
                    </div>
                    {param.description && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {param.description}
                      </p>
                    )}

                    {/* Type-specific summary */}
                    {param.type === TypeParametre.NUMERIQUE && (
                      <div className="flex items-center gap-2 mt-2">
                        {"unite" in param && param.unite && (
                          <span className="text-xs bg-muted px-2 py-0.5 rounded font-mono">
                            {param.unite}
                          </span>
                        )}
                        {"regles" in param && param.regles.length > 0 && (
                          <span className="text-xs text-muted-foreground">
                            {param.regles.length} seuil{param.regles.length !== 1 ? "s" : ""}
                          </span>
                        )}
                      </div>
                    )}
                    {param.type === TypeParametre.GEOSPATIAL &&
                      "configuration" in param && (
                        <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                          <MapPin className="size-3" />
                          <span>
                            {(param.configuration.zonesCercle?.length ?? 0) +
                              (param.configuration.zonesPolygone?.length ?? 0)}{" "}
                            zone(s)
                            {param.configuration.trajetPredefini ? " · 1 trajet" : ""}
                          </span>
                        </div>
                      )}
                    {param.type === TypeParametre.CHAINE &&
                      "configuration" in param && (
                        <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                          <Type className="size-3" />
                          <span>
                            {param.configuration.valeursAutorisees.length === 0
                              ? "Toutes valeurs acceptées"
                              : `${param.configuration.valeursAutorisees.length} valeur(s) autorisée(s)`}
                          </span>
                        </div>
                      )}
                  </div>
                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditParameter(param)}
                      className="text-muted-foreground hover:text-foreground transition-colors p-1.5 rounded hover:bg-muted"
                      aria-label={`Modifier ${param.nom}`}
                    >
                      <Edit2 className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteParameter(param.id)}
                      disabled={deletingParamId === param.id}
                      className="text-muted-foreground hover:text-destructive transition-colors p-1.5 rounded hover:bg-muted disabled:opacity-50"
                      aria-label={`Supprimer ${param.nom}`}
                    >
                      {deletingParamId === param.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="size-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab: Alerts
// ---------------------------------------------------------------------------

function TabAlerts({ object }: { object: MonitoredObject }) {
  const dispatch = useAppDispatch();
  const alerts = useAppSelector((state) =>
    state.alerts.items.filter((a) => a.objectId === object.id)
  );

  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);

  if (alerts.length === 0) {
    return (
      <Card className="py-12">
        <div className="flex flex-col items-center gap-3 text-center text-muted-foreground">
          <AlertTriangle className="size-10 opacity-30" />
          <p className="text-sm font-medium">Aucune alerte</p>
          <p className="text-xs max-w-xs">
            Aucun événement d&apos;alerte n&apos;a été enregistré pour cet objet.
          </p>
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
          onMarkRead={(id) => dispatch(markAlertAsRead(id))}
          onDelete={(id) => dispatch(removeAlert(id))}
          onClick={() => {
            dispatch(markAlertAsRead(alert.id));
            setSelectedAlert(alert);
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
  const [paramFormOpen, setParamFormOpen] = useState(false);
  const [editingParam, setEditingParam] = useState<Parametre | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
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
    } catch {
      // modifierParametre has no mock fallback — update locally as best-effort
      const updatedObject: MonitoredObject = {
        ...object,
        parametres: (object.parametres ?? []).map((p) =>
          p.id === editingParam.id ? { ...p, ...payload } as Parametre : p
        ),
        updatedAt: new Date().toISOString(),
      };
      onObjectUpdate(updatedObject);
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

  function openEditForm(param: Parametre) {
    setEditingParam(param);
    setParamFormOpen(true);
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
            Vue d&apos;ensemble
          </TabsTrigger>
          <TabsTrigger value="parameters" className="gap-1.5">
            <Layers className="size-3.5" />
            Paramètres
            {(object.parametres?.length ?? 0) > 0 && (
              <span className="ml-1 text-[10px] bg-primary/15 text-primary rounded-full px-1.5 py-0.5 font-semibold">
                {object.parametres?.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="device" className="gap-1.5">
            Appareil
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-1.5">
            <Activity className="size-3.5" />
            Historique
          </TabsTrigger>
          <TabsTrigger value="alerts" className="gap-1.5">
            <AlertTriangle className="size-3.5" />
            Alertes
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
            canAddParameter={limiteParams.autorise}
            limitMessage={limiteParams.message}
          />
        </TabsContent>

        <TabsContent value="device">
          <DeviceManagementPanel
            objetId={object.id}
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
