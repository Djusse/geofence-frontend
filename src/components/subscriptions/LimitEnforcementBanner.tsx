"use client";

/**
 * LimitEnforcementBanner — shown when user hits subscription limits.
 * Requirements: 8.8, 16.6
 */

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { ResultatVerificationLimite } from "@/lib/subscription-limits";

export interface LimitEnforcementBannerProps {
  resultat: ResultatVerificationLimite;
}

export function LimitEnforcementBanner({ resultat }: LimitEnforcementBannerProps) {
  if (resultat.autorise) return null;

  return (
    <Alert variant="destructive">
      <AlertTriangle className="size-4" aria-hidden />
      <AlertTitle>Limite d&apos;abonnement atteinte</AlertTitle>
      <AlertDescription className="flex flex-col sm:flex-row sm:items-center gap-3 mt-1">
        <span>{resultat.message}</span>
        <Link
          href="/abonnement"
          className="inline-flex h-8 shrink-0 items-center justify-center rounded-lg border bg-background px-3 text-sm font-medium hover:bg-muted"
        >
          Voir les plans
        </Link>
      </AlertDescription>
    </Alert>
  );
}

export default LimitEnforcementBanner;
