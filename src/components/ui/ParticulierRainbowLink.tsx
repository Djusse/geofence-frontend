"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import {
  PARTICULIER_RAINBOW_INNER,
  PARTICULIER_RAINBOW_RING,
} from "@/lib/particulier-ui";

type ParticulierRainbowLinkProps = Omit<ComponentProps<typeof Link>, "className"> & {
  className?: string;
  innerClassName?: string;
};

/** CTA principal style landing — contour arc-en-ciel, fond noir */
export function ParticulierRainbowLink({
  children,
  className,
  innerClassName,
  ...props
}: ParticulierRainbowLinkProps) {
  return (
    <Link className={cn(PARTICULIER_RAINBOW_RING, className)} {...props}>
      <span className={cn(PARTICULIER_RAINBOW_INNER, innerClassName)}>
        {children}
      </span>
    </Link>
  );
}

export default ParticulierRainbowLink;
