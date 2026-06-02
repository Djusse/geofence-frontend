"use client";

import { TYPES_PARAMETRES } from "@/lib/marketing-content";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

export function ParameterTypesTabs() {
  return (
    <section className="py-16 sm:py-24 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Trois types de paramètres
          </h2>
          <p className="mt-4 text-muted-foreground">
            Numérique, géospatial ou chaîne — configurez les règles adaptées à chaque mesure.
          </p>
        </div>

        <Tabs defaultValue="numerique" className="max-w-4xl mx-auto">
          <TabsList className="w-full flex flex-wrap h-auto gap-1 p-1">
            {TYPES_PARAMETRES.map((t) => (
              <TabsTrigger key={t.id} value={t.id} className="flex-1 min-w-[100px]">
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {TYPES_PARAMETRES.map((t) => (
            <TabsContent key={t.id} value={t.id} className="mt-6">
              <div className="rounded-xl border bg-card p-6 sm:p-8">
                <h3 className="text-xl font-semibold">{t.titre}</h3>
                <p className="mt-2 text-muted-foreground">{t.description}</p>

                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  <div>
                    <p className="text-sm font-medium mb-2">Exemples</p>
                    <div className="flex flex-wrap gap-2">
                      {t.exemples.map((ex) => (
                        <Badge key={ex} variant="secondary">
                          {ex}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-2">Capacités</p>
                    <ul className="space-y-2">
                      {t.capacites.map((cap) => (
                        <li key={cap} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <Check className="size-4 text-primary shrink-0 mt-0.5" aria-hidden />
                          {cap}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
}
