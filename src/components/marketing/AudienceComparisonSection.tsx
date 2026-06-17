"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { RevealSection } from "@/components/marketing/RevealSection";
import { SectionHeader } from "@/components/marketing/SectionHeader";
import { MARKETING_CHECK, MARKETING_CTA } from "@/lib/marketing-theme";
import { cn } from "@/lib/utils";
import { useMarketingContent } from "@/hooks/useMarketingContent";

export function AudienceComparisonSection() {
  const m = useMarketingContent();
  const audiences = [m.audiences.particulier, m.audiences.entreprise];

  return (
    <section className="py-16 sm:py-24 gf-marketing-section-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader
          badge={m.audiences.badge}
          title={m.audiences.title}
          description={m.audiences.description}
          className="mb-12"
        />

        <div className="grid gap-6 lg:grid-cols-2 max-w-5xl mx-auto">
          {audiences.map((audience, i) => (
            <RevealSection key={audience.titre} variant={i === 0 ? "left" : "right"} delay={i * 150}>
              <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#d4d4d8] bg-white shadow-sm hover:shadow-md hover:border-[#f35704]/20 transition-all duration-300">
                <div className="px-6 pt-6 pb-4">
                  <h3 className="text-xl font-bold text-[#061939]">{audience.titre}</h3>
                  <p className="mt-1 text-sm text-[#061939]/65">{audience.sousTitre}</p>
                </div>

                <div className="flex-1 px-6 pb-6">
                  <ul className="space-y-3">
                    {audience.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-sm text-[#061939]/80">
                        <Check className={`size-4 shrink-0 mt-0.5 ${MARKETING_CHECK}`} aria-hidden />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-[#eaeaec]/50 bg-white p-5">
                  <Link href={audience.cta.href} className={cn(MARKETING_CTA, "w-full px-6 py-2.5")}>
                    {audience.cta.label}
                  </Link>
                </div>
              </div>
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  );
}
