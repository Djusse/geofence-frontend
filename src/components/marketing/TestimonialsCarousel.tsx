"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { TEMOIGNAGES } from "@/lib/marketing-content";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { RevealSection } from "@/components/marketing/RevealSection";

export function TestimonialsCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % TEMOIGNAGES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const t = TEMOIGNAGES[index];
  const initiales = t.nom
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2);

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <RevealSection className="text-center mb-10">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Ce que disent nos utilisateurs
          </h2>
        </RevealSection>

        <RevealSection variant="scale" delay={150}>
          <Card className="relative overflow-hidden">
            <CardContent className="p-8 sm:p-10 text-center">
              <div className="flex justify-center gap-0.5 mb-4" aria-label={`Note : ${t.note} sur 5`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={[
                      "size-4",
                      i < t.note ? "fill-amber-400 text-amber-400" : "text-muted",
                    ].join(" ")}
                    aria-hidden
                  />
                ))}
              </div>
              <blockquote className="text-lg sm:text-xl leading-relaxed text-balance">
                &ldquo;{t.texte}&rdquo;
              </blockquote>
              <div className="mt-6 flex items-center justify-center gap-3">
                <Avatar>
                  <AvatarFallback>{initiales}</AvatarFallback>
                </Avatar>
                <div className="text-left">
                  <p className="font-medium text-sm">{t.nom}</p>
                  <p className="text-xs text-muted-foreground">
                    {t.role} — {t.entreprise}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center justify-center gap-4 mt-6">
            <Button
              variant="outline"
              size="icon"
              onClick={() =>
                setIndex((i) => (i - 1 + TEMOIGNAGES.length) % TEMOIGNAGES.length)
              }
              aria-label="Témoignage précédent"
            >
              <ChevronLeft className="size-4" />
            </Button>
            <div className="flex gap-2" role="tablist" aria-label="Témoignages">
              {TEMOIGNAGES.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  onClick={() => setIndex(i)}
                  className={[
                    "h-2 rounded-full transition-all",
                    i === index ? "w-6 bg-primary" : "w-2 bg-muted-foreground/30",
                  ].join(" ")}
                  aria-label={`Témoignage ${i + 1}`}
                />
              ))}
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setIndex((i) => (i + 1) % TEMOIGNAGES.length)}
              aria-label="Témoignage suivant"
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
