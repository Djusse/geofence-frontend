import Link from "next/link";
import { Check } from "lucide-react";
import { COMPARAISON_AUDIENCES } from "@/lib/marketing-content";
import { RevealSection } from "@/components/marketing/RevealSection";
import { SectionHeader } from "@/components/marketing/SectionHeader";

const RAINBOW_BUTTON =
  "w-full relative group inline-flex items-center justify-center rounded-full p-[1.5px] bg-gradient-to-tr from-[#2fd5aa] via-[#fbbf24] to-[#f43f5e] hover:scale-105 active:scale-95 transition-all duration-300 shadow-[0_0_15px_rgba(47,213,170,0.15)] hover:shadow-[0_0_25px_rgba(244,63,94,0.35)]";

export function AudienceComparisonSection() {
  const { particulier, entreprise } = COMPARAISON_AUDIENCES;

  return (
    <section className="py-16 sm:py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader
          badge="Nos offres"
          title="Pour qui est Geofence ?"
          description="Que vous soyez indépendant ou entreprise, choisissez le modèle qui vous convient."
          className="mb-12"
        />

        <div className="grid gap-6 lg:grid-cols-2 max-w-5xl mx-auto">
          {[particulier, entreprise].map((audience, i) => (
            <RevealSection key={audience.titre} variant={i === 0 ? "left" : "right"} delay={i * 150}>
              <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="px-6 pt-6 pb-4">
                  <h3 className="text-xl font-bold text-neutral-900">{audience.titre}</h3>
                  <p className="mt-1 text-sm text-slate-600">{audience.sousTitre}</p>
                </div>

                <div className="flex-1 px-6 pb-6">
                  <ul className="space-y-3">
                    {audience.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <Check className="size-4 shrink-0 mt-0.5 text-[#157a62]" aria-hidden />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-slate-100 bg-slate-50/50 p-5">
                  <Link href={audience.cta.href} className={RAINBOW_BUTTON}>
                    <span className="w-full text-center rounded-full bg-[#0d111d] hover:bg-[#161a27] px-6 py-2.5 text-sm font-bold text-white transition-colors duration-300">
                      {audience.cta.label}
                    </span>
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
