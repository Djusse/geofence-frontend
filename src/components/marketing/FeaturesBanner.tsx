"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MarketingPageBanner } from "@/components/marketing/MarketingPageBanner";
import { ParameterReadout } from "@/components/marketing/ParameterReadout";
import { useMarketingContent } from "@/hooks/useMarketingContent";
import { MARKETING_CTA_LG } from "@/lib/marketing-theme";

export function FeaturesBanner() {
  const m = useMarketingContent();
  const { title, description, cta } = m.pages.features;

  return (
    <MarketingPageBanner
      title={title}
      description={description}
      aside={
        <div className="grid grid-cols-2 gap-4" aria-hidden>
          <div className="col-span-2 rounded-3xl bg-[#0d2a52] p-5 sm:p-6">
            <ParameterReadout type="numerique" />
          </div>
          <div className="rounded-3xl bg-[#0d2a52] p-4 sm:p-5">
            <ParameterReadout type="geospatial" />
          </div>
          <div className="rounded-3xl bg-[#0d2a52] p-4 sm:p-5">
            <ParameterReadout type="string" />
          </div>
        </div>
      }
    >
      <Link href="/register" className={MARKETING_CTA_LG}>
        {cta}
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    </MarketingPageBanner>
  );
}
