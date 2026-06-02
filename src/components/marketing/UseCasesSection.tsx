import { CAS_USAGE } from "@/lib/marketing-content";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function UseCasesSection() {
  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Cas d&apos;usage par secteur
          </h2>
          <p className="mt-4 text-muted-foreground">
            Geofence s&apos;adapte à de nombreux domaines — de la logistique à l&apos;industrie.
          </p>
        </div>

        <div className="space-y-12">
          {CAS_USAGE.map((cas) => {
            const Icon = cas.icon;
            const imageFirst = cas.imageSide === "left";

            return (
              <div
                key={cas.titre}
                className={cn(
                  "grid gap-8 lg:grid-cols-2 lg:gap-12 items-center",
                  !imageFirst && "lg:[&>div:first-child]:order-2"
                )}
              >
                <div
                  className={cn(
                    "rounded-2xl border bg-gradient-to-br from-primary/15 to-primary/5 p-8 min-h-[200px] flex items-center justify-center",
                    !imageFirst && "lg:order-2"
                  )}
                >
                  <Icon className="size-24 text-primary/40" aria-hidden />
                </div>
                <div className={cn(!imageFirst && "lg:order-1")}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-5" aria-hidden />
                    </div>
                    <h3 className="text-xl font-semibold">{cas.titre}</h3>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{cas.description}</p>
                  <Badge variant="outline" className="mt-4">
                    Paramètres : {cas.parametres}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
