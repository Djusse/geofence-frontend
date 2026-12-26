"use client";

/**
 * DeviceManagementPanel — appareil d'un objet.
 *
 * Un particulier a son propre écran (`PersonalDevicePanel`). Ici, la vue des opérateurs : état,
 * type d'appareil, et un bloc « Avancé » replié (clé API, URL de mesure, exemples d'intégration).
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
import { messageErreur } from "@/lib/device-manager-service";
import { MessageErreur } from "@/components/device-manager/shared";
import { PersonalDevicePanel } from "./PersonalDevicePanel";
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
}

export function DeviceManagementPanel({
  objetId,
  objetNom,
  parametres = [],
  appareil,
  seuilInactiviteMinutes = 60,
  onAppareilUpdate,
}: DeviceManagementPanelProps) {
  const d = useAppContent().devices;
  const { isOrgAdmin, isParticulier } = usePermissions();
  const showMobileSetupQr = !isOrgAdmin;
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
    current?.transmissionIntervalSeconds ?? INTERVAL_DEFAULT
  );
  const [erreur, setErreur] = useState<string | null>(null);
  const [isSavingMode, setIsSavingMode] = useState(false);

  const supports_qr_code = deviceSupportsQrCode(current?.typeAppareil);
  const device_profile = getDeviceProfile(current?.typeAppareil);

  function updateLocal(updated: Appareil) {
    setLocalAppareil(updated);
    onAppareilUpdate?.(updated);
  }

  async function handleRegenerate() {
    setIsRegenerating(true);
    setErreur(null);
    try {
      updateLocal(await objectsService.regenererCleApi(objetId));
    } catch (e) {
      setErreur(messageErreur(e, tr("La clé n'a pas été régénérée : l'ancienne reste valable. Réessayez.")));
    } finally {
      setIsRegenerating(false);
    }
  }

  // Applique le changement de mode ou d'intervalle via PATCH
  async function handleApplyModeChange() {
    if (!deviceMode) return;
    setIsSavingMode(true);
    setErreur(null);
    try {
      const updated = await objectsService.modifierAppareil(objetId, {
        typeAppareil: deviceMode === "hardware" ? "hardware_sensor" : "mobile_app",
        transmissionIntervalSeconds: deviceMode === "mobile" ? transmissionInterval : undefined,
      });
      updateLocal(updated);
      setAppliedMode(deviceMode); // synchronise le contenu affiché
    } catch (e) {
      setErreur(messageErreur(e, tr("Le changement n'a pas été enregistré. Réessayez.")));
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

  if (isParticulier) {
    return (
      <PersonalDevicePanel objetId={objetId} objetNom={objetNom} parametres={parametres} appareil={current}
        onUpdate={updateLocal} />
    );
  }

  return (
    <div className="space-y-4">
      {erreur && <MessageErreur>{erreur}</MessageErreur>}
      <InactiveDeviceAlert
        appareil={current}
        seuilMinutes={seuilInactiviteMinutes}
      />
      <DeviceStatus
        appareil={current}
        seuilInactiviteMinutes={seuilInactiviteMinutes}
      />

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

      {/* Contenu conditionnel basé sur appliedMode (synchronisé après PATCH) */}
      {appliedMode === "hardware" ? (
        <HardwareDeviceForm
          objetId={objetId}
          onSuccess={updateLocal}
        />
      ) : appliedMode === "mobile" ? (
        showMobileSetupQr ? (
          <MobileSetupQrCard
            objetId={objetId}
            objetNom={objetNom}
            cleApi={current.cleApi}
            parametres={parametres}
            typeAppareil={current.typeAppareil}
            transmissionIntervalSeconds={current.transmissionIntervalSeconds}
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
            transmissionIntervalSeconds={current.transmissionIntervalSeconds}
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
    </div>
  );
}

export default DeviceManagementPanel;
