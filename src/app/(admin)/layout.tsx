/**
 * Admin layout group — accessible to SUPERADMIN and PLATEFORME_ADMIN.
 *
 * ProtectedRoute handles client-side auth verification and role enforcement.
 * The server-side proxy (proxy.ts) provides the first layer of protection.
 *
 * Requirements: 1.3, 1.4, 1.5, 18.1
 */

import { AppLayout } from "@/components/layout/AppLayout";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { RoleUtilisateur } from "@/types/auth";

const ADMIN_ROLES = [
  RoleUtilisateur.SUPERADMIN,
  RoleUtilisateur.PLATEFORME_ADMIN,
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute roles={ADMIN_ROLES}>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  );
}
