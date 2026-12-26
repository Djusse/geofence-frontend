"use client";

/**
 * Page de détail d'un objet surveillé.
 *
 * Affiche le header avec statut, le bouton de modification, et les onglets
 * de détail (Vue d'ensemble, Paramètres, Appareil, Historique, Alertes).
 *
 * Requirements: 3.5, 3.6, 3.7
 */

import { tr } from "@/i18n/tr";
import { use, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft,
  Edit2,
  Trash2,
  Activity,
  AlertTriangle,
  WifiOff,
  MoreVertical,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePermissions } from "@/hooks/usePermissions";
import { ObjectDetailTabs } from "@/components/objects/ObjectDetailTabs";
import { ObjectForm } from "@/components/objects/ObjectForm";
import { useObjectPhotos } from "@/hooks/useObjectPhotos";
import { ObjectDeleteDialog } from "@/components/objects/ObjectDeleteDialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useObjects } from "@/hooks/useObjects";
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { getObjectStatusLabel } from "@/lib/object-status-ui";
import type { MonitoredObject } from "@/store/slices/objectsSlice";
import { useAlertsLoader } from "@/hooks/useAlertsLoader";

// ---------------------------------------------------------------------------
// Status display helpers
// ---------------------------------------------------------------------------

const STATUS_MAP: Record<
  MonitoredObject["status"],
  { icon: React.ElementType; className: string }
> = {
  active: {
    icon: Activity,
    className:
      "bg-[#f35704]/10 text-[#e04e03] dark:text-[#f35704] border-[#f35704]/20",
  },
  warning: {
    icon: AlertTriangle,
    className:
      "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
  },
  inactive: {
    icon: WifiOff,
    className: "bg-slate-500/10 text-slate-500 border-slate-500/20",
  },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface ObjectDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function ObjectDetailPage({ params }: ObjectDetailPageProps) {
  const o = useAppContent().objects;
  const { isParticulier } = usePermissions();
  const { locale } = useI18n();
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { items, loadObjectById, persistObject, removeObjectFromApi, isLoading, updateExistingObject } =
    useObjects();
  const { getPhotos, uploadPhotos, deletePhoto, refreshPhotos, isLoading: photosLoading } =
    useObjectPhotos();

  // Load alerts for this object into Redux store
  useAlertsLoader(true, id);

  const tabParam = searchParams.get("tab");
  const defaultTab =
    tabParam === "parameters" ||
    tabParam === "device" ||
    tabParam === "history" ||
    tabParam === "alerts"
      ? tabParam
      : "overview";

  const setupDone = searchParams.get("setup") === "done";
  const [setupSuccess, setSetupSuccess] = useState(setupDone);
  const [prevSetupDone, setPrevSetupDone] = useState(setupDone);
  if (setupDone !== prevSetupDone) {
    setPrevSetupDone(setupDone);
    if (setupDone) setSetupSuccess(true);
  }
  const [loaded, setLoaded] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void loadObjectById(id).finally(() => {
      if (!cancelled) {
        setLoaded(true);
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]); // Only depend on id, not loadObjectById to avoid infinite loop

  useEffect(() => {
    void refreshPhotos(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]); // Only depend on id, not refreshPhotos to avoid infinite loop

  const object: MonitoredObject | null = items.find((o) => o.id === id) ?? null;

  async function handleEdit(data: {
    nom: string;
    description: string;
    type: string;
  }) {
    if (!object) return;
    setIsSubmitting(true);
    try {
      await persistObject({
        ...object,
        name: data.nom,
        description: data.description,
        type: data.type,
      });
      setEditOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!object) return;
    setIsDeleting(true);
    try {
      await removeObjectFromApi(object.id);
      router.push("/objects");
    } finally {
      setIsDeleting(false);
    }
  }

  if (!loaded || (isLoading && !object)) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        {tr("Chargement…")}
      </div>
    );
  }

  // ---- Not found ----
  if (!object) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 text-center">
        <p className="font-semibold text-lg">{o.notFound}</p>
        <p className="text-sm text-muted-foreground">{o.notFoundDetail}</p>
        <Link href="/objects">
          <Button variant="outline" size="sm">
            <ChevronLeft className="size-4 mr-1.5" />
            {o.backToList}
          </Button>
        </Link>
      </div>
    );
  }

  const statusCfg = STATUS_MAP[object.status];
  const StatusIcon = statusCfg.icon;
  const appareil = object.appareils?.[0];

  // ---- Render ----
  return (
    <div className="space-y-6">
      {setupSuccess && !(isParticulier && appareil?.derniereMesureAt) && (
        <Alert className="border-gf-success/30 bg-gf-success-muted text-gf-success">
          <CheckCircle2 aria-hidden />
          <AlertDescription>
            {!isParticulier ? o.setupSuccess
              : appareil?.typeAppareil !== "hardware_sensor" ? tr("Objet créé. Dernière étape : connectez votre téléphone.")
              : tr("Objet créé. Les mesures du capteur arriveront ici automatiquement.")}
          </AlertDescription>
        </Alert>
      )}

      {/* ---- Breadcrumb + header ---- */}
      <div className="space-y-4">
        <Link
          href="/objects"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="size-4" />
          {o.title}
        </Link>

        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 flex-1 min-w-0">
            <h1 className="text-2xl font-bold tracking-tight leading-tight">
              {object.name}
            </h1>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge
                variant="outline"
                className={`text-xs gap-1 ${statusCfg.className}`}
              >
                <StatusIcon className="size-3" />
                {getObjectStatusLabel(locale, object.status)}
              </Badge>
              {!isParticulier && <span className="text-xs text-muted-foreground">{object.type}</span>}
            </div>
          </div>

          {/* Actions dropdown — Base UI style: no asChild, use render prop */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  className="flex-shrink-0"
                  aria-label={o.actions}
                >
                  <MoreVertical className="size-4" />
                </Button>
              }
            />
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setEditOpen(true)}>
                <Edit2 className="size-4 mr-2" />
                {o.edit}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setDeleteOpen(true)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="size-4 mr-2" />
                {o.delete}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* ---- Detail tabs ---- */}
      <ObjectDetailTabs
        object={object}
        onObjectUpdate={updateExistingObject}
        defaultTab={defaultTab}
      />

      {/* ---- Modals ---- */}
      <ObjectForm
        open={editOpen}
        onOpenChange={setEditOpen}
        object={object}
        onSubmit={handleEdit}
        isLoading={isSubmitting}
        photos={getPhotos(object.id)}
        photosLoading={photosLoading}
        onUploadPhotos={(files) => uploadPhotos(object.id, files)}
        onDeletePhoto={(photoId) => deletePhoto(object.id, photoId)}
      />

      <ObjectDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        objectName={object.name}
        onConfirm={handleDelete}
        isLoading={isDeleting}
      />
    </div>
  );
}
