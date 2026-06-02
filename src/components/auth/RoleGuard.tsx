"use client";

/**
 * RoleGuard — conditional rendering based on the current user's role.
 *
 * Renders `children` only when the authenticated user has one of the
 * specified roles. Renders `fallback` (or nothing) otherwise.
 *
 * Usage:
 *   // Show content only to superadmins
 *   <RoleGuard roles={[RoleUtilisateur.SUPERADMIN]}>
 *     <AdminPanel />
 *   </RoleGuard>
 *
 *   // Show alternative content to unauthorized users
 *   <RoleGuard
 *     roles={[RoleUtilisateur.PLATEFORME_ADMIN]}
 *     fallback={<p>Accès réservé aux administrateurs d'plateforme.</p>}
 *   >
 *     <OrgAdminPanel />
 *   </RoleGuard>
 *
 * Requirements: 1.3, 1.4, 1.5
 */

import { useAuth } from "@/hooks/useAuth";
import { RoleUtilisateur } from "@/types/auth";

interface RoleGuardProps {
  /** Roles that are allowed to see the children. */
  roles: RoleUtilisateur[];
  /** Content to render when the user has the required role. */
  children: React.ReactNode;
  /**
   * Optional content to render when the user does NOT have the required role.
   * Defaults to null (renders nothing).
   */
  fallback?: React.ReactNode;
}

export function RoleGuard({ roles, children, fallback = null }: RoleGuardProps) {
  const { utilisateur, isAuthenticated } = useAuth();

  // Not authenticated or no user data — show fallback
  if (!isAuthenticated || !utilisateur) {
    return <>{fallback}</>;
  }

  // Check if the user's role is in the allowed list
  const hasRequiredRole = roles.includes(utilisateur.role);

  if (!hasRequiredRole) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

export default RoleGuard;
