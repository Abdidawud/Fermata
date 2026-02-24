"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { toast } from "@/components/ui/use-toast";

// Define the form schema with Zod
const tripFormSchema = z.object({
  routeId: z.string({
    required_error: "Please select a route",
  }),
  vehicleId: z.string({
    required_error: "Please select a vehicle",
  }),
  driverId: z.string({
    required_error: "Please select a driver",
  }),
  departureDate: z.date({
    required_error: "Please select a departure date",
  }),
  departureTime: z.string({
    required_error: "Please enter a departure time",
  }),
  arrivalDate: z.date({
    required_error: "Please select an arrival date",
  }),
  arrivalTime: z.string({
    required_error: "Please enter an arrival time",
  }),
  fare: z.coerce
    .number({
      required_error: "Please enter a fare amount",
      invalid_type_error: "Fare must be a number",
    })
    .min(0, "Fare must be a positive number"),
});

type TripFormValues = z.infer<typeof tripFormSchema>;

interface TripFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit?: (data: any) => void;
}

// Define interfaces based on the provided data structures
interface Vehicle {
  id: string;
  driverId: string;
  plateNumber: string;
  type: string;
  model: string;
  capacity: number;
  manufactureYear: number;
  isActive: boolean;
  driver?: {
    id: string;
    userId: string;
    licenseNumber: string;
    isApproved: boolean;
    rating: number;
    user: {
      id: string;
      name: string;
      email: string;
      phoneNumber: string;
      profilePicture: string | null;
    };
  };
  maintenanceLogs: any[];
}

interface Driver {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  role: string;
  isActive: boolean;
  driver: {
    id: string;
    licenseNumber: string;
    isApproved: boolean;
    rating: number;
  };
}

interface Route {
  id: string;
  name: string;
  startStation: {
    name: string;
  };
  endStation: {
    name: string;
  };
  fare: number;
}

export function TripForm({ open, onOpenChange, onSubmit }: TripFormProps) {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize the form
  const form = useForm<TripFormValues>({
    resolver: zodResolver(tripFormSchema),
    defaultValues: {
      departureDate: new Date(),
      arrivalDate: new Date(),
      departureTime: "10:00",
      arrivalTime: "11:00",
      fare: 25.5,
    },
  });

  // Fetch routes, vehicles, and drivers when the component mounts
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Fetch routes
        const routesResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/routes`
        );
        const routesData = await routesResponse.json();
        if (routesData.status === "success") {
          setRoutes(routesData.data);
        }

        // Fetch vehicles
        const vehiclesResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/vehicles`
        );
        const vehiclesData = await vehiclesResponse.json();
        if (vehiclesData.status === "success") {
          setVehicles(vehiclesData.data);
        }

        // Fetch drivers
        const driversResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/admin/users?role=DRIVER`
        );
        const driversData = await driversResponse.json();
        if (driversData.status === "success") {
          setDrivers(driversData.data);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        setError("Failed to load data. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    if (open) {
      fetchData();
    }
  }, [open]);

  // Update fare when route is selected
  useEffect(() => {
    const routeId = form.watch("routeId");
    if (routeId) {
      const selectedRoute = routes.find((route) => route.id === routeId);
      if (selectedRoute && selectedRoute.fare) {
        form.setValue("fare", selectedRoute.fare);
      }
    }
  }, [form.watch("routeId"), routes, form]);

  // Handle form submission
  const handleSubmit = async (values: TripFormValues) => {
    setIsSubmitting(true);
    setError(null);
    try {
      // Combine date and time for departure and arrival
      const departureDateTime = new Date(values.departureDate);
      const [departureHours, departureMinutes] = values.departureTime
        .split(":")
        .map(Number);
      departureDateTime.setHours(departureHours, departureMinutes);

      const arrivalDateTime = new Date(values.arrivalDate);
      const [arrivalHours, arrivalMinutes] = values.arrivalTime
        .split(":")
        .map(Number);
      arrivalDateTime.setHours(arrivalHours, arrivalMinutes);

      // Validate that arrival time is after departure time
      if (arrivalDateTime <= departureDateTime) {
        setError("Arrival time must be after departure time");
        setIsSubmitting(false);
        return;
      }

      // Find the selected vehicle to get its capacity
      const selectedVehicle = vehicles.find(
        (vehicle) => vehicle.id === values.vehicleId
      );
      const vehicleCapacity = selectedVehicle?.capacity || 0;

      const tripData = {
        routeId: values.routeId,
        vehicleId: values.vehicleId,
        driverId: values.driverId,
        departureTime: departureDateTime.toISOString(),
        arrivalTime: arrivalDateTime.toISOString(),
        fare: values.fare,
        availableSeats: vehicleCapacity,
      };

      // Call the API to create the trip
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/trips`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(tripData),
      });

      const data = await response.json();

      if (data.status === "success") {
        // Close the dialog and refresh the trips list
        toast({
          title: "Success",
          description: "Trip created successfully",
        });
        onOpenChange(false);
        if (onSubmit) {
          onSubmit(data.data);
        }
      } else {
        // Handle error
        setError(data.message || "Failed to create trip");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get active drivers
  const activeDrivers = drivers.filter(
    (driver) => driver.isActive && driver.driver?.isApproved
  );

  // Get active vehicles
  const activeVehicles = vehicles.filter((vehicle) => vehicle.isActive);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Create New Trip</DialogTitle>
          <DialogDescription>
            Fill in the details to schedule a new trip.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            <span className="ml-2">Loading data...</span>
          </div>
        ) : error ? (
          <div className="py-6 text-center text-red-500">{error}</div>
        ) : (
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Route Selection */}
                <FormField
                  control={form.control}
                  name="routeId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Route</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a route" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {routes.length > 0 ? (
                            routes.map((route) => (
                              <SelectItem key={route.id} value={route.id}>
                                {route.name} ({route.startStation.name} to{" "}
                                {route.endStation.name})
                              </SelectItem>
                            ))
                          ) : (
                            <SelectItem value="no-routes" disabled>
                              No routes available
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Select the route for this trip
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Vehicle Selection */}
                <FormField
                  control={form.control}
                  name="vehicleId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Vehicle</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a vehicle" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {activeVehicles.length > 0 ? (
                            activeVehicles.map((vehicle) => (
                              <SelectItem key={vehicle.id} value={vehicle.id}>
                                {vehicle.type} - {vehicle.model || "Unknown"} (
                                {vehicle.plateNumber})
                                {vehicle.capacity > 0 &&
                                  ` - ${vehicle.capacity} seats`}
                              </SelectItem>
                            ))
                          ) : (
                            <SelectItem value="no-vehicles" disabled>
                              No vehicles available
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Select the vehicle for this trip
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Driver Selection */}
                <FormField
                  control={form.control}
                  name="driverId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Driver</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a driver" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {activeDrivers.length > 0 ? (
                            activeDrivers.map((driver) => (
                              <SelectItem
                                key={driver.driver.id}
                                value={driver.driver.id}
                              >
                                {driver.name} ({driver.driver.licenseNumber})
                                {driver.driver.rating > 0 &&
                                  ` - ${driver.driver.rating}★`}
                              </SelectItem>
                            ))
                          ) : (
                            <SelectItem value="no-drivers" disabled>
                              No drivers available
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Select the driver for this trip
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Fare */}
                <FormField
                  control={form.control}
                  name="fare"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fare (USD)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} />
                      </FormControl>
                      <FormDescription>
                        Enter the fare amount for this trip
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Departure Date */}
                <FormField
                  control={form.control}
                  name="departureDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Departure Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => date < new Date()}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormDescription>
                        Select the departure date
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Departure Time */}
                <FormField
                  control={form.control}
                  name="departureTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Departure Time</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} />
                      </FormControl>
                      <FormDescription>
                        Enter the departure time
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Arrival Date */}
                <FormField
                  control={form.control}
                  name="arrivalDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Arrival Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => {
                              const departureDate =
                                form.getValues("departureDate");
                              return date < departureDate;
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormDescription>Select the arrival date</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Arrival Time */}
                <FormField
                  control={form.control}
                  name="arrivalTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Arrival Time</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} />
                      </FormControl>
                      <FormDescription>Enter the arrival time</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-blue-500 hover:bg-blue-600"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Trip"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
