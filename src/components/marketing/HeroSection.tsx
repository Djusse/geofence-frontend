"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Play, Radio, Shield, Zap } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { LOGOS_PARTENAIRES } from "@/lib/marketing-content";
import { heroHeadlineFont } from "@/lib/hero-headline-font";
import { HERO_ROTATING_WORDS } from "@/lib/hero-parameters";

const HERO_ROTATE_MS = 3200;
const HERO_FADE_MS = 400;

export function HeroSection() {
  const [isVisible, setIsVisible] = useState(false);
  const [suffixIndex, setSuffixIndex] = useState(0);
  const [suffixFading, setSuffixFading] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  const activeWord = HERO_ROTATING_WORDS[suffixIndex];

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const interval = window.setInterval(() => {
      setSuffixFading(true);
      window.setTimeout(() => {
        setSuffixIndex((i) => (i + 1) % HERO_ROTATING_WORDS.length);
        setSuffixFading(false);
      }, HERO_FADE_MS);
    }, HERO_ROTATE_MS);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <section
      className={cn(
        "relative overflow-hidden border-b border-slate-200/80 bg-white",
        heroHeadlineFont.variable
      )}
      ref={heroRef}
    >
      <div className="absolute inset-0 bg-white" aria-hidden>
        <div
          className="gf-planisphere-layer absolute inset-0 bg-center bg-no-repeat"
          style={{ backgroundImage: "url(/planisphere.svg)" }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:py-28 sm:px-6 lg:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <div
            className={cn(
              "transition-all duration-700 ease-out",
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
            )}
          >
            <Badge
              variant="secondary"
              className="mb-6 border border-[#1fa882]/20 bg-[#1fa882]/10 text-[#157a62] px-3 py-1 text-sm font-medium hover:bg-[#1fa882]/15 hover:scale-105 transition-all cursor-default animate-pulse-slow"
            >
              <Zap className="size-3.5 mr-1.5 animate-pulse" aria-hidden />
              La surveillance connectée, enfin simple
            </Badge>
          </div>

          <h1
            className={cn(
              "font-impact flex flex-col items-center text-[min(3.75rem,calc((100vw-2rem)/14))] sm:text-[min(3.75rem,calc((100vw-4rem)/16))] lg:text-6xl tracking-tight leading-[1.08] transition-all duration-700 ease-out",
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
            style={{ transitionDelay: "100ms" }}
          >
            <span className="whitespace-nowrap text-neutral-900 dark:text-white">
              Surveillez N&apos;importe quel{" "}
              <span className="relative inline-grid justify-items-start align-bottom text-left">
                <span
                  className="invisible col-start-1 row-start-1 justify-self-start whitespace-nowrap"
                  aria-hidden
                >
                  paramètre
                </span>
                <span
                  className={cn(
                    "col-start-1 row-start-1 w-max max-w-full justify-self-start whitespace-nowrap gf-hero-title-gradient transition-all duration-300 ease-out motion-reduce:transition-none",
                    suffixFading
                      ? "translate-y-2 opacity-0"
                      : "translate-y-0 opacity-100"
                  )}
                  aria-live="polite"
                >
                  {activeWord}
                </span>
              </span>
            </span>
            <span className="whitespace-nowrap gf-hero-title-gradient">
              en temps réel
            </span>
          </h1>

          <p
            className={cn(
              "mt-6 text-lg sm:text-xl text-slate-600 dark:text-slate-300 text-balance max-w-2xl mx-auto leading-relaxed transition-all duration-700 ease-out",
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
            style={{ transitionDelay: "200ms" }}
          >
            Regroupez vos capteurs et équipements au même endroit, suivez ce qui
            compte vraiment et recevez une alerte dès qu&apos;il y a un changement
            important — sans configuration compliquée.
          </p>

          <div
            className={cn(
              "mt-8 flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground transition-all duration-700 ease-out",
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
            style={{ transitionDelay: "300ms" }}
          >
            <span className="inline-flex items-center gap-1.5 group cursor-default">
              <Radio
                className="size-4 text-[#157a62] group-hover:scale-110 transition-transform"
                aria-hidden
              />
              Mises à jour instantanées
            </span>
            <span className="hidden sm:inline text-border">|</span>
            <span className="inline-flex items-center gap-1.5 group cursor-default">
              <Shield
                className="size-4 text-[#157a62] group-hover:scale-110 transition-transform"
                aria-hidden
              />
              Données protégées
            </span>
            <span className="hidden sm:inline text-border">|</span>
            <span className="inline-flex items-center gap-1.5 group cursor-default">
              <Zap
                className="size-4 text-[#157a62] group-hover:scale-110 transition-transform"
                aria-hidden
              />
              Alertes par e-mail
            </span>
          </div>

          <div
            className={cn(
              "mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 transition-all duration-700 ease-out",
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
            style={{ transitionDelay: "400ms" }}
          >
            <Link
              href="/register"
              className="w-full sm:w-auto relative group inline-flex items-center justify-center rounded-full p-[1.5px] bg-gradient-to-tr from-[#2fd5aa] via-[#fbbf24] to-[#f43f5e] hover:scale-105 active:scale-95 transition-all duration-300 shadow-[0_0_15px_rgba(47,213,170,0.15)] hover:shadow-[0_0_25px_rgba(244,63,94,0.35)]"
            >
              <span className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#0d111d] hover:bg-[#161a27] px-8 py-3 text-sm font-bold text-white transition-colors duration-300">
                Commencer gratuitement
                <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
            <Link
              href="#comment-ca-marche"
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "w-full sm:w-auto min-h-[48px] border-slate-300 bg-white/60 backdrop-blur-sm hover:bg-slate-50 hover:border-slate-400 hover:scale-105 transition-all group"
              )}
            >
              <Play className="size-4 group-hover:scale-110 transition-transform" />
              Voir comment ça marche
            </Link>
          </div>
        </div>

        <div
          className={cn(
            "transition-all duration-700 ease-out",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}
          style={{ transitionDelay: "800ms" }}
        >
          <p className="mt-14 text-center text-xs text-muted-foreground uppercase tracking-widest font-medium">
            Utilisé par des équipes dans
          </p>

          <div className="relative mt-5 mx-auto overflow-hidden w-full max-w-[280px] sm:max-w-[450px]">
            <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
            <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />

            <div className="animate-marquee">
              {[...LOGOS_PARTENAIRES, ...LOGOS_PARTENAIRES].map((nom, i) => (
                <div
                  key={`${nom}-${i}`}
                  className="w-[93.3px] sm:w-[150px] shrink-0 flex justify-center items-center px-2"
                >
                  <span
                    className={cn(
                      "text-sm font-semibold text-muted-foreground/70 hover:text-primary/80 transition-all duration-300 hover:scale-105 cursor-default select-none whitespace-nowrap",
                      isVisible ? "opacity-100" : "opacity-0"
                    )}
                  >
                    {nom}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .gf-planisphere-layer {
          background-size: contain;
          opacity: 1;
          filter: blur(3px) brightness(1.12) saturate(1.05);
          -webkit-mask-image: radial-gradient(
            ellipse 110% 95% at 50% 38%,
            rgba(0, 0, 0, 0.2) 0%,
            rgba(0, 0, 0, 0.45) 38%,
            rgba(0, 0, 0, 0.88) 68%,
            #000 100%
          );
          mask-image: radial-gradient(
            ellipse 110% 95% at 50% 38%,
            rgba(0, 0, 0, 0.2) 0%,
            rgba(0, 0, 0, 0.45) 38%,
            rgba(0, 0, 0, 0.88) 68%,
            #000 100%
          );
        }

        @keyframes marquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        .animate-marquee {
          display: flex;
          width: max-content;
          animation: marquee 25s linear infinite;
        }

        @keyframes pulse-slow {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.8;
          }
        }

        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }

        .gf-hero-title-gradient {
          background: linear-gradient(
            90deg,
            #157a62 0%,
            #1fa882 35%,
            #2fd5aa 65%,
            #0ea5e9 100%
          );
          background-size: 200% 100%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: hero-gradient-shift 6s ease-in-out infinite;
        }

        @keyframes hero-gradient-shift {
          0%,
          100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-marquee,
          .animate-pulse-slow {
            animation: none !important;
          }

          .gf-hero-title-gradient {
            animation: none !important;
            background-position: 0% 50%;
          }
        }
      `}</style>
    </section>
  );
}
