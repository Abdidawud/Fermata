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
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { MapPin, Plus, Search } from "lucide-react";
import { AdminStationsList } from "@/components/admin/admin-stations-list";
import { AddStationForm } from "@/components/admin/add-station-form";
import { api } from "@/lib/api";

export default function StationsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [stations, setStations] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddStationOpen, setIsAddStationOpen] = useState(false);

  const fetchStations = async () => {
    try {
      setIsLoading(true);
      const response = await api.get("/stations");

      if (response.data.status === "success") {
        setStations(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching stations:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "ADMIN")) {
      router.push(" ");
      return;
    }

    if (user && user.role === "ADMIN") {
      fetchStations();
    }
  }, [user, authLoading, router]);

  const filteredStations = stations?.filter((station: any) =>
    station.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (authLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user || user.role !== "ADMIN") {
    return null;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              Stations Management
            </h2>
            <p className="text-muted-foreground">
              View and manage all stations in the system
            </p>
          </div>
          <Button
            className="bg-blue-500 hover:bg-blue-600"
            onClick={() => setIsAddStationOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Station
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Stations</CardTitle>
            <CardDescription>
              A list of all stations in the transportation network
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-6 flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search stations..."
                className="flex-1"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-[250px]" />
                      <Skeleton className="h-4 w-[200px]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredStations?.length > 0 ? (
              <AdminStationsList stations={filteredStations} />
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <MapPin className="mb-2 h-12 w-12 text-muted-foreground" />
                <h3 className="mb-1 text-lg font-medium">No Stations Found</h3>
                <p className="text-sm text-muted-foreground">
                  {searchQuery
                    ? `No stations match "${searchQuery}"`
                    : "There are no stations in the system yet."}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <AddStationForm
        open={isAddStationOpen}
        onOpenChange={setIsAddStationOpen}
        onStationAdded={fetchStations}
      />
    </DashboardLayout>
  );
}
