"use client";

/**
 * ProtectedRoute — client-side route protection component.
 *
 * Wraps page content and verifies authentication + optional role restriction
 * on the client side. Complements the server-side proxy for a defense-in-depth
 * approach.
 *
 * Usage:
 *   <ProtectedRoute>…</ProtectedRoute>
 *   <ProtectedRoute roles={[RoleUtilisateur.SUPERADMIN]}>…</ProtectedRoute>
 *
 * Requirements: 1.3, 1.4, 1.5, 18.1
 */

import { tr } from "@/i18n/tr";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { RoleUtilisateur } from "@/types/auth";

interface ProtectedRouteProps {
  /** Content to render when the user is authorized. */
  children: React.ReactNode;
  /**
   * Optional list of roles allowed to access this route.
   * When omitted, any authenticated user is allowed.
   */
  roles?: RoleUtilisateur[];
  /** Path to redirect to when the user is not authenticated. Defaults to /login. */
  redirectTo?: string;
  /** Path to redirect to when the user lacks the required role. Defaults to /dashboard. */
  unauthorizedRedirectTo?: string;
}

export function ProtectedRoute({
  children,
  roles,
  redirectTo = "/login",
  unauthorizedRedirectTo = "/dashboard",
}: ProtectedRouteProps) {
  const router = useRouter();
  const { isAuthenticated, isLoading, utilisateur } = useAuth();

  useEffect(() => {
    // Still loading auth state — wait
    if (isLoading) return;

    // Not authenticated → redirect to login
    if (!isAuthenticated) {
      router.replace(redirectTo);
      return;
    }

    // Role restriction — check if the user's role is in the allowed list
    if (roles && roles.length > 0 && utilisateur) {
      const hasRequiredRole = roles.includes(utilisateur.role);
      if (!hasRequiredRole) {
        router.replace(unauthorizedRedirectTo);
      }
    }
  }, [
    isAuthenticated,
    isLoading,
    utilisateur,
    roles,
    redirectTo,
    unauthorizedRedirectTo,
    router,
  ]);

  // Show spinner while auth state is loading
  if (isLoading) {
    return <AuthLoadingSpinner />;
  }

  // Not authenticated — render nothing while redirect is in progress
  if (!isAuthenticated) {
    return null;
  }

  // Role check — render nothing while redirect is in progress
  if (roles && roles.length > 0 && utilisateur) {
    const hasRequiredRole = roles.includes(utilisateur.role);
    if (!hasRequiredRole) {
      return null;
    }
  }

  return <>{children}</>;
}

// ---------------------------------------------------------------------------
// Loading spinner
// ---------------------------------------------------------------------------

function AuthLoadingSpinner() {
  return (
    <div
      className="flex min-h-screen items-center justify-center"
      role="status"
      aria-label={tr("Vérification de l'authentification…")}
    >
      <div className="flex flex-col items-center gap-3">
        <div
          className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"
          aria-hidden="true"
        />
        <p className="text-sm text-muted-foreground">{tr("Chargement…")}</p>
      </div>
    </div>
  );
}

export default ProtectedRoute;
