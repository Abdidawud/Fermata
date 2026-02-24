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
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FeedbackForm } from "@/components/passenger/feedback-form";
import { MessageSquare, Star } from "lucide-react";

export default function FeedbackPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [completedTrips, setCompletedTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState<any>(null);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "PASSENGER")) {
      return;
    }

    const fetchCompletedTrips = async () => {
      try {
        setIsLoading(true);
        // Fetch completed trips from API
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/bookings?status=COMPLETED&userId=${user?.id}`
        );
        const data = await response.json();

        if (data.status === "success") {
          setCompletedTrips(data.data);
          if (data.data.length > 0) {
            setSelectedTrip(data.data[0]);
          }
        }
      } catch (error) {
        console.error("Error fetching completed trips:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchCompletedTrips();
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
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            {t("passenger.feedback")}
          </h2>
          <p className="text-muted-foreground">
            {t("passenger.feedback_description")}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-7">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>{t("passenger.completed_trips")}</CardTitle>
              <CardDescription>
                {t("passenger.select_trip_for_feedback")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : completedTrips?.length > 0 ? (
                <div className="space-y-2">
                  {completedTrips.map((booking: any) => (
                    <Button
                      key={booking.id}
                      variant={
                        selectedTrip?.id === booking.id ? "default" : "outline"
                      }
                      className="w-full justify-start"
                      onClick={() => setSelectedTrip(booking)}
                    >
                      <div className="flex w-full flex-col items-start text-left">
                        <div className="font-medium">
                          {booking.trip.routeName}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(
                            booking.trip.departureTime
                          ).toLocaleDateString()}{" "}
                          •{booking.trip.departureStation.name} →{" "}
                          {booking.trip.arrivalStation.name}
                        </div>
                      </div>
                    </Button>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Star className="mb-2 h-12 w-12 text-muted-foreground" />
                  <h3 className="mb-1 text-lg font-medium">
                    {t("passenger.no_completed_trips")}
                  </h3>
                  <p className="mb-4 text-sm text-muted-foreground">
                    {t("passenger.no_completed_trips_description")}
                  </p>
                  <Button
                    onClick={() => router.push("/passenger/trip-planner")}
                    className="bg-blue-500 hover:bg-blue-600"
                  >
                    {t("passenger.book_trip")}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="md:col-span-5">
            <CardHeader>
              <CardTitle>
                {selectedTrip
                  ? `${t("passenger.rate_trip")}: ${
                      selectedTrip.trip.routeName
                    }`
                  : t("passenger.provide_feedback")}
              </CardTitle>
              <CardDescription>
                {selectedTrip
                  ? `${selectedTrip.trip.departureStation.name} → ${selectedTrip.trip.arrivalStation.name}`
                  : t("passenger.select_trip_to_rate")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedTrip ? (
                <FeedbackForm bookingId={selectedTrip.id} />
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <MessageSquare className="mb-2 h-16 w-16 text-muted-foreground" />
                  <h3 className="mb-1 text-lg font-medium">
                    {t("passenger.no_trip_selected")}
                  </h3>
                  <p className="max-w-md text-sm text-muted-foreground">
                    {t("passenger.select_trip_from_list")}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
