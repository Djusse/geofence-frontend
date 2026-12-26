"use client";

import { Factory, ShieldCheck, Sprout, Truck, type LucideIcon } from "lucide-react";
import { SectionHeader } from "@/components/marketing/SectionHeader";
import { useMarketingContent } from "@/hooks/useMarketingContent";

const ICONS: Record<string, LucideIcon> = {
  transport: Truck,
  agriculture: Sprout,
  industry: Factory,
  security: ShieldCheck,
};

interface UseCasesSectionProps {
  /** Affiche aussi les bénéfices détaillés de chaque secteur. */
  detailed?: boolean;
}

export function UseCasesSection({ detailed = false }: UseCasesSectionProps) {
  const { useCases } = useMarketingContent();

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeader title={useCases.title} description={useCases.description} />
        <ul className="border-b border-[#061939]/15">
          {useCases.items.map((cas) => {
            const Icon = ICONS[cas.id] ?? Truck;
            return (
            <li
              key={cas.id}
              className="grid gap-3 border-t border-[#061939]/15 py-8 lg:grid-cols-[1fr_1.6fr_1fr] lg:gap-10"
            >
              <div className="flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#f1f3f7] text-[#f35704]">
                  <Icon className="size-6" strokeWidth={1.75} aria-hidden />
                </span>
                <h3 className="gf-display pt-2 text-2xl font-semibold leading-tight">{cas.titre}</h3>
              </div>
              <div>
                <p className="leading-relaxed text-muted-foreground">{cas.description}</p>
                {detailed && (
                  <ul className="mt-4 list-disc space-y-2 pl-5 marker:text-[#061939]/40">
                    {cas.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
              </div>
              <ul className="flex flex-wrap content-start gap-2">
                {cas.parametres.split(", ").map((parametre) => (
                  <li
                    key={parametre}
                    className="rounded-full bg-[#f1f3f7] px-3 py-1.5 text-sm font-medium text-[#061939]/80 first-letter:uppercase"
                  >
                    {parametre}
                  </li>
                ))}
              </ul>
            </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
