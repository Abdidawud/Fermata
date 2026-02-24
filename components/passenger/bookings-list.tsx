"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { format, parseISO } from "date-fns"
import { Bus, Calendar, Clock, Download, Eye, MapPin, X } from "lucide-react"
import Link from "next/link"
import { bookingService } from "@/lib/api"
import { useToast } from "@/components/ui/use-toast"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface BookingsListProps {
  bookings: any[]
  type: "active" | "past"
}

export function BookingsList({ bookings, type }: BookingsListProps) {
  const { toast } = useToast()
  const [cancellingId, setCancellingId] = useState<string | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null)

  const handleCancelBooking = async () => {
    if (!selectedBookingId) return

    setCancellingId(selectedBookingId)
    try {
      const response = await bookingService.cancelBooking(selectedBookingId)

      if (response.status === "success") {
        toast({
          title: "Booking cancelled",
          description: "Your booking has been successfully cancelled.",
        })
        // Refresh the page to update the list
        window.location.reload()
      }
    } catch (error: any) {
      console.error("Error cancelling booking:", error)
      toast({
        title: "Cancellation failed",
        description: error.response?.data?.message || "An error occurred while cancelling your booking.",
        variant: "destructive",
      })
    } finally {
      setCancellingId(null)
      setIsDialogOpen(false)
    }
  }

  const openCancelDialog = (bookingId: string) => {
    setSelectedBookingId(bookingId)
    setIsDialogOpen(true)
  }

  const handleDownloadTicket = (booking: any) => {
    // In a real app, you would generate and download a PDF ticket
    // For now, we'll just show a toast
    toast({
      title: "Ticket downloaded",
      description: "Your ticket has been downloaded successfully.",
    })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return <Badge className="bg-green-500">Confirmed</Badge>
      case "PENDING":
        return <Badge className="bg-yellow-500">Pending</Badge>
      case "COMPLETED":
        return (
          <Badge variant="outline" className="text-green-600">
            Completed
          </Badge>
        )
      case "CANCELLED":
        return (
          <Badge variant="outline" className="text-red-600">
            Cancelled
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="space-y-4">
      {bookings.map((booking) => {
        const trip = booking.trip
        const departureDate = parseISO(trip.departureTime)

        return (
          <Card key={booking.id} className="overflow-hidden">
            <CardContent className="p-0">
              <div className="border-b bg-muted/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Bus className="h-5 w-5 text-blue-500" />
                    <span className="font-medium">{trip.route.name}</span>
                  </div>
                  {getStatusBadge(booking.status)}
                </div>
              </div>
              <div className="p-4">
                <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{format(departureDate, "MMM d, yyyy")}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{format(departureDate, "h:mm a")}</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-blue-500" />
                      <span className="text-sm">From: {booking.pickupStation.name}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-red-500" />
                      <span className="text-sm">To: {booking.dropoffStation.name}</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Seat #{booking.seatNumber}</span>
                    <span className="text-sm font-medium">${trip.fare.toFixed(2)}</span>
                  </div>
                  <div className="flex gap-2">
                    {type === "active" ? (
                      <>
                        <Link href={`/passenger/bookings/${booking.id}`}>
                          <Button size="sm" variant="outline" className="gap-1">
                            <Eye className="h-4 w-4" />
                            Details
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1 text-red-500 hover:text-red-600"
                          onClick={() => openCancelDialog(booking.id)}
                          disabled={cancellingId === booking.id}
                        >
                          {cancellingId === booking.id ? (
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-red-500 border-t-transparent" />
                          ) : (
                            <X className="h-4 w-4" />
                          )}
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <>
                        <Link href={`/passenger/bookings/${booking.id}`}>
                          <Button size="sm" variant="outline" className="gap-1">
                            <Eye className="h-4 w-4" />
                            Details
                          </Button>
                        </Link>
                        {booking.status === "COMPLETED" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1"
                            onClick={() => handleDownloadTicket(booking)}
                          >
                            <Download className="h-4 w-4" />
                            Ticket
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}

      <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Booking</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel this booking? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>No, keep booking</AlertDialogCancel>
            <AlertDialogAction onClick={handleCancelBooking} className="bg-red-500 hover:bg-red-600">
              Yes, cancel booking
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
