import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Politique de confidentialité",
  path: "/confidentialite",
  noIndex: true,
});

export default function ConfidentialitePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 prose prose-sm dark:prose-invert">
      <h1>Politique de confidentialité</h1>
      <p className="text-muted-foreground">
        Document à compléter conformément au RGPD avant mise en production. Yowfencer s&apos;engage
        à protéger vos données personnelles et vos mesures de monitoring.
      </p>
    </div>
  );
}
