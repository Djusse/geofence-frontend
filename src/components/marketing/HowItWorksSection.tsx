import { ETAPES_FONCTIONNEMENT } from "@/lib/marketing-content";
import { RevealSection } from "@/components/marketing/RevealSection";

export function HowItWorksSection() {
  return (
    <section id="comment-ca-marche" className="py-16 sm:py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <RevealSection className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Comment ça fonctionne
          </h2>
          <p className="mt-4 text-muted-foreground">
            De la création d&apos;objet à la première alerte en quatre étapes simples.
          </p>
        </RevealSection>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {ETAPES_FONCTIONNEMENT.map((etape, i) => (
            <RevealSection key={etape.numero} delay={i * 120}>
              <div className="relative flex flex-col items-center text-center">
                <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2fd5aa] via-[#1fa882] to-[#157a62] p-[2px] shadow-lg shadow-[#1fa882]/25 transition-transform duration-300 hover:scale-105">
                  <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-white dark:bg-[#0d111d]">
                    <span className="text-xl font-extrabold tabular-nums bg-gradient-to-br from-[#157a62] to-[#1fa882] bg-clip-text text-transparent dark:from-[#1fa882] dark:to-[#2fd5aa]">
                      {etape.numero}
                    </span>
                  </div>
                </div>
                {etape.numero < ETAPES_FONCTIONNEMENT.length && (
                  <div
                    className="hidden lg:block absolute top-7 left-[calc(50%+2.25rem)] w-[calc(100%-4.5rem)] h-px bg-gradient-to-r from-[#1fa882]/40 via-[#1fa882]/20 to-transparent"
                    aria-hidden
                  />
                )}
                <h3 className="mt-5 font-semibold text-foreground">{etape.titre}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {etape.description}
                </p>
              </div>
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  );
}
