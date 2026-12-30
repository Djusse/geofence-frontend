import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface MarketingPageBannerProps {
  title: string;
  description: string;
  /** Actions sous la description (boutons, liens…). */
  children?: ReactNode;
  /** Visuel affiché à droite sur grand écran, sous le texte sur mobile. */
  aside?: ReactNode;
  className?: string;
}

/** Bandeau bleu nuit qui ouvre chaque page du menu, dans la continuité de l'en-tête. */
export function MarketingPageBanner({ title, description, children, aside, className }: MarketingPageBannerProps) {
  return (
    <div className={cn("overflow-hidden bg-[#0F172A] text-white", className)}>
      <div
        className={cn(
          "mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-10 sm:px-8 sm:pb-20 sm:pt-14",
          aside && "lg:grid-cols-[1.05fr_1fr] lg:gap-16"
        )}
      >
        <div className="min-w-0">
          <h1 className="gf-display text-[2.6rem] font-semibold leading-[1.04] sm:text-6xl lg:text-[4rem]">{title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">{description}</p>
          {children && <div className="mt-8">{children}</div>}
        </div>
        {aside && <div className="min-w-0">{aside}</div>}
      </div>
    </div>
  );
}
