"use client";

/**
 * ObjectDetailTabs — tabbed detail view for a single monitored object.
 *
 * Tabs: Vue d'ensemble · Surveillance · Appareil · Historique · Alertes
 *
 * Requirements: 3.5, 3.6, 4.1, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6
 */

import { tr } from "@/i18n/tr";
import { Fragment, useState, useEffect, useCallback } from "react";
import {
  Activity,
  AlertTriangle,
  Cpu,
  Plus,
  Clock,
  Layers,
  Info,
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
import Link from "next/link";
import { MessageErreur } from "@/components/device-manager/shared";
import { messageErreur } from "@/lib/device-manager-service";
import { MeasureList } from "./measure/MeasureList";
import { ParameterForm } from "./ParameterForm";
import type { MonitoredObject } from "@/store/slices/objectsSlice";
import { DeviceKind } from "@/types/objects";
import type { Parametre } from "@/types/objects";
import { useAppSelector } from "@/store";
import { useAlertsActions } from "@/hooks/useAlertsActions";
import { MeasurementHistoryPanel } from "./MeasurementHistoryPanel";
import { AlertCard } from "@/components/alerts/AlertCard";
import { AlertDetailModal } from "@/components/alerts/AlertDetailModal";
import type { Alert } from "@/store/slices/alertsSlice";
import { useSubscription } from "@/hooks/useSubscription";
import { verifierLimiteParametresObjet } from "@/lib/subscription-limits";
import objectsService from "@/lib/objects-service";
import { useAppContent } from "@/hooks/useAppContent";
import { useNow } from "@/hooks/useNow";
import { usePermissions } from "@/hooks/usePermissions";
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
  const { isParticulier } = usePermissions();

  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const now = useNow();
  const photos = object.photos ?? [];
  const photoCount = photos.length;
  const currentPhoto = selectedPhotoIndex !== null ? photos[selectedPhotoIndex] : null;

  const handlePrevious = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedPhotoIndex((i) => (i === null ? null : (i - 1 + photoCount) % photoCount));
  }, [photoCount, setSelectedPhotoIndex]);

  const handleNext = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedPhotoIndex((i) => (i === null ? null : (i + 1) % photoCount));
  }, [photoCount, setSelectedPhotoIndex]);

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
    const diff = now - new Date(iso).getTime();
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
    ...(isParticulier ? [] : [{ label: ov.type, value: object.type }]),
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
            {info.map(({ label, value }) => (
              <Fragment key={label}>
                <dt className="text-muted-foreground font-medium">{label}</dt>
                <dd>{value}</dd>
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
            <span className="text-xs font-medium">{isParticulier ? tr("Mesures") : ov.parameters}</span>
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
            <CardTitle className="text-sm font-semibold">{tr("Galerie photos")}</CardTitle>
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
          <DialogTitle className="sr-only">{tr("Visualisation de la photo")}</DialogTitle>
          <DialogDescription className="sr-only">{tr("Vue agrandie de la photo de l'objet")}</DialogDescription>
          {currentPhoto && (
            <div className="relative w-full h-[85vh] flex items-center justify-center group/lightbox">
              <button 
                onClick={() => setSelectedPhotoIndex(null)}
                className="absolute top-0 right-0 z-50 p-2 text-white bg-black/50 hover:bg-black/80 rounded-full m-2 transition-colors"
                aria-label={tr("Fermer")}
              >
                <X className="size-5" />
              </button>

              {photos.length > 1 && (
                <>
                  <button
                    onClick={handlePrevious}
                    className="absolute left-4 z-50 p-2 text-white bg-black/30 hover:bg-black/70 rounded-full backdrop-blur-sm transition-all opacity-0 group-hover/lightbox:opacity-100"
                    aria-label={tr("Photo précédente")}
                  >
                    <ChevronLeft className="size-8" />
                  </button>

                  <button
                    onClick={handleNext}
                    className="absolute right-4 z-50 p-2 text-white bg-black/30 hover:bg-black/70 rounded-full backdrop-blur-sm transition-all opacity-0 group-hover/lightbox:opacity-100"
                    aria-label={tr("Photo suivante")}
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
// Tab: Surveillance
// ---------------------------------------------------------------------------

function TabMeasures({ mesures, onAjouter, onModifier, onSupprimer, telephone, limite }: {
  mesures: Parametre[];
  onAjouter: () => void;
  onModifier: (p: Parametre) => void;
  onSupprimer: (id: string) => Promise<void>;
  telephone: boolean;
  /** Message affiché quand le plan ne permet plus d'ajouter de mesure. */
  limite?: string;
}) {
  const { isParticulier } = usePermissions();
  const dp = useAppContent().objects.detail.params;
  const ajouter = (
    <Button size="lg" onClick={onAjouter} disabled={!!limite}>
      <Plus aria-hidden />
      {isParticulier ? tr("Ajouter une mesure") : dp.addParameter}
    </Button>
  );

  if (mesures.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed px-6 py-12 text-center">
        <div className="space-y-1">
          <p className="font-semibold text-[#061939]">{tr("Rien n'est encore surveillé")}</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            {telephone ? tr("Ajoutez une première mesure : position, vitesse, batterie…")
              : tr("Les mesures du capteur apparaîtront ici dès qu'il sera associé.")}
          </p>
        </div>
        {ajouter}
        {limite && <p className="max-w-sm text-xs text-muted-foreground">{limite}</p>}
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <MeasureList mesures={mesures} onModifier={onModifier} onSupprimer={onSupprimer} montrerId={!isParticulier} />
      <div className="flex flex-wrap items-center gap-3">
        {ajouter}
        {limite && (
          <p className="text-xs text-muted-foreground">
            {limite} <Link href="/abonnement" className="font-medium text-[#061939] underline underline-offset-2">{tr("Voir les plans")}</Link>
          </p>
        )}
      </div>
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
  const { isParticulier } = usePermissions();
  const [paramFormOpen, setParamFormOpen] = useState(false);
  const [editingParam, setEditingParam] = useState<Parametre | null>(null);
  // Le détail d'un objet liste ses paramètres sans leurs règles : on les charge à part.
  const [completes, setCompletes] = useState<Record<string, Parametre>>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const { abonnement } = useSubscription();

  const parametres = (object.parametres ?? []).map((p) => completes[p.id] ?? p);
  const limiteParams = abonnement
    ? verifierLimiteParametresObjet(abonnement, parametres.length)
    : { autorise: true, message: undefined };
  const telephone = object.appareils?.[0]?.typeAppareil !== DeviceKind.HARDWARE_SENSOR;

  useEffect(() => {
    let courant = true;
    objectsService.listerParametres(object.id, true)
      .then((liste) => { if (courant) setCompletes(Object.fromEntries(liste.map((p) => [p.id, p]))); })
      .catch(() => { /* La liste reste utilisable sans le résumé des alertes. */ });
    return () => { courant = false; };
  }, [object.id]);

  function remplacerParametres(liste: Parametre[]) {
    setCompletes(Object.fromEntries(liste.map((p) => [p.id, p])));
    onObjectUpdate({ ...object, parametres: liste, updatedAt: new Date().toISOString() });
  }

  async function handleSubmitParameter(payload: Partial<Parametre>) {
    const p = payload as Parameters<typeof objectsService.creerParametre>[1];
    if (editingParam) {
      const maj = await objectsService.modifierParametre(object.id, editingParam.id, p);
      remplacerParametres(parametres.map((x) => (x.id === maj.id ? maj : x)));
    } else {
      remplacerParametres([...parametres, await objectsService.creerParametre(object.id, p)]);
    }
    setParamFormOpen(false);
  }

  async function handleDeleteParameter(parametreId: string) {
    await objectsService.supprimerParametre(object.id, parametreId);
    remplacerParametres(parametres.filter((p) => p.id !== parametreId));
  }

  async function openEditForm(param: Parametre) {
    // Sans ses règles, le formulaire les effacerait : on attend la version complète.
    setErreur(null);
    let complet = completes[param.id];
    if (!complet) {
      try {
        complet = await objectsService.obtenirParametre(object.id, param.id);
      } catch (e) {
        setErreur(messageErreur(e, tr("Impossible d'ouvrir cette mesure. Vérifiez votre connexion et réessayez.")));
        return;
      }
    }
    setEditingParam(complet);
    setParamFormOpen(true);
  }

  function openAddForm() {
    setEditingParam(null);
    setParamFormOpen(true);
  }

  /** Un capteur associé crée ses mesures : on recharge la liste avec l'appareil. */
  async function handleAppareilUpdate(appareil: NonNullable<MonitoredObject["appareils"]>[number]) {
    const liste = await objectsService.listerParametres(object.id, true).catch(() => parametres);
    setCompletes(Object.fromEntries(liste.map((p) => [p.id, p])));
    onObjectUpdate({
      ...object, appareils: [appareil], parametres: liste,
      // Première mesure reçue : l'objet n'est plus « inactif ».
      ...(appareil.derniereMesureAt && { lastMeasurementAt: appareil.derniereMesureAt }),
      ...(appareil.derniereMesureAt && object.status === "inactive" && { status: "active" as const }),
    });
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
            {isParticulier ? tr("Surveillance") : tabs.parameters}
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
          {erreur && <div className="mb-4"><MessageErreur>{erreur}</MessageErreur></div>}
          <TabMeasures
            mesures={parametres}
            onAjouter={openAddForm}
            onModifier={(p) => void openEditForm(p)}
            onSupprimer={handleDeleteParameter}
            telephone={telephone}
            limite={limiteParams.autorise ? undefined : limiteParams.message}
          />
        </TabsContent>

        <TabsContent value="device">
          <DeviceManagementPanel
            objetId={object.id}
            objetNom={object.name}
            parametres={parametres}
            appareil={object.appareils?.[0]}
            onAppareilUpdate={(appareil) => void handleAppareilUpdate(appareil)}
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
        onOpenChange={setParamFormOpen}
        objectId={object.id}
        initialData={editingParam ?? undefined}
        existing={parametres}
        phone={telephone}
        onSubmit={handleSubmitParameter}
      />
    </>
  );
}

export default ObjectDetailTabs;
