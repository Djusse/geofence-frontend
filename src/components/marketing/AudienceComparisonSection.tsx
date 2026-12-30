"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { SectionHeader } from "@/components/marketing/SectionHeader";
import { cn } from "@/lib/utils";
import { useMarketingContent } from "@/hooks/useMarketingContent";

export function AudienceComparisonSection() {
  const { audiences } = useMarketingContent();
  const panels = [
    { ...audiences.particulier, dark: false },
    { ...audiences.entreprise, dark: true },
  ];

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeader title={audiences.title} description={audiences.description} />
        <div className="grid gap-5 lg:grid-cols-2">
          {panels.map(({ dark, ...a }) => (
            <div
              key={a.titre}
              className={cn(
                "flex flex-col rounded-3xl p-7 sm:p-10",
                dark ? "bg-[#0F172A] text-white" : "bg-[#f1f3f7]"
              )}
            >
              <h3 className="gf-display text-2xl font-semibold">{a.titre}</h3>
              <p className={cn("mt-2", dark ? "text-white/70" : "text-[#0F172A]/75")}>{a.sousTitre}</p>
              <ul className="mb-9 mt-7 flex-1 space-y-3">
                {a.points.map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <Check className={cn("mt-1 size-4 shrink-0", dark ? "text-[#ff8a4c]" : "text-[#FF6B00]")} strokeWidth={3} aria-hidden />
                    {point}
                  </li>
                ))}
              </ul>
              <Link
                href={a.cta.href}
                className={cn(
                  "inline-flex min-h-[48px] items-center justify-center gap-2 self-start rounded-full px-6 text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B00]",
                  dark
                    ? "bg-white text-[#0F172A] hover:bg-[#eaeaec]"
                    : "bg-[#0F172A] text-white hover:bg-[#1E293B]"
                )}
              >
                {a.cta.label}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
