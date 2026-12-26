"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, Check } from "lucide-react";
import { useI18n } from "@/contexts/I18nProvider";
import { useMarketingContent } from "@/hooks/useMarketingContent";
import type { HeroScenario } from "@/lib/hero-city";
import { toIntlLocale } from "@/lib/locale-format";
import { cn } from "@/lib/utils";

const LABEL =
  "absolute left-0 top-0 whitespace-nowrap rounded-xl bg-white px-3.5 py-2 text-[#061939] transition-opacity duration-300 will-change-transform";
const SENSOR =
  "absolute left-0 top-0 whitespace-nowrap rounded-xl border px-3.5 py-2 transition-[opacity,color,background-color,border-color] duration-300 will-change-transform";
/** Sur mobile, un capteur n'est étiqueté que pendant sa propre alerte. */
const sensorTone = (alerting: boolean) =>
  alerting ? "border-white bg-white text-[#061939]" : "border-white/15 bg-[#0d2a52]/90 text-white max-sm:invisible";

/** Ville 3D du hero : données fictives, dessinées par `startHeroCity`. */
export function HeroDemo() {
  const { demo } = useMarketingContent().hero;
  const { locale } = useI18n();
  const [scenario, setScenario] = useState<HeroScenario | null>(null);
  // La carte garde le texte de la dernière alerte pendant qu'elle disparaît.
  const [card, setCard] = useState<{ scenario: HeroScenario; run: number }>({ scenario: "truck", run: 0 });
  const temperatureRef = useRef<HTMLParagraphElement>(null);
  const formatRef = useRef<Intl.NumberFormat>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const truckRef = useRef<HTMLDivElement>(null);
  const sensorRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    formatRef.current = new Intl.NumberFormat(toIntlLocale(locale), {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
  }, [locale]);

  useEffect(() => {
    const root = rootRef.current;
    const scene = sceneRef.current;
    if (!root || !scene) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    let current: HeroScenario | null = null;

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
          onFrame: ({ scenario: next, temperature, truck, sensors }) => {
            root.dataset.ready = "true";
            if (next !== current) {
              current = next;
              setScenario(next);
              if (next) setCard(({ run }) => ({ scenario: next, run: run + 1 }));
            }
            if (temperatureRef.current && formatRef.current) {
              const text = `${formatRef.current.format(temperature)} °C`;
              if (temperatureRef.current.textContent !== text) temperatureRef.current.textContent = text;
            }
            place(truckRef.current, truck);
            const alertingSensor = current === "cold" ? sensors[0] : current === "pump" ? sensors[1] : null;
            if (truckRef.current) {
              const covered = alertingSensor && Math.abs(alertingSensor.x - truck.x) < 155 && Math.abs(alertingSensor.y - truck.y) < 70;
              truckRef.current.style.opacity = covered ? "0" : "1";
            }
            sensors.forEach((p, i) => {
              const el = sensorRefs.current[i];
              place(el, p);
              // L'étiquette du camion est prioritaire, sauf si ce capteur est en alerte.
              const alerting = current === (i ? "pump" : "cold");
              const hidden = !alerting && Math.abs(p.x - truck.x) < 155 && Math.abs(p.y - truck.y) < 70;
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

  const alert = demo.alerts[card.scenario];
  const outside = scenario === "truck";

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={demo.ariaLabel}
      data-scenario={scenario ?? "none"}
      className="group/demo relative h-[470px] overflow-hidden sm:h-[520px] lg:absolute lg:inset-0 lg:h-auto"
    >
      <div className="absolute inset-0 opacity-0 transition-opacity duration-1000 group-data-[ready=true]/demo:opacity-100">
        <div ref={sceneRef} className="absolute inset-0" />
        <div
          ref={(el) => {
            sensorRefs.current[0] = el;
          }}
          className={cn(SENSOR, sensorTone(scenario === "cold"))}
        >
          <p className="text-xs opacity-75">{demo.cold.name}</p>
          <p
            ref={temperatureRef}
            className={cn("text-sm font-semibold tabular-nums", scenario === "cold" && "text-[#c24403]")}
          />
        </div>
        <div
          ref={(el) => {
            sensorRefs.current[1] = el;
          }}
          className={cn(SENSOR, sensorTone(scenario === "pump"))}
        >
          <p className="text-xs opacity-75">{demo.pump.name}</p>
          <p className={cn("text-sm font-semibold", scenario === "pump" && "text-[#c24403]")}>
            {scenario === "pump" ? demo.pump.stopped : demo.pump.running}
          </p>
        </div>

        {/* Sur mobile, elle masquerait le bâtiment en alerte */}
        <div ref={truckRef} className={cn(LABEL, scenario && !outside && "max-sm:invisible")}>
          <p className="text-sm font-semibold">{demo.object}</p>
          <div className="grid text-[13px]">
            <span className={cn("col-start-1 row-start-1 text-[#4a5f7a] transition-opacity", outside && "opacity-0")}>
              {demo.inside}
            </span>
            <span
              className={cn(
                "col-start-1 row-start-1 font-medium text-[#c24403] transition-opacity",
                !outside && "opacity-0",
              )}
            >
              {demo.outside}
            </span>
          </div>
        </div>
      </div>

      <div
        className={cn(
          "absolute inset-x-5 bottom-5 rounded-2xl bg-white p-4 text-[#061939] shadow-[0_24px_60px_rgba(0,0,0,0.45)] transition duration-500 ease-out motion-reduce:transition-none sm:inset-x-auto sm:right-8 sm:w-[25rem] sm:p-5 lg:bottom-10 xl:right-[max(2rem,calc((100vw-80rem)/2+2rem))]",
          scenario ? "opacity-100" : "translate-y-6 opacity-0",
        )}
      >
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f35704] text-white">
            <Bell className="size-[17px]" aria-hidden />
          </span>
          <p className="font-semibold leading-snug">{alert.title}</p>
        </div>
        {/* `key` relance l'enchaînement des étapes à chaque nouvelle alerte */}
        <ol key={card.run} className="mt-4 grid grid-cols-3">
          {alert.steps.map((step, i) => (
            <li key={step} className="relative">
              {i > 0 && (
                <span className="absolute right-[calc(50%+12px)] top-[11px] h-0.5 w-[calc(100%-24px)] bg-[#061939]/12">
                  <span
                    className="block h-full origin-left bg-[#f35704] motion-safe:animate-[gf-chain-line_0.45s_ease-out_both]"
                    style={{ animationDelay: `${i * 1.1 - 0.35}s` }}
                  />
                </span>
              )}
              <span
                className="relative flex flex-col items-center gap-2 text-center text-[13px] font-medium leading-tight motion-safe:animate-[gf-chain-step_0.4s_ease-out_both]"
                style={{ animationDelay: `${i * 1.1 + 0.1}s` }}
              >
                <span className="flex size-6 items-center justify-center rounded-full border-2 border-[#f35704] bg-white text-[#f35704]">
                  <Check className="size-3.5" strokeWidth={3.5} aria-hidden />
                </span>
                {step}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
