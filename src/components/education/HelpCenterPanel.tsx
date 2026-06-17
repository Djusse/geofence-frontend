"use client";

import Link from "next/link";
import { BookOpen, Map, FileText, HelpCircle, Sparkles } from "lucide-react";
import { useI18n } from "@/contexts/I18nProvider";
import { useOnboarding } from "@/hooks/useOnboarding";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/** User education hub — Requirements 20.1–20.5, 21.3 */
export function HelpCenterPanel() {
  const { t } = useI18n();
  const { relancer, progression } = useOnboarding();
  const { isSuperAdmin } = useAuth();
  const router = useRouter();

  // Relance le tutoriel ET redirige vers /dashboard où il s'affiche
  function handleRelancerTutoriel() {
    relancer();
    router.push("/dashboard");
  }

  const links = [
    {
      icon: Sparkles,
      label: t.education.restartTour,
      action: handleRelancerTutoriel,
      external: false,
      hideForSuperAdmin: false,
    },
    {
      icon: FileText,
      label: t.education.documentation,
      href: "/documentation-api",
      external: true,
      hideForSuperAdmin: false,
    },
    {
      icon: HelpCircle,
      label: t.education.faq,
      href: "/#faq",
      external: true,
      hideForSuperAdmin: false,
    },
    {
      icon: Map,
      label: t.education.objectsGuide,
      href: "/objects",
      external: false,
      // Ce lien cible la vue utilisateur final — sans pertinence pour le SuperAdmin
      hideForSuperAdmin: true,
    },
  ].filter((link) => !(isSuperAdmin && link.hideForSuperAdmin));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <BookOpen className="size-4" aria-hidden />
          {t.education.helpCenter}
        </CardTitle>
        <CardDescription className="text-xs">
          {t.education.helpCenterDesc}
          {!progression.termine && !progression.ignore && (
            <span className="block mt-1 text-primary">
              {t.education.tutorialInProgress}
            </span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2 sm:grid-cols-2">
        {links.map((link) => {
          const Icon = link.icon;
          if (link.action) {
            return (
              <Button
                key={link.label}
                variant="outline"
                className="h-auto py-3 justify-start gap-2"
                onClick={link.action}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                {link.label}
              </Button>
            );
          }
          return (
            <Link
              key={link.label}
              href={link.href!}
              target={link.external ? "_blank" : undefined}
              className="inline-flex items-center gap-2 rounded-lg border px-3 py-3 text-sm font-medium hover:bg-muted transition-colors"
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              {link.label}
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}
