/**
 * LoadingState — collection of loading skeleton / spinner components.
 *
 * Exports:
 *  - DashboardSkeleton  → 4-card skeleton grid (for dashboard pages)
 *  - ListSkeleton       → row-based skeleton (for tables / lists)
 *  - PageSpinner        → full-page centred spinner
 *
 * Requirements: 13.1, 13.5, 13.6
 */

import { tr } from "@/i18n/tr";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

// ---------------------------------------------------------------------------
// DashboardSkeleton — 4-card grid
// ---------------------------------------------------------------------------

interface DashboardSkeletonProps {
  /** Number of skeleton cards to render. Defaults to 4. */
  count?: number;
  className?: string;
}

export function DashboardSkeleton({
  count = 4,
  className,
}: DashboardSkeletonProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4",
        className
      )}
      aria-busy="true"
      aria-label={tr("Chargement des statistiques…")}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-border bg-card p-5 shadow-sm"
        >
          {/* Icon placeholder */}
          <div className="mb-3 flex items-center justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-8 rounded-full" />
          </div>
          {/* Value */}
          <Skeleton className="mb-2 h-8 w-16" />
          {/* Trend */}
          <Skeleton className="h-3 w-32" />
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ListSkeleton — table / list rows
// ---------------------------------------------------------------------------

interface ListSkeletonProps {
  /** Number of skeleton rows to render. Defaults to 5. */
  rows?: number;
  /** Number of columns per row. Defaults to 4. */
  columns?: number;
  className?: string;
}

export function ListSkeleton({
  rows = 5,
  columns = 4,
  className,
}: ListSkeletonProps) {
  return (
    <div
      className={cn("w-full overflow-hidden rounded-lg border border-border", className)}
      aria-busy="true"
      aria-label={tr("Chargement de la liste…")}
    >
      {/* Header row */}
      <div className="flex gap-4 border-b border-border bg-muted/50 px-4 py-3">
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton key={i} className="h-4 flex-1" />
        ))}
      </div>

      {/* Data rows */}
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div
          key={rowIdx}
          className="flex gap-4 border-b border-border px-4 py-3 last:border-0"
        >
          {Array.from({ length: columns }).map((_, colIdx) => (
            <Skeleton
              key={colIdx}
              className={cn("h-4 flex-1", colIdx === 0 && "max-w-[120px]")}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// PageSpinner — full-page centred spinner
// ---------------------------------------------------------------------------

interface PageSpinnerProps {
  /** Accessible label for screen readers. */
  label?: string;
  className?: string;
}

export function PageSpinner({
  label = tr("Chargement…"),
  className,
}: PageSpinnerProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className={cn(
        "flex min-h-[50vh] flex-col items-center justify-center gap-3",
        className
      )}
    >
      {/* Spinner ring */}
      <span
        className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-border border-t-primary"
        aria-hidden="true"
      />
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Default export — convenience re-export of all three
// ---------------------------------------------------------------------------

const LoadingState = {
  Dashboard: DashboardSkeleton,
  List: ListSkeleton,
  Page: PageSpinner,
};

export default LoadingState;
