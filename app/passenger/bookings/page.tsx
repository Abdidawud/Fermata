"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { useAuth } from "@/lib/auth-provider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BookingsList } from "@/components/passenger/bookings-list";
import { bookingService } from "@/lib/api";
import { Bus, Plus } from "lucide-react";
import Link from "next/link";

export default function BookingsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [activeBookings, setActiveBookings] = useState([]);
  const [pastBookings, setPastBookings] = useState([]);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "PASSENGER")) {
      return;
    }

    const fetchBookings = async () => {
      try {
        setIsLoading(true);
        const response = await bookingService.getAllBookings({
          userId: user?.id,
        });

        if (response.status === "success") {
          const bookings = response.data;

          // Separate active and past bookings
          const active = bookings?.filter(
            (booking: any) =>
              booking.status === "CONFIRMED" || booking.status === "PENDING"
          );
          const past = bookings.filter(
            (booking: any) =>
              booking.status === "COMPLETED" || booking.status === "CANCELLED"
          );

          setActiveBookings(active);
          setPastBookings(past);
        }
      } catch (error) {
        console.error("Error fetching bookings:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchBookings();
    }
  }, [user, authLoading, router]);

  if (authLoading) {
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
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">My Bookings</h2>
            <p className="text-muted-foreground">
              View and manage all your trip bookings
            </p>
          </div>
          <Link href="/passenger/trip-planner">
            <Button className="bg-blue-500 hover:bg-blue-600">
              <Plus className="mr-2 h-4 w-4" />
              Book New Trip
            </Button>
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Trip Bookings</CardTitle>
            <CardDescription>
              View your upcoming and past bookings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="active">
              <TabsList className="mb-4">
                <TabsTrigger value="active">Active Bookings</TabsTrigger>
                <TabsTrigger value="past">Past Bookings</TabsTrigger>
              </TabsList>
              <TabsContent value="active">
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-24 w-full" />
                    ))}
                  </div>
                ) : activeBookings.length > 0 ? (
                  <BookingsList bookings={activeBookings} type="active" />
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Bus className="mb-2 h-12 w-12 text-muted-foreground" />
                    <h3 className="mb-1 text-lg font-medium">
                      No Active Bookings
                    </h3>
                    <p className="mb-4 text-sm text-muted-foreground">
                      You don't have any upcoming or active bookings.
                    </p>
                    <Link href="/passenger/trip-planner">
                      <Button className="bg-blue-500 hover:bg-blue-600">
                        Book a Trip
                      </Button>
                    </Link>
                  </div>
                )}
              </TabsContent>
              <TabsContent value="past">
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-24 w-full" />
                    ))}
                  </div>
                ) : pastBookings.length > 0 ? (
                  <BookingsList bookings={pastBookings} type="past" />
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Bus className="mb-2 h-12 w-12 text-muted-foreground" />
                    <h3 className="mb-1 text-lg font-medium">
                      No Past Bookings
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      You don't have any completed or cancelled bookings.
                    </p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
