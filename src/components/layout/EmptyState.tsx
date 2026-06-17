/**
 * EmptyState — reusable empty-state component.
 *
 * Displays a centred block with an optional icon, title, description,
 * and an optional call-to-action button.
 *
 * Requirements: 13.1, 13.5, 13.6
 */

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface EmptyStateAction {
  label: string;
  onClick: () => void;
}

interface EmptyStateProps {
  titre: string;
  description: string;
  icone?: ReactNode;
  action?: EmptyStateAction;
  className?: string;
}

export function EmptyState({
  titre,
  description,
  icone,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-border bg-muted/30 px-6 py-16 text-center gf-empty-state",
        className
      )}
    >
      {icone && (
        <div className="gf-empty-state-icon flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
          {icone}
        </div>
      )}

      <div className="max-w-sm space-y-1">
        <h3 className="text-base font-semibold text-foreground">{titre}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-2 inline-flex items-center rounded-full border border-[#f35704] bg-[#061939] px-4 py-2 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#0a2854] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f35704]/40 focus-visible:ring-offset-2"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

export default EmptyState;
