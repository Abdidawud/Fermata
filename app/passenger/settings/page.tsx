"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { useAuth } from "@/lib/auth-provider";
import { useTranslation } from "@/components/language-provider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NotificationSettings } from "@/components/notification-settings";
import { LanguageSettings } from "@/components/language-settings";
import { AccessibilitySettings } from "@/components/accessibility-settings";
import { Bell, Globe, Accessibility } from "lucide-react";

export default function SettingsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const { t } = useTranslation();

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "PASSENGER")) {
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user || user.role !== "PASSENGER") {
    return null;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            {t("passenger.settings")}
          </h2>
          <p className="text-muted-foreground">
            {t("passenger.settings_description")}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t("passenger.app_settings")}</CardTitle>
            <CardDescription>
              {t("passenger.customize_app_experience")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="notifications">
              <TabsList className="mb-4">
                <TabsTrigger value="notifications">
                  <Bell className="mr-2 h-4 w-4" />
                  {t("settings.notifications")}
                </TabsTrigger>
                <TabsTrigger value="language">
                  <Globe className="mr-2 h-4 w-4" />
                  {t("settings.language")}
                </TabsTrigger>
                <TabsTrigger value="accessibility">
                  <Accessibility className="mr-2 h-4 w-4" />
                  {t("settings.accessibility")}
                </TabsTrigger>
              </TabsList>
              <TabsContent value="notifications">
                <NotificationSettings />
              </TabsContent>
              <TabsContent value="language">
                <LanguageSettings />
              </TabsContent>
              <TabsContent value="accessibility">
                <AccessibilitySettings />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
