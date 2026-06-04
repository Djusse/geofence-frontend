import { Badge } from "@/components/ui/badge";
import { RevealSection } from "@/components/marketing/RevealSection";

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
        className="mb-4 border border-[#1fa882]/20 bg-[#1fa882]/10 text-[#157a62] dark:text-[#1fa882] px-3 py-1 text-sm font-medium"
      >
        {badge}
      </Badge>
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      <p className="mt-4 text-muted-foreground">{description}</p>
    </RevealSection>
  );
}
