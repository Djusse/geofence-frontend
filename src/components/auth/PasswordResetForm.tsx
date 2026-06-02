"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, CheckCircle2 } from "lucide-react";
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

interface FormErrors {
  email?: string;
  global?: string;
}

export function PasswordResetForm() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [envoye, setEnvoye] = useState(false);

  // ---- Validation ----------------------------------------------------------

  function valider(): boolean {
    const nouvellesErreurs: FormErrors = {};

    if (!email.trim()) {
      nouvellesErreurs.email = "L'adresse e-mail est requise.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nouvellesErreurs.email = "Veuillez saisir une adresse e-mail valide.";
    }

    setErrors(nouvellesErreurs);
    return Object.keys(nouvellesErreurs).length === 0;
  }

  // ---- Submit --------------------------------------------------------------

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});

    if (!valider()) return;

    setIsLoading(true);
    try {
      // TODO: appeler l'endpoint /auth/reset-password quand disponible
      // Pour l'instant on simule un délai réseau
      await new Promise<void>((resolve) => setTimeout(resolve, 800));
      setEnvoye(true);
    } catch {
      setErrors({
        global:
          "Une erreur est survenue. Veuillez réessayer dans quelques instants.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  // ---- Confirmation screen -------------------------------------------------

  if (envoye) {
    return (
      <Card className="w-full">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            <CheckCircle2 className="size-6" />
          </div>
          <CardTitle className="text-xl">E-mail envoyé</CardTitle>
          <CardDescription>
            Si un compte est associé à{" "}
            <span className="font-medium text-foreground">{email}</span>, vous
            recevrez un lien de réinitialisation dans quelques minutes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center">
            Pensez à vérifier votre dossier spam si vous ne trouvez pas l&apos;e-mail.
          </p>
        </CardContent>
        <CardFooter className="flex-col gap-3">
          <Separator />
          <Link
            href="/login"
            className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            Retour à la connexion
          </Link>
        </CardFooter>
      </Card>
    );
  }

  // ---- Form ----------------------------------------------------------------

  return (
    <Card className="w-full">
      <CardHeader className="text-center">
        <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-lg select-none">
          G
        </div>
        <CardTitle className="text-xl">Mot de passe oublié ?</CardTitle>
        <CardDescription>
          Saisissez votre adresse e-mail et nous vous enverrons un lien pour
          réinitialiser votre mot de passe.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          {/* Global error */}
          {errors.global && (
            <div
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {errors.global}
            </div>
          )}

          {/* Email */}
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
              disabled={isLoading}
            />
            {errors.email && (
              <p id="email-error" className="text-xs text-destructive">
                {errors.email}
              </p>
            )}
          </div>

          {/* Submit */}
          <Button type="submit" className="w-full mt-1" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Envoi en cours…
              </>
            ) : (
              "Envoyer le lien"
            )}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="flex-col gap-3">
        <Separator />
        <Link
          href="/login"
          className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
        >
          Retour à la connexion
        </Link>
      </CardFooter>
    </Card>
  );
}

export default PasswordResetForm;
