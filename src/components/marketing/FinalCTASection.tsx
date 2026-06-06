"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { RevealSection } from "@/components/marketing/RevealSection";
import { MARKETING_CTA_LG } from "@/lib/marketing-theme";
import { cn } from "@/lib/utils";
import { useMarketingContent } from "@/hooks/useMarketingContent";

export function FinalCTASection() {
  const m = useMarketingContent();

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <RevealSection variant="scale">
          <div className="relative overflow-hidden rounded-3xl border border-[#061939]/20 px-6 py-12 sm:px-12 sm:py-16 text-center text-white shadow-[0_25px_60px_rgba(6,25,57,0.35)]">
            <div
              className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: "url(/bgproductivity.webp)" }}
              aria-hidden
            />
            <div
              className="absolute inset-0 z-[1] bg-gradient-to-br from-[#061939]/90 via-[#061939]/75 to-[#f35704]/40"
              aria-hidden
            />

            <div className="relative z-10">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
                {m.finalCta.title}
              </h2>
              <p className="mt-4 text-white/90 max-w-xl mx-auto text-sm leading-relaxed drop-shadow-[0_1px_8px_rgba(0,0,0,0.55)]">
                {m.finalCta.description}
              </p>

              <div className="mt-8 mx-auto w-[75%] max-w-[36rem]">
                <Image
                  src="/dashboard.png"
                  alt={m.finalCta.dashboardAlt}
                  width={1292}
                  height={896}
                  sizes="(max-width: 768px) 75vw, 36rem"
                  className="w-full h-auto rounded-2xl border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.5)] ring-1 ring-white/10"
                />
              </div>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link href="/register" className={cn(MARKETING_CTA_LG, "group")}>
                  {m.finalCta.ctaRegister}
                  <ArrowRight className="size-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
                <Link
                  href="/tarifs"
                  className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-white hover:bg-[#f5f5f6] text-[#061939] border border-white/30 px-8 py-3 text-sm font-bold shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-300 min-h-[48px]"
                >
                  {m.finalCta.ctaPricing}
                </Link>
              </div>
            </div>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
