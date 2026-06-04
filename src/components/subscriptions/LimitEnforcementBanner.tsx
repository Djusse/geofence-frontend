"use client";

/**
 * LimitEnforcementBanner — shown when user hits subscription limits.
 * Requirements: 8.8, 16.6
 */

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import type { ResultatVerificationLimite } from "@/lib/subscription-limits";

export interface LimitEnforcementBannerProps {
  resultat: ResultatVerificationLimite;
}

export function LimitEnforcementBanner({ resultat }: LimitEnforcementBannerProps) {
  const { isParticulier } = useAuth();

  if (resultat.autorise) return null;

  return (
    <Alert variant="destructive">
      <AlertTriangle className="size-4" aria-hidden />
      <AlertTitle>Limite d&apos;abonnement atteinte</AlertTitle>
      <AlertDescription className="flex flex-col sm:flex-row sm:items-center gap-3 mt-1">
        <span>{resultat.message}</span>
        <Link
          href="/abonnement"
          className={cn(
            "inline-flex h-8 shrink-0 items-center justify-center border px-3 text-sm font-medium",
            isParticulier
              ? "rounded-full border-[#157a62]/30 bg-[#157a62] text-white hover:bg-[#126b56]"
              : "rounded-lg bg-background hover:bg-muted"
          )}
        >
          Voir les plans
        </Link>
      </AlertDescription>
    </Alert>
  );
}

export default LimitEnforcementBanner;
