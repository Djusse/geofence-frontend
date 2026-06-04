"use client";

import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/utils";
import type { CSSProperties } from "react";

type RevealVariant = "up" | "fade" | "left" | "right" | "scale";

interface RevealSectionProps {
  children: React.ReactNode;
  className?: string;
  variant?: RevealVariant;
  delay?: number;
  threshold?: number;
}

function getHiddenStyle(variant: RevealVariant): CSSProperties {
  const base: CSSProperties = {
    opacity: 0,
    transition: "opacity 0.7s ease, transform 0.7s ease",
  };
  switch (variant) {
    case "up":    return { ...base, transform: "translateY(36px)" };
    case "left":  return { ...base, transform: "translateX(-36px)" };
    case "right": return { ...base, transform: "translateX(36px)" };
    case "scale": return { ...base, transform: "scale(0.93)" };
    case "fade":  return base;
  }
}

const visibleStyle: CSSProperties = {
  opacity: 1,
  transform: "none",
  transition: "opacity 0.7s ease, transform 0.7s ease",
};

export function RevealSection({
  children,
  className,
  variant = "up",
  delay = 0,
  threshold,
}: RevealSectionProps) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold });

  const style: CSSProperties = {
    ...(inView ? visibleStyle : getHiddenStyle(variant)),
    transitionDelay: `${delay}ms`,
  };

  return (
    <div ref={ref} className={cn(className)} style={style}>
      {children}
    </div>
  );
}
