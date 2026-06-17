"use client";

/**
 * User profile and security settings page.
 * Requirements: 9.1–9.8, 15.1–15.3
 */

import { Bell, HelpCircle, Shield, User } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/layout/PageHeader";
import { Container } from "@/components/layout/Container";
import { ProfileSummary } from "@/components/profile/ProfileSummary";
import { ProfileEditor } from "@/components/profile/ProfileEditor";
import { PasswordChangeForm } from "@/components/profile/PasswordChangeForm";
import { SecuritySettings } from "@/components/profile/SecuritySettings";
import { NotificationPreferences } from "@/components/profile/NotificationPreferences";
import { AccountDeletionDialog } from "@/components/profile/AccountDeletionDialog";
import { HelpCenterPanel } from "@/components/education/HelpCenterPanel";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { SuperAdminAccessInfo } from "@/components/profile/SuperAdminAccessInfo";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useI18n } from "@/contexts/I18nProvider";
import { useAppContent } from "@/hooks/useAppContent";
import { useAuth } from "@/hooks/useAuth";

function PreferencesLocaleCard() {
  const { t } = useI18n();
  return (
    <Card className="overflow-visible">
      <CardHeader>
        <CardTitle>{t.locale.language}</CardTitle>
        <CardDescription>{t.locale.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <LanguageSwitcher />
      </CardContent>
    </Card>
  );
}

export default function ProfilPage() {
  const p = useAppContent().pages.profile;
  const { isSuperAdmin } = useAuth();

  return (
    <Container>
      <PageHeader titre={p.title} description={p.description} className="mb-6" />

      <div className="space-y-6">
        <ProfileSummary />

        <Tabs defaultValue="profil" className="space-y-6">
          <TabsList className="grid h-auto w-full grid-cols-2 gap-1 sm:flex sm:w-fit sm:gap-0">
            <TabsTrigger value="profil" className="gap-1.5 px-3 py-2">
              <User className="size-4 shrink-0" aria-hidden />
              <span>{p.tabs.profile}</span>
            </TabsTrigger>
            <TabsTrigger value="securite" className="gap-1.5 px-3 py-2">
              <Shield className="size-4 shrink-0" aria-hidden />
              <span>{p.tabs.security}</span>
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-1.5 px-3 py-2">
              <Bell className="size-4 shrink-0" aria-hidden />
              <span>{p.tabs.notifications}</span>
            </TabsTrigger>
            <TabsTrigger value="aide" className="gap-1.5 px-3 py-2">
              <HelpCircle className="size-4 shrink-0" aria-hidden />
              <span>{p.tabs.help}</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profil" className="mt-0 space-y-6">
            {isSuperAdmin ? (
              /* SuperAdmin : formulaire d'identité seul, sans changement de mdp */
              <div className="max-w-xl">
                <ProfileEditor />
              </div>
            ) : (
              <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
                <ProfileEditor />
                <PasswordChangeForm />
              </div>
            )}
          </TabsContent>

          <TabsContent value="securite" className="mt-0 space-y-6">
            {isSuperAdmin && <SuperAdminAccessInfo />}
            <SecuritySettings />
            {/* AccountDeletionDialog se masque lui-même pour le SuperAdmin */}
            <AccountDeletionDialog />
          </TabsContent>

          <TabsContent value="notifications" className="mt-0">
            <NotificationPreferences />
          </TabsContent>

          <TabsContent value="aide" className="mt-0 space-y-6">
            <PreferencesLocaleCard />
            <HelpCenterPanel />
          </TabsContent>
        </Tabs>
      </div>
    </Container>
  );
}
