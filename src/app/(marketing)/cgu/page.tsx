import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Conditions générales d'utilisation",
  path: "/cgu",
  noIndex: true,
});

export default function CGUPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 prose prose-sm dark:prose-invert">
      <h1>Conditions générales d&apos;utilisation</h1>
      <p className="text-muted-foreground">
        Document juridique à compléter avant mise en production. En attendant, l&apos;utilisation
        de la plateforme Yowfencer implique l&apos;acceptation des conditions présentées lors de
        l&apos;inscription.
      </p>
    </div>
  );
}
