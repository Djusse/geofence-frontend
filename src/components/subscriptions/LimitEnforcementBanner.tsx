"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useAuth } from "@/hooks/useAuth";
import { useAppContent } from "@/hooks/useAppContent";
import { cn } from "@/lib/utils";
import type { ResultatVerificationLimite } from "@/lib/subscription-limits";

export interface LimitEnforcementBannerProps {
  resultat: ResultatVerificationLimite;
}

export function LimitEnforcementBanner({ resultat }: LimitEnforcementBannerProps) {
  const app = useAppContent();
  const { isParticulier } = useAuth();

  if (resultat.autorise) return null;

  return (
    <Alert variant="destructive">
      <AlertTriangle className="size-4" aria-hidden />
      <AlertTitle>{app.subscription.banner.limitReached}</AlertTitle>
      <AlertDescription className="flex flex-col sm:flex-row sm:items-center gap-3 mt-1">
        <span>{resultat.message}</span>
        <Link
          href="/abonnement"
          className={cn(
            "inline-flex h-8 shrink-0 items-center justify-center border px-3 text-sm font-medium",
            isParticulier
              ? "rounded-full border border-[#f35704] bg-[#061939] text-white hover:bg-[#0a2854]"
              : "rounded-lg bg-background hover:bg-muted"
          )}
        >
          {app.subscription.banner.viewPlans}
        </Link>
      </AlertDescription>
    </Alert>
  );
}

export default LimitEnforcementBanner;
