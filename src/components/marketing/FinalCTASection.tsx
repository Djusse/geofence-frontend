import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function FinalCTASection() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="rounded-2xl bg-primary px-6 py-12 sm:px-12 sm:py-16 text-center text-primary-foreground">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Prêt à surveiller vos objets intelligemment ?
          </h2>
          <p className="mt-4 text-primary-foreground/80 max-w-xl mx-auto">
            Créez votre compte en quelques minutes. Aucune carte bancaire requise pour
            découvrir la plateforme.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/register"
              className={cn(
                buttonVariants({ size: "lg", variant: "secondary" }),
                "w-full sm:w-auto min-h-[48px]"
              )}
            >
              Créer un compte gratuit
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/tarifs"
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "w-full sm:w-auto min-h-[48px] border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              )}
            >
              Voir les tarifs
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
