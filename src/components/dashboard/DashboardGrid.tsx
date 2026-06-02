/**
 * DashboardGrid — Grille responsive pour les cards du tableau de bord.
 * 1 colonne sur mobile, 2 sur tablette, 3-4 sur desktop.
 *
 * Requirements: 2.1, 13.1
 */

import { cn } from "@/lib/utils";

export interface DashboardGridProps {
  children: React.ReactNode;
  /** Nombre de colonnes maximum sur desktop (3 ou 4). Par défaut : 4. */
  colonnes?: 3 | 4;
  className?: string;
}

export function DashboardGrid({
  children,
  colonnes = 4,
  className,
}: DashboardGridProps) {
  return (
    <div
      className={cn(
        "grid gap-4",
        "grid-cols-1",
        "sm:grid-cols-2",
        colonnes === 4
          ? "lg:grid-cols-3 xl:grid-cols-4"
          : "lg:grid-cols-3",
        className
      )}
    >
      {children}
    </div>
  );
}

export default DashboardGrid;
