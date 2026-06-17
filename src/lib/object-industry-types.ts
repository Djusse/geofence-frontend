export const INDUSTRY_TYPE_KEYS = [
  "agriculture",
  "construction",
  "energy",
  "environment",
  "industry",
  "logistics",
  "health",
  "security",
  "smartCity",
  "technology",
  "other",
] as const;

export type IndustryTypeKey = (typeof INDUSTRY_TYPE_KEYS)[number];

/** Legacy French labels stored before i18n keys were introduced. */
export const LEGACY_INDUSTRY_LABELS: Record<string, IndustryTypeKey> = {
  Agriculture: "agriculture",
  "BTP / Construction": "construction",
  Énergie: "energy",
  Environnement: "environment",
  Industrie: "industry",
  "Logistique & Transport": "logistics",
  Santé: "health",
  Sécurité: "security",
  "Smart City": "smartCity",
  Technologie: "technology",
  Autre: "other",
};

export function resolveIndustryTypeKey(value: string): IndustryTypeKey | null {
  if ((INDUSTRY_TYPE_KEYS as readonly string[]).includes(value)) {
    return value as IndustryTypeKey;
  }
  return LEGACY_INDUSTRY_LABELS[value] ?? null;
}
