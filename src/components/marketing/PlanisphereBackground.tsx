"use client";

import { cn } from "@/lib/utils";

/**
 * Fond planisphère partagé (hero + auth).
 * Styles en styled-jsx : le pipeline Tailwind/Lightning CSS supprime
 * mask-composite des règles dans globals.css.
 */
export function PlanisphereBackground({
  variant = "hero",
}: {
  variant?: "hero" | "auth";
}) {
  return (
    <div
      className={cn(
        "absolute inset-0",
        variant === "auth" && "gf-planisphere--auth"
      )}
      aria-hidden
    >
      <div className="gf-planisphere-edges absolute inset-0" />
      <div className="gf-planisphere-center absolute inset-0" />
      <style jsx global>{`
        .gf-planisphere-edges,
        .gf-planisphere-center {
          background-color: #064c87;
          -webkit-mask-image: url(/planisphere.svg);
          mask-image: url(/planisphere.svg);
          -webkit-mask-size: contain;
          mask-size: contain;
          -webkit-mask-repeat: no-repeat;
          mask-repeat: no-repeat;
          -webkit-mask-position: center;
          mask-position: center;
          pointer-events: none;
        }

        .gf-planisphere-edges {
          -webkit-mask-image:
            radial-gradient(
              ellipse 88% 74% at 50% 38%,
              transparent 0%,
              transparent 36%,
              rgba(0, 0, 0, 0.45) 52%,
              #000 72%,
              #000 100%
            ),
            url(/planisphere.svg);
          mask-image:
            radial-gradient(
              ellipse 88% 74% at 50% 38%,
              transparent 0%,
              transparent 36%,
              rgba(0, 0, 0, 0.45) 52%,
              #000 72%,
              #000 100%
            ),
            url(/planisphere.svg);
          -webkit-mask-size: 100% 100%, contain;
          mask-size: 100% 100%, contain;
          -webkit-mask-composite: source-in;
          mask-composite: intersect;
          filter: none;
          opacity: 0.7;
        }

        .gf-planisphere-center {
          -webkit-mask-image:
            radial-gradient(
              ellipse 74% 60% at 50% 38%,
              #000 0%,
              #000 52%,
              rgba(0, 0, 0, 0.3) 66%,
              transparent 80%
            ),
            url(/planisphere.svg);
          mask-image:
            radial-gradient(
              ellipse 74% 60% at 50% 38%,
              #000 0%,
              #000 52%,
              rgba(0, 0, 0, 0.3) 66%,
              transparent 80%
            ),
            url(/planisphere.svg);
          -webkit-mask-size: 100% 100%, contain;
          mask-size: 100% 100%, contain;
          -webkit-mask-composite: source-in;
          mask-composite: intersect;
          filter: blur(52px);
          opacity: 0.2;
        }

        /* Pages auth — flou global sur le conteneur, pas couche par couche */
        .gf-planisphere--auth {
          filter: blur(10px);
          opacity: 0.75;
          transform: scale(1.04);
        }
      `}</style>
    </div>
  );
}
