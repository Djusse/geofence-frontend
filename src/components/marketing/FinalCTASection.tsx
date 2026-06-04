import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { RevealSection } from "@/components/marketing/RevealSection";

export function FinalCTASection() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <RevealSection variant="scale">
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] px-6 py-12 sm:px-12 sm:py-16 text-center text-white shadow-[0_25px_60px_rgba(0,0,0,0.6)]">
            <div
              className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: "url(/bgproductivity.webp)" }}
              aria-hidden
            />

            <div className="relative z-10">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
                Prêt à surveiller vos objets intelligemment ?
              </h2>
              <p className="mt-4 text-slate-100/95 max-w-xl mx-auto text-sm leading-relaxed drop-shadow-[0_1px_8px_rgba(0,0,0,0.55)]">
                Créez votre compte en quelques minutes. Aucune carte bancaire requise pour
                découvrir la plateforme.
              </p>

              <div className="mt-8 mx-auto w-[75%] max-w-[36rem]">
                <Image
                  src="/dashboard.png"
                  alt="Aperçu du tableau de bord Geofence"
                  width={1292}
                  height={896}
                  sizes="(max-width: 768px) 75vw, 36rem"
                  className="w-full h-auto rounded-2xl border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.5)] ring-1 ring-white/10"
                />
              </div>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/register"
                  className="w-full sm:w-auto relative group inline-flex items-center justify-center rounded-full p-[1.5px] bg-gradient-to-tr from-[#2fd5aa] via-[#fbbf24] to-[#f43f5e] hover:scale-105 active:scale-95 transition-all duration-300 shadow-[0_0_15px_rgba(47,213,170,0.15)] hover:shadow-[0_0_25px_rgba(244,63,94,0.35)]"
                >
                  <span className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#0d111d] hover:bg-[#161a27] px-8 py-3 text-sm font-bold text-white transition-colors duration-300">
                    Créer un compte gratuit
                    <ArrowRight className="size-4" />
                  </span>
                </Link>
                <Link
                  href="/tarifs"
                  className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-white hover:bg-slate-50 text-slate-900 border border-slate-200/50 px-8 py-3 text-sm font-bold shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-300 min-h-[48px]"
                >
                  Voir les tarifs
                </Link>
              </div>
            </div>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
