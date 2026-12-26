"use client";

import { useEffect, useRef } from "react";
import { Bell } from "lucide-react";
import { useMarketingContent } from "@/hooks/useMarketingContent";

const LABEL =
  "absolute left-0 top-0 whitespace-nowrap rounded-xl bg-white px-3.5 py-2 text-[#061939] will-change-transform";
const SENSOR =
  "absolute left-0 top-0 hidden whitespace-nowrap rounded-xl border border-white/15 bg-[#0d2a52]/90 px-3.5 py-2 text-white transition-opacity duration-300 will-change-transform sm:block";

/** Ville 3D du hero : données fictives, dessinées par `startHeroCity`. */
export function HeroDemo() {
  const { demo } = useMarketingContent().hero;
  const rootRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const truckRef = useRef<HTMLDivElement>(null);
  const sensorRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    const scene = sceneRef.current;
    if (!root || !scene) return;
    let stop: (() => void) | undefined;
    let cancelled = false;

    // Positions écrites directement dans le DOM : pas de rendu React par image.
    const place = (el: HTMLElement | null, p: { x: number; y: number }) => {
      if (!el) return;
      const half = el.offsetWidth / 2 + 12;
      const x = Math.min(Math.max(p.x, half), scene.clientWidth - half);
      el.style.transform = `translate(${x}px, ${p.y - 10}px) translate(-50%, -100%)`;
    };

    // Three.js n'est téléchargé qu'ici, une fois la page affichée.
    import("@/lib/hero-city")
      .then(({ startHeroCity }) => {
        if (cancelled) return;
        stop = startHeroCity(scene, {
          still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onFrame: ({ breached, truck, sensors }) => {
            root.dataset.breached = String(breached);
            root.dataset.ready = "true";
            place(truckRef.current, truck);
            sensors.forEach((p, i) => {
              const el = sensorRefs.current[i];
              place(el, p);
              // L'étiquette du camion est prioritaire quand il passe devant un capteur.
              const hidden = Math.abs(p.x - truck.x) < 155 && Math.abs(p.y - truck.y) < 70;
              if (el) el.style.opacity = hidden ? "0" : "1";
            });
          },
        });
      })
      // Sans WebGL, le hero reste un aplat bleu nuit avec son texte.
      .catch((err) => console.warn("Scène 3D indisponible :", err));

    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={demo.ariaLabel}
      data-breached="false"
      className="group/demo relative h-[470px] overflow-hidden sm:h-[520px] lg:absolute lg:inset-0 lg:h-auto"
    >

      <div className="absolute inset-0 opacity-0 transition-opacity duration-1000 group-data-[ready=true]/demo:opacity-100">
        <div ref={sceneRef} className="absolute inset-0" />
        {demo.sensors.map((sensor, i) => (
          <div
            key={sensor.name}
            ref={(el) => {
              sensorRefs.current[i] = el;
            }}
            className={SENSOR}
          >
            <p className="text-xs text-white/70">{sensor.name}</p>
            <p className="text-sm font-semibold">{sensor.value}</p>
          </div>
        ))}

        <div ref={truckRef} className={LABEL}>
          <p className="text-sm font-semibold">{demo.object}</p>
          <div className="grid text-[13px]">
            <span className="col-start-1 row-start-1 text-[#4a5f7a] transition-opacity group-data-[breached=true]/demo:opacity-0">
              {demo.inside}
            </span>
            <span className="col-start-1 row-start-1 font-medium text-[#c24403] opacity-0 transition-opacity group-data-[breached=true]/demo:opacity-100">
              {demo.outside}
            </span>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-5 bottom-5 flex translate-y-6 items-start gap-3.5 rounded-2xl bg-white p-4 text-[#061939] opacity-0 shadow-[0_24px_60px_rgba(0,0,0,0.45)] transition duration-500 ease-out group-data-[breached=true]/demo:translate-y-0 group-data-[breached=true]/demo:opacity-100 motion-reduce:transition-none sm:inset-x-auto sm:right-8 sm:w-[22rem] lg:bottom-10 xl:right-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#f35704] text-white">
          <Bell className="size-[18px]" aria-hidden />
        </span>
        <div>
          <p className="font-semibold leading-snug">{demo.alert}</p>
          <p className="mt-1 text-sm text-[#4a5f7a]">{demo.notified}</p>
        </div>
      </div>
    </div>
  );
}
