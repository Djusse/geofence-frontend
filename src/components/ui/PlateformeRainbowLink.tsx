"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { PLATEFORME_RAINBOW_RING } from "@/lib/plateforme-ui";

type PlateformeRainbowLinkProps = Omit<ComponentProps<typeof Link>, "className"> & {
  className?: string;
  /** @deprecated — fusionné dans className (plus de span interne) */
  innerClassName?: string;
};

/** CTA principal plateforme — bleu nuit + bordure orange (charte marketing) */
export function PlateformeRainbowLink({
  children,
  className,
  innerClassName,
  ...props
}: PlateformeRainbowLinkProps) {
  return (
    <Link
      className={cn(PLATEFORME_RAINBOW_RING, className, innerClassName)}
      {...props}
    >
      {children}
    </Link>
  );
}

export default PlateformeRainbowLink;
