"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-provider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { DriverTrips } from "@/components/driver/driver-trips";
import { DriverMap } from "@/components/driver/driver-map";
import { Bus, Calendar, CreditCard, Users, Star } from "lucide-react";
import { tripService } from "@/lib/api";

export function DriverDashboard() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalTrips: 0,
    completedTrips: 0,
    totalPassengers: 0,
    totalEarnings: 0,
    rating: 0,
  });
  const [assignedTrips, setAssignedTrips] = useState([]);
  const [recentTrips, setRecentTrips] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);

        // Fetch trips assigned to this driver
        const assignedResponse = await tripService.getAllTrips({
          driverId: user?.id,
          status: ["SCHEDULED", "IN_PROGRESS"],
          sort: "departureTime",
        });

        console.log({ assignedResponse });

        // Fetch completed trips by this driver
        const completedResponse = await tripService.getAllTrips({
          driverId: user?.id,
          status: "COMPLETED",
          sort: "-departureTime",
          limit: 5,
        });

        if (
          assignedResponse.status === "success" &&
          completedResponse.status === "success"
        ) {
          const assigned = assignedResponse.data.trips;
          const completed = completedResponse.data.trips;

          // Calculate stats
          const totalTrips = assigned.length + completed.length;
          const completedTripsCount = completed.length;

          // Calculate total passengers and earnings
          let totalPassengers = 0;
          let totalEarnings = 0;

          // For completed trips
          completed.forEach((trip: any) => {
            totalPassengers += trip.bookings?.length || 0;
            totalEarnings += trip.fare * (trip.bookings?.length || 0);
          });

          // Get driver rating if available
          let rating = 0;

          setStats({
            totalTrips,
            completedTrips: completedTripsCount,
            totalPassengers,
            totalEarnings,
            rating: rating || 4.8, // Default if not available
          });

          setAssignedTrips(assigned);
          setRecentTrips(completed);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Driver Dashboard
          </h2>
          <p className="text-muted-foreground">
            Welcome back, {user?.name}! Here's an overview of your activity.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/driver/trips">
            <Button className="bg-blue-500 hover:bg-blue-600">
              <Bus className="mr-2 h-4 w-4" />
              View All Trips
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Trips</CardTitle>
            <Bus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold">{stats.totalTrips}</div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold">{stats.completedTrips}</div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Passengers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold">{stats.totalPassengers}</div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Earnings</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold">
                ${stats.totalEarnings.toFixed(2)}
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="flex items-center">
                <span className="text-2xl font-bold">{stats.rating}</span>
                <Star className="ml-1 h-4 w-4 fill-yellow-400 text-yellow-400" />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="md:col-span-4">
          <CardHeader>
            <CardTitle>Trip Activity</CardTitle>
            <CardDescription>Your assigned and recent trips</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="assigned">
              <TabsList className="mb-4">
                <TabsTrigger value="assigned">Assigned</TabsTrigger>
                <TabsTrigger value="recent">Recent</TabsTrigger>
              </TabsList>
              <TabsContent value="assigned">
                <DriverTrips
                  isLoading={isLoading}
                  type="assigned"
                  trips={assignedTrips}
                />
              </TabsContent>
              <TabsContent value="recent">
                <DriverTrips
                  isLoading={isLoading}
                  type="recent"
                  trips={recentTrips}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>Current Location</CardTitle>
            <CardDescription>Your current position on the map</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="aspect-square w-full overflow-hidden rounded-md border">
              <DriverMap isLoading={isLoading} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
