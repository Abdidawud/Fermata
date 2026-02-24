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
import { MapView } from "@/components/passenger/map-view";
import { bookingService } from "@/lib/api";
import { format, parseISO } from "date-fns";
import { useToast } from "@/components/ui/use-toast";
import { ArrowLeft, Calendar, Download, Share2 } from "lucide-react";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { FeedbackForm } from "@/components/passenger/feedback-form";

export default function BookingDetailPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const bookingId = params.id as string;
  const { toast } = useToast();

  const [booking, setBooking] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "PASSENGER")) {
      return;
    }

    const fetchBookingDetails = async () => {
      try {
        setIsLoading(true);
        const response = await bookingService.getBookingById(bookingId);

        if (response.status === "success") {
          setBooking(response.data);
        }
      } catch (error) {
        console.error("Error fetching booking details:", error);
        toast({
          title: "Error",
          description: "Failed to load booking details. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (bookingId && !authLoading && user) {
      fetchBookingDetails();
    }
  }, [bookingId, user, authLoading, router, toast]);

  const handleShare = async () => {
    if (!booking) return;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "My Trip on Fermata",
          text: `I've booked a trip from ${booking.pickupStation.name} to ${
            booking.dropoffStation.name
          } on ${format(
            parseISO(booking.trip.departureTime),
            "MMM d, yyyy 'at' h:mm a"
          )}. Booking ID: ${bookingId}`,
          url: window.location.href,
        });
      } catch (error) {
        console.error("Error sharing:", error);
      }
    } else {
      // Fallback for browsers that don't support the Web Share API
      navigator.clipboard.writeText(
        `I've booked a trip from ${booking.pickupStation.name} to ${
          booking.dropoffStation.name
        } on ${format(
          parseISO(booking.trip.departureTime),
          "MMM d, yyyy 'at' h:mm a"
        )}. Booking ID: ${bookingId}`
      );
      toast({
        title: "Link copied to clipboard",
        description: "You can now share it with others.",
      });
    }
  };

  const handleDownloadTicket = async () => {
    // In a real app, you would generate and download a PDF ticket
    // For now, we'll just show a toast
    toast({
      title: "Ticket downloaded",
      description: "Your ticket has been downloaded successfully.",
    });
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

  if (!booking) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center py-12">
          <h2 className="mb-2 text-2xl font-bold">Booking Not Found</h2>
          <p className="mb-6 text-muted-foreground">
            The booking you're looking for doesn't exist or you don't have
            access.
          </p>
          <Link href="/passenger/bookings">
            <Button className="bg-blue-500 hover:bg-blue-600">
              Back to Bookings
            </Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const trip = booking.trip;
  const departureTime = parseISO(trip.departureTime);
  const arrivalTime = parseISO(trip.arrivalTime);
  const isCompleted = booking.status === "COMPLETED";
  const isActive =
    booking.status === "CONFIRMED" || booking.status === "PENDING";

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/passenger/bookings">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              Booking Details
            </h2>
            <p className="text-muted-foreground">
              {format(departureTime, "MMMM d, yyyy")} • {trip.route.name}
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Trip Information</CardTitle>
              <CardDescription>Details about your booked trip</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border p-4">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">
                      {format(departureTime, "MMMM d, yyyy")}
                    </span>
                  </div>
                  <div className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-900/20 dark:text-blue-400">
                    {booking.status}
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                      <div className="h-2 w-2 rounded-full bg-blue-700"></div>
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        {booking.pickupStation.name}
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
                        {booking.dropoffStation.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(arrivalTime, "h:mm a")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border p-4">
                <h3 className="mb-4 text-sm font-medium">Booking Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Booking ID:</span>
                    <span className="font-mono">
                      {booking.id.substring(0, 8)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Seat Number:</span>
                    <span>{booking.seatNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Vehicle:</span>
                    <span>
                      {trip.vehicle.type} ({trip.vehicle.plateNumber})
                    </span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between font-medium">
                    <span>Total Paid:</span>
                    <span>${trip.fare.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row">
                {isActive && (
                  <Button
                    className="flex-1 gap-2 bg-blue-500 hover:bg-blue-600"
                    onClick={handleDownloadTicket}
                  >
                    <Download className="h-4 w-4" />
                    Download Ticket
                  </Button>
                )}
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={handleShare}
                >
                  <Share2 className="h-4 w-4" />
                  Share Trip
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Live Tracking</CardTitle>
                <CardDescription>
                  Track your vehicle in real-time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="aspect-square w-full overflow-hidden rounded-md border">
                  <MapView
                    isLoading={false}
                    tripId={isActive ? trip.id : undefined}
                  />
                </div>
              </CardContent>
            </Card>

            {isCompleted && (
              <Card>
                <CardHeader>
                  <CardTitle>Trip Feedback</CardTitle>
                  <CardDescription>
                    Rate your experience and provide feedback
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <FeedbackForm bookingId={booking.id} />
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
