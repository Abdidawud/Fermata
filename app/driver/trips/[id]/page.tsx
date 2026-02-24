"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { useAuth } from "@/lib/auth-provider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DriverMap } from "@/components/driver/driver-map";
import { tripService } from "@/lib/api";
import { format, parseISO } from "date-fns";
import { useToast } from "@/components/ui/use-toast";
import { ArrowLeft, CheckCircle, Clock, MapPin, Users } from "lucide-react";
import Link from "next/link";

export default function TripDetailPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const tripId = params.id as string;
  const { toast } = useToast();

  const [trip, setTrip] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCompleting, setIsCompleting] = useState(false);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "DRIVER")) {
      return;
    }

    const fetchTripDetails = async () => {
      try {
        setIsLoading(true);
        const response = await tripService.getTripById(tripId);

        if (response.status === "success") {
          setTrip(response.data.trip);
        }
      } catch (error) {
        console.error("Error fetching trip details:", error);
        toast({
          title: "Error",
          description: "Failed to load trip details. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (tripId && !authLoading && user) {
      fetchTripDetails();
    }
  }, [tripId, user, authLoading, router, toast]);

  const handleCompleteTrip = async () => {
    setIsCompleting(true);
    try {
      const response = await tripService.updateTripStatus(tripId, "COMPLETED");

      if (response.status === "success") {
        toast({
          title: "Trip completed",
          description: "You have successfully completed the trip.",
        });
        router.push("/driver");
      }
    } catch (error: any) {
      console.error("Error completing trip:", error);
      toast({
        title: "Failed to complete trip",
        description:
          error.response?.data?.message ||
          "An error occurred while completing the trip.",
        variant: "destructive",
      });
    } finally {
      setIsCompleting(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Skeleton className="h-10 w-10" />
            <div>
              <Skeleton className="h-8 w-48" />
              <Skeleton className="mt-1 h-4 w-64" />
            </div>
          </div>
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-48" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  if (!trip) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center py-12">
          <h2 className="mb-2 text-2xl font-bold">Trip Not Found</h2>
          <p className="mb-6 text-muted-foreground">
            The trip you're looking for doesn't exist or you don't have access.
          </p>
          <Link href="/driver">
            <Button className="bg-blue-500 hover:bg-blue-600">
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const departureTime = parseISO(trip.departureTime);
  const arrivalTime = parseISO(trip.arrivalTime);
  const passengerCount = trip.bookings?.length || 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/driver">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Trip Details</h2>
            <p className="text-muted-foreground">
              {format(departureTime, "MMMM d, yyyy")} • {trip.route.name}
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Trip Information</CardTitle>
              <CardDescription>Details about the current trip</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border p-4">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">Schedule</span>
                  </div>
                  <span className="text-sm font-medium text-blue-500">
                    {trip.status}
                  </span>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                      <div className="h-2 w-2 rounded-full bg-blue-700"></div>
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        {trip.route.startStation.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(departureTime, "h:mm a")}
                      </p>
                    </div>
                  </div>
                  <div className="ml-3 h-6 w-px bg-gray-200"></div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-red-100 text-red-700">
                      <div className="h-2 w-2 rounded-full bg-red-700"></div>
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        {trip.route.endStation.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(arrivalTime, "h:mm a")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border p-4">
                <div className="mb-4 flex items-center gap-2">
                  <Users className="h-5 w-5 text-muted-foreground" />
                  <span className="font-medium">Passengers</span>
                </div>
                <div className="space-y-2">
                  {passengerCount > 0 ? (
                    trip.bookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="flex items-center justify-between rounded-lg bg-muted p-2"
                      >
                        <div>
                          <p className="text-sm font-medium">
                            {booking.user.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Seat #{booking.seatNumber}
                          </p>
                        </div>
                        <div className="text-xs font-medium text-green-600">
                          Confirmed
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No passengers have booked this trip yet.
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-lg border p-4">
                <div className="mb-4 flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  <span className="font-medium">Vehicle Information</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Type:</span>
                    <span>{trip.vehicle.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Plate Number:</span>
                    <span>{trip.vehicle.plateNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Capacity:</span>
                    <span>{trip.vehicle.capacity} seats</span>
                  </div>
                </div>
              </div>

              {trip.status === "IN_PROGRESS" && (
                <Button
                  onClick={handleCompleteTrip}
                  className="w-full bg-green-600 hover:bg-green-700"
                  disabled={isCompleting}
                >
                  {isCompleting ? (
                    <>
                      <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                      Completing Trip...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Complete Trip
                    </>
                  )}
                </Button>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Live Tracking</CardTitle>
              <CardDescription>
                Your current location is being shared with passengers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="aspect-square w-full overflow-hidden rounded-md border">
                <DriverMap isLoading={false} tripId={tripId} />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
