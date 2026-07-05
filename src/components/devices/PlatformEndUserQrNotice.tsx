"use client";

/**
 * Remplace MobileSetupQrCard pour l'admin plateforme (P0 plan-qr-plateforme).
 * Le QR mobile est destiné à l'utilisateur final via l'app de la plateforme, pas à l'admin.
 */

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

export function PlatformEndUserQrNotice() {
  const m = useAppContent().devices.mobileQr;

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
