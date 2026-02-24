"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bus, Clock, CreditCard, MapPin, Users } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { format, parseISO } from "date-fns";

interface TripResultsProps {
  results: any[];
}

export function TripResults({ results }: TripResultsProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [selectedTrip, setSelectedTrip] = useState<string | null>(null);
  const [isBooking, setIsBooking] = useState(false);

  const handleBookTrip = async (tripId: string) => {
    setSelectedTrip(tripId);
    setIsBooking(true);

    try {
      // Redirect to seat selection
      router.push(`/passenger/bookings/new?tripId=${tripId}`);
    } catch (error) {
      console.error("Error booking trip:", error);
      toast({
        title: "Booking failed",
        description: "There was an error booking your trip. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsBooking(false);
      setSelectedTrip(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Available Trips</CardTitle>
        <CardDescription>
          {results.length} trips found. Select one to book.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {results.map((trip) => {
            const departureTime = parseISO(trip.departureTime);
            const arrivalTime = parseISO(trip.arrivalTime);

            return (
              <Card key={trip.id} className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="border-b bg-muted/50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Bus className="h-5 w-5 text-blue-500" />
                        <span className="font-medium">{trip.route.name}</span>
                      </div>
                      <Badge variant="outline" className="font-normal">
                        {trip.vehicle.type}
                      </Badge>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="mb-4 grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-muted-foreground">
                          Departure
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">
                            {format(departureTime, "h:mm a")}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-blue-500" />
                          <span className="text-sm">
                            {trip.route.startStation.name}
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">
                          Arrival
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">
                            {format(arrivalTime, "h:mm a")}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-red-500" />
                          <span className="text-sm">
                            {trip.route.endStation.name}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-4">
                      <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-2">
                          <CreditCard className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">
                            ${trip.fare.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            {trip.availableSeats} seats available
                          </span>
                        </div>
                      </div>
                      <Button
                        onClick={() => handleBookTrip(trip.id)}
                        className="bg-blue-500 hover:bg-blue-600"
                        disabled={isBooking && selectedTrip === trip.id}
                      >
                        {isBooking && selectedTrip === trip.id ? (
                          <>
                            <Clock className="mr-2 h-4 w-4 animate-spin" />
                            Booking...
                          </>
                        ) : (
                          "Book Now"
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
