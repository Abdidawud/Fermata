"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth-provider";
import { Navbar } from "@/components/navbar";
import { Sidebar } from "@/components/sidebar";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col">
      {/* Make Navbar sticky */}
      {/* <div className="sticky top-0 z-10"> */}
      <Navbar />
      {/* </div> */}
      <div className="flex flex-1 ">
        {/* Make Sidebar sticky */}
        <div className="sticky top-0 h-[calc(100vh-4rem)]">
          <Sidebar user={user} />
        </div>
        {/* Make children scrollable */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="h-full">{children}</div>
        </main>
      </div>
    </div>
  );
}
