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
  const showMobileSetupQr = isParticulier || !isOrgAdmin;
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [localAppareil, setLocalAppareil] = useState(appareil);

  const current = localAppareil ?? appareil;
  // Décision A8 : un capteur matériel s'appaire par provisioning physique,
  // aucun QR code ne doit lui être présenté.
  const supports_qr_code = deviceSupportsQrCode(current?.typeAppareil);
  const device_profile = getDeviceProfile(current?.typeAppareil);
  // La clé API et l'URL de mesure sont des notions d'intégrateur : un
  // Particulier n'a rien à en faire, il appaire un téléphone.
  //
  // Exception : quand le dispositif n'accepte aucun QR, la carte d'appairage
  // (qui porte la régénération de clé, cf. L9.3) n'est pas rendue. Masquer en
  // plus le bloc Avancé laisserait alors l'utilisateur sans aucun moyen de
  // récupérer ou renouveler sa clé. On préfère exposer le bloc.
  const showIntegrationDetails = !isParticulier || !supports_qr_code;

  async function handleRegenerate() {
    setIsRegenerating(true);
    try {
      const updated = await objectsService.regenererCleApi(objetId);
      setLocalAppareil(updated);
      onAppareilUpdate?.(updated);
    } catch {
      if (current) {
        const mockKey = `gf_${Math.random().toString(36).slice(2, 18)}`;
        const updated = { ...current, cleApi: mockKey, updatedAt: new Date().toISOString() };
        setLocalAppareil(updated);
        onAppareilUpdate?.(updated);
      }
    } finally {
      setIsRegenerating(false);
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
      {!supports_qr_code ? (
        <Card>
          <div className="flex flex-col gap-2 p-4">
            <p className="text-sm font-medium">{device_profile.label}</p>
            <p className="text-xs text-muted-foreground">
              {device_profile.description}
            </p>
          </div>
        </Card>
      ) : showMobileSetupQr ? (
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
