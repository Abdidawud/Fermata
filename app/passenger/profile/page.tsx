"use client";

import { useEffect, useState } from "react";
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
import { Skeleton } from "@/components/ui/skeleton";
import { ProfileForm } from "@/components/profile-form";
import { api } from "@/lib/api";

export default function PassengerProfilePage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [profileData, setProfileData] = useState<any>(null);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "PASSENGER")) {
      return;
    }

    const fetchProfileData = async () => {
      try {
        setIsLoading(true);
        const response = await api.get("/auth/me");

        if (response.data.status === "success") {
          setProfileData(response.data.data.user);
        }
      } catch (error) {
        console.error("Error fetching profile data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchProfileData();
    }
  }, [user, authLoading, router]);

  if (authLoading || isLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="mt-1 h-4 w-64" />
          </div>
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-48" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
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
            {t("passenger.profile")}
          </h2>
          <p className="text-muted-foreground">
            {t("passenger.profile_description")}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t("passenger.personal_information")}</CardTitle>
            <CardDescription>
              {t("passenger.update_personal_details")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileForm userData={profileData} />
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
