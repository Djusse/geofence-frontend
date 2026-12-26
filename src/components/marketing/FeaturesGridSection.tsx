"use client";

import { FeatureVisual } from "@/components/marketing/FeatureVisual";
import { SectionHeader } from "@/components/marketing/SectionHeader";
import { cn } from "@/lib/utils";
import { useMarketingContent } from "@/hooks/useMarketingContent";

interface FeaturesGridSectionProps {
  showTitle?: boolean;
  id?: string;
}

const NIGHT = "bg-[#061939] text-white";
const GREY = "bg-[#f1f3f7]";

/** Largeur (sur 6 colonnes) et fond de chaque carte. */
const LAYOUT: Record<string, string> = {
  monitoring: `lg:col-span-4 ${NIGHT}`,
  alerts: `lg:col-span-2 ${GREY}`,
  geolocation: `lg:col-span-3 ${GREY}`,
  "multi-objects": `lg:col-span-3 ${GREY}`,
  api: `lg:col-span-3 ${NIGHT}`,
  security: `lg:col-span-3 ${GREY}`,
};

export function FeaturesGridSection({
  showTitle = true,
  id = "fonctionnalites",
}: FeaturesGridSectionProps) {
  const { features } = useMarketingContent();

  return (
    <section className="py-20 sm:py-24" id={id || undefined}>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {showTitle && (
          <SectionHeader title={features.title} description={features.description} />
        )}
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {features.items.map((f) => {
            const layout = LAYOUT[f.id] ?? `lg:col-span-3 ${GREY}`;
            const muted = layout.includes(NIGHT) ? "text-white/75" : "text-[#061939]/75";
            return (
              <li key={f.id} className={cn("flex min-w-0 flex-col rounded-3xl p-7 sm:p-8", layout)}>
                <h3 className="gf-display text-2xl font-semibold">{f.titre}</h3>
                <p className={cn("mt-2.5 max-w-lg leading-relaxed", muted)}>{f.description}</p>
                <div className="mt-8 flex flex-1 flex-col justify-end" aria-hidden>
                  <FeatureVisual id={f.id} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
