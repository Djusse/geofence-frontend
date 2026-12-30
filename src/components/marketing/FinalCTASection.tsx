"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useMarketingContent } from "@/hooks/useMarketingContent";

const BUTTON =
  "group/cta inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full px-7 text-base font-semibold transition-colors sm:w-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export function FinalCTASection() {
  const { finalCta } = useMarketingContent();

  return (
    <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 sm:pb-24">
      <div className="relative overflow-hidden rounded-3xl bg-[#0F172A] px-7 py-14 text-white sm:px-14 sm:py-20">
        {/* Une zone et l'objet qui vient d'en sortir : le motif de la marque */}
        <svg
          viewBox="0 0 420 400"
          fill="none"
          className="pointer-events-none absolute right-0 top-1/2 hidden h-full -translate-y-1/2 text-white/35 lg:block"
          aria-hidden
        >
          <path d="M60 130L190 55L320 130V280L190 355L60 280Z" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M150 270C190 230 180 190 240 170S320 110 362 66" stroke="currentColor" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" />
          <circle cx="366" cy="62" r="24" fill="#FF6B00" fillOpacity="0.25" />
          <circle cx="366" cy="62" r="9" fill="#FF6B00" stroke="#fff" strokeWidth="3" />
        </svg>
        <div className="relative">
        <h2 className="gf-display max-w-2xl text-3xl font-semibold leading-tight sm:text-5xl">
          {finalCta.title}
        </h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/75">{finalCta.description}</p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link href="/register" className={`${BUTTON} bg-white text-[#0F172A] hover:bg-[#eaeaec]`}>
            {finalCta.ctaRegister}
            <ArrowRight
              className="size-4 transition-transform duration-300 ease-out motion-safe:group-hover/cta:translate-x-1"
              aria-hidden
            />
          </Link>
          <Link href="/tarifs" className={`${BUTTON} border border-white/30 hover:border-white`}>
            {finalCta.ctaPricing}
          </Link>
        </div>
        </div>
      </div>
    </section>
  );
}
