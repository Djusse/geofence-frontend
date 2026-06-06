"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useMarketingContent } from "@/hooks/useMarketingContent";

interface MarketingPageBannerProps {
  page: "pricing" | "features";
  showCta?: boolean;
}

export function MarketingPageBanner({ page, showCta = false }: MarketingPageBannerProps) {
  const m = useMarketingContent();
  const content = m.pages[page];

  return (
    <div
      className={cn(
        "border-b py-12 text-center px-4",
        page === "pricing" ? "gf-hero-mesh" : "bg-muted/30"
      )}
    >
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{content.title}</h1>
      <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">{content.description}</p>
      {showCta && page === "features" && (
        <Link href="/register" className={cn(buttonVariants({ size: "lg" }), "mt-6 inline-flex")}>
          {m.pages.features.cta}
        </Link>
      )}
    </div>
  );
}
