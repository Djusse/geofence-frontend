import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  title: string;
  description: string;
  className?: string;
}

export function SectionHeader({ title, description, className }: SectionHeaderProps) {
  return (
    <div className={cn("mb-12 max-w-2xl", className)}>
      <h2 className="gf-display text-3xl font-semibold leading-tight sm:text-[2.75rem]">{title}</h2>
      <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{description}</p>
    </div>
  );
}
