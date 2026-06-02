"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Building2, Eye, EyeOff, Loader2, Shield, User } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { useAuth } from "@/hooks/useAuth";
import { COMPTES_TEST } from "@/lib/test-accounts";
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
    <Card className="w-full">
      <CardHeader className="text-center">
        <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-lg select-none">
          G
        </div>
        <CardTitle className="text-xl">Connexion</CardTitle>
        <CardDescription>
          Accédez à votre espace de surveillance
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          {errors.global && (
            <div
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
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
                className="text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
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
                aria-describedby={
                  errors.motDePasse ? "motDePasse-error" : undefined
                }
                disabled={isLoading || !!testLoadingId}
                className="pr-9"
              />
              <button
                type="button"
                onClick={() => setAfficherMotDePasse((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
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

          <Button
            type="submit"
            className="w-full mt-1"
            disabled={isLoading || !!testLoadingId}
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Connexion en cours…
              </>
            ) : (
              "Se connecter"
            )}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="flex-col gap-3">
        <Separator />
        <div className="w-full rounded-lg border border-primary/20 bg-primary/5 p-3 space-y-3">
          <div>
            <p className="text-xs font-medium text-primary">
              Comptes de test (sans backend)
            </p>
            <p className="text-xs text-muted-foreground mt-1">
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
                  className="rounded-md border border-border/60 bg-background/80 p-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Icon className="size-4" aria-hidden />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{compte.label}</p>
                      <p className="text-xs text-muted-foreground">
                        {compte.description}
                      </p>
                      <p className="mt-1.5 font-mono text-[11px] text-muted-foreground break-all">
                        {compte.credentials.email}
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {compte.credentials.motDePasse}
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-3 w-full border-primary/30 hover:bg-primary/10"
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

        <p className="text-sm text-muted-foreground text-center">
          Pas encore de compte ?{" "}
          <Link
            href="/register"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Créer un compte
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}

export default LoginForm;
