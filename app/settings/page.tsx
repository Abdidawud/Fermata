"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { useAuth } from "@/lib/auth-provider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NotificationSettings } from "@/components/notification-settings";
import { AccessibilitySettings } from "@/components/accessibility-settings";
import { LanguageSettings } from "@/components/language-settings";
import { ProfileForm } from "@/components/profile-form";
import { useTranslation } from "@/components/language-provider";

export default function SettingsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const { t } = useTranslation();

  useEffect(() => {
    if (!isLoading && !user) {
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        {t("common.loading")}
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            {t("settings.title")}
          </h2>
          <p className="text-muted-foreground">{t("settings.description")}</p>
        </div>

        <Tabs defaultValue="profile" className="space-y-4">
          <TabsList>
            <TabsTrigger value="profile">{t("settings.profile")}</TabsTrigger>
            <TabsTrigger value="notifications">
              {t("settings.notifications")}
            </TabsTrigger>
            <TabsTrigger value="language">{t("settings.language")}</TabsTrigger>
            <TabsTrigger value="accessibility">
              {t("settings.accessibility")}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="profile" className="space-y-4">
            <ProfileForm userData={user} />
          </TabsContent>
          <TabsContent value="notifications" className="space-y-4">
            <NotificationSettings />
          </TabsContent>
          <TabsContent value="language" className="space-y-4">
            <LanguageSettings />
          </TabsContent>
          <TabsContent value="accessibility" className="space-y-4">
            <AccessibilitySettings />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
