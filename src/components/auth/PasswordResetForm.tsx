"use client";

import { tr } from "@/i18n/tr";
import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AUTH_ACCENT_BG, AUTH_ACCENT_TEXT, AUTH_CARD, AUTH_CTA, AUTH_LINK } from "@/lib/auth-ui";
import { cn } from "@/lib/utils";
import { useI18n } from "@/contexts/I18nProvider";

interface FormErrors {
  email?: string;
  password?: string;
  confirmPassword?: string;
  global?: string;
}

export function PasswordResetForm() {
  const { t } = useI18n();
  const a = t.auth.resetPassword;
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [email, setEmail] = useState("");
  const [nouveauMotDePasse, setNouveauMotDePasse] = useState("");
  const [confirmationMotDePasse, setConfirmationMotDePasse] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [envoye, setEnvoye] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  // Si un token est présent, on affiche le formulaire de changement de mot de passe
  const hasToken = !!token;

  function validerEmail(): boolean {
    const nouvellesErreurs: FormErrors = {};

    if (!email.trim()) {
      nouvellesErreurs.email = a.emailRequired;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nouvellesErreurs.email = a.emailInvalid;
    }

    setErrors(nouvellesErreurs);
    return Object.keys(nouvellesErreurs).length === 0;
  }

  function validerMotsDePasse(): boolean {
    const nouvellesErreurs: FormErrors = {};

    if (!nouveauMotDePasse.trim()) {
      nouvellesErreurs.password = tr("Le mot de passe est requis");
    } else if (nouveauMotDePasse.length < 8) {
      nouvellesErreurs.password = tr("Le mot de passe doit contenir au moins 8 caractères");
    }

    if (nouveauMotDePasse !== confirmationMotDePasse) {
      nouvellesErreurs.confirmPassword = tr("Les mots de passe ne correspondent pas");
    }

    setErrors(nouvellesErreurs);
    return Object.keys(nouvellesErreurs).length === 0;
  }

  async function handleSubmitEmail(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});

    if (!validerEmail()) return;

    setIsLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/v1"}/auth/mot-de-passe-oublie`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || a.globalError);
      }

      setEnvoye(true);
    } catch (error) {
      console.error("Erreur lors de la demande de réinitialisation:", error);
      setErrors({ 
        global: error instanceof Error ? error.message : a.globalError 
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmitNewPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});

    if (!validerMotsDePasse()) return;

    setIsLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/v1"}/auth/reinitialiser-mot-de-passe`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          token,
          nouveauMotDePasse,
          confirmationMotDePasse 
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.details || errorData.message || tr("Erreur lors de la réinitialisation"));
      }

      setResetSuccess(true);
      // Rediriger vers login après 2 secondes
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (error) {
      console.error("Erreur lors de la réinitialisation:", error);
      setErrors({ 
        global: error instanceof Error ? error.message : tr("Une erreur est survenue") 
      });
    } finally {
      setIsLoading(false);
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Si réinitialisation réussie
  // ─────────────────────────────────────────────────────────────────────────
  if (resetSuccess) {
    return (
      <Card className={cn(AUTH_CARD, "border-0 shadow-none p-0")}>
        <CardHeader className="text-center px-0">
          <div
            className={cn(
              "mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full",
              AUTH_ACCENT_BG,
              AUTH_ACCENT_TEXT
            )}
          >
            <CheckCircle2 className="size-6" />
          </div>
          <CardTitle className="text-xl">{tr("Mot de passe réinitialisé")}</CardTitle>
          <CardDescription>{tr("Votre mot de passe a été modifié avec succès. Redirection vers la connexion...")}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Si email envoyé
  // ─────────────────────────────────────────────────────────────────────────
  if (envoye) {
    return (
      <Card className={cn(AUTH_CARD, "border-0 shadow-none p-0")}>
        <CardHeader className="text-center px-0">
          <div
            className={cn(
              "mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full",
              AUTH_ACCENT_BG,
              AUTH_ACCENT_TEXT
            )}
          >
            <CheckCircle2 className="size-6" />
          </div>
          <CardTitle className="text-xl">{a.sentTitle}</CardTitle>
          <CardDescription>{a.sentDescription(email)}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center">{a.sentSpamHint}</p>
        </CardContent>
        <CardFooter className="flex-col gap-3 px-0">
          <Separator />
          <Link href="/login" className={cn("text-sm font-medium underline-offset-4 hover:underline", AUTH_LINK)}>
            {a.backToLogin}
          </Link>
        </CardFooter>
      </Card>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Si token présent → formulaire de nouveau mot de passe
  // ─────────────────────────────────────────────────────────────────────────
  if (hasToken) {
    return (
      <Card className={cn(AUTH_CARD, "border-0 shadow-none p-0")}>
        <CardHeader className="text-center px-0">
          <CardTitle className="text-xl text-[#061939]">{tr("Nouveau mot de passe")}</CardTitle>
          <CardDescription>{tr("Choisissez un nouveau mot de passe pour votre compte.")}</CardDescription>
        </CardHeader>

        <CardContent className="px-0">
          <form onSubmit={handleSubmitNewPassword} noValidate className="flex flex-col gap-4">
            {errors.global && (
              <div
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {errors.global}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="nouveau-mot-de-passe">{tr("Nouveau mot de passe")}</Label>
              <div className="relative">
                <Input
                  id="nouveau-mot-de-passe"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  value={nouveauMotDePasse}
                  onChange={(e) => setNouveauMotDePasse(e.target.value)}
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  disabled={isLoading}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1"
                  aria-label={showPassword ? tr("Masquer le mot de passe") : tr("Afficher le mot de passe")}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {errors.password && (
                <p id="password-error" className="text-xs text-destructive">
                  {errors.password}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="confirmation-mot-de-passe">{tr("Confirmer le mot de passe")}</Label>
              <div className="relative">
                <Input
                  id="confirmation-mot-de-passe"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  value={confirmationMotDePasse}
                  onChange={(e) => setConfirmationMotDePasse(e.target.value)}
                  aria-invalid={!!errors.confirmPassword}
                  aria-describedby={errors.confirmPassword ? "confirm-password-error" : undefined}
                  disabled={isLoading}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1"
                  aria-label={showConfirmPassword ? tr("Masquer le mot de passe") : tr("Afficher le mot de passe")}
                >
                  {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p id="confirm-password-error" className="text-xs text-destructive">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <button type="submit" disabled={isLoading} className={cn(AUTH_CTA, "mt-1")}>
              {isLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {tr("Réinitialisation...")}
                </>
              ) : (
                tr("Réinitialiser le mot de passe")
              )}
            </button>
          </form>
        </CardContent>

        <CardFooter className="flex-col gap-3 px-0">
          <Separator />
          <Link href="/login" className={cn("text-sm font-medium underline-offset-4 hover:underline", AUTH_LINK)}>
            {a.backToLogin}
          </Link>
        </CardFooter>
      </Card>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Sinon → formulaire de demande par email
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <Card className={cn(AUTH_CARD, "border-0 shadow-none p-0")}>
      <CardHeader className="text-center px-0">
        <CardTitle className="text-xl text-[#061939]">{a.title}</CardTitle>
        <CardDescription>{a.description}</CardDescription>
      </CardHeader>

      <CardContent className="px-0">
        <form onSubmit={handleSubmitEmail} noValidate className="flex flex-col gap-4">
          {errors.global && (
            <div
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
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
              disabled={isLoading}
            />
            {errors.email && (
              <p id="email-error" className="text-xs text-destructive">
                {errors.email}
              </p>
            )}
          </div>

          <button type="submit" disabled={isLoading} className={cn(AUTH_CTA, "mt-1")}>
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
      </CardContent>

      <CardFooter className="flex-col gap-3 px-0">
        <Separator />
        <Link href="/login" className={cn("text-sm font-medium underline-offset-4 hover:underline", AUTH_LINK)}>
          {a.backToLogin}
        </Link>
      </CardFooter>
    </Card>
  );
}

export default PasswordResetForm;
