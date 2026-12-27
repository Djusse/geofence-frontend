"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { HeroDemo } from "@/components/marketing/HeroDemo";
import { useMarketingContent } from "@/hooks/useMarketingContent";

const BUTTON =
  "group/cta inline-flex min-h-14 items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-7 text-base font-semibold transition duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

/** Apparition en cascade au chargement, du titre vers la mention gratuite. */
const RISE = "motion-safe:animate-[gf-rise_0.8s_cubic-bezier(0.16,1,0.3,1)_both]";
const delay = (step: number) => ({ animationDelay: `${step * 90}ms` });

export function HeroSection() {
  const { hero } = useMarketingContent();
  const after = hero.title.length;

  return (
    <section className="relative overflow-hidden bg-[#0F172A] text-white lg:flex lg:min-h-[max(40rem,min(56rem,calc(100svh-5.5rem)))] lg:items-center">
      <div className="pointer-events-none relative z-10 mx-auto w-full max-w-7xl px-5 pt-12 sm:px-8 sm:pt-16 lg:py-16">
        <div className="pointer-events-auto max-w-[37rem]">
          <h1 className="gf-display text-[min(2.85rem,9.2vw)] font-semibold leading-[1.02] !tracking-[-0.035em] sm:text-[3.75rem] lg:text-[3.4rem] xl:text-[4.25rem]">
            {hero.title.map((line, i) => (
              <span key={i} className={`block lg:whitespace-nowrap ${RISE}`} style={delay(i)}>
                {line}{" "}
              </span>
            ))}
          </h1>
          <p
            className={`mt-7 max-w-[31rem] text-pretty text-[1.0625rem] leading-[1.7] text-slate-300 sm:text-lg sm:leading-[1.7] ${RISE}`}
            style={delay(after)}
          >
            {hero.subtitle}
          </p>
          <div className={`mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4 ${RISE}`} style={delay(after + 1)}>
            <Link
              href="/register"
              className={`${BUTTON} bg-[#FF6B00] text-[#0F172A] hover:bg-[#FF8533] hover:shadow-[0_0_0_6px_rgba(255,107,0,0.14),0_14px_48px_-6px_rgba(255,107,0,0.6)]`}
            >
              {hero.ctaStart}
              <ArrowRight
                className="size-[18px] transition-transform duration-300 ease-out motion-safe:group-hover/cta:translate-x-1"
                strokeWidth={2.5}
                aria-hidden
              />
            </Link>
            <Link
              href="#comment-ca-marche"
              className={`${BUTTON} border border-white/20 bg-white/[0.06] backdrop-blur-md hover:border-white/40 hover:bg-white/[0.12]`}
            >
              {hero.ctaHowItWorks}
            </Link>
          </div>
          <p
            className={`mt-6 flex items-center justify-center gap-2.5 text-sm text-slate-300 sm:justify-start sm:pl-1 ${RISE}`}
            style={delay(after + 2)}
          >
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#FF6B00]/15 text-[#FF8533]">
              <Check className="size-3" strokeWidth={3.5} aria-hidden />
            </span>
            {hero.reassurance}
          </p>
        </div>
      </div>
      <HeroDemo />
    </section>
  );
}
