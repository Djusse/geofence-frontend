/**
 * Dashboard layout group — accessible to PARTICULIER and PLATEFORME_ADMIN.
 *
 * ProtectedRoute handles client-side auth verification and role enforcement.
 * The server-side proxy (proxy.ts) provides the first layer of protection.
 *
 * Requirements: 1.3, 1.4, 1.5, 18.1
 */

import { AppLayout } from "@/components/layout/AppLayout";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { RoleUtilisateur } from "@/types/auth";

const DASHBOARD_ROLES = [
  RoleUtilisateur.PARTICULIER,
  RoleUtilisateur.PLATEFORME_ADMIN,
  RoleUtilisateur.SUPERADMIN,
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute roles={DASHBOARD_ROLES}>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  );
}
