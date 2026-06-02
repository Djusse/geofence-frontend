/**
 * PageHeader — standardised page header component.
 *
 * Layout:
 *  - Desktop: title + description on the left, actions on the right (flex row)
 *  - Mobile:  title + description stacked above actions (flex column)
 *
 * Requirements: 13.1, 13.5, 13.6
 */

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  titre: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  titre,
  description,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between",
        className
      )}
    >
      {/* Title + description */}
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {titre}
        </h1>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground sm:text-base">
            {description}
          </p>
        )}
      </div>

      {/* Actions */}
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}

export default PageHeader;
