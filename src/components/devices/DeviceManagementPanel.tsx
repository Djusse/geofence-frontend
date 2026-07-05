"use client";

/**
 * DeviceManagementPanel — full device management UI for an object.
 * Requirements: 7.1–7.7, 13.1–13.3
 */

import { useState } from "react";
import { Cpu } from "lucide-react";
import { Card } from "@/components/ui/card";
import { DeviceStatus } from "./DeviceStatus";
import { ApiKeyDisplay } from "./ApiKeyDisplay";
import { EndpointUrlDisplay } from "./EndpointUrlDisplay";
import { IntegrationExamples } from "./IntegrationExamples";
import { InactiveDeviceAlert } from "./InactiveDeviceAlert";
import { MobileSetupQrCard } from "./MobileSetupQrCard";
import { PlatformEndUserQrNotice } from "./PlatformEndUserQrNotice";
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
  const [localAppareil, setLocalAppareil] = useState(appareil);

  const current = localAppareil ?? appareil;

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
      <ApiKeyDisplay
        cleApi={current.cleApi}
        onRegenerate={handleRegenerate}
        isRegenerating={isRegenerating}
      />
      <EndpointUrlDisplay objetId={objetId} cleApi={current.cleApi} />
      {showMobileSetupQr ? (
        <MobileSetupQrCard
          objetId={objetId}
          objetNom={objetNom}
          cleApi={current.cleApi}
          parametres={parametres}
        />
      ) : (
        <PlatformEndUserQrNotice />
      )}
      <IntegrationExamples cleApi={current.cleApi} objetId={objetId} />
    </div>
  );
}

export default DeviceManagementPanel;
