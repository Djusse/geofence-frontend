"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { KeyRound } from "lucide-react";
import { useAppContent } from "@/hooks/useAppContent";
import adminSettingsService from "@/lib/admin-settings-service";

/** Rappel affiché tant que le superAdmin garde le mot de passe d'installation. */
export function DefaultPasswordNotice() {
  const c = useAppContent().dashboard.superadminActivity.defaultPassword;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let cancelled = false;
    adminSettingsService
      .motDePasseParDefaut()
      .then((value) => {
        if (!cancelled) setVisible(value);
      })
      // Simple rappel : un échec ne doit pas gêner le tableau de bord.
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  if (!visible) return null;

  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-[#f35704]/50 bg-background p-4">
      <KeyRound className="size-5 shrink-0 text-[#f35704]" aria-hidden />
      <p className="min-w-0 flex-1 text-sm">{c.message}</p>
      <Link href="/profil" className="text-sm font-semibold underline underline-offset-4">
        {c.action}
      </Link>
    </div>
  );
}
