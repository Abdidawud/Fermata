"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Users,
  Bus,
  Calendar,
  CreditCard,
  CheckCircle,
  Clock,
  MapPin,
  ArrowRight,
  BarChart3,
  Activity,
  PieChartIcon,
  LineChart,
} from "lucide-react";
import { format, parseISO, subDays } from "date-fns";
import { useAuth } from "@/lib/auth-provider";
import { adminService } from "@/lib/api";

// Import chart components
import {
  Bar,
  BarChart,
  Line,
  LineChart as RechartsLineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
  Legend,
} from "recharts";

export function Dashboard() {
  const [data, setData] = useState<any>(null);
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const response = await adminService.getStats();

        if (response.status === "success") {
          setData(response.data);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  // Add a null check before destructuring
  if (!data) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>No data available. Please try again later.</p>
      </div>
    );
  }

  const { userStats, tripStats, bookingStats, paymentStats, recentActivity } =
    data;

  // Generate sample chart data based on the API response
  // In a real app, this would come from the API
  const generateTripTrendData = () => {
    const today = new Date();
    return Array.from({ length: 7 }).map((_, i) => {
      const date = subDays(today, 6 - i);
      return {
        name: format(date, "MMM dd"),
        trips: Math.floor(Math.random() * tripStats.totalTrips),
        bookings: Math.floor(Math.random() * bookingStats.totalBookings),
      };
    });
  };

  const generateUserDistributionData = () => {
    return [
      {
        name: "Passengers",
        value: userStats.totalPassengers,
        color: "#0088FE",
      },
      { name: "Drivers", value: userStats.totalDrivers, color: "#00C49F" },
      { name: "Admins", value: userStats.totalAdmins || 1, color: "#FFBB28" },
    ];
  };

  const generateBookingStatusData = () => {
    return [
      { name: "Confirmed", value: bookingStats.confirmedBookings },
      {
        name: "Pending",
        value:
          bookingStats.totalBookings -
          bookingStats.confirmedBookings -
          (bookingStats.cancelledBookings || 0),
      },
      { name: "Cancelled", value: bookingStats.cancelledBookings || 0 },
    ];
  };

  const tripTrendData = generateTripTrendData();
  const userDistributionData = generateUserDistributionData();
  const bookingStatusData = generateBookingStatusData();

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Admin Dashboard</h2>
          <p className="text-muted-foreground">
            Overview of system performance and recent activity
          </p>
        </div>
        <div className="flex gap-2">
          <Button className="bg-blue-500 hover:bg-blue-600">
            <BarChart3 className="mr-2 h-4 w-4" />
            Export Reports
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userStats.totalUsers}</div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1">
                <Badge variant="outline" className="h-5">
                  Passengers: {userStats.totalPassengers}
                </Badge>
              </div>
              <div className="flex items-center gap-1">
                <Badge variant="outline" className="h-5">
                  Drivers: {userStats.totalDrivers}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Trips</CardTitle>
            <Bus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tripStats.totalTrips}</div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1">
                <Badge variant="outline" className="h-5">
                  Completed: {tripStats.completedTrips}
                </Badge>
              </div>
              <div className="flex items-center gap-1">
                <Badge variant="outline" className="h-5">
                  Cancelled: {tripStats.cancelledTrips}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bookings</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {bookingStats.totalBookings}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1">
                <Badge variant="outline" className="h-5">
                  Confirmed: {bookingStats.confirmedBookings}
                </Badge>
              </div>
              <div className="flex items-center gap-1">
                <Badge variant="outline" className="h-5">
                  Rate: {bookingStats.confirmationRate}%
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${paymentStats.totalRevenue}
            </div>
            <div className="mt-4 grid grid-cols-1 gap-2 text-xs">
              <div className="flex items-center gap-1">
                <Badge variant="outline" className="h-5">
                  Payments: {paymentStats.totalPayments}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LineChart className="h-5 w-5" />
              Trip & Booking Trends
            </CardTitle>
            <CardDescription>Last 7 days activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsLineChart data={tripTrendData}>
                  <XAxis
                    dataKey="name"
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="trips"
                    stroke="#0088FE"
                    strokeWidth={2}
                    activeDot={{ r: 8 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="bookings"
                    stroke="#00C49F"
                    strokeWidth={2}
                  />
                </RechartsLineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="h-5 w-5" />
              User Distribution
            </CardTitle>
            <CardDescription>Breakdown of user types</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={userDistributionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {userDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Booking Status
          </CardTitle>
          <CardDescription>Distribution of booking statuses</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bookingStatusData}>
                <XAxis
                  dataKey="name"
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip />
                <Bar dataKey="value" fill="#8884d8" radius={[4, 4, 0, 0]}>
                  {bookingStatusData.map((entry, index) => {
                    const colors = ["#0088FE", "#FFBB28", "#FF8042"];
                    return (
                      <Cell
                        key={`cell-${index}`}
                        fill={colors[index % colors.length]}
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Performance Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Metrics</CardTitle>
          <CardDescription>
            Key performance indicators for the platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="flex flex-col items-center justify-center space-y-2">
              <div className="text-sm font-medium text-muted-foreground">
                Trip Completion Rate
              </div>
              <div className="flex items-center">
                <div className="text-3xl font-bold">
                  {tripStats.completionRate}%
                </div>
                <Activity className="ml-2 h-5 w-5 text-blue-500" />
              </div>
            </div>
            <div className="flex flex-col items-center justify-center space-y-2">
              <div className="text-sm font-medium text-muted-foreground">
                Booking Confirmation Rate
              </div>
              <div className="flex items-center">
                <div className="text-3xl font-bold">
                  {bookingStats.confirmationRate}%
                </div>
                <CheckCircle className="ml-2 h-5 w-5 text-green-500" />
              </div>
            </div>
            <div className="flex flex-col items-center justify-center space-y-2">
              <div className="text-sm font-medium text-muted-foreground">
                Avg. Revenue Per Trip
              </div>
              <div className="flex items-center">
                <div className="text-3xl font-bold">
                  $
                  {tripStats.totalTrips
                    ? (
                        paymentStats.totalRevenue / tripStats.totalTrips
                      ).toFixed(2)
                    : "0.00"}
                </div>
                <CreditCard className="ml-2 h-5 w-5 text-muted-foreground" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Tabs defaultValue="trips">
        <div className="flex items-center justify-between">
          <CardTitle>Recent Activity</CardTitle>
          <TabsList>
            <TabsTrigger value="trips">Trips</TabsTrigger>
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="trips" className="mt-4 space-y-4">
          {recentActivity.trips.map((trip: any) => (
            <Card key={trip.id} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="border-b bg-muted/50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Bus className="h-5 w-5 text-blue-500" />
                      <span className="font-medium">{trip.route.name}</span>
                    </div>
                    <Badge
                      variant={
                        trip.status === "SCHEDULED" ? "outline" : "default"
                      }
                      className="font-normal"
                    >
                      {trip.status}
                    </Badge>
                  </div>
                </div>
                <div className="p-4">
                  <div className="mb-4 grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-muted-foreground">
                        Departure
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">
                          {format(
                            parseISO(trip.departureTime),
                            "h:mm a, MMM d"
                          )}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-blue-500" />
                        <span className="text-sm">
                          {trip.route.startStation.name}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">
                        Arrival
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">
                          {format(parseISO(trip.arrivalTime), "h:mm a, MMM d")}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-red-500" />
                        <span className="text-sm">
                          {trip.route.endStation.name}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-4">
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="flex items-center gap-2">
                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">
                          ${trip.fare.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">
                          {trip.availableSeats} seats available
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        Driver:
                      </span>
                      <span className="text-sm font-medium">
                        {trip.driver.user.name}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="bookings" className="mt-4 space-y-4">
          {recentActivity.bookings.map((booking: any) => (
            <Card key={booking.id} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="border-b bg-muted/50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-blue-500" />
                      <span className="font-medium">
                        Booking #{booking.id.substring(0, 8)}
                      </span>
                    </div>
                    <Badge
                      variant={
                        booking.status === "CONFIRMED" ? "default" : "outline"
                      }
                      className={`font-normal ${
                        booking.status === "CONFIRMED" ? "bg-green-500" : ""
                      }`}
                    >
                      {booking.status}
                    </Badge>
                  </div>
                </div>
                <div className="p-4">
                  <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <div className="text-sm text-muted-foreground">
                        Trip Details
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <Bus className="h-4 w-4 text-blue-500" />
                        <span className="font-medium">
                          {booking.trip.route.name}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">
                          {format(
                            parseISO(booking.trip.departureTime),
                            "h:mm a, MMM d"
                          )}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">
                        Passenger
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{booking.user.name}</span>
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-blue-500" />
                        <span className="text-sm">
                          {booking.trip.route.startStation.name}{" "}
                          <ArrowRight className="mx-1 inline h-3 w-3" />{" "}
                          {booking.trip.route.endStation.name}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-4">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">
                        ${booking.fare.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        Seat:
                      </span>
                      <Badge variant="outline">{booking.seatNumber}</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
