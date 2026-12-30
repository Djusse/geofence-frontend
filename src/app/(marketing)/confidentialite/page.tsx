import { LegalNotice } from "@/components/marketing/LegalNotice";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Politique de confidentialité",
  path: "/confidentialite",
  noIndex: true,
});

export default function ConfidentialitePage() {
  return <LegalNotice page="confidentialite" />;
}
