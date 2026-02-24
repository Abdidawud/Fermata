"use client";

import { useState, useEffect } from "react";
import { format, parseISO } from "date-fns";
import { Clock, Calendar, MapPin, Users, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface SeatSelectionProps {
  trip: any;
  onSeatSelected: (seatNumber: number) => void;
}

export function SeatSelection({ trip, onSeatSelected }: SeatSelectionProps) {
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
  const [occupiedSeats, setOccupiedSeats] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  // Calculate total seats and occupied seats
  useEffect(() => {
    if (trip) {
      // In a real app, you would fetch the occupied seats from the API
      // For now, we'll simulate some random occupied seats
      const totalSeats = trip.vehicle.capacity;
      const randomOccupied = Array.from(
        { length: totalSeats - trip.availableSeats },
        () => Math.floor(Math.random() * totalSeats) + 1
      );
      setOccupiedSeats([...new Set(randomOccupied)]);
    }
  }, [trip]);

  const handleSeatClick = (seatNumber: number) => {
    if (occupiedSeats.includes(seatNumber)) return;
    setSelectedSeat(seatNumber);
  };

  const handleContinue = () => {
    if (selectedSeat !== null) {
      setLoading(true);
      // Simulate API call to reserve the seat
      setTimeout(() => {
        onSeatSelected(selectedSeat);
        setLoading(false);
      }, 800);
    }
  };

  if (!trip) return null;

  const totalSeats = trip.vehicle.capacity;
  const rows = Math.ceil(totalSeats / 4); // 4 seats per row (2 on each side with aisle)

  // Format date and time
  const departureDate = format(
    parseISO(trip.departureTime),
    "EEEE, MMMM d, yyyy"
  );
  const departureTime = format(parseISO(trip.departureTime), "h:mm a");
  const arrivalTime = format(parseISO(trip.arrivalTime), "h:mm a");
  const duration = `${trip.route.estimatedDuration} min`;

  return (
    <div className="space-y-6">
      {/* Trip Summary */}
      <Card>
        <CardContent className="p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="text-lg font-semibold">{trip.route.name}</h3>
              <div className="mt-2 flex items-center text-sm text-muted-foreground">
                <Calendar className="mr-2 h-4 w-4" />
                {departureDate}
              </div>
              <div className="mt-1 flex items-center text-sm text-muted-foreground">
                <Clock className="mr-2 h-4 w-4" />
                {departureTime} - {arrivalTime} ({duration})
              </div>
              <div className="mt-1 flex items-center text-sm text-muted-foreground">
                <MapPin className="mr-2 h-4 w-4" />
                {trip.route.distance} km
              </div>
            </div>
            <div>
              <div className="flex justify-between">
                <div>
                  <p className="text-sm font-medium">From</p>
                  <p className="text-lg font-semibold">
                    {trip.route.startStation.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {trip.route.startStation.city}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">To</p>
                  <p className="text-lg font-semibold">
                    {trip.route.endStation.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {trip.route.endStation.city}
                  </p>
                </div>
              </div>
              <Separator className="my-3" />
              <div className="flex justify-between">
                <div className="flex items-center">
                  <Users className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    {trip.availableSeats} seats available of{" "}
                    {trip.vehicle.capacity}
                  </span>
                </div>
                <div className="flex items-center">
                  <CreditCard className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span className="text-lg font-semibold">{trip.fare} ETB</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Seat Selection */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Select Your Seat</h3>
        <p className="text-sm text-muted-foreground">
          Click on an available seat to select it. Gray seats are already
          occupied.
        </p>

        <div className="mx-auto max-w-md rounded-lg border bg-gray-50 p-6">
          {/* Bus front */}
          <div className="mb-6 flex items-center justify-center">
            <div className="h-10 w-24 rounded-t-full border border-gray-300 bg-gray-200"></div>
          </div>

          {/* Seats */}
          <div className="space-y-3">
            {Array.from({ length: rows }).map((_, rowIndex) => (
              <div key={rowIndex} className="flex justify-center space-x-8">
                {/* Left side seats */}
                <div className="flex space-x-2">
                  {[1, 2].map((col) => {
                    const seatNumber = rowIndex * 4 + col;
                    if (seatNumber > totalSeats) return null;
                    const isOccupied = occupiedSeats.includes(seatNumber);
                    const isSelected = selectedSeat === seatNumber;

                    return (
                      <button
                        key={seatNumber}
                        className={`flex h-10 w-10 items-center justify-center rounded-md border text-sm font-medium transition-colors ${
                          isOccupied
                            ? "cursor-not-allowed border-gray-300 bg-gray-300 text-gray-500"
                            : isSelected
                            ? "border-blue-500 bg-blue-500 text-white"
                            : "border-gray-300 bg-white hover:border-blue-500 hover:bg-blue-50"
                        }`}
                        onClick={() =>
                          !isOccupied && handleSeatClick(seatNumber)
                        }
                        disabled={isOccupied}
                      >
                        {seatNumber}
                      </button>
                    );
                  })}
                </div>

                {/* Right side seats */}
                <div className="flex space-x-2">
                  {[3, 4].map((col) => {
                    const seatNumber = rowIndex * 4 + col;
                    if (seatNumber > totalSeats) return null;
                    const isOccupied = occupiedSeats.includes(seatNumber);
                    const isSelected = selectedSeat === seatNumber;

                    return (
                      <button
                        key={seatNumber}
                        className={`flex h-10 w-10 items-center justify-center rounded-md border text-sm font-medium transition-colors ${
                          isOccupied
                            ? "cursor-not-allowed border-gray-300 bg-gray-300 text-gray-500"
                            : isSelected
                            ? "border-blue-500 bg-blue-500 text-white"
                            : "border-gray-300 bg-white hover:border-blue-500 hover:bg-blue-50"
                        }`}
                        onClick={() =>
                          !isOccupied && handleSeatClick(seatNumber)
                        }
                        disabled={isOccupied}
                      >
                        {seatNumber}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="mt-6 flex justify-center space-x-4">
            <div className="flex items-center">
              <div className="mr-2 h-4 w-4 rounded border border-gray-300 bg-white"></div>
              <span className="text-xs">Available</span>
            </div>
            <div className="flex items-center">
              <div className="mr-2 h-4 w-4 rounded border border-blue-500 bg-blue-500"></div>
              <span className="text-xs">Selected</span>
            </div>
            <div className="flex items-center">
              <div className="mr-2 h-4 w-4 rounded border border-gray-300 bg-gray-300"></div>
              <span className="text-xs">Occupied</span>
            </div>
          </div>
        </div>
      </div>

      {/* Continue Button */}
      <div className="flex justify-end">
        <Button
          className="bg-blue-500 hover:bg-blue-600"
          onClick={handleContinue}
          disabled={selectedSeat === null || loading}
        >
          {loading ? (
            <>
              <Clock className="mr-2 h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            "Continue to Payment"
          )}
        </Button>
      </div>
    </div>
  );
}
