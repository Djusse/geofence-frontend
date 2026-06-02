"use client";

/**
 * usePermissions — hook for fine-grained permission checks.
 *
 * Provides helpers to:
 *  - Check if the current user can access a set of roles
 *  - Check subscription-based creation limits
 *  - Imperatively redirect when a required role is missing
 *
 * Requirements: 1.3, 1.4, 1.5
 */

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { RoleUtilisateur } from "@/types/auth";
import { useAppSelector } from "@/store";

export function usePermissions() {
  const router = useRouter();
  const { utilisateur, isAuthenticated } = useAuth();

  // Subscription state — used for limit checks
  const abonnement = useAppSelector((state) =>
    // The subscription slice may not exist yet; fall back gracefully
    (state as Record<string, unknown>).abonnement ?? null
  );

  // ---------------------------------------------------------------------------
  // canAccess
  // ---------------------------------------------------------------------------

  /**
   * Returns true when the current user's role is in the provided list.
   * Always returns false when the user is not authenticated.
   */
  const canAccess = useCallback(
    (roles: RoleUtilisateur[]): boolean => {
      if (!isAuthenticated || !utilisateur) return false;
      return roles.includes(utilisateur.role);
    },
    [isAuthenticated, utilisateur]
  );

  // ---------------------------------------------------------------------------
  // canCreateObject
  // ---------------------------------------------------------------------------

  /**
   * Returns true when the user is allowed to create a new monitored object.
   *
   * Checks:
   *  1. User must be authenticated.
   *  2. If subscription data is available, the current object count must be
   *     below the plan limit.
   *
   * When subscription data is not yet loaded, optimistically returns true
   * (the API will enforce the limit server-side).
   */
  const canCreateObject = useCallback((): boolean => {
    if (!isAuthenticated || !utilisateur) return false;

    if (abonnement && typeof abonnement === "object") {
      const sub = abonnement as Record<string, unknown>;
      const currentCount =
        typeof sub.nombreObjets === "number" ? sub.nombreObjets : null;
      const maxCount =
        typeof sub.limiteObjets === "number" ? sub.limiteObjets : null;

      if (currentCount !== null && maxCount !== null) {
        return currentCount < maxCount;
      }
    }

    // No subscription data available — optimistic allow
    return true;
  }, [isAuthenticated, utilisateur, abonnement]);

  // ---------------------------------------------------------------------------
  // canCreateParameter
  // ---------------------------------------------------------------------------

  /**
   * Returns true when the user is allowed to create a new parameter.
   *
   * Same logic as canCreateObject but checks parameter limits.
   */
  const canCreateParameter = useCallback((): boolean => {
    if (!isAuthenticated || !utilisateur) return false;

    if (abonnement && typeof abonnement === "object") {
      const sub = abonnement as Record<string, unknown>;
      const currentCount =
        typeof sub.nombreParametres === "number" ? sub.nombreParametres : null;
      const maxCount =
        typeof sub.limiteParametres === "number" ? sub.limiteParametres : null;

      if (currentCount !== null && maxCount !== null) {
        return currentCount < maxCount;
      }
    }

    return true;
  }, [isAuthenticated, utilisateur, abonnement]);

  // ---------------------------------------------------------------------------
  // requireRole
  // ---------------------------------------------------------------------------

  /**
   * Redirects to /dashboard if the current user does not have the given role.
   * Use this imperatively inside event handlers or effects.
   */
  const requireRole = useCallback(
    (role: RoleUtilisateur): void => {
      if (!isAuthenticated || !utilisateur) {
        router.replace("/login");
        return;
      }
      if (utilisateur.role !== role) {
        router.replace("/dashboard");
      }
    },
    [isAuthenticated, utilisateur, router]
  );

  // ---------------------------------------------------------------------------
  // Convenience role flags
  // ---------------------------------------------------------------------------

  const isSuperAdmin = utilisateur?.role === RoleUtilisateur.SUPERADMIN;
  const isOrgAdmin = utilisateur?.role === RoleUtilisateur.PLATEFORME_ADMIN;
  const isParticulier = utilisateur?.role === RoleUtilisateur.PARTICULIER;

  return {
    canAccess,
    canCreateObject,
    canCreateParameter,
    requireRole,
    // Convenience flags
    isSuperAdmin,
    isOrgAdmin,
    isParticulier,
  };
}

export default usePermissions;
