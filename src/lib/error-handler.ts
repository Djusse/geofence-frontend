/**
 * Centralized error handling — Requirements 16.1, 16.3
 */

import { tr } from "@/i18n/tr";
import type { Messages } from "@/i18n/locales/fr";

export interface UserFriendlyError {
  message: string;
  code?: string;
  status?: number;
  action?: "retry" | "redirectToLogin" | "none";
  severity: "error" | "warning";
}

export function normalizeError(
  err: unknown,
  messages?: Messages
): UserFriendlyError {
  const m = messages?.errors;

  if (err && typeof err === "object") {
    const e = err as Record<string, unknown>;
    const status =
      typeof e.status === "number"
        ? e.status
        : typeof e.statut === "number"
          ? e.statut
          : undefined;
    const message =
      typeof e.message === "string" ? e.message : undefined;

    if (status === 401) {
      return {
        message: m?.unauthorized ?? tr("Session expirée."),
        status: 401,
        action: "redirectToLogin",
        severity: "warning",
      };
    }
    if (status === 403) {
      return {
        message: m?.forbidden ?? tr("Accès refusé."),
        status: 403,
        action: "none",
        severity: "error",
      };
    }
    if (status === 404) {
      return {
        message: m?.notFound ?? tr("Ressource introuvable."),
        status: 404,
        action: "none",
        severity: "error",
      };
    }
    if (status === 429) {
      return {
        message: m?.rateLimit ?? tr("Trop de requêtes."),
        status: 429,
        action: "retry",
        severity: "warning",
      };
    }
    if (message) {
      return { message, status, action: "retry", severity: "error" };
    }
  }

  if (err instanceof TypeError && String(err).includes("fetch")) {
    return {
      message: m?.network ?? tr("Erreur réseau."),
      action: "retry",
      severity: "warning",
    };
  }

  return {
    message: m?.generic ?? tr("Une erreur inattendue s'est produite."),
    action: "retry",
    severity: "error",
  };
}

export function logClientError(error: Error, info?: string): void {
  if (process.env.NODE_ENV === "development") {
    console.error("[Yowfencer Error]", info, error);
  }
  // Production: brancher Sentry / LogRocket ici
}
