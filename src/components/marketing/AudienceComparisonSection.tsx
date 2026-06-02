import Link from "next/link";
import { Check } from "lucide-react";
import { COMPARAISON_AUDIENCES } from "@/lib/marketing-content";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export function AudienceComparisonSection() {
  const { particulier, entreprise } = COMPARAISON_AUDIENCES;

  return (
    <section className="py-16 sm:py-24 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Pour qui est Geofence ?
          </h2>
          <p className="mt-4 text-muted-foreground">
            Que vous soyez indépendant ou entreprise, choisissez le modèle qui vous convient.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2 max-w-5xl mx-auto">
          {[particulier, entreprise].map((audience) => (
            <Card key={audience.titre} className="flex flex-col">
              <CardHeader>
                <CardTitle>{audience.titre}</CardTitle>
                <CardDescription>{audience.sousTitre}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <ul className="space-y-3">
                  {audience.points.map((point) => (
                    <li key={point} className="flex items-start gap-2 text-sm">
                      <Check className="size-4 text-primary shrink-0 mt-0.5" aria-hidden />
                      {point}
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Link
                  href={audience.cta.href}
                  className={cn(buttonVariants(), "w-full min-h-[44px]")}
                >
                  {audience.cta.label}
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
