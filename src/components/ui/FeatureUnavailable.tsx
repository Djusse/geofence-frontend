import { tr } from "@/i18n/tr";
import Link from "next/link";
import { Lock } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FeatureUnavailableProps {
  title?: string;
  description: string;
  upgradeHref?: string;
  upgradeLabel?: string;
}

/** Explains why a feature is unavailable — Requirements 16.6 */
export function FeatureUnavailable({
  title = tr("Fonctionnalité non disponible"),
  description,
  upgradeHref,
  upgradeLabel = tr("Voir les plans"),
}: FeatureUnavailableProps) {
  return (
    <Alert>
      <Lock className="size-4" aria-hidden />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription className="flex flex-col gap-2">
        <span>{description}</span>
        {upgradeHref && (
          <Link
            href={upgradeHref}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-fit")}
          >
            {upgradeLabel}
          </Link>
        )}
      </AlertDescription>
    </Alert>
  );
}
