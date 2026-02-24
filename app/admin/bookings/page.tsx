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
  MoreHorizontal,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
} from "lucide-react";
import { format } from "date-fns";

export default function BookingsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [bookings, setBookings] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "ADMIN")) {
      return;
    }

    const fetchBookings = async () => {
      try {
        setIsLoading(true);
        // Fetch bookings from API
        const token = localStorage.getItem("fermata_access_token");
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/bookings`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const data = await response.json();

        if (data.status === "success") {
          setBookings(data.data);
        }
      } catch (error) {
        console.error("Error fetching bookings:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user && user.role === "ADMIN") {
      fetchBookings();
    }
  }, [user, authLoading, router]);

  const filteredBookings = bookings.filter(
    (booking: any) =>
      booking.id?.toLowerCase().includes(searchQuery?.toLowerCase()) ||
      booking.user?.name?.toLowerCase().includes(searchQuery?.toLowerCase()) ||
      booking.trip?.route?.name
        ?.toLowerCase()
        .includes(searchQuery?.toLowerCase())
  );

  const getStatusBadge = (status: any) => {
    switch (status) {
      case "CONFIRMED":
        return (
          <div className="flex items-center">
            <CheckCircle className="mr-1 h-4 w-4 text-green-500" />
            <span>Confirmed</span>
          </div>
        );
      case "PENDING":
        return (
          <div className="flex items-center">
            <Clock className="mr-1 h-4 w-4 text-yellow-500" />
            <span>Pending</span>
          </div>
        );
      case "CANCELLED":
        return (
          <div className="flex items-center">
            <XCircle className="mr-1 h-4 w-4 text-red-500" />
            <span>Cancelled</span>
          </div>
        );
      case "COMPLETED":
        return (
          <div className="flex items-center">
            <CheckCircle className="mr-1 h-4 w-4 text-blue-500" />
            <span>Completed</span>
          </div>
        );
      case "REFUNDED":
        return (
          <div className="flex items-center">
            <AlertCircle className="mr-1 h-4 w-4 text-orange-500" />
            <span>Refunded</span>
          </div>
        );
      default:
        return <span>{status}</span>;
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
              Bookings Management
            </h2>
            <p className="text-muted-foreground">
              Manage and review all bookings in the system.
            </p>
          </div>
          {/* <Button className="bg-blue-500 hover:bg-blue-600">
            <Plus className="mr-2 h-4 w-4" />
            Create Booking
          </Button> */}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Bookings</CardTitle>
            <CardDescription>
              A list of all bookings made in the system.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-6 flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search bookings"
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
            ) : filteredBookings.length > 0 ? (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Reference</TableHead>
                      <TableHead>Passenger</TableHead>
                      <TableHead>Trip</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Seats</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBookings.map((booking: any) => (
                      <TableRow key={booking.id}>
                        <TableCell className="font-medium">
                          {booking.id.substring(0, 8)}
                        </TableCell>
                        <TableCell>{booking.user?.name || "N/A"}</TableCell>
                        <TableCell>
                          <div>{booking.trip?.route?.name || "N/A"}</div>
                          <div className="text-xs text-muted-foreground">
                            {booking.pickupStation?.name} →{" "}
                            {booking.dropoffStation?.name}
                          </div>
                        </TableCell>
                        <TableCell>
                          {format(new Date(booking.createdAt), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell>{booking.seatNumber ? "1" : "0"}</TableCell>
                        <TableCell>ETB {booking.fare?.toFixed(2)}</TableCell>
                        <TableCell>{getStatusBadge(booking.status)}</TableCell>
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
                                  router.push(`/admin/bookings/${booking.id}`)
                                }
                              >
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem>Edit</DropdownMenuItem>
                              <DropdownMenuItem>
                                Send Notification
                              </DropdownMenuItem>
                              {booking.status === "PENDING" && (
                                <DropdownMenuItem>
                                  Confirm Booking
                                </DropdownMenuItem>
                              )}
                              {(booking.status === "CONFIRMED" ||
                                booking.status === "PENDING") && (
                                <DropdownMenuItem className="text-red-600">
                                  Cancel Booking
                                </DropdownMenuItem>
                              )}
                              {booking.status === "CONFIRMED" && (
                                <DropdownMenuItem>
                                  Issue Refund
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
                <Clock className="mb-2 h-12 w-12 text-muted-foreground" />
                <h3 className="mb-1 text-lg font-medium">No bookings found</h3>
                <p className="text-sm text-muted-foreground">
                  {searchQuery
                    ? `No bookings match "${searchQuery}"`
                    : "There are no bookings yet."}
                </p>
                {/* <Button
                  onClick={() => setSearchQuery("")}
                  className="mt-4 bg-blue-500 hover:bg-blue-600"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create Booking
                </Button> */}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
