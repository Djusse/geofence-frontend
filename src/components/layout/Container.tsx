/**
 * Container — responsive centered container with horizontal padding.
 *
 * Variants:
 *  - default  → max-w-7xl  (1280px)
 *  - narrow   → max-w-3xl  (768px)
 *  - wide     → max-w-screen-2xl (1536px)
 *  - full     → no max-width constraint
 *
 * Requirements: 13.1, 13.5, 13.6
 */

import { cn } from "@/lib/utils";
import type { ElementType, ReactNode } from "react";

type ContainerVariant = "default" | "narrow" | "wide" | "full";
type ContainerAs = "div" | "section" | "main" | "article";

interface ContainerProps {
  children: ReactNode;
  variant?: ContainerVariant;
  as?: ContainerAs;
  className?: string;
}

const variantClasses: Record<ContainerVariant, string> = {
  default: "max-w-7xl",
  narrow: "max-w-3xl",
  wide: "max-w-screen-2xl",
  full: "",
};

export function Container({
  children,
  variant = "default",
  as,
  className,
}: ContainerProps) {
  const Tag = (as ?? "div") as ElementType;

  return (
    <Tag
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        variantClasses[variant],
        className
      )}
    >
      {children}
    </Tag>
  );
}

export default Container;
