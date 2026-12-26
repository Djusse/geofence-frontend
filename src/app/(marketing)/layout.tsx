import { MarketingHeader } from "@/components/marketing/MarketingHeader";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { displayFont } from "@/lib/hero-headline-font";
import { GF_MARKETING } from "@/lib/marketing-theme";
import { createPageMetadata, jsonLdPlateforme, jsonLdSoftwareApplication } from "@/lib/seo";

export const metadata = createPageMetadata({
  description:
    "Surveillez vos objets connectés en temps réel, configurez des règles d'alerte et recevez des notifications instantanées.",
});

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = [jsonLdPlateforme(), jsonLdSoftwareApplication()];

  return (
    <div className={`flex min-h-screen flex-col ${GF_MARKETING} ${displayFont.variable} bg-white`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <MarketingHeader />
      <main className="flex-1 bg-white">{children}</main>
      <MarketingFooter />
    </div>
  );
}
