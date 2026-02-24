"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { SeatSelection } from "@/components/passenger/seat-selection";
import { PaymentForm } from "@/components/passenger/payment-form";
import { BookingConfirmation } from "@/components/passenger/booking-confirmation";
import { useAuth } from "@/lib/auth-provider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { tripService } from "@/lib/api";

export default function NewBookingPage() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const tripId = searchParams.get("tripId");

  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [tripDetails, setTripDetails] = useState<any>(null);
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
  const [bookingId, setBookingId] = useState<string | null>(null);

  useEffect(() => {
    if (!tripId) {
      router.push("/passenger/trip-planner");
      return;
    }

    const fetchTripDetails = async () => {
      try {
        setIsLoading(true);
        const response = await tripService.getTripById(tripId);

        if (response.status === "success") {
          setTripDetails(response.data);
        }
      } catch (error) {
        console.error("Error fetching trip details:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTripDetails();
  }, [tripId, router]);

  const handleSeatSelected = (seatNumber: number) => {
    setSelectedSeat(seatNumber);
    setStep(2);
  };

  const handlePaymentComplete = (bookingId: string) => {
    setBookingId(bookingId);
    setStep(3);
  };

  const renderStepContent = () => {
    if (isLoading) {
      return (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        </div>
      );
    }

    if (!tripDetails) {
      return (
        <div className="flex h-64 flex-col items-center justify-center">
          <p className="mb-4 text-lg font-medium">Trip details not found</p>
          <Link href="/passenger/trip-planner">
            <Button className="bg-blue-500 hover:bg-blue-600">
              Back to Trip Planner
            </Button>
          </Link>
        </div>
      );
    }

    switch (step) {
      case 1:
        return (
          <SeatSelection
            trip={tripDetails}
            onSeatSelected={handleSeatSelected}
          />
        );
      case 2:
        return (
          <PaymentForm
            trip={tripDetails}
            seatNumber={selectedSeat!}
            onPaymentComplete={handlePaymentComplete}
          />
        );
      case 3:
        return (
          <BookingConfirmation bookingId={bookingId!} trip={tripDetails} />
        );
      default:
        return null;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          {step < 3 && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => step > 1 && setStep(step - 1)}
              disabled={step === 1}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
          )}
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              {step === 1
                ? "Select a Seat"
                : step === 2
                ? "Payment"
                : "Booking Confirmation"}
            </h2>
            <p className="text-muted-foreground">
              {step === 1
                ? "Choose your preferred seat for the trip"
                : step === 2
                ? "Complete your payment to confirm booking"
                : "Your booking has been confirmed"}
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {step === 1
                ? "Seat Selection"
                : step === 2
                ? "Payment Details"
                : "Booking Confirmed"}
            </CardTitle>
            <CardDescription>
              {step === 1
                ? "Select an available seat from the seating plan"
                : step === 2
                ? "Enter your payment information to complete the booking"
                : "Your trip has been successfully booked"}
            </CardDescription>
          </CardHeader>
          <CardContent>{renderStepContent()}</CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
