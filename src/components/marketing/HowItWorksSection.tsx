"use client";

import { RevealSection } from "@/components/marketing/RevealSection";
import { useMarketingContent } from "@/hooks/useMarketingContent";

export function HowItWorksSection() {
  const m = useMarketingContent();
  const steps = m.howItWorks.steps;

  return (
    <section id="comment-ca-marche" className="py-16 sm:py-24 gf-marketing-section-alt">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <RevealSection className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {m.howItWorks.title}
          </h2>
          <p className="mt-4 text-muted-foreground">{m.howItWorks.subtitle}</p>
        </RevealSection>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((etape, i) => (
            <RevealSection key={etape.numero} delay={i * 120}>
              <div className="relative flex flex-col items-center text-center">
                <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f35704] via-[#f35704] to-[#061939] p-[2px] shadow-lg shadow-[#f35704]/20 transition-transform duration-300 hover:scale-105">
                  <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-white">
                    <span className="text-xl font-extrabold tabular-nums bg-gradient-to-br from-[#061939] to-[#f35704] bg-clip-text text-transparent">
                      {etape.numero}
                    </span>
                  </div>
                </div>
                {etape.numero < steps.length && (
                  <div
                    className="hidden lg:block absolute top-7 left-[calc(50%+2.25rem)] w-[calc(100%-4.5rem)] h-px bg-gradient-to-r from-[#f35704]/40 via-[#061939]/15 to-transparent"
                    aria-hidden
                  />
                )}
                <h3 className="mt-5 font-semibold text-foreground">{etape.titre}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#061939]/65">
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
