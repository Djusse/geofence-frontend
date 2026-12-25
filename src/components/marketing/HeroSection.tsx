"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Play, Radio, Shield, Zap } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { heroHeadlineFont } from "@/lib/hero-headline-font";
import { HERO_PARAMETERS } from "@/lib/hero-parameters";
import { useMarketingContent } from "@/hooks/useMarketingContent";
import { useI18n } from "@/contexts/I18nProvider";
import {
  MARKETING_BADGE,
  MARKETING_CTA_LG,
  MARKETING_ICON_ACCENT,
} from "@/lib/marketing-theme";
import { PlanisphereBackground } from "@/components/marketing/PlanisphereBackground";

const HERO_ROTATE_MS = 3200;
const HERO_FADE_MS = 400;
const ICON_SIZE = 72;

// ---------------------------------------------------------------------------
// Icon placement — positions are computed at runtime from the rotating word's
// actual DOMRect, so they always cluster around the word regardless of screen
// size or word length.
// ---------------------------------------------------------------------------

interface FloatingIcon {
  param: (typeof HERO_PARAMETERS)[number];
  /** px from section left edge */
  left: number;
  /** px from section top edge */
  top: number;
  floatDur: number;
  floatDelay: number;
  key: string;
}

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

let _seq = 0;

/**
 * Given the word element rect and its parent section rect, generate 2 icon
 * positions — one on each side of the word, outside its bounding box.
 */
/**
 * Positions both icons to the RIGHT of the longest word ("paramètre"),
 * one slightly above and one slightly below the word's vertical center.
 * The horizontal reference is always the spacer span (= "paramètre" width)
 * so positions never shift when the visible word changes.
 */
function buildIcons(
  spacerRect: DOMRect,   // invisible "paramètre" span — stable reference
  sectionRect: DOMRect,
  excludeIds: string[]
): FloatingIcon[] {
  const pool = HERO_PARAMETERS.filter((p) => !excludeIds.includes(p.id));
  const source = pool.length >= 2 ? pool : [...HERO_PARAMETERS];
  const [p1, p2] = [...source].sort(() => Math.random() - 0.5);

  // Right edge and vertical center of "paramètre" relative to the section
  const refRight = spacerRect.right  - sectionRect.left;
  const refCY    = spacerRect.top    - sectionRect.top + spacerRect.height / 2;

  const half = ICON_SIZE / 2;
  const hGap = 20; // horizontal gap from word right edge
  const vOff = spacerRect.height * 0.55 + rand(8, 22); // vertical offset from center

  // Icon above: right side, above the word
  const topX = refRight + hGap + rand(10, 35) - half;
  const topY = refCY - vOff - half;

  // Icon below: right side, below the word
  const botX = refRight + hGap + rand(10, 35) - half;
  const botY = refCY + vOff - half;

  _seq++;
  return [
    {
      param: p1,
      left: topX,
      top: topY,
      floatDur: rand(3.8, 5.0),
      floatDelay: 0,
      key: `fi-${_seq}-T`,
    },
    {
      param: p2,
      left: botX,
      top: botY,
      floatDur: rand(4.2, 5.5),
      floatDelay: rand(0.3, 0.7),
      key: `fi-${_seq}-B`,
    },
  ];
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function HeroSection() {
  const m = useMarketingContent();
  const { locale } = useI18n();
  const rotatingWords = m.hero.rotatingWords;
  const [isVisible, setIsVisible] = useState(false);
  const [suffixIndex, setSuffixIndex] = useState(0);
  const [suffixFading, setSuffixFading] = useState(false);

  const [icons, setIcons] = useState<FloatingIcon[] | null>(null);
  const [iconsVisible, setIconsVisible] = useState(false);

  const heroRef   = useRef<HTMLDivElement>(null);
  const wordRef   = useRef<HTMLSpanElement>(null);
  const spacerRef = useRef<HTMLSpanElement>(null); // invisible "paramètre" — stable width ref
  const prevIdsRef = useRef<string[]>([]);

  const activeWord = rotatingWords[suffixIndex];

  const [prevLocale, setPrevLocale] = useState(locale);
  if (locale !== prevLocale) {
    setPrevLocale(locale);
    setSuffixIndex(0);
  }

  // ── Entry animation
  useEffect(() => {
    const t = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  // ── Helper: measure "paramètre" spacer and place icons to its right
  function refreshIcons() {
    if (!spacerRef.current || !heroRef.current) return;
    const spacerRect  = spacerRef.current.getBoundingClientRect();
    const sectionRect = heroRef.current.getBoundingClientRect();
    const picked = buildIcons(spacerRect, sectionRect, prevIdsRef.current);
    prevIdsRef.current = picked.map((i) => i.param.id);
    setIcons(picked);
    setIconsVisible(true);
  }

  // ── Initial icons (after entry animation)
  useEffect(() => {
    const t = setTimeout(refreshIcons, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Recalculate positions when the new word is in the DOM
  // (suffixIndex changes → React renders → useEffect fires → measure)
  const isInitialMount = useRef(true);
  useEffect(() => {
    if (isInitialMount.current) { isInitialMount.current = false; return; }
    const t = setTimeout(refreshIcons, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suffixIndex]);

  // ── Recalculate on resize (debounced 200 ms)
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(t);
      t = setTimeout(refreshIcons, 200);
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => { window.removeEventListener("resize", onResize); clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Word rotation cycle
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const interval = window.setInterval(() => {
      // 1. Fade out word + icons
      setSuffixFading(true);
      setIconsVisible(false);

      // 2. Change word → triggers useEffect([suffixIndex]) which rebuilds icons
      window.setTimeout(() => {
        setSuffixIndex((i) => (i + 1) % rotatingWords.length);
        setSuffixFading(false);
        // icons will become visible inside refreshIcons() via useEffect
      }, HERO_FADE_MS);
    }, HERO_ROTATE_MS);

    return () => window.clearInterval(interval);
  }, [rotatingWords.length]);

  return (
    <section
      className={cn(
        "relative overflow-hidden border-b border-[#f0f0f2] bg-white",
        heroHeadlineFont.variable
      )}
      ref={heroRef}
    >
      {/* Background */}
      <div className="absolute inset-0 bg-white" aria-hidden>
        <div className="gf-hero-orange-tint absolute inset-0" aria-hidden />
        <PlanisphereBackground />
        <div className="gf-hero-planisphere-veil absolute inset-0" aria-hidden />
        <div className="gf-hero-orange-accent absolute inset-0" aria-hidden />
      </div>

      {/* ── Floating parameter icons — positioned around the rotating word ── */}
      {icons?.map((ico) => (
        <div
          key={ico.key}
          aria-hidden
          className="absolute pointer-events-none select-none"
          style={{
            left:  ico.left,
            top:   ico.top,
            width: ICON_SIZE,
            height: ICON_SIZE,
            zIndex: 6,
            opacity: iconsVisible ? 1 : 0,
            transform: `scale(${iconsVisible ? 1 : 0.2})`,
            transition: [
              `opacity ${HERO_FADE_MS}ms ease`,
              `transform ${HERO_FADE_MS}ms cubic-bezier(0.34, 1.56, 0.64, 1)`,
            ].join(", "),
          }}
        >
          {/* Floating bob wrapper */}
          <div
            style={{
              animation: `gf-float ${ico.floatDur}s ease-in-out ${ico.floatDelay}s infinite`,
              width: "100%",
              height: "100%",
            }}
          >
            {/* Colored icon — CSS mask applies native color to the monochrome SVG */}
            <div
              style={{
                width: "100%",
                height: "100%",
                backgroundColor: ico.param.color,
                opacity: 0.68,
                maskImage: `url('${ico.param.src}')`,
                maskSize: "contain",
                maskRepeat: "no-repeat",
                maskPosition: "center",
                WebkitMaskImage: `url('${ico.param.src}')`,
                WebkitMaskSize: "contain",
                WebkitMaskRepeat: "no-repeat",
                WebkitMaskPosition: "center",
              }}
            />
          </div>
        </div>
      ))}

      {/* ── Main content ── */}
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
              className={cn(
                "mb-6 px-3 py-1 text-sm font-medium hover:bg-[#f35704]/15 hover:scale-105 transition-all cursor-default animate-pulse-slow",
                MARKETING_BADGE
              )}
            >
              <Zap className="size-3.5 mr-1.5 animate-pulse" aria-hidden />
              {m.hero.badge}
            </Badge>
          </div>

          <h1
            className={cn(
              "font-impact flex flex-col items-center text-[min(3.75rem,calc((100vw-2rem)/14))] sm:text-[min(3.75rem,calc((100vw-4rem)/16))] lg:text-6xl tracking-tight leading-[1.08] transition-all duration-700 ease-out",
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
            style={{ transitionDelay: "100ms" }}
          >
            <span className="whitespace-nowrap text-[#061939]">
              <span className="gf-hero-surveillez-glow">{m.hero.monitor}</span> {m.hero.any}{" "}
              <span className="relative inline-grid justify-items-start align-bottom text-left">
                {/* Invisible spacer = widest word "paramètre" — used as stable position ref */}
                <span
                  ref={spacerRef}
                  className="invisible col-start-1 row-start-1 justify-self-start whitespace-nowrap"
                  aria-hidden
                >
                  {m.hero.spacerWord}
                </span>
                {/* The rotating word — ref used to measure its position */}
                <span
                  ref={wordRef}
                  className={cn(
                    "col-start-1 row-start-1 w-max max-w-full justify-self-start whitespace-nowrap gf-hero-word-gradient transition-all duration-300 ease-out motion-reduce:transition-none",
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
            <span className="whitespace-nowrap text-[#061939]">
              {m.hero.realtime}
            </span>
          </h1>

          <p
            className={cn(
              "gf-hero-subtitle-shadow mt-6 text-lg sm:text-xl text-[#061939]/80 text-balance max-w-2xl mx-auto leading-relaxed transition-all duration-700 ease-out",
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
            style={{ transitionDelay: "200ms" }}
          >
            {m.hero.subtitle}
          </p>

          <div
            className={cn(
              "mt-8 flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground transition-all duration-700 ease-out",
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
            style={{ transitionDelay: "300ms" }}
          >
            <span className="inline-flex items-center gap-1.5 group cursor-default">
              <Radio className={cn("size-4 group-hover:scale-110 transition-transform", MARKETING_ICON_ACCENT)} aria-hidden />
              {m.hero.instantUpdates}
            </span>
            <span className="hidden sm:inline text-border">|</span>
            <span className="inline-flex items-center gap-1.5 group cursor-default">
              <Shield className={cn("size-4 group-hover:scale-110 transition-transform", MARKETING_ICON_ACCENT)} aria-hidden />
              {m.hero.securedData}
            </span>
            <span className="hidden sm:inline text-border">|</span>
            <span className="inline-flex items-center gap-1.5 group cursor-default">
              <Zap className={cn("size-4 group-hover:scale-110 transition-transform", MARKETING_ICON_ACCENT)} aria-hidden />
              {m.hero.emailAlerts}
            </span>
          </div>

          <div
            className={cn(
              "mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 transition-all duration-700 ease-out",
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
            style={{ transitionDelay: "400ms" }}
          >
            <Link href="/register" className={cn(MARKETING_CTA_LG, "group")}>
              {m.hero.ctaStart}
              <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="#comment-ca-marche"
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "w-full sm:w-auto min-h-[48px] border-[#d4d4d8] bg-white backdrop-blur-sm hover:bg-white hover:border-[#061939]/20 hover:text-[#061939] hover:scale-105 transition-all group shadow-sm"
              )}
            >
              <Play className="size-4 group-hover:scale-110 transition-transform" />
              {m.hero.ctaHowItWorks}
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
            {m.hero.usedByTeams}
          </p>
          <div className="relative mt-5 mx-auto overflow-hidden w-full max-w-[280px] sm:max-w-[450px]">
            <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
            <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />
            <div className="animate-marquee">
              {[...m.partnerLogos, ...m.partnerLogos].map((nom, i) => (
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

      <style jsx global>{`
        /* Touches orange légères — ambiance chaleureuse */
        .gf-hero-orange-tint {
          background:
            radial-gradient(ellipse 42% 38% at 92% 12%, rgba(243, 87, 4, 0.11), transparent 72%),
            radial-gradient(ellipse 38% 34% at 6% 78%, rgba(243, 87, 4, 0.09), transparent 70%),
            radial-gradient(ellipse 36% 32% at 78% 88%, rgba(243, 87, 4, 0.07), transparent 68%);
          pointer-events: none;
        }

        /* Voile blanc — atténue le planisphère de 20 % (hero uniquement) */
        .gf-hero-planisphere-veil {
          background: rgba(255, 255, 255, 0.2);
          pointer-events: none;
        }

        /* Légère chaleur sur les bords de la carte */
        .gf-hero-orange-accent {
          background:
            radial-gradient(ellipse 55% 48% at 18% 28%, rgba(243, 87, 4, 0.06), transparent 72%),
            radial-gradient(ellipse 50% 44% at 82% 42%, rgba(243, 87, 4, 0.08), transparent 70%);
          mix-blend-mode: multiply;
          opacity: 0.85;
          pointer-events: none;
        }

        .gf-hero-surveillez-glow {
          text-shadow:
            0 0 12px rgba(243, 87, 4, 0.85),
            0 0 28px rgba(243, 87, 4, 0.55),
            0 0 48px rgba(243, 87, 4, 0.35),
            0 2px 4px rgba(243, 87, 4, 0.4);
        }

        .gf-hero-subtitle-shadow {
          -webkit-text-stroke: 0.35px rgba(255, 255, 255, 0.85);
          paint-order: stroke fill;
          text-shadow:
            /* contour blanc épais — 8 directions */
            -4px -4px 0 rgba(255, 255, 255, 1),
            4px -4px 0 rgba(255, 255, 255, 1),
            -4px 4px 0 rgba(255, 255, 255, 1),
            4px 4px 0 rgba(255, 255, 255, 1),
            0 -4px 0 rgba(255, 255, 255, 1),
            0 4px 0 rgba(255, 255, 255, 1),
            -4px 0 0 rgba(255, 255, 255, 1),
            4px 0 0 rgba(255, 255, 255, 1),
            -3px -3px 0 rgba(255, 255, 255, 1),
            3px -3px 0 rgba(255, 255, 255, 1),
            -3px 3px 0 rgba(255, 255, 255, 1),
            3px 3px 0 rgba(255, 255, 255, 1),
            -2px 0 0 rgba(255, 255, 255, 1),
            2px 0 0 rgba(255, 255, 255, 1),
            0 -2px 0 rgba(255, 255, 255, 1),
            0 2px 0 rgba(255, 255, 255, 1),
            /* halo diffus large */
            0 0 24px rgba(255, 255, 255, 1),
            0 0 48px rgba(255, 255, 255, 0.95),
            0 0 80px rgba(255, 255, 255, 0.9),
            0 0 120px rgba(255, 255, 255, 0.75);
        }

        .gf-hero-word-gradient {
          background: linear-gradient(
            90deg,
            #f35704 0%,
            #e04e03 45%,
            #f35704 75%,
            #e04e03 100%
          );
          background-size: 200% 100%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          color: transparent;
          animation: hero-gradient-shift 6s ease-in-out infinite;
        }

        @keyframes hero-gradient-shift {
          0%, 100% { background-position: 0% 50%; }
          50%       { background-position: 100% 50%; }
        }

        @keyframes gf-float {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-7px); }
        }

        @keyframes marquee {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }

        .animate-marquee {
          display: flex;
          width: max-content;
          animation: marquee 25s linear infinite;
        }

        @keyframes pulse-slow {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.8; }
        }

        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-marquee,
          .animate-pulse-slow,
          .gf-hero-word-gradient {
            animation: none !important;
          }
          .gf-hero-word-gradient {
            background-position: 0% 50%;
          }
        }
      `}</style>
    </section>
  );
}
