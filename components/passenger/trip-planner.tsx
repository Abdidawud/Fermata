"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { CalendarIcon, Search, Bus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TripResults } from "@/components/passenger/trip-results";
import { stationService, tripService } from "@/lib/api";

const tripPlannerSchema = z.object({
  fromStation: z.string({
    required_error: "Please select a departure station",
  }),
  toStation: z.string({
    required_error: "Please select a destination station",
  }),
  date: z.date({
    required_error: "Please select a date",
  }),
  time: z.string().optional(),
});

type TripPlannerValues = z.infer<typeof tripPlannerSchema>;

export function TripPlanner() {
  const [stations, setStations] = useState<any[]>([]);
  const [isLoadingStations, setIsLoadingStations] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);

  const form = useForm<TripPlannerValues>({
    resolver: zodResolver(tripPlannerSchema),
    defaultValues: {
      date: new Date(),
    },
  });

  useEffect(() => {
    const fetchStations = async () => {
      try {
        setIsLoadingStations(true);
        const response = await stationService.getAllStations({
          isActive: true,
        });

        if (response.status === "success") {
          setStations(response.data);
        }
      } catch (error) {
        console.error("Error fetching stations:", error);
      } finally {
        setIsLoadingStations(false);
      }
    };

    fetchStations();
  }, []);

  async function onSubmit(data: TripPlannerValues) {
    setIsSearching(true);
    try {
      // Format date for API
      const formattedDate = format(data.date, "yyyy-MM-dd");

      // Determine time range based on selected time preference
      let departureTimeFrom, departureTimeTo;

      if (data.time) {
        switch (data.time) {
          case "morning":
            departureTimeFrom = `${formattedDate}T06:00:00Z`;
            departureTimeTo = `${formattedDate}T12:00:00Z`;
            break;
          case "afternoon":
            departureTimeFrom = `${formattedDate}T12:00:00Z`;
            departureTimeTo = `${formattedDate}T18:00:00Z`;
            break;
          case "evening":
            departureTimeFrom = `${formattedDate}T18:00:00Z`;
            departureTimeTo = `${formattedDate}T23:59:59Z`;
            break;
          default:
            departureTimeFrom = `${formattedDate}T00:00:00Z`;
            departureTimeTo = `${formattedDate}T23:59:59Z`;
        }
      } else {
        departureTimeFrom = `${formattedDate}T00:00:00Z`;
        departureTimeTo = `${formattedDate}T23:59:59Z`;
      }

      // Search for trips
      const response = await tripService.getAllTrips({
        departureTimeFrom,
        departureTimeTo,
        status: "SCHEDULED",
        sort: "departureTime",
      });

      console.log("Search response:", response);

      if (response.status === "success") {
        // Filter trips by route (from station to station)
        const filteredTrips = response.data.filter((trip: any) => {
          const route = trip.route;
          return (
            route.startStationId === data.fromStation &&
            route.endStationId === data.toStation
          );
        });
        console.log("Filtered trips:", filteredTrips);

        setSearchResults(filteredTrips);
      }
    } catch (error) {
      console.error("Error searching trips:", error);
    } finally {
      setIsSearching(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Trip Planner</h2>
        <p className="text-muted-foreground">
          Search for available trips and book your next journey.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Find a Trip</CardTitle>
          <CardDescription>
            Enter your journey details to find available trips.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="fromStation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>From</FormLabel>
                      <Select
                        disabled={isLoadingStations}
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select departure station" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {isLoadingStations ? (
                            <div className="flex items-center justify-center p-2">
                              <Skeleton className="h-4 w-full" />
                            </div>
                          ) : (
                            stations?.map((station) => (
                              <SelectItem key={station.id} value={station.id}>
                                {station.name}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="toStation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>To</FormLabel>
                      <Select
                        disabled={isLoadingStations}
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select destination station" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {isLoadingStations ? (
                            <div className="flex items-center justify-center p-2">
                              <Skeleton className="h-4 w-full" />
                            </div>
                          ) : (
                            stations?.map((station) => (
                              <SelectItem key={station.id} value={station.id}>
                                {station.name}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Date</FormLabel>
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
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="time"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Preferred Time (Optional)</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Any time" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="morning">
                            Morning (6AM - 12PM)
                          </SelectItem>
                          <SelectItem value="afternoon">
                            Afternoon (12PM - 6PM)
                          </SelectItem>
                          <SelectItem value="evening">
                            Evening (6PM - 12AM)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-blue-500 hover:bg-blue-600"
                disabled={isSearching}
              >
                {isSearching ? (
                  <>
                    <Bus className="mr-2 h-4 w-4 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="mr-2 h-4 w-4" />
                    Search Trips
                  </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {searchResults.length > 0 && <TripResults results={searchResults} />}
    </div>
  );
}
