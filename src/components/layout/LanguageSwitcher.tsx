"use client";

import { Languages } from "lucide-react";
import { useI18n } from "@/contexts/I18nProvider";
import { LOCALE_LABELS, type Locale, LOCALES } from "@/i18n";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface LanguageSwitcherProps {
  variant?: "default" | "marketing";
}

export function LanguageSwitcher({ variant = "default" }: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useI18n();
  const isMarketing = variant === "marketing";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              "gap-2",
              isMarketing &&
                "text-[#061939]/75 hover:text-[#f35704] hover:bg-[#f35704]/10 rounded-full"
            )}
            aria-label={t.locale.language}
          >
            <Languages className="size-4" aria-hidden />
            <span className="hidden sm:inline">{LOCALE_LABELS[locale]}</span>
          </Button>
        }
      />
      <DropdownMenuContent align="end">
        {LOCALES.map((loc) => (
          <DropdownMenuItem
            key={loc}
            className="cursor-pointer"
            onClick={() => setLocale(loc as Locale)}
            aria-current={locale === loc ? "true" : undefined}
          >
            {LOCALE_LABELS[loc as Locale]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
