import { cn } from "@/lib/utils";

interface MobileTableWrapperProps {
  children: React.ReactNode;
  className?: string;
}

/** Wraps tables for horizontal scroll on mobile. Requirements: 26.4 */
export function MobileTableWrapper({
  children,
  className,
}: MobileTableWrapperProps) {
  return <div className={cn("gf-table-scroll", className)}>{children}</div>;
}

export default MobileTableWrapper;
