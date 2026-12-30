"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Bell, Check } from "lucide-react";
import { useI18n } from "@/contexts/I18nProvider";
import { useMarketingContent } from "@/hooks/useMarketingContent";
import type { HeroScenario } from "@/lib/hero-city";
import { toIntlLocale } from "@/lib/locale-format";
import { cn } from "@/lib/utils";

/** Ancre positionnée par la scène ; l'étiquette elle-même flotte à l'intérieur. */
const ANCHOR = "absolute left-0 top-0 transition-opacity duration-300 will-change-transform";

/** Pastille d'état : cyan quand tout va bien, orange et plus rapide en alerte. */
function StatusDot({ alerting }: { alerting: boolean }) {
  return (
    <span className={cn("relative flex size-2 shrink-0", alerting ? "text-[#FF6B00]" : "text-cyan-300")} aria-hidden>
      <span
        className={cn(
          "absolute inset-0 rounded-full bg-current opacity-0",
          alerting
            ? "motion-safe:animate-[gf-ping_1.1s_ease-out_infinite]"
            : "motion-safe:animate-[gf-ping_2.6s_ease-out_infinite]",
        )}
      />
      <span className="relative size-2 rounded-full bg-current" />
    </span>
  );
}

interface SceneBadgeProps {
  name: string;
  alerting: boolean;
  /** Décalage du flottement, pour que les étiquettes ne bougent pas ensemble. */
  phase: number;
  children: ReactNode;
}

function SceneBadge({ name, alerting, phase, children }: SceneBadgeProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 whitespace-nowrap rounded-xl border bg-[#0F172A]/85 py-2 pl-3.5 pr-4 text-white shadow-[0_10px_30px_-10px_rgba(0,0,0,0.7)] transition-colors duration-300 motion-safe:animate-[gf-float_5s_ease-in-out_infinite]",
        alerting ? "border-[#FF6B00]/70" : "border-white/15",
      )}
      style={{ animationDelay: `${-phase}s` }}
    >
      <StatusDot alerting={alerting} />
      <div>
        <p className="text-xs text-slate-300">{name}</p>
        <div className={cn("text-sm font-semibold transition-colors duration-300", alerting && "text-[#FF8533]")}>
          {children}
        </div>
      </div>
    </div>
  );
}

/** Ville 3D du hero : données fictives, dessinées par `startHeroCity`. */
export function HeroDemo() {
  const { demo } = useMarketingContent().hero;
  const { locale } = useI18n();
  const [scenario, setScenario] = useState<HeroScenario | null>(null);
  // La carte garde le texte de la dernière alerte pendant qu'elle disparaît.
  const [card, setCard] = useState<{ scenario: HeroScenario; run: number }>({ scenario: "truck", run: 0 });
  const temperatureRef = useRef<HTMLSpanElement>(null);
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
        {/* Sur mobile, un capteur n'est étiqueté que pendant sa propre alerte. */}
        <div
          ref={(el) => {
            sensorRefs.current[0] = el;
          }}
          className={cn(ANCHOR, scenario !== "cold" && "max-sm:invisible")}
        >
          <SceneBadge name={demo.cold.name} alerting={scenario === "cold"} phase={0}>
            <span ref={temperatureRef} className="tabular-nums" />
          </SceneBadge>
        </div>
        <div
          ref={(el) => {
            sensorRefs.current[1] = el;
          }}
          className={cn(ANCHOR, scenario !== "pump" && "max-sm:invisible")}
        >
          <SceneBadge name={demo.pump.name} alerting={scenario === "pump"} phase={1.7}>
            {scenario === "pump" ? demo.pump.stopped : demo.pump.running}
          </SceneBadge>
        </div>
        {/* Sur mobile, elle masquerait le bâtiment en alerte */}
        <div ref={truckRef} className={cn(ANCHOR, scenario && !outside && "max-sm:invisible")}>
          <SceneBadge name={demo.object} alerting={outside} phase={3.2}>
            {outside ? demo.outside : demo.inside}
          </SceneBadge>
        </div>
      </div>

      <div
        className={cn(
          "absolute inset-x-5 bottom-5 rounded-2xl border border-[#FF6B00]/45 bg-[#0F172A]/80 p-5 text-white shadow-[0_0_48px_-12px_rgba(255,107,0,0.45),0_24px_60px_-12px_rgba(0,0,0,0.7)] backdrop-blur-xl transition duration-500 ease-out motion-reduce:transition-none sm:inset-x-auto sm:right-8 sm:w-[25.5rem] sm:p-6 lg:bottom-10 xl:right-[max(2rem,calc((100vw-80rem)/2+2rem))]",
          scenario ? "opacity-100" : "translate-y-6 opacity-0",
        )}
      >
        <div className="flex items-center gap-3.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#FF6B00]/40 bg-[#FF6B00]/15 text-[#FF8533]">
            <Bell className="size-[18px]" aria-hidden />
          </span>
          <p className="text-[1.0625rem] font-semibold leading-snug">{alert.title}</p>
        </div>
        {/* `key` relance la frise à chaque nouvelle alerte */}
        <div key={card.run} className="relative mt-6">
          <div className="absolute inset-x-[16.666%] top-[11px] h-0.5 rounded-full bg-white/15">
            <div className="h-full origin-left rounded-full bg-[#FF6B00] shadow-[0_0_10px_rgba(255,107,0,0.8)] motion-safe:animate-[gf-rail_2.2s_cubic-bezier(0.45,0,0.55,1)_0.3s_both]" />
          </div>
          <ol className="relative grid grid-cols-3">
            {alert.steps.map((step, i) => {
              const at = { animationDelay: `${0.2 + i * 1.1}s` };
              return (
                <li key={step} className="flex flex-col items-center gap-2.5 text-center text-[13px] font-medium leading-tight">
                  <span className="flex size-6 rounded-full border border-white/25 bg-[#1E293B]">
                    <span
                      className="-m-px flex size-6 shrink-0 items-center justify-center rounded-full bg-[#FF6B00] text-[#0F172A] motion-safe:animate-[gf-step-on_0.45s_cubic-bezier(0.34,1.56,0.64,1)_both]"
                      style={at}
                    >
                      <Check className="size-3.5" strokeWidth={3.5} aria-hidden />
                    </span>
                  </span>
                  <span className="motion-safe:animate-[gf-step-text_0.45s_ease-out_both]" style={at}>
                    {step}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
