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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MapView } from "@/components/passenger/map-view";
import { useWebSocket } from "@/components/websocket-provider";
import { Search, Bus } from "lucide-react";

export default function TrackVehiclePage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { socket, isConnected } = useWebSocket();
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeBookings, setActiveBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [vehicleLocation, setVehicleLocation] = useState(null);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "PASSENGER")) {
      router.push("/auth/login");
      return;
    }

    const fetchActiveBookings = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/bookings?status=CONFIRMED&userId=${user?.id}`
        );
        const data = await response.json();

        if (data.status === "success") {
          setActiveBookings(data.data.bookings);
          if (data.data.length > 0) {
            setSelectedBooking(data.data[0]);
          }
        }
      } catch (error) {
        console.error("Error fetching active bookings:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchActiveBookings();
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!selectedBooking || !socket || !isConnected) return;

    // Uncomment to enable live vehicle tracking via WebSocket
    // socket.emit("subscribe", {
    //   type: "vehicle",
    //   id: selectedBooking.trip.vehicleId,
    // });

    // const handleVehicleUpdate = (data) => {
    //   if (data.vehicleId === selectedBooking.trip.vehicleId) {
    //     setVehicleLocation(data.location);
    //   }
    // };

    // socket.on("vehicleLocationUpdate", handleVehicleUpdate);

    // return () => {
    //   socket.off("vehicleLocationUpdate", handleVehicleUpdate);
    //   socket.emit("unsubscribe", {
    //     type: "vehicle",
    //     id: selectedBooking.trip.vehicleId,
    //   });
    // };
  }, [selectedBooking, socket, isConnected]);

  const filteredBookings = activeBookings?.filter(
    (booking: any) =>
      booking.trip.routeName
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      booking.trip.departureStation.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      booking.trip.arrivalStation.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
  );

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
          <h2 className="text-2xl font-bold tracking-tight">Track Vehicle</h2>
          <p className="text-muted-foreground">
            View the real-time location of your booked vehicle.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-7">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Active Bookings</CardTitle>
              <CardDescription>
                Select a booking to track the vehicle.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4 flex items-center gap-2">
                <Search className="h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search bookings..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {isLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : filteredBookings?.length > 0 ? (
                <div className="space-y-2">
                  {filteredBookings.map((booking: any) => (
                    <Button
                      key={booking.id}
                      variant={
                        selectedBooking?.id === booking.id
                          ? "default"
                          : "outline"
                      }
                      className="w-full justify-start"
                      onClick={() => setSelectedBooking(booking)}
                    >
                      <div className="flex w-full flex-col items-start text-left">
                        <div className="font-medium">
                          {booking.trip.routeName}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {booking.trip.departureTime} •{" "}
                          {booking.trip.departureStation.name} →{" "}
                          {booking.trip.arrivalStation.name}
                        </div>
                      </div>
                    </Button>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Bus className="mb-2 h-12 w-12 text-muted-foreground" />
                  <h3 className="mb-1 text-lg font-medium">
                    No Active Bookings
                  </h3>
                  <p className="mb-4 text-sm text-muted-foreground">
                    You don’t have any confirmed trips to track right now.
                  </p>
                  <Button
                    onClick={() => router.push("/passenger/trip-planner")}
                    className="bg-blue-500 hover:bg-blue-600"
                  >
                    Book a Trip
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="md:col-span-5">
            <CardHeader>
              <CardTitle>
                {selectedBooking
                  ? `Tracking: ${selectedBooking.trip.routeName}`
                  : "Vehicle Tracking"}
              </CardTitle>
              <CardDescription>
                {selectedBooking
                  ? `${
                      selectedBooking.trip.departureStation?.name || "Unknown"
                    } → ${
                      selectedBooking.trip.arrivalStation?.name || "Unknown"
                    }`
                  : `Select a booking from the list to view the vehicle's location.`}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {selectedBooking ? (
                <div className="h-[500px] w-full">
                  <MapView
                    tripId={selectedBooking.trip.id}
                    isLoading={isLoading}
                  />
                </div>
              ) : (
                <div className="flex h-[500px] flex-col items-center justify-center py-8 text-center">
                  <Bus className="mb-2 h-16 w-16 text-muted-foreground" />
                  <h3 className="mb-1 text-lg font-medium">
                    No Vehicle Selected
                  </h3>
                  <p className="max-w-md text-sm text-muted-foreground">
                    Please select one of your active bookings to see the vehicle
                    on the map.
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
