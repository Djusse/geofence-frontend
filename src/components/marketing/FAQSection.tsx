"use client";

import { FAQ_ITEMS } from "@/lib/marketing-content";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { RevealSection } from "@/components/marketing/RevealSection";
import { SectionHeader } from "@/components/marketing/SectionHeader";

export function FAQSection() {
  return (
    <section id="faq" className="py-16 sm:py-24 bg-white">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <SectionHeader
          badge="FAQ"
          title="Questions fréquentes"
          description="Tout ce que vous devez savoir avant de démarrer avec Geofence."
        />

        <RevealSection delay={150}>
          <Accordion className="w-full rounded-xl border bg-card px-4">
            {FAQ_ITEMS.map((item, i) => (
              <AccordionItem key={item.question} value={`faq-${i}`}>
                <AccordionTrigger className="text-left hover:no-underline py-4 hover:text-[#157a62] dark:hover:text-[#1fa882]">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4">
                  {item.reponse}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </RevealSection>
      </div>
    </section>
  );
}
