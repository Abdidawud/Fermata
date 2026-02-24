"use client";

import type React from "react";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import { Loader2, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "@/components/ui/use-toast";

interface PaymentFormProps {
  trip: any;
  seatNumber: number;
  onPaymentComplete: (bookingId: string) => void;
}

export function PaymentForm({
  trip,
  seatNumber,
  onPaymentComplete,
}: PaymentFormProps) {
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Simulate API call to process payment and create booking
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Generate a fake booking ID
      const bookingId = `BK-${Math.floor(Math.random() * 1000000)}`;

      toast({
        title: "Payment Successful",
        description: "Your payment has been processed successfully.",
        variant: "default",
      });

      onPaymentComplete(bookingId);
    } catch (error) {
      toast({
        title: "Payment Failed",
        description:
          "There was an error processing your payment. Please try again.",
        variant: "destructive",
      });
      console.error("Payment error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!trip) return null;

  // Format date and time
  const departureDate = format(
    parseISO(trip.departureTime),
    "EEEE, MMMM d, yyyy"
  );
  const departureTime = format(parseISO(trip.departureTime), "h:mm a");

  return (
    <div className="space-y-6">
      {/* Trip Summary */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold">Booking Summary</h3>
          <div className="mt-4 space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Trip</span>
              <span className="font-medium">{trip.route.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Date</span>
              <span className="font-medium">{departureDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Departure Time</span>
              <span className="font-medium">{departureTime}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Seat Number</span>
              <span className="font-medium">{seatNumber}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-muted-foreground">Fare</span>
              <span className="font-medium">{trip.fare} ETB</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Service Fee</span>
              <span className="font-medium">10 ETB</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="font-semibold">Total</span>
              <span className="text-lg font-semibold">
                {trip.fare + 10} ETB
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Method Selection */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Payment Method</h3>
        <RadioGroup
          value={paymentMethod}
          onValueChange={setPaymentMethod}
          className="space-y-3"
        >
          <div className="flex items-center space-x-2 rounded-md border p-3 hover:bg-gray-50">
            <RadioGroupItem value="card" id="card" />
            <Label
              htmlFor="card"
              className="flex flex-1 cursor-pointer items-center"
            >
              <CreditCard className="mr-2 h-5 w-5 text-muted-foreground" />
              Credit/Debit Card
            </Label>
          </div>
          <div className="flex items-center space-x-2 rounded-md border p-3 hover:bg-gray-50">
            <RadioGroupItem value="telebirr" id="telebirr" />
            <Label
              htmlFor="telebirr"
              className="flex flex-1 cursor-pointer items-center"
            >
              <div className="mr-2 h-5 w-5 rounded-full bg-green-500 text-center text-xs font-bold text-white">
                T
              </div>
              TeleBirr
            </Label>
          </div>
          <div className="flex items-center space-x-2 rounded-md border p-3 hover:bg-gray-50">
            <RadioGroupItem value="cbe" id="cbe" />
            <Label
              htmlFor="cbe"
              className="flex flex-1 cursor-pointer items-center"
            >
              <div className="mr-2 h-5 w-5 rounded-full bg-blue-500 text-center text-xs font-bold text-white">
                C
              </div>
              CBE Birr
            </Label>
          </div>
        </RadioGroup>
      </div>

      {/* Payment Form */}
      {paymentMethod === "card" && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cardNumber">Card Number</Label>
            <Input
              id="cardNumber"
              placeholder="1234 5678 9012 3456"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cardName">Cardholder Name</Label>
            <Input
              id="cardName"
              placeholder="John Doe"
              value={cardName}
              onChange={(e) => setCardName(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="expiryDate">Expiry Date</Label>
              <Input
                id="expiryDate"
                placeholder="MM/YY"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cvv">CVV</Label>
              <Input
                id="cvv"
                placeholder="123"
                value={cvv}
                onChange={(e) => setCvv(e.target.value)}
                required
                maxLength={3}
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button
              type="submit"
              className="bg-blue-500 hover:bg-blue-600"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing Payment...
                </>
              ) : (
                "Pay Now"
              )}
            </Button>
          </div>
        </form>
      )}

      {paymentMethod === "telebirr" && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            You will receive a payment request on your TeleBirr mobile app.
            Please complete the payment within 5 minutes.
          </p>
          <div className="rounded-md border bg-gray-50 p-4 text-center">
            <p className="text-lg font-semibold">Total: {trip.fare + 10} ETB</p>
            <p className="text-sm text-muted-foreground">
              TeleBirr Account: 0912345678
            </p>
          </div>
          <div className="flex justify-end">
            <Button
              onClick={handleSubmit}
              className="bg-green-500 hover:bg-green-600"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing Payment...
                </>
              ) : (
                "Confirm Payment"
              )}
            </Button>
          </div>
        </div>
      )}

      {paymentMethod === "cbe" && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            You will be redirected to CBE Birr to complete your payment. Please
            have your CBE Birr account ready.
          </p>
          <div className="rounded-md border bg-gray-50 p-4 text-center">
            <p className="text-lg font-semibold">Total: {trip.fare + 10} ETB</p>
            <p className="text-sm text-muted-foreground">
              Merchant ID: FERMATA123
            </p>
          </div>
          <div className="flex justify-end">
            <Button
              onClick={handleSubmit}
              className="bg-blue-500 hover:bg-blue-600"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing Payment...
                </>
              ) : (
                "Pay with CBE Birr"
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
