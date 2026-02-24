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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DriverTrips } from "@/components/driver/driver-trips";
import { tripService } from "@/lib/api";
import { Calendar } from "lucide-react";

export default function TripsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [assignedTrips, setAssignedTrips] = useState([]);
  const [completedTrips, setCompletedTrips] = useState([]);
  const [cancelledTrips, setCancelledTrips] = useState([]);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "DRIVER")) {
      return;
    }

    const fetchTrips = async () => {
      try {
        setIsLoading(true);

        // Fetch assigned trips
        const assignedResponse = await tripService.getAllTrips({
          driverId: user?.id,
          status: ["SCHEDULED", "IN_PROGRESS"],
          sort: "departureTime",
        });

        // Fetch completed trips
        const completedResponse = await tripService.getAllTrips({
          driverId: user?.id,
          status: "COMPLETED",
          sort: "-departureTime",
        });

        // Fetch cancelled trips
        const cancelledResponse = await tripService.getAllTrips({
          driverId: user?.id,
          status: "CANCELLED",
          sort: "-departureTime",
        });

        if (assignedResponse.status === "success") {
          setAssignedTrips(assignedResponse.data.trips);
        }

        if (completedResponse.status === "success") {
          setCompletedTrips(completedResponse.data.trips);
        }

        if (cancelledResponse.status === "success") {
          setCancelledTrips(cancelledResponse.data.trips);
        }
      } catch (error) {
        console.error("Error fetching trips:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchTrips();
    }
  }, [user, authLoading, router]);

  if (authLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user || user.role !== "DRIVER") {
    return null;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">My Trips</h2>
            <p className="text-muted-foreground">
              View and manage all your assigned trips
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="gap-2">
              <Calendar className="h-4 w-4" />
              View Calendar
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Trip Management</CardTitle>
            <CardDescription>
              View your assigned, completed, and cancelled trips
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="assigned">
              <TabsList className="mb-4">
                <TabsTrigger value="assigned">Assigned</TabsTrigger>
                <TabsTrigger value="completed">Completed</TabsTrigger>
                <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
              </TabsList>
              <TabsContent value="assigned">
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-24 w-full" />
                    ))}
                  </div>
                ) : (
                  <DriverTrips
                    isLoading={false}
                    type="assigned"
                    trips={assignedTrips}
                  />
                )}
              </TabsContent>
              <TabsContent value="completed">
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-24 w-full" />
                    ))}
                  </div>
                ) : (
                  <DriverTrips
                    isLoading={false}
                    type="recent"
                    trips={completedTrips}
                  />
                )}
              </TabsContent>
              <TabsContent value="cancelled">
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-24 w-full" />
                    ))}
                  </div>
                ) : (
                  <DriverTrips
                    isLoading={false}
                    type="recent"
                    trips={cancelledTrips}
                  />
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
