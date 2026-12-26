"use client";

import { tr } from "@/i18n/tr";

const PAGES = {
  cgu: () => ({
    title: tr("Conditions générales d'utilisation"),
    body: tr("Document juridique à compléter avant mise en production. En attendant, l'utilisation de la plateforme Yowfencer implique l'acceptation des conditions présentées lors de l'inscription."),
  }),
  confidentialite: () => ({
    title: tr("Politique de confidentialité"),
    body: tr("Document à compléter conformément au RGPD avant mise en production. Yowfencer s'engage à protéger vos données personnelles et vos mesures de monitoring."),
  }),
};

/** Texte des pages légales, dans la langue choisie. */
export function LegalNotice({ page }: { page: keyof typeof PAGES }) {
  const { title, body } = PAGES[page]();
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 prose prose-sm dark:prose-invert">
      <h1>{title}</h1>
      <p className="text-muted-foreground">{body}</p>
    </div>
  );
}
