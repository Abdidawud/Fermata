"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-provider";
import { PassengerDashboard } from "@/components/passenger/dashboard";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";

export default function PassengerPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    console.log({ user });

    if (!isLoading && (!user || user.role !== "PASSENGER")) {
      // router.push("/auth/login");
      return;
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
      <PassengerDashboard />
    </DashboardLayout>
  );
}
