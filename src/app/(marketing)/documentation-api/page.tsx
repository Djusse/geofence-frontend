import { ApiDocumentationContent } from "@/components/marketing/ApiDocumentationContent";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Documentation API",
  description:
    "Documentation technique de l'API REST Yeofencer : authentification, envoi de mesures, webhooks et exemples de code.",
  path: "/documentation-api",
});

export default function DocumentationApiPage() {
  return <ApiDocumentationContent />;
}
