"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Building2, Eye, EyeOff, Loader2, Shield, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { COMPTES_TEST } from "@/lib/test-accounts";
import {
  AUTH_ACCENT_BG,
  AUTH_ACCENT_BORDER,
  AUTH_ACCENT_RING,
  AUTH_ACCENT_TEXT,
  AUTH_CARD,
  AUTH_CTA,
  AUTH_HOVER_BORDER,
  AUTH_LINK,
} from "@/lib/auth-ui";
import { cn } from "@/lib/utils";
import { useI18n } from "@/contexts/I18nProvider";
import type { IdentifiantsConnexion } from "@/types/auth";

interface FormErrors {
  email?: string;
  motDePasse?: string;
  global?: string;
}

export function LoginForm() {
  const router = useRouter();
  const { login, isLoading, clearError } = useAuth();
  const { t } = useI18n();
  const a = t.auth.login;

  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [afficherMotDePasse, setAfficherMotDePasse] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [testLoadingId, setTestLoadingId] = useState<string | null>(null);

  async function connecter(credentials: IdentifiantsConnexion) {
    clearError();
    setErrors({});

    const result = await login(credentials);

    if ("error" in result && result.error) {
      const payload = result.payload as { message?: string } | undefined;
      setErrors({
        global: payload?.message ?? a.invalidCredentials,
      });
      return false;
    }

    router.push("/dashboard");
    return true;
  }

  async function handleTestLogin(compteId: string) {
    const compte = COMPTES_TEST.find((c) => c.id === compteId);
    if (!compte) return;

    setTestLoadingId(compteId);
    setEmail(compte.credentials.email);
    setMotDePasse(compte.credentials.motDePasse);

    await connecter(compte.credentials);
    setTestLoadingId(null);
  }

  function valider(): boolean {
    const nouvellesErreurs: FormErrors = {};

    if (!email.trim()) {
      nouvellesErreurs.email = a.emailRequired;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nouvellesErreurs.email = a.emailInvalid;
    }

    if (!motDePasse) {
      nouvellesErreurs.motDePasse = a.passwordRequired;
    } else if (motDePasse.length < 6) {
      nouvellesErreurs.motDePasse = a.passwordMinLength;
    }

    setErrors(nouvellesErreurs);
    return Object.keys(nouvellesErreurs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!valider()) return;
    await connecter({ email: email.trim(), motDePasse });
  }

  return (
    <div className={cn(AUTH_CARD, "mx-auto")}>
      <div className="mb-6 space-y-1 text-center">
        <h2 className="text-xl font-bold text-[#061939] sm:text-2xl">{a.title}</h2>
        <p className="text-sm text-[#061939]/65">{a.subtitle}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {errors.global && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {errors.global}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">{a.email}</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder={a.emailPlaceholder}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            disabled={isLoading || !!testLoadingId}
          />
          {errors.email && (
            <p id="email-error" className="text-xs text-destructive">
              {errors.email}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="motDePasse">{a.password}</Label>
            <Link
              href="/reset-password"
              className={cn("text-xs underline-offset-4 hover:underline", AUTH_LINK)}
              tabIndex={0}
            >
              {a.forgotPassword}
            </Link>
          </div>
          <div className="relative">
            <Input
              id="motDePasse"
              type={afficherMotDePasse ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              aria-invalid={!!errors.motDePasse}
              aria-describedby={errors.motDePasse ? "motDePasse-error" : undefined}
              disabled={isLoading || !!testLoadingId}
              className="pr-9"
            />
            <button
              type="button"
              onClick={() => setAfficherMotDePasse((v) => !v)}
              className={cn(
                "absolute right-2.5 top-1/2 -translate-y-1/2 rounded text-[#061939]/50 hover:text-[#061939] focus-visible:outline-none focus-visible:ring-2",
                AUTH_ACCENT_RING
              )}
              aria-label={afficherMotDePasse ? a.hidePassword : a.showPassword}
              tabIndex={0}
            >
              {afficherMotDePasse ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
          {errors.motDePasse && (
            <p id="motDePasse-error" className="text-xs text-destructive">
              {errors.motDePasse}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading || !!testLoadingId}
          className={cn(AUTH_CTA, "mt-1")}
        >
          {isLoading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              {a.submitting}
            </>
          ) : (
            a.submit
          )}
        </button>
      </form>

      <div className="mt-8 space-y-4 border-t border-[#eaeaec] pt-6">
        <div className={cn("space-y-3 rounded-2xl border p-4", AUTH_ACCENT_BORDER, AUTH_ACCENT_BG)}>
          <div>
            <p className={cn("text-xs font-semibold", AUTH_ACCENT_TEXT)}>
              {a.testAccountsTitle}
            </p>
            <p className="mt-1 text-xs text-slate-600">{a.testAccountsDescription}</p>
          </div>

          <div className="space-y-2">
            {COMPTES_TEST.map((compte) => {
              const Icon =
                compte.id === "plateforme"
                  ? Building2
                  : compte.id === "superadmin"
                    ? Shield
                    : User;
              const enChargement = testLoadingId === compte.id;
              const testMeta = a.testAccounts[compte.id as keyof typeof a.testAccounts];

              return (
                <div
                  key={compte.id}
                  className="rounded-xl border border-slate-200 bg-white p-3"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-xl",
                        AUTH_ACCENT_BG,
                        AUTH_ACCENT_TEXT
                      )}
                    >
                      <Icon className="size-4" aria-hidden />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-neutral-900">{testMeta.label}</p>
                      <p className="text-xs text-slate-500">{testMeta.description}</p>
                      <p className="mt-1.5 break-all font-mono text-[11px] text-slate-500">
                        {compte.credentials.email}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500">
                        {compte.credentials.motDePasse}
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className={cn("mt-3 w-full border-[#d4d4d8]", AUTH_HOVER_BORDER)}
                    onClick={() => void handleTestLogin(compte.id)}
                    disabled={isLoading || !!testLoadingId}
                  >
                    {enChargement ? (
                      <>
                        <Loader2 className="size-3.5 animate-spin" />
                        {a.testLoginLoading}
                      </>
                    ) : (
                      a.testLoginAs(testMeta.label)
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>

        <p className="text-center text-sm text-slate-600">
          {a.noAccount}{" "}
          <Link
            href="/register"
            className={cn("font-semibold underline-offset-4 hover:underline", AUTH_LINK)}
          >
            {a.createAccount}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default LoginForm;
