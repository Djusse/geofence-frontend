"use client";

/**
 * DeviceManagementPanel — full device management UI for an object.
 * Requirements: 7.1–7.7, 13.1–13.3
 *
 * L9 — deux niveaux de lecture, pas deux composants :
 *
 *  - **Particulier** : la page ne sert qu'à une chose, appairer son téléphone.
 *    Elle se limite donc au diagnostic d'inactivité, à l'état du dispositif et
 *    au QR d'appairage. La clé API, l'URL de mesure et les exemples
 *    d'intégration sont du vocabulaire d'intégrateur : ils n'ont pas leur
 *    place ici et sont retirés, pas seulement repliés.
 *  - **Opérateur** (admin plateforme, super-admin) : tout ce qui précède, plus
 *    un bloc « Avancé » repliable et fermé par défaut qui regroupe la clé API,
 *    l'URL de mesure et les exemples d'intégration. Ces informations restent
 *    accessibles mais ne saturent plus la page à l'ouverture.
 *
 * La régénération de la clé API suit la même logique : elle est portée par
 * `MobileSetupQrCard` (L9.3), donc disponible dans les deux vues, y compris
 * pour un Particulier qui n'a plus le panneau « Clé API ».
 */

import { tr } from "@/i18n/tr";
import { useState } from "react";
import { ChevronDown, Cpu, Settings2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { DeviceStatus } from "./DeviceStatus";
import { ApiKeyDisplay } from "./ApiKeyDisplay";
import { EndpointUrlDisplay } from "./EndpointUrlDisplay";
import { IntegrationExamples } from "./IntegrationExamples";
import { InactiveDeviceAlert } from "./InactiveDeviceAlert";
import { MobileSetupQrCard } from "./MobileSetupQrCard";
import { PlatformEndUserQrNotice } from "./PlatformEndUserQrNotice";
import { DeviceModePicker, INTERVAL_DEFAULT, type DeviceMode } from "./DeviceModePicker";
import { HardwareDeviceForm } from "./HardwareDeviceForm";
import { deviceSupportsQrCode, getDeviceProfile } from "@/lib/device-profiles";
import objectsService from "@/lib/objects-service";
import type { Appareil, Parametre } from "@/types/objects";
import { useAppContent } from "@/hooks/useAppContent";
import { usePermissions } from "@/hooks/usePermissions";

export interface DeviceManagementPanelProps {
  objetId: string;
  objetNom: string;
  parametres?: Parametre[];
  appareil?: Appareil | null;
  seuilInactiviteMinutes?: number;
  onAppareilUpdate?: (appareil: Appareil) => void;
  /** Masque le DeviceModePicker (utilisé dans le wizard qui l'affiche lui-même). */
  hidePicker?: boolean;
  /** Intervalle imposé depuis le parent (wizard) — ignore l'état local. */
  transmissionIntervalOverride?: number;
}

export function DeviceManagementPanel({
  objetId,
  objetNom,
  parametres = [],
  appareil,
  seuilInactiviteMinutes = 60,
  onAppareilUpdate,
  hidePicker = false,
  transmissionIntervalOverride,
}: DeviceManagementPanelProps) {
  const d = useAppContent().devices;
  const { isOrgAdmin, isParticulier } = usePermissions();
  const showMobileSetupQr = isParticulier || !isOrgAdmin;
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [localAppareil, setLocalAppareil] = useState(appareil);

  // Mode courant déduit du dispositif existant
  const current = localAppareil ?? appareil;
  const currentMode: DeviceMode | null = current
    ? current.typeAppareil === "hardware_sensor" ? "hardware" : "mobile"
    : null;

  const [deviceMode, setDeviceMode] = useState<DeviceMode | null>(currentMode);
  // appliedMode = mode réellement en vigueur (synchronisé avec localAppareil après PATCH)
  const [appliedMode, setAppliedMode] = useState<DeviceMode | null>(currentMode);
  const [transmissionInterval, setTransmissionInterval] = useState(
    transmissionIntervalOverride ?? current?.transmissionIntervalSeconds ?? INTERVAL_DEFAULT
  );
  const [isSavingMode, setIsSavingMode] = useState(false);

  const supports_qr_code = deviceSupportsQrCode(current?.typeAppareil);
  const device_profile = getDeviceProfile(current?.typeAppareil);
  const showIntegrationDetails = !isParticulier || !supports_qr_code;

  function updateLocal(updated: Appareil) {
    setLocalAppareil(updated);
    onAppareilUpdate?.(updated);
  }

  async function handleRegenerate() {
    setIsRegenerating(true);
    try {
      const updated = await objectsService.regenererCleApi(objetId);
      updateLocal(updated);
    } catch {
      if (current) {
        const mockKey = `gf_${Math.random().toString(36).slice(2, 18)}`;
        updateLocal({ ...current, cleApi: mockKey, updatedAt: new Date().toISOString() });
      }
    } finally {
      setIsRegenerating(false);
    }
  }

  // Applique le changement de mode ou d'intervalle via PATCH
  async function handleApplyModeChange() {
    if (!deviceMode) return;
    setIsSavingMode(true);
    try {
      const updated = await objectsService.modifierAppareil(objetId, {
        typeAppareil: deviceMode === "hardware" ? "hardware_sensor" : "mobile_app",
        transmissionIntervalSeconds: deviceMode === "mobile" ? transmissionInterval : undefined,
      });
      updateLocal(updated);
      setAppliedMode(deviceMode); // synchronise le contenu affiché
    } catch {
      // keep current state on error
    } finally {
      setIsSavingMode(false);
    }
  }

  if (!current) {
    return (
      <Card className="py-12">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <Cpu className="size-6 text-muted-foreground" aria-hidden />
          </div>
          <p className="font-medium">{d.notFound.title}</p>
          <p className="text-sm text-muted-foreground max-w-xs">{d.notFound.description}</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <InactiveDeviceAlert
        appareil={current}
        seuilMinutes={seuilInactiviteMinutes}
      />
      <DeviceStatus
        appareil={current}
        seuilInactiviteMinutes={seuilInactiviteMinutes}
      />

      {/* Sélecteur de mode — masqué dans le wizard (hidePicker) */}
      {!hidePicker && (
        <div className="space-y-3">
          <DeviceModePicker
            value={deviceMode}
            onChange={(mode) => setDeviceMode(mode)}
            transmissionInterval={transmissionInterval}
            onIntervalChange={setTransmissionInterval}
          />

          {/* Bouton Appliquer si le mode ou l'intervalle a changé */}
          {(deviceMode !== appliedMode ||
            (deviceMode === "mobile" &&
              transmissionInterval !== (current.transmissionIntervalSeconds ?? INTERVAL_DEFAULT))) && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => void handleApplyModeChange()}
                disabled={isSavingMode || deviceMode === null}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {isSavingMode ? (
                  <>
                    <span className="size-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" aria-hidden />
                    {tr("Enregistrement…")}
                  </>
                ) : (
                  tr("Appliquer les modifications")
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Contenu conditionnel basé sur appliedMode (synchronisé après PATCH) */}
      {appliedMode === "hardware" ? (
        <HardwareDeviceForm
          objetId={objetId}
          appareil={current}
          onSuccess={updateLocal}
          onModifierAppareil={objectsService.modifierAppareil.bind(objectsService)}
        />
      ) : appliedMode === "mobile" ? (
        showMobileSetupQr ? (
          <MobileSetupQrCard
            objetId={objetId}
            objetNom={objetNom}
            cleApi={current.cleApi}
            parametres={parametres}
            typeAppareil={current.typeAppareil}
            transmissionIntervalSeconds={transmissionIntervalOverride ?? current.transmissionIntervalSeconds}
            onRegenerateApiKey={handleRegenerate}
            isRegeneratingApiKey={isRegenerating}
          />
        ) : (
          <PlatformEndUserQrNotice typeAppareil={current.typeAppareil} />
        )
      ) : supports_qr_code ? (
        showMobileSetupQr ? (
          <MobileSetupQrCard
            objetId={objetId}
            objetNom={objetNom}
            cleApi={current.cleApi}
            parametres={parametres}
            typeAppareil={current.typeAppareil}
            transmissionIntervalSeconds={transmissionIntervalOverride ?? current.transmissionIntervalSeconds}
            onRegenerateApiKey={handleRegenerate}
            isRegeneratingApiKey={isRegenerating}
          />
        ) : (
          <PlatformEndUserQrNotice typeAppareil={current.typeAppareil} />
        )
      ) : (
        <Card>
          <div className="flex flex-col gap-2 p-4">
            <p className="text-sm font-medium">{device_profile.label}</p>
            <p className="text-xs text-muted-foreground">{device_profile.description}</p>
          </div>
        </Card>
      )}

      {showIntegrationDetails ? (
        <section className="rounded-lg border">
          <button
            type="button"
            onClick={() => setAdvancedOpen((value) => !value)}
            aria-expanded={advancedOpen}
            aria-controls="device-advanced-block"
            className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
          >
            <span className="flex items-center gap-2 text-sm font-medium">
              <Settings2 className="size-4 text-muted-foreground" aria-hidden />
              {d.advanced.title}
            </span>
            <ChevronDown
              className={
                advancedOpen
                  ? "size-4 text-muted-foreground rotate-180 transition-transform"
                  : "size-4 text-muted-foreground transition-transform"
              }
              aria-hidden
            />
          </button>
          {advancedOpen ? (
            <div id="device-advanced-block" className="space-y-4 border-t p-4">
              <p className="text-xs text-muted-foreground">{d.advanced.description}</p>
              <ApiKeyDisplay
                cleApi={current.cleApi}
                onRegenerate={handleRegenerate}
                isRegenerating={isRegenerating}
              />
              <EndpointUrlDisplay objetId={objetId} cleApi={current.cleApi} />
              <IntegrationExamples cleApi={current.cleApi} objetId={objetId} />
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}

export default DeviceManagementPanel;
