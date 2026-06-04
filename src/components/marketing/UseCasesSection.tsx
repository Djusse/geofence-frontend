import Image from "next/image";
import { CAS_USAGE } from "@/lib/marketing-content";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { RevealSection } from "@/components/marketing/RevealSection";
import { SectionHeader } from "@/components/marketing/SectionHeader";

function getImageAspectRatio(width: number, height: number) {
  return `${width} / ${height}`;
}

const SECTOR_BACKGROUNDS = [
  "bg-gradient-to-br from-amber-100 via-amber-50 to-yellow-50 shadow-amber-200/25 dark:from-amber-950/70 dark:via-amber-900/45 dark:to-amber-950/55 dark:shadow-amber-950/30",
  "bg-gradient-to-br from-sky-100 via-sky-50 to-blue-50 shadow-sky-200/25 dark:from-sky-950/70 dark:via-blue-950/45 dark:to-sky-950/55 dark:shadow-sky-950/30",
  "bg-gradient-to-br from-rose-100 via-rose-50 to-red-50 shadow-rose-200/25 dark:from-rose-950/70 dark:via-red-950/45 dark:to-rose-950/55 dark:shadow-rose-950/30",
  "bg-gradient-to-br from-emerald-100 via-emerald-50 to-green-50 shadow-emerald-200/25 dark:from-emerald-950/70 dark:via-green-950/45 dark:to-emerald-950/55 dark:shadow-emerald-950/30",
] as const;

export function UseCasesSection() {
  return (
    <section className="py-16 sm:py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader
          badge="Cas d'usage"
          title="Cas d'usage par secteur"
          description="Geofence s'adapte à de nombreux domaines — de la logistique à l'industrie."
          className="mb-16 sm:mb-20"
        />

        <div className="space-y-16 sm:space-y-24">
          {CAS_USAGE.map((cas, i) => {
            const imageFirst = cas.imageSide === "left";
            const aspectRatio = getImageAspectRatio(cas.imageWidth, cas.imageHeight);
            const sectorBg = SECTOR_BACKGROUNDS[i] ?? SECTOR_BACKGROUNDS[0];

            return (
              <div
                key={cas.titre}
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
                    <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-[#157a62] dark:text-[#1fa882]">
                      Secteur {String(i + 1).padStart(2, "0")}
                    </p>
                    <h3 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-[2rem] lg:leading-tight">
                      {cas.titre}
                    </h3>
                    <p className="mt-5 text-base leading-relaxed text-foreground/70 sm:text-lg sm:leading-8">
                      {cas.description}
                    </p>
                    <Badge
                      variant="secondary"
                      className="mt-6 border border-[#1fa882]/25 bg-[#1fa882]/10 px-3 py-1.5 text-sm font-medium text-[#157a62] dark:text-[#1fa882]"
                    >
                      Paramètres : {cas.parametres}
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
