/**
 * SuperAdmin revenue API service.
 */

import apiClient, { USE_MOCKS } from "./api-client";
import type { ChiffreAffaires } from "@/types/admin";

const CHIFFRE_AFFAIRES_MOCK: ChiffreAffaires = {
  mrr: 12450,
  arr: 149400,
  variationMensuellePct: 7,
  devise: "EUR",
  evolution12Mois: Array.from({ length: 12 }, (_, index) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (11 - index));
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    return {
      periode: `${year}-${month}`,
      ca: 9000 + index * 280,
    };
  }),
  repartitionParPlan: [
    { plan: "Gratuit", abonnementsActifs: 680, montantMensuel: 0 },
    { plan: "Standard", abonnementsActifs: 420, montantMensuel: 4195.8 },
    { plan: "Business", abonnementsActifs: 38, montantMensuel: 1899.62 },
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
