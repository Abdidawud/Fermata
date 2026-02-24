"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Bus,
  Calendar,
  Clock,
  MapPin,
  Play,
  CheckCircle,
  X,
  Users,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { tripService } from "@/lib/api";
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";

interface DriverTripsProps {
  isLoading: boolean;
  type: "assigned" | "recent";
  trips: any[];
}

export function DriverTrips({ isLoading, type, trips }: DriverTripsProps) {
  const { toast } = useToast();
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const handleStartTrip = async (tripId: string) => {
    setActionLoading(tripId);
    try {
      const response = await tripService.updateTripStatus(
        tripId,
        "IN_PROGRESS"
      );

      if (response.status === "success") {
        toast({
          title: "Trip started",
          description: "You have successfully started the trip.",
        });

        // Redirect to trip details page
        window.location.href = `/driver/trips/${tripId}`;
      }
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        "An error occurred while starting the trip.";
      toast({
        title: "Failed to start trip",
        description: message,
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectTrip = async (tripId: string) => {
    setActionLoading(`reject-${tripId}`);
    try {
      const response = await tripService.updateTripStatus(tripId, "CANCELLED");

      if (response.status === "success") {
        toast({
          title: "Trip rejected",
          description: "You have successfully rejected the trip.",
        });

        // Refresh the page to update the list
        window.location.reload();
      }
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        "An error occurred while rejecting the trip.";
      toast({
        title: "Failed to reject trip",
        description: message,
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2].map((i) => (
          <Card key={i} className="overflow-hidden">
            <CardContent className="p-0">
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-16" />
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <Skeleton className="h-4 w-4" />
                  <Skeleton className="h-4 w-32" />
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <Skeleton className="h-4 w-4" />
                  <Skeleton className="h-4 w-32" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (trips?.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <Bus className="mb-2 h-12 w-12 text-muted-foreground" />
        <h3 className="mb-1 text-lg font-medium">No trips found</h3>
        <p className="text-sm text-muted-foreground">
          {type === "assigned"
            ? "You don't have any assigned trips."
            : "You haven't completed any trips yet."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {trips?.length &&
        trips?.map((trip) => {
          const departureDate = parseISO(trip.departureTime);
          const passengerCount = trip.bookings?.length || 0;

          return (
            <Card key={trip.id} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">
                        {format(departureDate, "MMM d, yyyy")}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">
                        {format(departureDate, "h:mm a")}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-blue-500" />
                    <span className="text-sm">
                      From: {trip.route.startStation.name}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-red-500" />
                    <span className="text-sm">
                      To: {trip.route.endStation.name}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">
                        {passengerCount} passengers
                      </span>
                    </div>
                    {type === "assigned" ? (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="gap-1 bg-blue-500 hover:bg-blue-600"
                          onClick={() => handleStartTrip(trip.id)}
                          disabled={actionLoading === trip.id}
                        >
                          {actionLoading === trip.id ? (
                            <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                          ) : (
                            <Play className="h-3 w-3" />
                          )}
                          Start
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1 text-red-500 hover:text-red-600"
                          onClick={() => handleRejectTrip(trip.id)}
                          disabled={actionLoading === `reject-${trip.id}`}
                        >
                          {actionLoading === `reject-${trip.id}` ? (
                            <div className="h-3 w-3 animate-spin rounded-full border-2 border-red-500 border-t-transparent" />
                          ) : (
                            <X className="h-3 w-3" />
                          )}
                          Reject
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm font-medium">Completed</span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
    </div>
  );
}
