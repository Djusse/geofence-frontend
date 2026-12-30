
import { intlLocale } from "@/i18n/tr";
import { DeviseAbonnement } from "@/types/subscriptions";

export const DEVISES_PLAN_DISPONIBLES: DeviseAbonnement[] = [
  DeviseAbonnement.EUR,
  DeviseAbonnement.USD,
  DeviseAbonnement.FCFA,
];

export function normaliserDevisePlan(devise: string): DeviseAbonnement {
  const upper = devise.trim().toUpperCase();
  if (upper === DeviseAbonnement.USD) return DeviseAbonnement.USD;
  if (upper === DeviseAbonnement.FCFA || upper === "XAF" || upper === "XOF") {
    return DeviseAbonnement.FCFA;
  }
  return DeviseAbonnement.EUR;
}

export function formaterPrixPlan(
  prix: number,
  devise: string,
  options: { freeLabel: string; perMonthSuffix: string; locale?: string }
): string {
  if (prix === 0) return options.freeLabel;

  const d = normaliserDevisePlan(devise);
  const locale = options.locale ?? intlLocale();

  if (d === DeviseAbonnement.FCFA) {
    return `${Math.round(prix).toLocaleString(locale)} FCFA${options.perMonthSuffix}`;
  }
  if (d === DeviseAbonnement.USD) {
    return `$${prix.toFixed(2)}${options.perMonthSuffix}`;
  }
  return `${prix.toFixed(2)} €${options.perMonthSuffix}`;
}

export function formaterSeulPrixPlan(
  prix: number,
  devise: string,
  locale = intlLocale()
): string {
  const d = normaliserDevisePlan(devise);
  if (d === DeviseAbonnement.FCFA) {
    return `${Math.round(prix).toLocaleString(locale)} FCFA`;
  }
  if (d === DeviseAbonnement.USD) {
    return `$${prix.toFixed(2)}`;
  }
  return `${prix.toFixed(2)} €`;
}

export function suffixePrixMensuel(
  devise: DeviseAbonnement,
  labels: { eur: string; usd: string; fcfa: string }
): string {
  switch (devise) {
    case DeviseAbonnement.USD:
      return labels.usd;
    case DeviseAbonnement.FCFA:
      return labels.fcfa;
    default:
      return labels.eur;
  }
}

/** Montant dans sa devise : « 12 500 FCFA », « 29,99 € ». Le franc CFA n'a pas de code accepté par Intl. */
export function formaterMontant(montant: number, devise: string): string {
  const locale = intlLocale();
  if (normaliserDevisePlan(devise) === DeviseAbonnement.FCFA) {
    return `${montant.toLocaleString(locale, { maximumFractionDigits: 0 })} FCFA`;
  }
  return montant.toLocaleString(locale, {
    style: "currency", currency: normaliserDevisePlan(devise), currencyDisplay: "narrowSymbol",
    minimumFractionDigits: Number.isInteger(montant) ? 0 : 2,
  });
}
