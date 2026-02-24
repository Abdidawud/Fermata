"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Bus,
  Calendar,
  CreditCard,
  Home,
  Map,
  MessageSquare,
  Settings,
  User,
  AlertTriangle,
  BarChart3,
  Users,
  Car,
  Bell,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTranslation } from "@/components/language-provider";

interface SidebarProps {
  user: any;
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(true);
  const { t, isRTL } = useTranslation();

  if (!user) return null;

  const passengerLinks = [
    { name: t("sidebar.passenger.dashboard"), href: "/passenger", icon: Home },
    {
      name: t("sidebar.passenger.trip_planner"),
      href: "/passenger/trip-planner",
      icon: Map,
    },
    {
      name: t("sidebar.passenger.my_bookings"),
      href: "/passenger/bookings",
      icon: Calendar,
    },
    {
      name: t("sidebar.passenger.track_vehicle"),
      href: "/passenger/track",
      icon: Bus,
    },
    {
      name: t("sidebar.passenger.payment_history"),
      href: "/passenger/payments",
      icon: CreditCard,
    },
    {
      name: t("sidebar.passenger.feedback"),
      href: "/passenger/feedback",
      icon: MessageSquare,
    },
    // {
    //   name: t("sidebar.passenger.profile"),
    //   href: "/passenger/profile",
    //   icon: User,
    // },
    // {
    //   name: t("sidebar.passenger.settings"),
    //   href: "/passenger/settings",
    //   icon: Settings,
    // },
  ];

  const driverLinks = [
    { name: t("sidebar.driver.dashboard"), href: "/driver", icon: Home },
    { name: t("sidebar.driver.my_trips"), href: "/driver/trips", icon: Bus },
    {
      name: t("sidebar.driver.earnings"),
      href: "/driver/earnings",
      icon: CreditCard,
    },
    { name: t("sidebar.driver.vehicle"), href: "/driver/vehicle", icon: Car },
    {
      name: t("sidebar.driver.feedback"),
      href: "/driver/feedback",
      icon: MessageSquare,
    },
  ];

  const adminLinks = [
    { name: t("sidebar.admin.dashboard"), href: "/admin", icon: Home },
    { name: t("sidebar.admin.users"), href: "/admin/users", icon: Users },
    { name: t("sidebar.admin.stations"), href: "/admin/stations", icon: Map },
    { name: t("sidebar.admin.vehicles"), href: "/admin/vehicles", icon: Bus },
    { name: t("sidebar.admin.trips"), href: "/admin/trips", icon: Calendar },
    {
      name: t("sidebar.admin.bookings"),
      href: "/admin/bookings",
      icon: CreditCard,
    },
    // {
    //   name: t("sidebar.admin.settings"),
    //   href: "/admin/settings",
    //   icon: Settings,
    // },
  ];

  const links =
    user.role === "ADMIN"
      ? adminLinks
      : user.role === "DRIVER"
      ? driverLinks
      : passengerLinks;

  return (
    <div
      className={cn(
        "relative hidden h-screen border-r bg-background md:block",
        isOpen ? "w-64" : "w-16",
        isRTL ? "border-l border-r-0" : "border-r"
      )}
    >
      <div className="flex h-full flex-col">
        <div className="flex h-14 items-center border-b px-3">
          <Button
            variant="ghost"
            size="icon"
            className={cn("mr-2", isRTL && "mr-0 ml-2")}
            onClick={() => setIsOpen(!isOpen)}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={cn(
                "transition-transform",
                isOpen ? "rotate-0" : "rotate-180",
                isRTL && "rotate-180",
                isRTL && !isOpen && "rotate-0"
              )}
            >
              <path d="M18 6L6 6" />
              <path d="M18 12L6 12" />
              <path d="M18 18L6 18" />
            </svg>
            <span className="sr-only">{t("sidebar.toggle_sidebar")}</span>
          </Button>
          {isOpen && (
            <span className="text-sm font-semibold">
              {t("common.app_name")}
            </span>
          )}
        </div>
        <ScrollArea className="flex-1 py-2">
          <nav className="grid gap-1 px-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                  pathname === link.href
                    ? "bg-blue-500 text-white"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  isRTL ? "flex-row-reverse text-right" : ""
                )}
              >
                <link.icon className={cn("h-4 w-4", isOpen ? "" : "mx-auto")} />
                {isOpen && <span>{link.name}</span>}
              </Link>
            ))}
          </nav>
        </ScrollArea>
        {/* {user.role === "PASSENGER" && (
          <div className="border-t p-4">
            <Button
              variant="destructive"
              size="sm"
              className="w-full"
              onClick={() => alert(t("sidebar.sos_alert_sent"))}
            >
              <AlertTriangle
                className={cn("mr-2 h-4 w-4", isRTL && "mr-0 ml-2")}
              />
              {t("sidebar.sos")}
            </Button>
          </div>
        )} */}
      </div>
    </div>
  );
}
