"use client";

import { SectionHeader } from "@/components/marketing/SectionHeader";
import { useMarketingContent } from "@/hooks/useMarketingContent";

export function HowItWorksSection() {
  const { howItWorks } = useMarketingContent();

  return (
    <section id="comment-ca-marche" className="scroll-mt-20 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeader title={howItWorks.title} description={howItWorks.subtitle} />
        <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
          {howItWorks.steps.map((etape) => (
            <li key={etape.numero} className="border-t border-[#0F172A]/15 pt-6">
              <span className="gf-display block text-4xl font-semibold leading-none text-[#FF6B00]" aria-hidden>
                {etape.numero}
              </span>
              <h3 className="gf-display mt-4 text-2xl font-semibold">{etape.titre}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{etape.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
