"use client";

/**
 * OnboardingTour — guided introduction for new users.
 * Requirements: 20.1, 25.7, 25.8
 */

import { useCallback, useEffect, useState } from "react";
import { ChevronRight, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useOnboarding } from "@/hooks/useOnboarding";
import { useAppContent } from "@/hooks/useAppContent";

const TOOLTIP_WIDTH = 320;
const TOOLTIP_HEIGHT = 220;
const VIEWPORT_PAD = 16;
const SPOTLIGHT_PAD = 6;

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const SIDEBAR_SHELL_SELECTOR =
  ".gf-particulier-sidebar-shell, .gf-plateforme-sidebar-shell";

function isSidebarTarget(el: Element): boolean {
  return el.closest(SIDEBAR_SHELL_SELECTOR) !== null;
}

function getAppSidebarWidth(): number {
  const sidebars = document.querySelectorAll(SIDEBAR_SHELL_SELECTOR);
  for (const sidebar of sidebars) {
    const style = window.getComputedStyle(sidebar);
    if (style.display === "none") continue;
    return sidebar.getBoundingClientRect().width;
  }
  return 0;
}

function computeTooltipPosition(rect: DOMRect, el: Element): { top: number; left: number } {
  if (isSidebarTarget(el)) {
    const top = Math.min(
      Math.max(rect.top + rect.height / 2 - TOOLTIP_HEIGHT / 2, VIEWPORT_PAD),
      window.innerHeight - TOOLTIP_HEIGHT - VIEWPORT_PAD
    );
    const left = Math.min(
      rect.right + 16,
      window.innerWidth - TOOLTIP_WIDTH - VIEWPORT_PAD
    );
    return { top, left };
  }

  const top = Math.min(
    rect.bottom + 12,
    window.innerHeight - TOOLTIP_HEIGHT - VIEWPORT_PAD
  );
  const left = Math.min(
    Math.max(rect.left, getAppSidebarWidth() + VIEWPORT_PAD),
    window.innerWidth - TOOLTIP_WIDTH - VIEWPORT_PAD
  );
  return { top, left };
}

export function OnboardingTour() {
  const {
    actif,
    etape,
    etapeCourante,
    etapes,
    pourcentage,
    etapeSuivante,
    ignorer,
    totalEtapes,
  } = useOnboarding();
  const t = useAppContent().onboarding.tour;

  const [position, setPosition] = useState<{ top: number; left: number } | null>(
    null
  );
  const [spotlight, setSpotlight] = useState<Rect | null>(null);
  const [overlayLeft, setOverlayLeft] = useState(0);

  const updateLayout = useCallback(() => {
    if (!actif || !etape) {
      setPosition(null);
      setSpotlight(null);
      return;
    }

    const el = document.querySelector(etape.cible);
    if (!el) {
      setPosition(null);
      setSpotlight(null);
      return;
    }

    const rect = el.getBoundingClientRect();
    const sidebarWidth = getAppSidebarWidth();

    setOverlayLeft(sidebarWidth);
    setSpotlight({
      top: rect.top - SPOTLIGHT_PAD,
      left: rect.left - SPOTLIGHT_PAD,
      width: rect.width + SPOTLIGHT_PAD * 2,
      height: rect.height + SPOTLIGHT_PAD * 2,
    });
    setPosition(computeTooltipPosition(rect, el));

    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [actif, etape]);

  // Au montage et à chaque changement d'étape, on attend que le DOM soit
  // stable (sidebar animée, layout hydraté) avant de calculer la position.
  useEffect(() => {
    const frame = requestAnimationFrame(updateLayout);
    return () => cancelAnimationFrame(frame);
  }, [updateLayout]);

  // Second essai après 300 ms pour les cas où la sidebar anime son entrée
  useEffect(() => {
    if (!actif || !etape) return;
    const timer = setTimeout(updateLayout, 300);
    return () => clearTimeout(timer);
  }, [actif, etape, etapeCourante, updateLayout]);

  useEffect(() => {
    if (!actif || !etape) return;

    const el = document.querySelector(etape.cible);
    if (!el) return;

    el.classList.add("gf-onboarding-target");
    return () => {
      el.classList.remove("gf-onboarding-target");
    };
  }, [actif, etape, etapeCourante]);

  useEffect(() => {
    if (!actif) return;

    window.addEventListener("resize", updateLayout);
    window.addEventListener("scroll", updateLayout, true);
    return () => {
      window.removeEventListener("resize", updateLayout);
      window.removeEventListener("scroll", updateLayout, true);
    };
  }, [actif, updateLayout]);

  if (!actif || !etape) return null;

  const estDerniere = etapeCourante >= totalEtapes - 1;
  const hasParticulierSidebar = overlayLeft > 0;

  return (
    <>
      {/* Overlay — la sidebar reste visible, seul le contenu principal est assombri */}
      {hasParticulierSidebar ? (
        <div
          className="fixed inset-y-0 right-0 z-[60] bg-black/40 pointer-events-auto"
          style={{ left: overlayLeft }}
          aria-hidden
        />
      ) : (
        <div
          className="fixed inset-0 z-[60] bg-black/40 pointer-events-auto"
          aria-hidden
        />
      )}

      {/* Spotlight autour de la cible */}
      {spotlight && (
        <div
          className="gf-onboarding-spotlight pointer-events-none fixed z-[65] rounded-xl"
          style={{
            top: spotlight.top,
            left: spotlight.left,
            width: spotlight.width,
            height: spotlight.height,
          }}
          aria-hidden
        />
      )}

      {position && (
        <div
          className="fixed z-[70] w-[min(20rem,calc(100vw-2rem))] rounded-xl border bg-card p-4 shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-200"
          style={{ top: position.top, left: position.left }}
          role="dialog"
          aria-labelledby="onboarding-title"
          aria-describedby="onboarding-desc"
        >
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-primary">
              <Sparkles className="size-4" aria-hidden />
              <span className="text-xs font-medium">
                {t.step(etapeCourante + 1, totalEtapes)}
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={ignorer}
              aria-label={t.skipAria}
            >
              <X className="size-4" />
            </Button>
          </div>

          <h2 id="onboarding-title" className="font-semibold text-sm mb-1">
            {etape.titre}
          </h2>
          <p id="onboarding-desc" className="text-sm text-muted-foreground mb-4">
            {etape.description}
          </p>

          <Progress value={pourcentage} className="h-1.5 mb-4" aria-hidden />

          <div className="flex gap-2">
            <Button variant="ghost" size="sm" className="flex-1" onClick={ignorer}>
              {t.skip}
            </Button>
            <Button size="sm" className="flex-1" onClick={etapeSuivante}>
              {estDerniere ? t.finish : t.next}
              {!estDerniere && <ChevronRight className="size-4" />}
            </Button>
          </div>
        </div>
      )}

      {!position && (
        <div className="fixed bottom-4 left-4 right-4 z-[70] sm:left-auto sm:right-4 sm:w-80 rounded-xl border bg-card p-4 shadow-xl">
          <h2 className="font-semibold text-sm mb-1">{etape.titre}</h2>
          <p className="text-sm text-muted-foreground mb-4">{etape.description}</p>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={ignorer}>
              {t.skip}
            </Button>
            <Button size="sm" onClick={etapeSuivante}>
              {estDerniere ? t.finish : t.next}
            </Button>
          </div>
        </div>
      )}
    </>
  );
}

export default OnboardingTour;
