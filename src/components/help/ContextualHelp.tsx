"use client";

import Link from "next/link";
import { HelpCircle } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useAppContent } from "@/hooks/useAppContent";

interface ContextualHelpProps {
  pathname: string;
}

export function ContextualHelp({ pathname }: ContextualHelpProps) {
  const app = useAppContent();
  const base = pathname.split("/").slice(0, 2).join("/") || "/dashboard";
  const helpSection = app.help[base] ?? app.help.default;

  return (
    <Popover>
      <PopoverTrigger
        className="gf-touch-target hidden sm:inline-flex size-9 items-center justify-center rounded-lg hover:bg-muted"
        aria-label={app.chrome.contextualHelp}
      >
        <HelpCircle className="size-5" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-56">
        <p className="text-sm font-medium mb-2">{app.chrome.help}</p>
        <ul className="space-y-1">
          {helpSection.links.map((l) => (
            <li key={l.label}>
              <Link
                href={l.href}
                className="text-sm text-muted-foreground hover:text-foreground underline-offset-2 hover:underline"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
