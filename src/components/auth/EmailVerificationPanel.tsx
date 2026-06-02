"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Mail, XCircle } from "lucide-react";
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
import authService from "@/lib/auth-service";

type EtatVerification = "en_attente" | "succes" | "erreur" | "chargement";

interface EmailVerificationPanelProps {
  token?: string | null;
  emailInitial?: string;
}

export function EmailVerificationPanel({
  token,
  emailInitial = "",
}: EmailVerificationPanelProps) {
  const [etat, setEtat] = useState<EtatVerification>(
    token ? "chargement" : "en_attente"
  );
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState(emailInitial);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [emailEnvoye, setEmailEnvoye] = useState(false);

  useEffect(() => {
    if (!token) return;
    let annule = false;

    authService
      .verifyEmail(token)
      .then((res) => {
        if (annule) return;
        setEtat("succes");
        setMessage(
          res.message || "Votre adresse e-mail a été vérifiée avec succès."
        );
      })
      .catch((err) => {
        if (annule) return;
        setEtat("erreur");
        const e = err as { message?: string };
        setMessage(
          e.message ??
            "Le lien de vérification est invalide ou a expiré. Demandez un nouvel e-mail."
        );
      });

    return () => {
      annule = true;
    };
  }, [token]);

  async function handleRenvoyer(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) {
      setMessage("L'adresse e-mail est requise.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage("Adresse e-mail invalide.");
      return;
    }

    setEnvoiEnCours(true);
    setMessage("");
    try {
      const res = await authService.resendVerificationEmail({
        email: email.trim(),
      });
      setEmailEnvoye(true);
      setMessage(res.message || "Un nouvel e-mail de vérification a été envoyé.");
    } catch (err) {
      const e = err as { message?: string };
      setMessage(
        e.message ?? "Impossible d'envoyer l'e-mail. Réessayez plus tard."
      );
    } finally {
      setEnvoiEnCours(false);
    }
  }

  return (
    <Card className="w-full">
      <CardHeader className="text-center">
        <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
          {etat === "succes" ? (
            <CheckCircle2 className="size-6" />
          ) : etat === "erreur" ? (
            <XCircle className="size-6 text-destructive" />
          ) : (
            <Mail className="size-6" />
          )}
        </div>
        <CardTitle className="text-xl">
          {etat === "succes" && "E-mail vérifié"}
          {etat === "erreur" && "Vérification échouée"}
          {etat === "chargement" && "Vérification en cours…"}
          {etat === "en_attente" && "Vérifiez votre e-mail"}
        </CardTitle>
        <CardDescription>
          {etat === "en_attente" &&
            "Consultez votre boîte de réception et cliquez sur le lien de confirmation."}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {etat === "chargement" && (
          <div className="flex justify-center py-6">
            <Loader2 className="size-8 animate-spin text-muted-foreground" />
          </div>
        )}

        {(etat === "succes" || etat === "erreur") && message && (
          <p
            role="alert"
            className={[
              "text-sm text-center rounded-lg px-3 py-2",
              etat === "succes"
                ? "bg-primary/10 text-primary"
                : "bg-destructive/10 text-destructive",
            ].join(" ")}
          >
            {message}
          </p>
        )}

        {etat === "en_attente" && (
          <>
            <p className="text-sm text-muted-foreground text-center">
              Vous n&apos;avez pas reçu l&apos;e-mail ? Saisissez votre adresse pour en
              recevoir un nouveau.
            </p>
            <form onSubmit={handleRenvoyer} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email-resend">Adresse e-mail</Label>
                <Input
                  id="email-resend"
                  type="email"
                  autoComplete="email"
                  placeholder="vous@exemple.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={envoiEnCours}
                  className="gf-touch-input"
                />
              </div>
              {message && (
                <p
                  role="alert"
                  className={[
                    "text-xs text-center",
                    emailEnvoye ? "text-primary" : "text-destructive",
                  ].join(" ")}
                >
                  {message}
                </p>
              )}
              <Button type="submit" disabled={envoiEnCours} className="w-full">
                {envoiEnCours ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Envoi…
                  </>
                ) : (
                  "Renvoyer l'e-mail de vérification"
                )}
              </Button>
            </form>
          </>
        )}
      </CardContent>

      <CardFooter className="flex-col gap-2">
        <Link
          href="/login"
          className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
        >
          Aller à la connexion
        </Link>
      </CardFooter>
    </Card>
  );
}

export default EmailVerificationPanel;
