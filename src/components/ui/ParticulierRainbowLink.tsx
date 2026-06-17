"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { PARTICULIER_RAINBOW_RING } from "@/lib/particulier-ui";

type ParticulierRainbowLinkProps = Omit<ComponentProps<typeof Link>, "className"> & {
  className?: string;
  /** @deprecated — fusionné dans className (plus de span interne) */
  innerClassName?: string;
};

/** CTA principal espace particulier — bleu nuit + bordure orange (charte marketing) */
export function ParticulierRainbowLink({
  children,
  className,
  innerClassName,
  ...props
}: ParticulierRainbowLinkProps) {
  return (
    <Link
      className={cn(PARTICULIER_RAINBOW_RING, className, innerClassName)}
      {...props}
    >
      {children}
    </Link>
  );
}

export default ParticulierRainbowLink;
