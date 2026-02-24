"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Bus, CreditCard, Calendar } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Activity {
  id: string;
  type: "trip" | "booking";
  status: string;
  user?: {
    name: string;
  };
  driver?: {
    user: {
      name: string;
    };
  };
  route?: {
    name: string;
    startStation: {
      name: string;
    };
    endStation: {
      name: string;
    };
  };
  departureTime?: string;
  fare?: number;
  createdAt: string;
  trip?: {
    route?: {
      name: string;
      startStation: {
        name: string;
      };
      endStation: {
        name: string;
      };
    };
    departureTime?: string;
  };
}

interface AdminRecentActivityProps {
  isLoading: boolean;
  activities: any;
}

export function AdminRecentActivity({
  isLoading,
  activities = { trips: [], bookings: [] },
}: AdminRecentActivityProps) {
  // Process and combine trips and bookings
  const processedActivities: Activity[] = [];

  if (activities.trips) {
    activities.trips.slice(0, 3).forEach((trip: any) => {
      processedActivities.push({
        id: trip.id,
        type: "trip",
        status: trip.status,
        driver: trip.driver,
        route: trip.route,
        departureTime: trip.departureTime,
        fare: trip.fare,
        createdAt: trip.createdAt,
      });
    });
  }

  if (activities.bookings) {
    activities.bookings.slice(0, 3).forEach((booking: Activity) => {
      processedActivities.push({
        id: booking.id,
        type: "booking",
        status: booking.status,
        user: booking.user,
        route: booking.trip?.route,
        departureTime: booking.trip?.departureTime,
        fare: booking.fare,
        createdAt: booking.createdAt,
      });
    });
  }

  // Sort by creation date (newest first)
  processedActivities.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Type</TableHead>
          <TableHead>Details</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>User/Driver</TableHead>
          <TableHead>Time</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {processedActivities.length > 0 ? (
          processedActivities.map((activity) => (
            <TableRow key={activity.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  {activity.type === "trip" ? (
                    <Bus className="h-4 w-4 text-blue-500" />
                  ) : (
                    <CreditCard className="h-4 w-4 text-green-500" />
                  )}
                  <span className="capitalize">{activity.type}</span>
                </div>
              </TableCell>
              <TableCell>
                <div className="font-medium">
                  {activity.route?.name || "Unknown Route"}
                </div>
                <div className="text-xs text-muted-foreground">
                  {activity.route?.startStation.name} →{" "}
                  {activity.route?.endStation.name}
                </div>
              </TableCell>
              <TableCell>
                <Badge
                  variant={
                    activity.status === "CONFIRMED" ||
                    activity.status === "COMPLETED"
                      ? "success"
                      : activity.status === "SCHEDULED"
                      ? "outline"
                      : "secondary"
                  }
                  className={
                    activity.status === "CONFIRMED" ||
                    activity.status === "COMPLETED"
                      ? "bg-green-100 text-green-800 hover:bg-green-100"
                      : activity.status === "SCHEDULED"
                      ? "bg-blue-100 text-blue-800 hover:bg-blue-100"
                      : ""
                  }
                >
                  {activity.status.charAt(0) +
                    activity.status.slice(1).toLowerCase()}
                </Badge>
              </TableCell>
              <TableCell>
                {activity.type === "trip"
                  ? activity.driver?.user.name
                  : activity.user?.name}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Calendar className="h-3 w-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(activity.createdAt), {
                      addSuffix: true,
                    })}
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-right">
                ${activity.fare?.toFixed(2)}
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell
              colSpan={6}
              className="text-center py-4 text-muted-foreground"
            >
              No recent activity found
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
