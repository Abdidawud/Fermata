"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MapPin, Pencil, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { api } from "@/lib/api";

interface AdminStationsListProps {
  stations: any[];
}

export function AdminStationsList({ stations }: AdminStationsListProps) {
  const { toast } = useToast();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedStationId, setSelectedStationId] = useState<string | null>(
    null
  );

  const handleDeleteStation = async () => {
    if (!selectedStationId) return;

    setDeletingId(selectedStationId);
    try {
      const response = await api.delete(`/stations/${selectedStationId}`);

      if (response.data.status === "success") {
        toast({
          title: "Station deleted",
          description: "The station has been successfully deleted.",
        });
        // Refresh the page to update the list
        window.location.reload();
      }
    } catch (error: any) {
      console.error("Error deleting station:", error);
      toast({
        title: "Deletion failed",
        description:
          error.response?.data?.message ||
          "An error occurred while deleting the station.",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
      setIsDialogOpen(false);
    }
  };

  const openDeleteDialog = (stationId: string) => {
    setSelectedStationId(stationId);
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-4">
      {stations.map((station) => (
        <div
          key={station.id}
          className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-700">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-medium">{station.name}</h3>
              <p className="text-sm text-muted-foreground">
                {station.address || "No address provided"}
              </p>
              <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                <span>Latitude: {station.latitude}</span>
                <span>•</span>
                <span>Longitude: {station.longitude}</span>
              </div>
            </div>
          </div>
        </div>
      ))}

      <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Station</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this station? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteStation}
              className="bg-red-500 hover:bg-red-600"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
