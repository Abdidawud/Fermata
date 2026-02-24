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
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  Plus,
  Calendar,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  MoreHorizontal,
  MapPin,
  Users,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { TripForm } from "@/components/admin/trip-form";
import { Badge } from "@/components/ui/badge";

// Define the Trip interface based on the API response
interface Trip {
  id: string;
  routeId: string;
  vehicleId: string;
  driverId: string;
  departureTime: string;
  arrivalTime: string;
  status: string;
  availableSeats: number;
  fare: number;
  currentLatitude: number | null;
  currentLongitude: number | null;
  createdAt: string;
  updatedAt: string;
  route: {
    id: string;
    name: string;
    startStation: {
      id: string;
      name: string;
      latitude: number;
      longitude: number;
      address: string;
      city: string;
    };
    endStation: {
      id: string;
      name: string;
      latitude: number;
      longitude: number;
      address: string;
      city: string;
    };
    distance: number;
    estimatedDuration: number;
    fare: number;
  };
  vehicle: {
    id: string;
    plateNumber: string;
    type: string;
    model: string;
    capacity: number;
    manufactureYear: number;
  };
  driver: {
    id: string;
    licenseNumber: string;
    rating: number;
    user: {
      id: string;
      name: string;
      profilePicture: string | null;
    };
  };
  bookings: {
    id: string;
    status: string;
  }[];
}

export default function TripsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [tripFormOpen, setTripFormOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "ADMIN")) {
      return;
    }

    const fetchTrips = async () => {
      try {
        setIsLoading(true);
        // Fetch trips from API
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/trips`
        );
        const data = await response.json();

        if (data.status === "success") {
          setTrips(data.data);
        }
      } catch (error) {
        console.error("Error fetching trips:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user && user.role === "ADMIN") {
      fetchTrips();
    }
  }, [user, authLoading, router]);

  const handleTripCreated = (newTrip: Trip) => {
    // Add the new trip to the list and refresh
    setTrips((prevTrips) => [newTrip, ...prevTrips]);
  };

  const filteredTrips = trips?.filter((trip) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      trip.route?.name?.toLowerCase().includes(searchLower) ||
      trip.route?.startStation?.name?.toLowerCase().includes(searchLower) ||
      trip.route?.endStation?.name?.toLowerCase().includes(searchLower) ||
      (trip.driver?.user?.name &&
        trip.driver.user.name.toLowerCase().includes(searchLower)) ||
      (trip.vehicle?.model &&
        trip.vehicle.model.toLowerCase().includes(searchLower)) ||
      (trip.vehicle?.plateNumber &&
        trip.vehicle.plateNumber.toLowerCase().includes(searchLower))
    );
  });

  const getStatusBadge = (status: string) => {
    switch (status.toUpperCase()) {
      case "SCHEDULED":
        return (
          <div className="flex items-center">
            <Calendar className="mr-1 h-4 w-4 text-blue-500" />
            <span>Scheduled</span>
          </div>
        );
      case "IN_PROGRESS":
        return (
          <div className="flex items-center">
            <Clock className="mr-1 h-4 w-4 text-yellow-500" />
            <span>In Progress</span>
          </div>
        );
      case "COMPLETED":
        return (
          <div className="flex items-center">
            <CheckCircle className="mr-1 h-4 w-4 text-green-500" />
            <span>Completed</span>
          </div>
        );
      case "CANCELLED":
        return (
          <div className="flex items-center">
            <XCircle className="mr-1 h-4 w-4 text-red-500" />
            <span>Cancelled</span>
          </div>
        );
      case "DELAYED":
        return (
          <div className="flex items-center">
            <AlertTriangle className="mr-1 h-4 w-4 text-orange-500" />
            <span>Delayed</span>
          </div>
        );
      default:
        return <span>{status}</span>;
    }
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    try {
      return format(parseISO(dateString), "MMM d, yyyy");
    } catch (error) {
      return "Invalid date";
    }
  };

  // Format time for display
  const formatTime = (dateString: string) => {
    try {
      return format(parseISO(dateString), "h:mm a");
    } catch (error) {
      return "Invalid time";
    }
  };

  if (authLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user || user.role !== "ADMIN") {
    return null;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              Trips Management
            </h2>
            <p className="text-muted-foreground">
              Manage and oversee all trips scheduled in the system.
            </p>
          </div>
          <Button
            className="bg-blue-500 hover:bg-blue-600"
            onClick={() => setTripFormOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            Create Trip
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All trips</CardTitle>
            <CardDescription>
              List of all trips managed by the admin.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-6 flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search trips"
                className="flex-1"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-8 w-full" />
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : filteredTrips.length > 0 ? (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Route</TableHead>
                      <TableHead>Departure</TableHead>
                      <TableHead>Arrival</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Driver</TableHead>
                      <TableHead>Vehicle</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTrips.map((trip) => (
                      <TableRow key={trip.id}>
                        <TableCell className="font-medium">
                          <div>{trip.route.name}</div>
                          <div className="mt-1 flex items-center text-xs text-muted-foreground">
                            <MapPin className="mr-1 h-3 w-3" />
                            {trip.route.distance} km
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>{trip.route.startStation.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {formatTime(trip.departureTime)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>{trip.route.endStation.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {formatTime(trip.arrivalTime)}
                          </div>
                        </TableCell>
                        <TableCell>{formatDate(trip.departureTime)}</TableCell>
                        <TableCell>
                          <div>{trip.driver?.user?.name || "Unassigned"}</div>
                          {trip.driver?.rating > 0 && (
                            <div className="text-xs text-muted-foreground">
                              {trip.driver.rating}★ rating
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div>
                            {trip.vehicle
                              ? `${trip.vehicle.type} - ${trip.vehicle.model}`
                              : "Unassigned"}
                          </div>
                          <div className="flex items-center text-xs text-muted-foreground">
                            <Users className="mr-1 h-3 w-3" />
                            {trip.availableSeats}/{trip.vehicle?.capacity || 0}{" "}
                            seats
                          </div>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(trip.status)}
                          {trip.bookings && trip.bookings.length > 0 && (
                            <Badge variant="outline" className="ml-2">
                              {trip.bookings.length} bookings
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Open menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() =>
                                  router.push(`/admin/trips/${trip.id}`)
                                }
                              >
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem>Edit</DropdownMenuItem>
                              <DropdownMenuItem>Assign Driver</DropdownMenuItem>
                              <DropdownMenuItem>
                                Assign Vehicle
                              </DropdownMenuItem>
                              <DropdownMenuItem>View Bookings</DropdownMenuItem>
                              {trip.status.toUpperCase() === "SCHEDULED" && (
                                <DropdownMenuItem className="text-red-600">
                                  Cancel Trip
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Calendar className="mb-2 h-12 w-12 text-muted-foreground" />
                <h3 className="mb-1 text-lg font-medium">No trips found</h3>
                <p className="text-sm text-muted-foreground">
                  {searchQuery
                    ? `No trips match "${searchQuery}"`
                    : "No trips have been scheduled yet."}
                </p>
                <Button
                  onClick={() => setTripFormOpen(true)}
                  className="mt-4 bg-blue-500 hover:bg-blue-600"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Schedule a Trip
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Trip Form Dialog */}
      <TripForm
        open={tripFormOpen}
        onOpenChange={setTripFormOpen}
        onSubmit={handleTripCreated}
      />
    </DashboardLayout>
  );
}
