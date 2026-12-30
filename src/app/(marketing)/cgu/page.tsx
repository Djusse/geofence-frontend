import { LegalNotice } from "@/components/marketing/LegalNotice";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Conditions générales d'utilisation",
  path: "/cgu",
  noIndex: true,
});

export default function CGUPage() {
  return <LegalNotice page="cgu" />;
}
