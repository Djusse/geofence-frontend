"use client";

/**
 * Wizard de création et configuration d'un objet — Phase 1
 * Étapes : Objet → Paramètres → Dispositif
 */

import { tr } from "@/i18n/tr";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Box,
  ChevronLeft,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ParameterForm } from "./ParameterForm";
import { ParameterBadge } from "./ParameterBadge";
import { DeviceModePicker, INTERVAL_DEFAULT, type DeviceMode } from "@/components/devices/DeviceModePicker";
import { HardwareDeviceForm } from "@/components/devices/HardwareDeviceForm";
import {
  ObjectSetupWizardProgress,
  type EtapeSetup,
} from "./ObjectSetupWizardProgress";
import objectsService from "@/lib/objects-service";
import { objetSurveilleVersMonitoredObject } from "@/lib/object-transformers";
import { useObjects } from "@/hooks/useObjects";
import { useSubscription } from "@/hooks/useSubscription";
import { verifierLimiteParametresObjet } from "@/lib/subscription-limits";
import { useObjectPhotos } from "@/hooks/useObjectPhotos";
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { ObjectPhotosUpload } from "./ObjectPhotosUpload";
import type { MonitoredObject } from "@/store/slices/objectsSlice";
import type { Parametre } from "@/types/objects";

export function ObjectSetupWizard() {
  const app = useAppContent();
  const o = app.objects;
  const w = o.wizard;
  const { t } = useI18n();
  const router = useRouter();
  const { addNewObject, updateExistingObject } = useObjects();
  const { abonnement, recharger: rechargerAbonnement } = useSubscription();
  const { getPhotos, uploadPhotos, deletePhoto, isLoading: photosLoading } =
    useObjectPhotos();

  const [etape, setEtape] = useState<EtapeSetup>(1);
  const [nom, setNom] = useState("");
  const [description, setDescription] = useState("");
  const [erreurNom, setErreurNom] = useState<string | null>(null);
  const [erreurGlobale, setErreurGlobale] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [objet, setObjet] = useState<MonitoredObject | null>(null);
  const [paramFormOpen, setParamFormOpen] = useState(false);
  const [isAddingParam, setIsAddingParam] = useState(false);
  const [deletingParamId, setDeletingParamId] = useState<string | null>(null);

  // Étape 3 — choix du mode de dispositif
  const [deviceMode, setDeviceMode] = useState<DeviceMode | null>(null);
  const [transmissionInterval, setTransmissionInterval] = useState(INTERVAL_DEFAULT);

  const parametres = objet?.parametres ?? [];
  const limiteParams =
    abonnement && objet
      ? verifierLimiteParametresObjet(abonnement, parametres.length)
      : null;

  function validerNom(): boolean {
    const trimmed = nom.trim();
    const msg =
      trimmed.length === 0
        ? app.validation.objectNameRequired
        : trimmed.length > 100
          ? app.validation.objectNameMax
          : trimmed.length < 3
            ? app.validation.objectNameMin(3)
            : undefined;
    setErreurNom(msg ?? null);
    return !msg;
  }

  async function creerObjetEtContinuer() {
    if (!validerNom()) return;

    setIsCreating(true);
    setErreurGlobale(null);
    try {
      const created = await objectsService.creerObjet({
        nom: nom.trim(),
        description: description.trim() || undefined,
        type: "Particulier",
        // On passe l'intervalle dès la création — le backend l'applique au dispositif
        // automatiquement créé. Le typeAppareil sera mis à jour à l'étape 3.
        transmissionIntervalSeconds: transmissionInterval,
      });
      const monitored = objetSurveilleVersMonitoredObject(created);
      addNewObject(monitored);
      // Resync le compteur d'utilisation dans l'abonnement après création d'objet
      rechargerAbonnement();
      setObjet(monitored);
      setEtape(2);
    } catch (err: unknown) {
      const apiErr = err as { response?: { status?: number; data?: { code?: string; message?: string } } };
      const code = apiErr?.response?.data?.code;
      const status = apiErr?.response?.status;
      if (status === 409 && code === "OBJECT_LIMIT_EXCEEDED") {
        const apiMsg = apiErr?.response?.data?.message ?? "";
        const limitMatch = apiMsg.match(/Limit:\s*(\d+)/);
        const limit = limitMatch ? limitMatch[1] : null;
        setErreurGlobale(
          limit
            ? tr("Votre plan d'abonnement ne vous permet pas d'avoir plus de {0} objet(s). Veuillez mettre à niveau votre abonnement.", limit)
            : tr("Vous avez atteint la limite d'objets autorisés par votre plan d'abonnement.")
        );
      } else {
        setErreurGlobale(w.errors.createFailed);
      }
    } finally {
      setIsCreating(false);
    }
  }

  async function handleAddParameter(payload: Partial<Parametre>) {
    if (!objet) return;
    setIsAddingParam(true);
    setErreurGlobale(null);
    try {
      const created = await objectsService.creerParametre(
        objet.id,
        payload as Parameters<typeof objectsService.creerParametre>[1]
      );
      const updated: MonitoredObject = {
        ...objet,
        parametres: [...(objet.parametres ?? []), created],
        updatedAt: new Date().toISOString(),
      };
      setObjet(updated);
      updateExistingObject(updated);
      setParamFormOpen(false);
    } catch {
      setErreurGlobale(w.errors.saveParamFailed);
    } finally {
      setIsAddingParam(false);
    }
  }

  async function handleDeleteParameter(parametreId: string) {
    if (!objet) return;
    setDeletingParamId(parametreId);
    setErreurGlobale(null);
    try {
      await objectsService.supprimerParametre(objet.id, parametreId);
      const updated: MonitoredObject = {
        ...objet,
        parametres: (objet.parametres ?? []).filter((p) => p.id !== parametreId),
        updatedAt: new Date().toISOString(),
      };
      setObjet(updated);
      updateExistingObject(updated);
    } catch {
      setErreurGlobale(w.errors.deleteParamFailed);
    } finally {
      setDeletingParamId(null);
    }
  }

  function handleAppareilUpdate(appareil: NonNullable<MonitoredObject["appareils"]>[0]) {
    if (!objet) return;
    const updated = { ...objet, appareils: [appareil], updatedAt: new Date().toISOString() };
    setObjet(updated);
    updateExistingObject(updated);
  }

  async function terminerConfiguration() {
    if (!objet || !deviceMode) return;
    try {
      await objectsService.modifierAppareil(objet.id, {
        typeAppareil: deviceMode === "hardware" ? "hardware_sensor" : "mobile_app",
        transmissionIntervalSeconds: deviceMode === "mobile" ? transmissionInterval : undefined,
      });
    } catch {
      // Non bloquant — l'utilisateur peut corriger depuis l'onglet Appareil.
      // On navigue quand même pour ne pas bloquer le flux de création.
    }
    router.push(`/objects/${objet.id}?tab=device&setup=done`);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/objects"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          {o.title}
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">{w.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{w.subtitle}</p>
      </div>

      <ObjectSetupWizardProgress etapeCourante={etape} />

      {erreurGlobale && (
        <Alert variant="destructive">
          <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>{erreurGlobale}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="shrink-0"
              onClick={() => {
                setErreurGlobale(null);
                if (etape === 1) void creerObjetEtContinuer();
              }}
            >
              <RefreshCw className="size-3.5" aria-hidden />
              {t.common.retry}
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Étape 1 — Objet */}
      {etape === 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Box className="size-5 text-primary" aria-hidden />
              {w.step1.title}
            </CardTitle>
            <CardDescription>{w.step1.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="setup-nom">
                {w.step1.nameLabel} <span className="text-destructive">*</span>
              </Label>
              <Input
                id="setup-nom"
                placeholder={w.step1.namePlaceholder}
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                aria-invalid={!!erreurNom}
                disabled={isCreating}
                maxLength={100}
              />
              <div className="flex justify-between text-xs">
                {erreurNom ? (
                  <span className="text-destructive">{erreurNom}</span>
                ) : (
                  <span className="text-muted-foreground">{w.step1.nameHint}</span>
                )}
                <span className="text-muted-foreground">{nom.length}/100</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="setup-desc">{w.step1.descriptionLabel}</Label>
              <Textarea
                id="setup-desc"
                placeholder={w.step1.descriptionPlaceholder}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isCreating}
                rows={3}
                maxLength={500}
              />
              <p className="text-xs text-muted-foreground text-right">
                {description.length}/500
              </p>
            </div>

            <Button
              type="button"
              className="w-full sm:w-auto gap-1.5"
              disabled={isCreating || nom.trim().length < 3}
              onClick={() => void creerObjetEtContinuer()}
            >
              {isCreating ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  {w.step1.creating}
                </>
              ) : (
                <>
                  {w.step1.createButton}
                  <ArrowRight className="size-4" aria-hidden />
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Étape 2 — Paramètres */}
      {etape === 2 && objet && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Layers className="size-5 text-primary" aria-hidden />
              {w.step2.title}
            </CardTitle>
            <CardDescription>{w.step2.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ObjectPhotosUpload
              objectId={objet.id}
              photos={getPhotos(objet.id)}
              isLoading={photosLoading}
              onUpload={(files) => uploadPhotos(objet.id, files)}
              onDelete={(photoId) => deletePhoto(objet.id, photoId)}
            />

            {parametres.length === 0 ? (
              <div className="rounded-lg border border-dashed bg-muted/20 py-10 text-center">
                <p className="text-sm text-muted-foreground">
                  {w.step2.emptyParams}
                </p>
              </div>
            ) : (
              <ul className="space-y-2">
                {parametres.map((param) => (
                  <li
                    key={param.id}
                    className="flex items-center justify-between gap-3 rounded-lg border p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm">{param.nom}</p>
                      {param.description && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {param.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <ParameterBadge
                        type={param.type}
                        capteurMobileId={param.capteurMobileId}
                      />
                      <button
                        type="button"
                        onClick={() => void handleDeleteParameter(param.id)}
                        disabled={deletingParamId === param.id}
                        className="text-muted-foreground hover:text-destructive transition-colors p-1 rounded disabled:opacity-50"
                        aria-label={w.step2.deleteParameter(param.nom)}
                      >
                        {deletingParamId === param.id ? (
                          <Loader2 className="size-4 animate-spin" aria-hidden />
                        ) : (
                          <Trash2 className="size-4" aria-hidden />
                        )}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <Button
              type="button"
              variant="outline"
              className="gap-1.5"
              disabled={!limiteParams?.autorise || isAddingParam}
              title={limiteParams?.message}
              onClick={() => setParamFormOpen(true)}
            >
              <Plus className="size-4" aria-hidden />
              {w.step2.addParameter}
            </Button>

            {limiteParams && !limiteParams.autorise && (
              <p className="text-xs text-destructive">{limiteParams.message}</p>
            )}

            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-between">
              <Button
                type="button"
                variant="ghost"
                disabled
                className="opacity-50"
                title={w.step2.prevDisabled}
              >
                <ArrowLeft className="size-4" aria-hidden />
                {w.step2.previousStep}
              </Button>
              <Button type="button" onClick={() => setEtape(3)} className="gap-1.5">
                {w.step2.continueToDevice}
                <ArrowRight className="size-4" aria-hidden />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Étape 3 — Dispositif */}
      {etape === 3 && objet && (
        <div className="space-y-4">
          <ObjectPhotosUpload
            objectId={objet.id}
            photos={getPhotos(objet.id)}
            isLoading={photosLoading}
            onUpload={(files) => uploadPhotos(objet.id, files)}
            onDelete={(photoId) => deletePhoto(objet.id, photoId)}
          />

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{w.step3.title}</CardTitle>
              <CardDescription>{w.step3.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Choix du mode + intervalle si mobile */}
              <DeviceModePicker
                value={deviceMode}
                onChange={(mode) => {
                  setDeviceMode(mode);
                  setErreurGlobale(null);
                }}
                transmissionInterval={transmissionInterval}
                onIntervalChange={setTransmissionInterval}
              />

              {/* Mode mobile : message de confirmation uniquement.
                  Le QR code sera disponible dans l'onglet Appareil après
                  redirection — les paramètres doivent être configurés d'abord
                  pour que le QR les intègre correctement. */}
              {deviceMode === "mobile" && (
                <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-1.5">
                  <p className="text-sm font-medium text-primary">{tr("Application mobile sélectionnée")}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {tr("L'intervalle d'envoi de ")}<strong>{transmissionInterval} s</strong>{tr(" sera appliqué au dispositif. Le QR code d'appairage sera disponible dans l'onglet ")}<strong>{tr("Appareil")}</strong>{tr(" de votre objet, une fois les paramètres configurés — il les intégrera automatiquement.")}
                  </p>
                </div>
              )}

              {/* Mode hardware : formulaire de clé d'activation */}
              {deviceMode === "hardware" && (
                <HardwareDeviceForm
                  objetId={objet.id}
                  appareil={objet.appareils?.[0]}
                  onSuccess={handleAppareilUpdate}
                  onModifierAppareil={objectsService.modifierAppareil.bind(objectsService)}
                />
              )}
            </CardContent>
          </Card>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
            <Button type="button" variant="outline" onClick={() => setEtape(2)}>
              <ArrowLeft className="size-4" aria-hidden />
              {w.step3.backToParams}
            </Button>
            <Button
              type="button"
              onClick={terminerConfiguration}
              className="gap-1.5"
              disabled={deviceMode === null}
              title={deviceMode === null ? tr("Choisissez d'abord un mode de dispositif") : undefined}
            >
              {w.step3.finish}
              <ArrowRight className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      )}

      {objet && (
        <ParameterForm
          open={paramFormOpen}
          onOpenChange={setParamFormOpen}
          objectId={objet.id}
          onSubmit={handleAddParameter}
          isLoading={isAddingParam}
        />
      )}
    </div>
  );
}

export default ObjectSetupWizard;
