"use client";

/**
 * SuperAdmin magic-link landing page.
 *
 * Reads the `?token=` query parameter, exchanges it for a JWT session via the
 * backend, stores the token and redirects to the dashboard.
 *
 * This page is intentionally outside the protected route groups so it is
 * accessible without a prior JWT.
 */

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, ShieldAlert, ShieldCheck } from "lucide-react";
import authService, { tokenStorage } from "@/lib/auth-service";

type Status = "validating" | "success" | "error";

export default function AdminAccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<Status>("validating");
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    const token = searchParams.get("token");
    let cancelled = false;

    async function validate() {
      if (!token) {
        if (!cancelled) {
          setErrorMessage("Lien invalide : param\u00e8tre token manquant.");
          setStatus("error");
        }
        return;
      }

      try {
        const reponse = await authService.validerLienAdmin(token);
        if (cancelled) return;
        tokenStorage.set(reponse.token);
        setStatus("success");
        setTimeout(() => {
          router.replace("/dashboard");
        }, 800);
      } catch (err: unknown) {
        if (cancelled) return;
        const message =
          err && typeof err === "object" && "message" in err
            ? String((err as { message: unknown }).message)
            : "Lien invalide ou expir\u00e9.";
        setErrorMessage(message);
        setStatus("error");
      }
    }

    void validate();
    return () => {
      cancelled = true;
    };
  }, [searchParams, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4 text-center max-w-sm px-4">
        {status === "validating" && (
          <>
            <Loader2 className="size-10 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Vérification en cours…
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <ShieldCheck className="size-10 text-[#f35704]" />
            <p className="text-sm font-medium">Accès autorisé. Redirection…</p>
          </>
        )}

        {status === "error" && (
          <>
            <ShieldAlert className="size-10 text-destructive" />
            <p className="text-base font-semibold">Accès refusé</p>
            <p className="text-sm text-muted-foreground">{errorMessage}</p>
            <p className="text-xs text-muted-foreground mt-2">
              En mode permanent, le lien n&apos;est pas révoqué automatiquement. Vérifiez que le backend
              tourne sur le port 8080 et que l&apos;URL est copiée en entier.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
