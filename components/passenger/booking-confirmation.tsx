"use client";

import { useState, useEffect } from "react";
import { format, parseISO } from "date-fns";
import { CheckCircle, Download, Share, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";

interface BookingConfirmationProps {
  bookingId: string;
  trip: any;
}

export function BookingConfirmation({
  bookingId,
  trip,
}: BookingConfirmationProps) {
  const [qrCode, setQrCode] = useState<string | null>(null);

  useEffect(() => {
    // In a real app, you would generate a QR code for the booking
    // For now, we'll use a placeholder
    setQrCode(
      `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${bookingId}`
    );
  }, [bookingId]);

  if (!trip) return null;

  // Format date and time
  const departureDate = format(
    parseISO(trip.departureTime),
    "EEEE, MMMM d, yyyy"
  );
  const departureTime = format(parseISO(trip.departureTime), "h:mm a");
  const arrivalTime = format(parseISO(trip.arrivalTime), "h:mm a");

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-center space-y-4 text-center">
        <div className="rounded-full bg-green-100 p-3">
          <CheckCircle className="h-10 w-10 text-green-600" />
        </div>
        <h3 className="text-xl font-semibold">Booking Confirmed!</h3>
        <p className="text-muted-foreground">
          Your booking has been confirmed. You can view your ticket details
          below.
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center justify-center space-y-4 md:flex-row md:items-start md:space-x-6 md:space-y-0">
            {/* QR Code */}
            <div className="flex flex-col items-center space-y-2">
              {qrCode && (
                <img
                  src={qrCode || "/placeholder.svg"}
                  alt="Booking QR Code"
                  className="h-32 w-32"
                />
              )}
              <p className="text-sm font-medium">Booking ID: {bookingId}</p>
            </div>

            {/* Ticket Details */}
            <div className="flex-1 space-y-4">
              <div>
                <h4 className="text-lg font-semibold">{trip.route.name}</h4>
                <div className="mt-1 flex items-center text-sm text-muted-foreground">
                  <Calendar className="mr-2 h-4 w-4" />
                  {departureDate}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Departure</p>
                  <p className="font-medium">{trip.route.startStation.name}</p>
                  <p className="text-sm">{departureTime}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Arrival</p>
                  <p className="font-medium">{trip.route.endStation.name}</p>
                  <p className="text-sm">{arrivalTime}</p>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Passenger</p>
                  <p className="font-medium">{trip.driver.user.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Seat</p>
                  <p className="font-medium">Seat 12</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Vehicle</p>
                  <p className="font-medium">
                    {trip.vehicle.type} - {trip.vehicle.model}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Plate: {trip.vehicle.plateNumber}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Driver</p>
                  <p className="font-medium">{trip.driver.user.name}</p>
                  <div className="flex items-center text-xs text-muted-foreground">
                    <span className="mr-1">Rating:</span>
                    <span className="font-medium">{trip.driver.rating}★</span>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="flex justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Paid</p>
                  <p className="text-lg font-semibold">{trip.fare} ETB</p>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    <Download className="mr-1 h-4 w-4" />
                    Download
                  </Button>
                  <Button variant="outline" size="sm">
                    <Share className="mr-1 h-4 w-4" />
                    Share
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-center space-x-4">
        <Link href="/passenger/my-bookings">
          <Button variant="outline">View My Bookings</Button>
        </Link>
        <Link href="/passenger/trip-planner">
          <Button className="bg-blue-500 hover:bg-blue-600">
            Book Another Trip
          </Button>
        </Link>
      </div>
    </div>
  );
}
