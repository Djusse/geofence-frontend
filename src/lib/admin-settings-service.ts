/**
 * SuperAdmin system settings API service.
 */

import apiClient, { USE_MOCKS } from "./api-client";
import type {
  ParametresSysteme,
  RequeteModifierParametresSysteme,
} from "@/types/admin";

const PARAMETRES_MOCK: ParametresSysteme = {
  seuilAlertesParJourGlobal: 10000,
  seuilMesuresParMinuteGlobal: 50000,
  modeMaintenance: false,
  messageMaintenanceFr:
    "La plateforme est en maintenance. Veuillez réessayer dans quelques minutes.",
  messageMaintenanceEn: "The platform is under maintenance. Please try again in a few minutes.",
  emailAlerteSysteme: "admin@yowfencer.com",
  emailRapportJournalier: "admin@yowfencer.com",
  envoyerRapportJournalier: true,
  retentionDonneesDefautJours: 90,
  retentionLogsJours: 30,
};

let parametresStore: ParametresSysteme = { ...PARAMETRES_MOCK };

const adminSettingsService = {
  async obtenirParametres(): Promise<ParametresSysteme> {
    if (USE_MOCKS) return { ...parametresStore };
    const { data } = await apiClient.get<ParametresSysteme>("/admin/parametres");
    return data;
  },

  /** Vrai tant que le superAdmin utilise le mot de passe d'installation. */
  async motDePasseParDefaut(): Promise<boolean> {
    if (USE_MOCKS) return false;
    const { data } = await apiClient.get<{ motDePasseParDefaut: boolean }>("/admin/securite");
    return data.motDePasseParDefaut;
  },

  async modifierParametres(
    payload: RequeteModifierParametresSysteme
  ): Promise<ParametresSysteme> {
    if (USE_MOCKS) {
      parametresStore = { ...parametresStore, ...payload };
      return { ...parametresStore };
    }
    const { data } = await apiClient.put<ParametresSysteme>("/admin/parametres", payload);
    return data;
  },
};

export default adminSettingsService;
