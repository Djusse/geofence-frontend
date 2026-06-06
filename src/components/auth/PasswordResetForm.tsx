"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, CheckCircle2 } from "lucide-react";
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
  global?: string;
}

export function PasswordResetForm() {
  const { t } = useI18n();
  const a = t.auth.resetPassword;

  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [envoye, setEnvoye] = useState(false);

  function valider(): boolean {
    const nouvellesErreurs: FormErrors = {};

    if (!email.trim()) {
      nouvellesErreurs.email = a.emailRequired;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nouvellesErreurs.email = a.emailInvalid;
    }

    setErrors(nouvellesErreurs);
    return Object.keys(nouvellesErreurs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});

    if (!valider()) return;

    setIsLoading(true);
    try {
      await new Promise<void>((resolve) => setTimeout(resolve, 800));
      setEnvoye(true);
    } catch {
      setErrors({ global: a.globalError });
    } finally {
      setIsLoading(false);
    }
  }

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

  return (
    <Card className={cn(AUTH_CARD, "border-0 shadow-none p-0")}>
      <CardHeader className="text-center px-0">
        <CardTitle className="text-xl text-[#061939]">{a.title}</CardTitle>
        <CardDescription>{a.description}</CardDescription>
      </CardHeader>

      <CardContent className="px-0">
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
