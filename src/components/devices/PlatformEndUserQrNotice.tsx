"use client";

/**
 * Remplace MobileSetupQrCard pour l'admin plateforme (P0 plan-qr-plateforme).
 * Le QR mobile est destiné à l'utilisateur final via l'app de la plateforme, pas à l'admin.
 */

import { tr } from "@/i18n/tr";
import Link from "next/link";
import { Info, Smartphone } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAppContent } from "@/hooks/useAppContent";
import { getDeviceProfile } from "@/lib/device-profiles";
import type { DeviceKind } from "@/types/objects";

export interface PlatformEndUserQrNoticeProps {
  /** Type du dispositif rattaché à l'objet, pour adapter la consigne support. */
  typeAppareil?: DeviceKind;
}

export function PlatformEndUserQrNotice({
  typeAppareil,
}: PlatformEndUserQrNoticeProps) {
  const m = useAppContent().devices.mobileQr;
  const profile = getDeviceProfile(typeAppareil);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Smartphone className="size-4 text-muted-foreground" aria-hidden />
          <CardTitle className="text-sm">{m.platformAdminNoticeTitle}</CardTitle>
        </div>
        <CardDescription className="text-xs">{m.platformAdminNoticeSubtitle}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Alert>
          <Info className="size-4" aria-hidden />
          <AlertTitle className="text-xs font-medium">{m.platformAdminNoticeAlertTitle}</AlertTitle>
          <AlertDescription className="text-xs space-y-2">
            <p>{m.platformAdminNoticeDescription}</p>
            <p>{m.platformAdminNoticePhaseHint}</p>
          </AlertDescription>
        </Alert>

        {/* Décision A5/A8 : rappel du profil réel, utile à l'assistance. */}
        <div className="rounded-md border bg-muted/20 px-3 py-2">
          <p className="text-xs font-medium">{profile.label}</p>
          <p className="text-[11px] text-muted-foreground">{profile.description}</p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {profile.pairingMethod === "qr_code"
              ? tr("Appairage : QR code à faire scanner par l'utilisateur final.")
              : tr("Appairage : provisioning physique (numéro de série), aucun QR code.")}
          </p>
        </div>

        <p className="text-[11px] text-muted-foreground">
          {m.platformAdminNoticeSupportHint}
        </p>
        <Link
          href="/documentation-api"
          target="_blank"
          className="inline-flex text-xs font-medium text-primary hover:underline"
        >
          {m.platformAdminNoticeDocLink}
        </Link>
      </CardContent>
    </Card>
  );
}

export default PlatformEndUserQrNotice;
