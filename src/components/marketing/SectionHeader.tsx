import { Badge } from "@/components/ui/badge";
import { RevealSection } from "@/components/marketing/RevealSection";
import { MARKETING_BADGE } from "@/lib/marketing-theme";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  badge: string;
  title: string;
  description: string;
  className?: string;
}

export function SectionHeader({ badge, title, description, className }: SectionHeaderProps) {
  return (
    <RevealSection className={`text-center max-w-2xl mx-auto mb-12 ${className ?? ""}`}>
      <Badge
        variant="secondary"
        className={cn("mb-4 px-3 py-1 text-sm font-medium", MARKETING_BADGE)}
      >
        {badge}
      </Badge>
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      <p className="mt-4 text-muted-foreground">{description}</p>
    </RevealSection>
  );
}
