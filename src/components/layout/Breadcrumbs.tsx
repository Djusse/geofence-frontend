"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppContent } from "@/hooks/useAppContent";
import { getBreadcrumbLabel } from "@/i18n/app";
import { useAppSelector } from "@/store";

export function Breadcrumbs() {
  const app = useAppContent();
  const pathname = usePathname();
  // Un identifiant d'objet s'affiche sous son nom.
  const objets = useAppSelector((state) => state.objects.items);
  const segments = pathname.split("/").filter(Boolean);

  const crumbs = segments.map((segment, index) => ({
    label: objets.find((o) => o.id === segment)?.name ?? (/^[0-9a-f]{8}-[0-9a-f-]{27}$/.test(segment) ? "…" : getBreadcrumbLabel(segment, app)),
    href: "/" + segments.slice(0, index + 1).join("/"),
    isLast: index === segments.length - 1,
  }));

  if (crumbs.length === 0) return null;

  return (
    <nav aria-label={app.chrome.breadcrumb} className="flex items-center gap-1 text-sm">
      <Link
        href="/dashboard"
        className="flex items-center text-muted-foreground transition-colors hover:text-foreground"
        aria-label={app.chrome.home}
      >
        <Home className="size-3.5" />
      </Link>

      {crumbs.map((crumb) => (
        <span key={crumb.href} className="flex items-center gap-1">
          <ChevronRight className="size-3.5 text-muted-foreground/60" aria-hidden />

          {crumb.isLast ? (
            <span className="font-medium text-foreground" aria-current="page">
              {crumb.label}
            </span>
          ) : (
            <Link
              href={crumb.href}
              className={cn("text-muted-foreground transition-colors hover:text-foreground")}
            >
              {crumb.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}

export default Breadcrumbs;
