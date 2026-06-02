import { ETAPES_FONCTIONNEMENT } from "@/lib/marketing-content";

export function HowItWorksSection() {
  return (
    <section id="comment-ca-marche" className="py-16 sm:py-24 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Comment ça fonctionne
          </h2>
          <p className="mt-4 text-muted-foreground">
            De la création d&apos;objet à la première alerte en quatre étapes simples.
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {ETAPES_FONCTIONNEMENT.map((etape) => (
            <div key={etape.numero} className="relative flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground text-lg font-bold shadow-md">
                {etape.numero}
              </div>
              {etape.numero < ETAPES_FONCTIONNEMENT.length && (
                <div
                  className="hidden lg:block absolute top-6 left-[calc(50%+2rem)] w-[calc(100%-4rem)] h-px bg-border"
                  aria-hidden
                />
              )}
              <h3 className="mt-4 font-semibold">{etape.titre}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{etape.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
