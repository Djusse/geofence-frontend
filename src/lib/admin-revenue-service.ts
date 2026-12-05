/**
 * SuperAdmin revenue API service.
 */

import apiClient, { USE_MOCKS } from "./api-client";
import type { ChiffreAffaires } from "@/types/admin";

const EVOLUTION_12_MOIS = Array.from({ length: 12 }, (_, index) => {
  const date = new Date();
  date.setMonth(date.getMonth() - (11 - index));
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return {
    periode: `${year}-${month}`,
    ca: 9000 + index * 280,
  };
});

const REPARTITION_PAR_PLAN = [
  { plan: "Gratuit", abonnementsActifs: 680, montantMensuel: 0 },
  { plan: "Standard", abonnementsActifs: 420, montantMensuel: 4195.8 },
  { plan: "Business", abonnementsActifs: 38, montantMensuel: 1899.62 },
];

const CHIFFRE_AFFAIRES_MOCK: ChiffreAffaires = {
  // Legacy flat fields (première tranche, compatibilité ascendante)
  mrr: 12450,
  arr: 149400,
  variationMensuellePct: 7,
  devise: "EUR",
  evolution12Mois: EVOLUTION_12_MOIS,
  repartitionParPlan: REPARTITION_PAR_PLAN,
  // Ventilation multi-devises : le backoffice affiche un onglet par devise
  parDevise: [
    {
      devise: "EUR",
      mrr: 12450,
      arr: 149400,
      variationMensuellePct: 7,
      evolution12Mois: EVOLUTION_12_MOIS,
      repartitionParPlan: REPARTITION_PAR_PLAN,
    },
  ],
};

const adminRevenueService = {
  async obtenirChiffreAffaires(): Promise<ChiffreAffaires> {
    if (USE_MOCKS) return { ...CHIFFRE_AFFAIRES_MOCK };
    const { data } = await apiClient.get<ChiffreAffaires>("/admin/chiffre-affaires");
    return data;
  },
};

export default adminRevenueService;
