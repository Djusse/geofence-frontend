"use client";

/**
 * Hero Section - Version 3 : Moderne avec Micro-interactions
 * - Animations au scroll (fade-in, slide-up)
 * - KPIs avec compteur animé
 * - Gradient de fond animé
 * - Icônes avec animation au hover
 * - Graphique avec effet de dessin progressif
 * - Effet glassmorphism renforcé
 */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Play, Radio, Shield, Zap } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { LOGOS_PARTENAIRES } from "@/lib/marketing-content";

const KPI_DATA = [
  { label: "Objets actifs", value: 127, trend: "+12%", positive: true },
  { label: "Alertes aujourd'hui", value: 8, trend: "-3", positive: false },
  { label: "Mesures / h", value: 4200, trend: "+18%", positive: true },
] as const;

const CHART_HEIGHTS = [40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 88];

function useCountUp(end: number, duration: number = 2000, shouldStart: boolean = false) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!shouldStart) return;

    let startTime: number | null = null;
    let animationFrame: number;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);

      // Easing function (easeOutExpo)
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

      setCount(Math.floor(easeProgress * end));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration, shouldStart]);

  return count;
}

function formatKpiValue(value: number, label: string): string {
  if (label.includes("Mesures")) {
    return `${(value / 1000).toFixed(1)}k`;
  }
  return value.toString();
}

function KpiCard({
  kpi,
  index,
  isVisible,
}: {
  kpi: typeof KPI_DATA[number];
  index: number;
  isVisible: boolean;
}) {
  const count = useCountUp(kpi.value, 2000, isVisible);
  const displayValue = formatKpiValue(count, kpi.label);

  return (
    <div
      className={cn(
        "p-4 sm:p-6 text-center bg-card/50 backdrop-blur-sm transition-all duration-700",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      )}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      <p className="text-2xl sm:text-3xl font-bold text-primary tabular-nums glow-text">
        {displayValue}
      </p>
      <p className="text-xs sm:text-sm text-muted-foreground mt-1">{kpi.label}</p>
      <p
        className={cn(
          "text-xs mt-0.5 font-medium transition-colors",
          kpi.positive ? "text-gf-success" : "text-muted-foreground"
        )}
      >
        {kpi.trend}
      </p>
    </div>
  );
}

export function HeroSection() {
  const [isVisible, setIsVisible] = useState(false);
  const [chartVisible, setChartVisible] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Déclencher les animations au chargement
    const timer = setTimeout(() => setIsVisible(true), 100);
    const chartTimer = setTimeout(() => setChartVisible(true), 800);

    return () => {
      clearTimeout(timer);
      clearTimeout(chartTimer);
    };
  }, []);

  return (
    <section className="relative overflow-hidden border-b border-border/60" ref={heroRef}>
      {/* Gradient animé en arrière-plan */}
      <div className="absolute inset-0 gf-hero-mesh animate-gradient" aria-hidden />

      {/* Grille de points */}
      <div
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.06]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%232563eb' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
        aria-hidden
      />

      {/* Effet de lumière flottante */}
      <div
        className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] animate-float"
        aria-hidden
      />
      <div
        className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px] animate-float-delayed"
        aria-hidden
      />

      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:py-28 sm:px-6 lg:py-32">
        <div className="mx-auto max-w-3xl text-center">
          {/* Badge avec animation */}
          <div
            className={cn(
              "transition-all duration-700 ease-out",
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
            )}
          >
            <Badge
              variant="secondary"
              className="mb-6 border border-primary/20 bg-primary/10 text-primary px-3 py-1 text-sm font-medium hover:bg-primary/15 hover:scale-105 transition-all cursor-default animate-pulse-slow"
            >
              <Zap className="size-3.5 mr-1.5 animate-pulse" aria-hidden />
              Monitoring IoT nouvelle génération
            </Badge>
          </div>

          {/* Titre avec gradient animé */}
          <h1
            className={cn(
              "text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl text-balance transition-all duration-700 ease-out",
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
            style={{ transitionDelay: "100ms" }}
          >
            Surveillez vos objets connectés{" "}
            <span className="gf-text-gradient-animated inline-block">
              en temps réel
            </span>
          </h1>

          {/* Description */}
          <p
            className={cn(
              "mt-6 text-lg text-muted-foreground text-balance max-w-2xl mx-auto leading-relaxed transition-all duration-700 ease-out",
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
            style={{ transitionDelay: "200ms" }}
          >
            Geofence transforme les données de vos capteurs en alertes actionnables.
            Cartes interactives, graphiques live et API REST — tout en un seul endroit.
          </p>

          {/* Features avec icônes animées */}
          <div
            className={cn(
              "mt-8 flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground transition-all duration-700 ease-out",
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
            style={{ transitionDelay: "300ms" }}
          >
            <span className="inline-flex items-center gap-1.5 group cursor-default">
              <Radio
                className="size-4 text-primary group-hover:scale-110 transition-transform"
                aria-hidden
              />
              Temps réel
            </span>
            <span className="hidden sm:inline text-border">|</span>
            <span className="inline-flex items-center gap-1.5 group cursor-default">
              <Shield
                className="size-4 text-primary group-hover:scale-110 transition-transform"
                aria-hidden
              />
              Données sécurisées
            </span>
            <span className="hidden sm:inline text-border">|</span>
            <span className="inline-flex items-center gap-1.5 group cursor-default">
              <Zap
                className="size-4 text-primary group-hover:scale-110 transition-transform"
                aria-hidden
              />
              API REST
            </span>
          </div>

          {/* Boutons CTA avec effets avancés */}
          <div
            className={cn(
              "mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 transition-all duration-700 ease-out",
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
            style={{ transitionDelay: "400ms" }}
          >
            <Link
              href="/register"
              className={cn(
                buttonVariants({ size: "lg" }),
                "w-full sm:w-auto min-h-[48px] shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:shadow-xl transition-all hover:scale-105 relative overflow-hidden group"
              )}
            >
              {/* Effet de brillance au hover */}
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />
              <span className="relative flex items-center gap-2">
                Commencer gratuitement
                <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
            <Link
              href="/documentation-api"
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "w-full sm:w-auto min-h-[48px] border-primary/30 bg-background/60 backdrop-blur-sm hover:bg-primary/5 hover:border-primary/50 hover:scale-105 transition-all group"
              )}
            >
              <Play className="size-4 group-hover:scale-110 transition-transform" />
              Voir la documentation API
            </Link>
          </div>
        </div>

        {/* Dashboard preview avec animations */}
        <div
          className={cn(
            "mt-16 mx-auto max-w-4xl transition-all duration-1000 ease-out",
            isVisible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-8 scale-95"
          )}
          style={{ transitionDelay: "500ms" }}
        >
          <div className="rounded-2xl border border-primary/15 bg-card/80 backdrop-blur-md shadow-2xl shadow-primary/10 overflow-hidden ring-1 ring-primary/10 hover:shadow-primary/20 hover:scale-[1.02] transition-all duration-500">
            {/* Barre de fenêtre */}
            <div className="flex items-center gap-2 border-b border-border/60 bg-muted/40 px-4 py-2.5">
              <span className="size-2.5 rounded-full bg-gf-danger/80 hover:bg-gf-danger transition-colors" aria-hidden />
              <span className="size-2.5 rounded-full bg-gf-warning/80 hover:bg-gf-warning transition-colors" aria-hidden />
              <span className="size-2.5 rounded-full bg-gf-success/80 hover:bg-gf-success transition-colors" aria-hidden />
              <span className="ml-2 text-xs text-muted-foreground font-mono">
                app.geofence.io/dashboard
              </span>
            </div>

            {/* KPIs avec compteurs animés */}
            <div className="grid grid-cols-3 divide-x divide-border/60">
              {KPI_DATA.map((kpi, index) => (
                <KpiCard key={kpi.label} kpi={kpi} index={index} isVisible={isVisible} />
              ))}
            </div>

            {/* Graphique avec animation de dessin */}
            <div className="relative h-36 sm:h-44 bg-gradient-to-br from-primary/15 via-primary/5 to-transparent px-6 pb-6 pt-4 overflow-hidden">
              <div
                className="absolute inset-0 bg-[linear-gradient(to_right,oklch(0.546_0.215_262.88/0.06)_1px,transparent_1px),linear-gradient(to_bottom,oklch(0.546_0.215_262.88/0.06)_1px,transparent_1px)] bg-[size:24px_24px]"
                aria-hidden
              />
              <div className="relative flex gap-1.5 items-end h-24 sm:h-28">
                {CHART_HEIGHTS.map((h, i) => (
                  <div
                    key={i}
                    className={cn(
                      "flex-1 max-w-5 rounded-t-md bg-gradient-to-t from-primary to-primary/50 transition-all duration-1000 ease-out hover:from-primary/80 hover:to-primary/60",
                      chartVisible ? "opacity-100" : "opacity-0"
                    )}
                    style={{
                      height: chartVisible ? `${h}%` : "0%",
                      transitionDelay: `${i * 50}ms`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Social proof avec fade-in */}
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
          <div className="mt-5 flex flex-wrap items-center justify-center gap-8 sm:gap-12">
            {LOGOS_PARTENAIRES.map((nom, i) => (
              <span
                key={nom}
                className={cn(
                  "text-sm font-semibold text-muted-foreground/70 hover:text-primary/80 transition-all duration-300 hover:scale-110 cursor-default",
                  isVisible ? "opacity-100" : "opacity-0"
                )}
                style={{ transitionDelay: `${900 + i * 50}ms` }}
              >
                {nom}
              </span>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }

        @keyframes float {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(20px, -20px); }
        }

        @keyframes float-delayed {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(-20px, 20px); }
        }

        @keyframes pulse-slow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.8; }
        }

        .animate-gradient {
          background-size: 400% 400%;
          animation: gradient 15s ease infinite;
        }

        .animate-float {
          animation: float 20s ease-in-out infinite;
        }

        .animate-float-delayed {
          animation: float-delayed 25s ease-in-out infinite;
        }

        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }

        .gf-text-gradient-animated {
          background: linear-gradient(
            -45deg,
            #667eea,
            #764ba2,
            #0ea5e9,
            #2563eb
          );
          background-size: 300% 300%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: gradient 8s ease infinite;
        }

        .glow-text {
          text-shadow: 0 0 20px rgba(37, 99, 235, 0.3);
        }
      `}</style>
    </section>
  );
}
