import { FONCTIONNALITES } from "@/lib/marketing-content";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RevealSection } from "@/components/marketing/RevealSection";
import { SectionHeader } from "@/components/marketing/SectionHeader";

interface FeaturesGridSectionProps {
  showTitle?: boolean;
  id?: string;
}

export function FeaturesGridSection({
  showTitle = true,
  id = "fonctionnalites",
}: FeaturesGridSectionProps) {
  return (
    <div className={showTitle ? "py-16 sm:py-24" : "pb-4"} id={id || undefined}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {showTitle && (
          <SectionHeader
            badge="Fonctionnalités"
            title="Fonctionnalités clés"
            description="Tout ce dont vous avez besoin pour monitorer, alerter et intégrer vos objets connectés."
          />
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FONCTIONNALITES.map((f, i) => {
            const Icon = f.icon;
            const delay = [0, 100, 200, 300, 400, 500][i % 6];
            return (
              <RevealSection key={f.titre} delay={delay}>
                <Card className="h-full border-border/80 hover:border-[#1fa882]/30 hover:shadow-md transition-all duration-300">
                  <CardHeader>
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1fa882]/10 text-[#157a62] dark:text-[#1fa882] mb-2">
                      <Icon className="size-5" aria-hidden />
                    </div>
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
