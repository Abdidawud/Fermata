import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Bus, Calendar, Clock, MapPin, Eye } from "lucide-react"
import Link from "next/link"
import { format, parseISO } from "date-fns"

interface UpcomingTripsProps {
  isLoading: boolean
  trips: any[]
}

export function UpcomingTrips({ isLoading, trips }: UpcomingTripsProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2].map((i) => (
          <Card key={i} className="overflow-hidden">
            <CardContent className="p-0">
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-16" />
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <Skeleton className="h-4 w-4" />
                  <Skeleton className="h-4 w-32" />
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <Skeleton className="h-4 w-4" />
                  <Skeleton className="h-4 w-32" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (trips.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <Bus className="mb-2 h-12 w-12 text-muted-foreground" />
        <h3 className="mb-1 text-lg font-medium">No upcoming trips</h3>
        <p className="mb-4 text-sm text-muted-foreground">You don't have any upcoming trips scheduled.</p>
        <Link href="/passenger/trip-planner">
          <Button className="bg-blue-500 hover:bg-blue-600">Plan a Trip</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {trips.map((booking) => {
        const trip = booking.trip
        const departureDate = parseISO(trip.departureTime)

        return (
          <Card key={booking.id} className="overflow-hidden">
            <CardContent className="p-0">
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{format(departureDate, "MMM d, yyyy")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{format(departureDate, "h:mm a")}</span>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-blue-500" />
                  <span className="text-sm">From: {booking.pickupStation.name}</span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-red-500" />
                  <span className="text-sm">To: {booking.dropoffStation.name}</span>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bus className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{booking.status}</span>
                  </div>
                  <Link href={`/passenger/bookings/${booking.id}`}>
                    <Button variant="ghost" size="sm" className="gap-1">
                      <Eye className="h-4 w-4" />
                      Details
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
