"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/contexts/I18nProvider";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ErrorFallbackProps {
  error?: Error;
  reset?: () => void;
}

export function ErrorFallback({ error, reset }: ErrorFallbackProps) {
  const { t } = useI18n();

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertTriangle className="size-7" aria-hidden />
      </div>
      <h1 className="text-xl font-semibold">{t.errors.boundaryTitle}</h1>
      <p className="text-sm text-muted-foreground max-w-md">
        {t.errors.boundaryDescription}
      </p>
      {process.env.NODE_ENV === "development" && error?.message && (
        <pre className="mt-2 max-w-lg overflow-auto rounded-lg bg-muted p-3 text-left text-xs">
          {error.message}
        </pre>
      )}
      <div className="flex flex-wrap gap-2 justify-center mt-2">
        {reset && (
          <Button onClick={reset} className="gap-2">
            <RefreshCw className="size-4" />
            {t.common.retry}
          </Button>
        )}
        <Link href="/dashboard" className={cn(buttonVariants({ variant: "outline" }))}>
          {t.nav.dashboard}
        </Link>
      </div>
    </div>
  );
}
