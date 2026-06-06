"use client";

import { FEATURE_ICONS } from "@/lib/marketing-content";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RevealSection } from "@/components/marketing/RevealSection";
import { SectionHeader } from "@/components/marketing/SectionHeader";
import { useMarketingContent } from "@/hooks/useMarketingContent";

interface FeaturesGridSectionProps {
  showTitle?: boolean;
  id?: string;
}

export function FeaturesGridSection({
  showTitle = true,
  id = "fonctionnalites",
}: FeaturesGridSectionProps) {
  const m = useMarketingContent();

  return (
    <div className={showTitle ? "py-16 sm:py-24 gf-marketing-section-white" : "pb-4"} id={id || undefined}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {showTitle && (
          <SectionHeader
            badge={m.features.badge}
            title={m.features.title}
            description={m.features.description}
          />
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {m.features.items.map((f, i) => {
            const Icon = FEATURE_ICONS[f.id];
            const delay = [0, 100, 200, 300, 400, 500][i % 6];
            return (
              <RevealSection key={f.id} delay={delay}>
                <Card className="h-full border-border/80 hover:border-[#f35704]/30 hover:shadow-md hover:shadow-[#f35704]/5 transition-all duration-300">
                  <CardHeader>
                    {Icon && (
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#f35704]/10 text-[#f35704] mb-2">
                        <Icon className="size-5" aria-hidden />
                      </div>
                    )}
                    <CardTitle className="text-lg">{f.titre}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-sm leading-relaxed">
                      {f.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </RevealSection>
            );
          })}
        </div>
      </div>
    </div>
  );
}
