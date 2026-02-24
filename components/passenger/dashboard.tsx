"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useAuth } from "@/lib/auth-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RecentTrips } from "@/components/passenger/recent-trips"
import { UpcomingTrips } from "@/components/passenger/upcoming-trips"
import { MapView } from "@/components/passenger/map-view"
import { Skeleton } from "@/components/ui/skeleton"
import { Bus, Calendar, CreditCard, MapPin } from "lucide-react"
import { bookingService } from "@/lib/api"

export function PassengerDashboard() {
  const { user } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [stats, setStats] = useState({
    totalTrips: 0,
    upcomingTrips: 0,
    favoriteStations: [],
    totalSpent: 0,
  })
  const [upcomingTrips, setUpcomingTrips] = useState([])
  const [recentTrips, setRecentTrips] = useState([])

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true)

        // Fetch bookings for the user
        const bookingsResponse = await bookingService.getAllBookings({
          userId: user?.id,
          sort: "-createdAt",
        })

        if (bookingsResponse.status === "success") {
          const bookings = bookingsResponse.data.bookings

          // Calculate stats
          const totalTrips = bookings.length

          // Get upcoming trips
          const upcoming = bookings.filter((booking) => booking.status === "CONFIRMED" || booking.status === "PENDING")

          // Get recent trips
          const recent = bookings.filter((booking) => booking.status === "COMPLETED").slice(0, 5)

          // Calculate total spent
          const totalSpent = bookings.reduce((total, booking) => {
            if (booking.status === "COMPLETED" || booking.status === "CONFIRMED") {
              return total + booking.fare
            }
            return total
          }, 0)

          // Find favorite station (most used)
          const stationCounts = {}
          bookings.forEach((booking) => {
            const stationId = booking.pickupStationId
            stationCounts[stationId] = (stationCounts[stationId] || 0) + 1
          })

          const favoriteStationId = Object.keys(stationCounts).reduce(
            (a, b) => (stationCounts[a] > stationCounts[b] ? a : b),
            null,
          )

          // Get station details if we have a favorite
          let favoriteStations = []
          if (favoriteStationId) {
            try {
              const stationResponse = await fetch(`/api/v1/stations/${favoriteStationId}`)
              const stationData = await stationResponse.json()
              if (stationData.status === "success") {
                favoriteStations = [stationData.data.station.name]
              }
            } catch (error) {
              console.error("Error fetching station details:", error)
            }
          }

          setStats({
            totalTrips,
            upcomingTrips: upcoming.length,
            favoriteStations,
            totalSpent,
          })

          setUpcomingTrips(upcoming)
          setRecentTrips(recent)
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    if (user) {
      fetchDashboardData()
    }
  }, [user])

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground">Welcome back, {user?.name}! Here's an overview of your activity.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/passenger/trip-planner">
            <Button className="bg-blue-500 hover:bg-blue-600">
              <Bus className="mr-2 h-4 w-4" />
              Plan a Trip
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
            <CardTitle className="text-sm font-medium">Upcoming Trips</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold">{stats.upcomingTrips}</div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Favorite Station</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-40" />
            ) : (
              <div className="text-2xl font-bold">{stats.favoriteStations[0] || "None"}</div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold">${stats.totalSpent.toFixed(2)}</div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="md:col-span-4">
          <CardHeader>
            <CardTitle>Trip Activity</CardTitle>
            <CardDescription>Your recent and upcoming trips</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="upcoming">
              <TabsList className="mb-4">
                <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
                <TabsTrigger value="recent">Recent</TabsTrigger>
              </TabsList>
              <TabsContent value="upcoming">
                <UpcomingTrips isLoading={isLoading} trips={upcomingTrips} />
              </TabsContent>
              <TabsContent value="recent">
                <RecentTrips isLoading={isLoading} trips={recentTrips} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>Live Map</CardTitle>
            <CardDescription>Track vehicles in real-time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="aspect-square w-full overflow-hidden rounded-md border">
              <MapView isLoading={isLoading} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
