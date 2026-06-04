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
import { AUTH_CARD } from "@/lib/auth-ui";
import { cn } from "@/lib/utils";
import type { IdentifiantsConnexion } from "@/types/auth";

interface FormErrors {
  email?: string;
  motDePasse?: string;
  global?: string;
}

export function LoginForm() {
  const router = useRouter();
  const { login, isLoading, clearError } = useAuth();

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
        global:
          payload?.message ??
          "Identifiants incorrects. Veuillez réessayer.",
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
      nouvellesErreurs.email = "L'adresse e-mail est requise.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nouvellesErreurs.email = "Veuillez saisir une adresse e-mail valide.";
    }

    if (!motDePasse) {
      nouvellesErreurs.motDePasse = "Le mot de passe est requis.";
    } else if (motDePasse.length < 6) {
      nouvellesErreurs.motDePasse =
        "Le mot de passe doit contenir au moins 6 caractères.";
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
        <h2 className="text-xl font-bold text-neutral-900 sm:text-2xl">Connexion</h2>
        <p className="text-sm text-slate-600">Accédez à votre espace de surveillance</p>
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
          <Label htmlFor="email">Adresse e-mail</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="vous@exemple.com"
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
            <Label htmlFor="motDePasse">Mot de passe</Label>
            <Link
              href="/reset-password"
              className="text-xs text-[#157a62] underline-offset-4 hover:underline"
              tabIndex={0}
            >
              Mot de passe oublié ?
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
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded text-slate-500 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1fa882]/40"
              aria-label={
                afficherMotDePasse
                  ? "Masquer le mot de passe"
                  : "Afficher le mot de passe"
              }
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
          className={cn(
            "mt-1 w-full rounded-full p-[1.5px] bg-gradient-to-tr from-[#2fd5aa] via-[#fbbf24] to-[#f43f5e] shadow-[0_0_15px_rgba(47,213,170,0.15)] transition-all hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100"
          )}
        >
          <span className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0d111d] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#161a27]">
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Connexion en cours…
              </>
            ) : (
              "Se connecter"
            )}
          </span>
        </button>
      </form>

      <div className="mt-8 space-y-4 border-t border-slate-100 pt-6">
        <div className="space-y-3 rounded-2xl border border-[#1fa882]/20 bg-[#1fa882]/5 p-4">
          <div>
            <p className="text-xs font-semibold text-[#157a62]">
              Comptes de test (sans backend)
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Utilisez ces identifiants pour explorer les interfaces particulier,
              plateforme et super admin.
            </p>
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

              return (
                <div
                  key={compte.id}
                  className="rounded-xl border border-slate-200 bg-white p-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#1fa882]/10 text-[#157a62]">
                      <Icon className="size-4" aria-hidden />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-neutral-900">{compte.label}</p>
                      <p className="text-xs text-slate-500">{compte.description}</p>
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
                    className="mt-3 w-full border-slate-300 hover:border-[#1fa882]/40 hover:bg-[#1fa882]/5"
                    onClick={() => void handleTestLogin(compte.id)}
                    disabled={isLoading || !!testLoadingId}
                  >
                    {enChargement ? (
                      <>
                        <Loader2 className="size-3.5 animate-spin" />
                        Connexion…
                      </>
                    ) : (
                      `Se connecter en ${compte.label.toLowerCase()}`
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>

        <p className="text-center text-sm text-slate-600">
          Pas encore de compte ?{" "}
          <Link
            href="/register"
            className="font-semibold text-[#157a62] underline-offset-4 hover:underline"
          >
            Créer un compte
          </Link>
        </p>
      </div>
    </div>
  );
}

export default LoginForm;
