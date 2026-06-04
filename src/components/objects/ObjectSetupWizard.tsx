"use client";

/**
 * Wizard de création et configuration d'un objet — Phase 1
 * Étapes : Objet → Paramètres → Dispositif
 */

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
import { DeviceManagementPanel } from "@/components/devices/DeviceManagementPanel";
import {
  ObjectSetupWizardProgress,
  type EtapeSetup,
} from "./ObjectSetupWizardProgress";
import objectsService from "@/lib/objects-service";
import { objetSurveilleVersMonitoredObject } from "@/lib/object-transformers";
import { useObjects } from "@/hooks/useObjects";
import { useSubscription } from "@/hooks/useSubscription";
import { verifierLimiteParametresObjet } from "@/lib/subscription-limits";
import { validateNomObjet } from "@/lib/validators";
import { useObjectPhotos } from "@/hooks/useObjectPhotos";
import { ObjectPhotosUpload } from "./ObjectPhotosUpload";
import type { MonitoredObject } from "@/store/slices/objectsSlice";
import type { Parametre } from "@/types/objects";

export function ObjectSetupWizard() {
  const router = useRouter();
  const { addNewObject, updateExistingObject } = useObjects();
  const { abonnement } = useSubscription();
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

  const parametres = objet?.parametres ?? [];
  const limiteParams =
    abonnement && objet
      ? verifierLimiteParametresObjet(abonnement, parametres.length)
      : null;

  function validerNom(): boolean {
    const msg =
      validateNomObjet(nom) ??
      (nom.trim().length < 3
        ? "Le nom doit contenir au moins 3 caractères."
        : undefined);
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
      });
      const monitored = objetSurveilleVersMonitoredObject(created);
      addNewObject(monitored);
      setObjet(monitored);
      setEtape(2);
    } catch {
      setErreurGlobale(
        "Impossible de créer l'objet. Vérifiez votre connexion et réessayez."
      );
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
      setErreurGlobale(
        "Impossible d'enregistrer le paramètre. Vérifiez votre connexion et réessayez."
      );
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
      setErreurGlobale(
        "Impossible de supprimer le paramètre. Vérifiez votre connexion et réessayez."
      );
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

  function terminerConfiguration() {
    if (!objet) return;
    router.push(`/objects/${objet.id}?tab=parameters&setup=done`);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/objects"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          Mes objets
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Créer un objet</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Configurez votre objet en suivant les étapes ci-dessous.
        </p>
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
              Réessayer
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
              Informations de l&apos;objet
            </CardTitle>
            <CardDescription>
              Donnez un nom à l&apos;objet que vous souhaitez surveiller. Vous pourrez
              ajouter des photos à l&apos;étape suivante.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="setup-nom">
                Nom de l&apos;objet <span className="text-destructive">*</span>
              </Label>
              <Input
                id="setup-nom"
                placeholder="Ex : Ma Plante Bureau, Mon Scooter, Capteur Garage..."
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
                  <span className="text-muted-foreground">3 à 100 caractères</span>
                )}
                <span className="text-muted-foreground">{nom.length}/100</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="setup-desc">Description</Label>
              <Textarea
                id="setup-desc"
                placeholder="Décrivez brièvement l'objet que vous souhaitez surveiller..."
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
                  Création en cours…
                </>
              ) : (
                <>
                  Créer l&apos;objet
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
              Paramètres de surveillance
            </CardTitle>
            <CardDescription>
              Cet objet n&apos;a pas encore de paramètres. Ajoutez un paramètre pour
              commencer la surveillance.
            </CardDescription>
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
                  Aucun paramètre configuré pour le moment.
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
                      <ParameterBadge type={param.type} />
                      <button
                        type="button"
                        onClick={() => void handleDeleteParameter(param.id)}
                        disabled={deletingParamId === param.id}
                        className="text-muted-foreground hover:text-destructive transition-colors p-1 rounded disabled:opacity-50"
                        aria-label={`Supprimer le paramètre ${param.nom}`}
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
              Ajouter un paramètre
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
                title="L'objet est déjà créé"
              >
                <ArrowLeft className="size-4" aria-hidden />
                Étape précédente
              </Button>
              <Button type="button" onClick={() => setEtape(3)} className="gap-1.5">
                Continuer vers le dispositif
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
              <CardTitle className="text-lg">Association du dispositif</CardTitle>
              <CardDescription>
                Votre dispositif a été créé automatiquement. Utilisez la clé API
                ci-dessous pour envoyer des mesures.
              </CardDescription>
            </CardHeader>
          </Card>

          <DeviceManagementPanel
            objetId={objet.id}
            appareil={objet.appareils?.[0]}
            onAppareilUpdate={handleAppareilUpdate}
          />

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
            <Button type="button" variant="outline" onClick={() => setEtape(2)}>
              <ArrowLeft className="size-4" aria-hidden />
              Retour aux paramètres
            </Button>
            <Button type="button" onClick={terminerConfiguration} className="gap-1.5">
              Terminer la configuration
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
