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

export function LanguageSwitcher() {
  const { locale, setLocale } = useI18n();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="sm" className="gap-2" aria-label="Changer de langue">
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
