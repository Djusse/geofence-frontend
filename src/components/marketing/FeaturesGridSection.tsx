import { FONCTIONNALITES } from "@/lib/marketing-content";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface FeaturesGridSectionProps {
  showTitle?: boolean;
  id?: string;
}

export function FeaturesGridSection({
  showTitle = true,
  id = "fonctionnalites",
}: FeaturesGridSectionProps) {
  return (
    <section id={id} className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {showTitle && (
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Fonctionnalités clés
            </h2>
            <p className="mt-4 text-muted-foreground">
              Tout ce dont vous avez besoin pour monitorer, alerter et intégrer vos objets
              connectés.
            </p>
          </div>
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FONCTIONNALITES.map((f) => {
            const Icon = f.icon;
            return (
              <Card key={f.titre} className="border-border/80 hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-2">
                    <Icon className="size-5" aria-hidden />
                  </div>
                  <CardTitle className="text-lg">{f.titre}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-relaxed">
                    {f.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
