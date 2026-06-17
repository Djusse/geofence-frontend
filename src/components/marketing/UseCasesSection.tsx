"use client";

import Image from "next/image";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { RevealSection } from "@/components/marketing/RevealSection";
import { SectionHeader } from "@/components/marketing/SectionHeader";
import { MARKETING_BADGE, MARKETING_CHECK } from "@/lib/marketing-theme";
import { useMarketingContent } from "@/hooks/useMarketingContent";

function getImageAspectRatio(width: number, height: number) {
  return `${width} / ${height}`;
}

const SECTOR_BACKGROUNDS = [
  "bg-gradient-to-br from-[#fde8dc] via-[#fff5f0] to-white shadow-[#f35704]/10",
  "bg-gradient-to-br from-[#f5f5f6] via-white to-white shadow-[#061939]/6",
  "bg-gradient-to-br from-[#fde8dc] via-white to-[#fafafa] shadow-[#f35704]/8",
  "bg-gradient-to-br from-[#061939]/5 via-white to-[#fafafa] shadow-[#061939]/8",
] as const;

export function UseCasesSection() {
  const m = useMarketingContent();

  return (
    <section className="py-16 sm:py-24 gf-marketing-section-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader
          badge={m.useCases.badge}
          title={m.useCases.title}
          description={m.useCases.description}
          className="mb-16 sm:mb-20"
        />

        <div className="space-y-16 sm:space-y-24">
          {m.useCases.items.map((cas, i) => {
            const imageFirst = cas.imageSide === "left";
            const aspectRatio = getImageAspectRatio(cas.imageWidth, cas.imageHeight);
            const sectorBg = SECTOR_BACKGROUNDS[i] ?? SECTOR_BACKGROUNDS[0];

            return (
              <div
                key={cas.id}
                className={cn(
                  "grid gap-10 lg:grid-cols-2 lg:gap-16 xl:gap-20 items-center",
                  !imageFirst && "lg:[&>div:first-child]:order-2"
                )}
              >
                <RevealSection variant={imageFirst ? "left" : "right"} delay={100}>
                  <div
                    className={cn(
                      "group relative mx-auto w-full overflow-hidden rounded-3xl shadow-lg transition-shadow duration-300 hover:shadow-xl lg:max-w-none",
                      sectorBg,
                      !imageFirst && "lg:order-2"
                    )}
                    style={{ aspectRatio }}
                  >
                    <Image
                      src={cas.image}
                      alt={cas.titre}
                      width={cas.imageWidth}
                      height={cas.imageHeight}
                      className={cn(
                        "h-full w-full transition-transform duration-500 group-hover:scale-[1.02]",
                        i === 3
                          ? "object-cover p-0"
                          : "object-contain p-6 sm:p-8 lg:p-10"
                      )}
                      sizes="(max-width: 1024px) 100vw, 560px"
                      priority={i === 0}
                    />
                  </div>
                </RevealSection>

                <RevealSection variant={imageFirst ? "right" : "left"} delay={200}>
                  <div className={cn("max-w-xl lg:py-4", !imageFirst && "lg:order-1")}>
                    <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-[#f35704]">
                      {m.useCases.sectorLabel(i)}
                    </p>
                    <h3 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-[2rem] lg:leading-tight">
                      {cas.titre}
                    </h3>
                    <p className="mt-5 text-base leading-relaxed text-foreground/70 sm:text-lg sm:leading-8">
                      {cas.description}
                    </p>
                    <ul className="mt-5 space-y-2.5">
                      {cas.points.map((point) => (
                        <li key={point} className="flex items-start gap-2.5 text-sm text-foreground/70">
                          <Check
                            className={`mt-0.5 size-4 shrink-0 ${MARKETING_CHECK}`}
                            aria-hidden
                          />
                          {point}
                        </li>
                      ))}
                    </ul>
                    <Badge
                      variant="secondary"
                      className={cn("mt-6 px-3 py-1.5 text-sm font-medium", MARKETING_BADGE)}
                    >
                      {m.useCases.parametersBadge(cas.parametres)}
                    </Badge>
                  </div>
                </RevealSection>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
