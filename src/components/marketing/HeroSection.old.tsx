import Link from "next/link";
import { ArrowRight, Play, Radio, Shield, Zap } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { LOGOS_PARTENAIRES } from "@/lib/marketing-content";

const KPI_DATA = [
  { label: "Objets actifs", value: "127", trend: "+12%", positive: true },
  { label: "Alertes aujourd'hui", value: "8", trend: "-3", positive: false },
  { label: "Mesures / h", value: "4.2k", trend: "+18%", positive: true },
] as const;

const CHART_HEIGHTS = [40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 88];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-border/60">
      <div className="absolute inset-0 gf-hero-mesh" aria-hidden />
      <div
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.06]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%232563eb' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
        aria-hidden
      />

      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:py-28 sm:px-6 lg:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <Badge
            variant="secondary"
            className="mb-6 border border-primary/20 bg-primary/10 text-primary px-3 py-1 text-sm font-medium"
          >
            <Zap className="size-3.5 mr-1.5" aria-hidden />
            Monitoring IoT nouvelle génération
          </Badge>

          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl text-balance">
            Surveillez vos objets connectés{" "}
            <span className="gf-text-gradient">en temps réel</span>
          </h1>

          <p className="mt-6 text-lg text-muted-foreground text-balance max-w-2xl mx-auto leading-relaxed">
            Geofence transforme les données de vos capteurs en alertes actionnables.
            Cartes interactives, graphiques live et API REST — tout en un seul endroit.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Radio className="size-4 text-primary" aria-hidden />
              Temps réel
            </span>
            <span className="hidden sm:inline text-border">|</span>
            <span className="inline-flex items-center gap-1.5">
              <Shield className="size-4 text-primary" aria-hidden />
              Données sécurisées
            </span>
            <span className="hidden sm:inline text-border">|</span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="size-4 text-primary" aria-hidden />
              API REST
            </span>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/register"
              className={cn(
                buttonVariants({ size: "lg" }),
                "w-full sm:w-auto min-h-[48px] shadow-lg shadow-primary/25 hover:shadow-primary/35 transition-shadow"
              )}
            >
              Commencer gratuitement
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/documentation-api"
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "w-full sm:w-auto min-h-[48px] border-primary/30 bg-background/60 backdrop-blur-sm hover:bg-primary/5 hover:border-primary/50"
              )}
            >
              <Play className="size-4" />
              Voir la documentation API
            </Link>
          </div>
        </div>

        {/* Dashboard preview */}
        <div className="mt-16 mx-auto max-w-4xl">
          <div className="rounded-2xl border border-primary/15 bg-card/80 backdrop-blur-md shadow-2xl shadow-primary/10 overflow-hidden ring-1 ring-primary/10">
            <div className="flex items-center gap-2 border-b border-border/60 bg-muted/40 px-4 py-2.5">
              <span className="size-2.5 rounded-full bg-gf-danger/80" aria-hidden />
              <span className="size-2.5 rounded-full bg-gf-warning/80" aria-hidden />
              <span className="size-2.5 rounded-full bg-gf-success/80" aria-hidden />
              <span className="ml-2 text-xs text-muted-foreground font-mono">
                app.geofence.io/dashboard
              </span>
            </div>

            <div className="grid grid-cols-3 divide-x divide-border/60">
              {KPI_DATA.map((kpi) => (
                <div key={kpi.label} className="p-4 sm:p-6 text-center bg-card/50">
                  <p className="text-2xl sm:text-3xl font-bold text-primary tabular-nums">
                    {kpi.value}
                  </p>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">{kpi.label}</p>
                  <p
                    className={cn(
                      "text-xs mt-0.5 font-medium",
                      kpi.positive ? "text-gf-success" : "text-muted-foreground"
                    )}
                  >
                    {kpi.trend}
                  </p>
                </div>
              ))}
            </div>

            <div className="relative h-36 sm:h-44 bg-gradient-to-br from-primary/15 via-primary/5 to-transparent px-6 pb-6 pt-4">
              <div className="absolute inset-0 bg-[linear-gradient(to_right,oklch(0.546_0.215_262.88/0.06)_1px,transparent_1px),linear-gradient(to_bottom,oklch(0.546_0.215_262.88/0.06)_1px,transparent_1px)] bg-[size:24px_24px]" aria-hidden />
              <div className="relative flex gap-1.5 items-end h-24 sm:h-28">
                {CHART_HEIGHTS.map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 max-w-5 rounded-t-md bg-gradient-to-t from-primary to-primary/50 transition-all"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Social proof */}
        <p className="mt-14 text-center text-xs text-muted-foreground uppercase tracking-widest font-medium">
          Utilisé par des équipes dans
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-8 sm:gap-12">
          {LOGOS_PARTENAIRES.map((nom) => (
            <span
              key={nom}
              className="text-sm font-semibold text-muted-foreground/70 hover:text-primary/80 transition-colors"
            >
              {nom}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
