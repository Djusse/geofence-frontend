"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { RevealSection } from "@/components/marketing/RevealSection";
import { SectionHeader } from "@/components/marketing/SectionHeader";
import { useMarketingContent } from "@/hooks/useMarketingContent";

export function FAQSection() {
  const m = useMarketingContent();

  return (
    <section id="faq" className="py-16 sm:py-24 gf-marketing-section-alt">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <SectionHeader
          badge={m.faq.badge}
          title={m.faq.title}
          description={m.faq.description}
        />

        <RevealSection delay={150}>
          <Accordion className="w-full rounded-xl border bg-card px-4">
            {m.faq.items.map((item, i) => (
              <AccordionItem key={item.question} value={`faq-${i}`}>
                <AccordionTrigger className="text-left hover:no-underline py-4 hover:text-[#f35704]">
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
