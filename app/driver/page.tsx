"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-provider";
import { DriverDashboard } from "@/components/driver/dashboard";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";

export default function DriverPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "DRIVER")) {
      router.push("/auth/login");
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user || user.role !== "DRIVER") {
    return null;
  }

  return (
    <DashboardLayout>
      <DriverDashboard />
    </DashboardLayout>
  );
}
