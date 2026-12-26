"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HeroDemo } from "@/components/marketing/HeroDemo";
import { useMarketingContent } from "@/hooks/useMarketingContent";

const BUTTON =
  "inline-flex min-h-[56px] items-center justify-center gap-2 whitespace-nowrap rounded-full px-8 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export function HeroSection() {
  const { hero } = useMarketingContent();

  return (
    <section className="relative overflow-hidden bg-[#061939] text-white lg:flex lg:min-h-[max(40rem,min(56rem,calc(100svh-5.5rem)))] lg:items-center">
      <div className="pointer-events-none relative z-10 mx-auto w-full max-w-7xl px-5 pt-10 sm:px-8 sm:pt-16 lg:py-16">
        <div className="pointer-events-auto max-w-[36rem]">
          <h1 className="gf-display text-[min(2.75rem,9.6vw)] font-semibold leading-[1.02] sm:text-6xl lg:text-[3.5rem] xl:text-[4.5rem]">
            <span className="block">{hero.monitor} </span>
            <span className="block lg:whitespace-nowrap">
              {hero.any} {hero.rotatingWords[0]}{" "}
            </span>
            <span className="block">{hero.realtime}</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/80">{hero.subtitle}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/register" className={`${BUTTON} bg-[#f35704] text-[#061939] hover:bg-[#ff7a33]`}>
              {hero.ctaStart}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href="#comment-ca-marche"
              className={`${BUTTON} border border-white/30 bg-[#061939]/60 hover:border-white`}
            >
              {hero.ctaHowItWorks}
            </Link>
          </div>
        </div>
      </div>
      <HeroDemo />
    </section>
  );
}
