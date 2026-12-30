"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SectionHeader } from "@/components/marketing/SectionHeader";
import { useMarketingContent } from "@/hooks/useMarketingContent";

export function FAQSection() {
  const { faq } = useMarketingContent();

  return (
    <section id="faq" className="scroll-mt-20 py-20 sm:py-24">
      <div className="mx-auto grid max-w-7xl px-5 sm:px-8 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <SectionHeader title={faq.title} description={faq.description} className="self-start lg:sticky lg:top-32" />
        <Accordion className="w-full gap-3" defaultValue={["faq-0"]}>
          {faq.items.map((item, i) => (
            <AccordionItem key={item.question} value={`faq-${i}`} className="rounded-2xl border border-[#0F172A]/12 px-5 transition-colors not-last:border-b data-open:border-transparent data-open:bg-[#f6f7f9] sm:px-6">
              <AccordionTrigger className="items-center gap-4 py-5 text-left text-base font-semibold hover:no-underline sm:text-lg **:data-[slot=accordion-trigger-icon]:size-5 **:data-[slot=accordion-trigger-icon]:text-[#FF6B00]">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="max-w-2xl pb-6 text-base leading-relaxed text-muted-foreground">
                {item.reponse}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
