"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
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
import authService from "@/lib/auth-service";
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
  const [emailNonVerifie, setEmailNonVerifie] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  async function connecter(credentials: IdentifiantsConnexion) {
    clearError();
    setErrors({});
    setEmailNonVerifie(false);
    setResendMessage(null);

    const result = await login(credentials);

    if ("error" in result && result.error) {
      const payload = result.payload as { message?: string; code?: string } | undefined;
      const message = payload?.message ?? "";

      // Détection email non vérifié — message backend : "Email non vérifié."
      if (
        message.toLowerCase().includes("email non vérifié") ||
        message.toLowerCase().includes("not verified") ||
        message.toLowerCase().includes("inactive")
      ) {
        setEmailNonVerifie(true);
        setErrors({ global: a.emailNotVerified });
      } else {
        setErrors({ global: message || a.invalidCredentials });
      }
      return false;
    }

    router.push("/dashboard");
    return true;
  }

  async function handleResendVerification() {
    if (!email.trim()) return;
    setIsResending(true);
    setResendMessage(null);
    try {
      await authService.resendVerificationEmail({ email: email.trim() });
      setResendMessage(a.resendVerificationSuccess);
    } catch {
      setResendMessage(a.resendVerificationError);
    } finally {
      setIsResending(false);
    }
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
            className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive space-y-2"
          >
            <p>{errors.global}</p>

            {/* Bouton renvoi email si email non vérifié */}
            {emailNonVerifie && (
              <button
                type="button"
                onClick={() => void handleResendVerification()}
                disabled={isResending || !email.trim()}
                className={cn(
                  "inline-flex items-center gap-1.5 text-xs font-medium underline underline-offset-2 hover:no-underline disabled:opacity-50",
                  AUTH_LINK
                )}
              >
                {isResending ? (
                  <>
                    <Loader2 className="size-3 animate-spin" aria-hidden />
                    {a.resendVerificationSending}
                  </>
                ) : (
                  <>
                    <Mail className="size-3" aria-hidden />
                    {a.resendVerification}
                  </>
                )}
              </button>
            )}
          </div>
        )}

        {/* Message succès renvoi */}
        {resendMessage && (
          <div
            role="status"
            className="rounded-xl border border-green-500/30 bg-green-500/10 px-3 py-2 text-sm text-green-700 dark:text-green-400"
          >
            {resendMessage}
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
            disabled={isLoading}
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
              disabled={isLoading}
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
          disabled={isLoading}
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

      <div className="mt-6 border-t border-[#eaeaec] pt-6">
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
