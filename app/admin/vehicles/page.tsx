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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  Plus,
  MoreHorizontal,
  Bus,
  Car,
  Truck,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";

export default function VehiclesPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [vehicles, setVehicles] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "ADMIN")) {
      return;
    }

    const fetchVehicles = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/vehicles`
        );
        const data = await response.json();

        if (data.status === "success") {
          setVehicles(data.data);
        }
      } catch (error) {
        console.error("Error fetching vehicles:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user && user.role === "ADMIN") {
      fetchVehicles();
    }
  }, [user, authLoading, router]);

  const filteredVehicles = vehicles?.filter(
    (vehicle: any) =>
      vehicle?.licensePlate
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      vehicle?.make?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vehicle?.model?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (vehicle?.driver &&
        vehicle?.driver?.name
          ?.toLowerCase()
          .includes(searchQuery.toLowerCase()))
  );

  const getVehicleIcon = (type: any) => {
    switch (type.toLowerCase()) {
      case "bus":
        return <Bus className="h-5 w-5" />;
      case "car":
        return <Car className="h-5 w-5" />;
      case "truck":
        return <Truck className="h-5 w-5" />;
      default:
        return <Bus className="h-5 w-5" />;
    }
  };

  const getStatusBadge = (status: boolean) => {
    return (
      <div className="flex items-center">
        {status ? (
          <>
            <CheckCircle className="mr-1 h-4 w-4 text-green-500" />
            <span>Active</span>
          </>
        ) : (
          <>
            <XCircle className="mr-1 h-4 w-4 text-red-500" />
            <span>Inactive</span>
          </>
        )}
      </div>
    );
  };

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
              Vehicle Management
            </h2>
            <p className="text-muted-foreground">
              Manage and track all vehicles in the system.
            </p>
          </div>
          {/* <Button className="bg-blue-500 hover:bg-blue-600">
            <Plus className="mr-2 h-4 w-4" />
            Add Vehicle
          </Button> */}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Vehicles</CardTitle>
            <CardDescription>
              A list of all registered vehicles in the system.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-6 flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search vehicles..."
                className="flex-1"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-8 w-full" />
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : filteredVehicles.length > 0 ? (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]"></TableHead>
                      <TableHead>License Plate</TableHead>
                      <TableHead>Make & Model</TableHead>
                      <TableHead>Year</TableHead>
                      <TableHead>Capacity</TableHead>
                      <TableHead>Assigned Driver</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredVehicles.map((vehicle: any) => (
                      <TableRow key={vehicle.id}>
                        <TableCell>{getVehicleIcon(vehicle.type)}</TableCell>
                        <TableCell className="font-medium">
                          {vehicle.plateNumber}
                        </TableCell>
                        <TableCell>
                          {vehicle.make} {vehicle.model}
                        </TableCell>
                        <TableCell>{vehicle.manufactureYear}</TableCell>
                        <TableCell>{vehicle.capacity}</TableCell>
                        <TableCell>
                          {vehicle.driver
                            ? vehicle.driver.user.name
                            : "Unassigned"}
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(vehicle.isActive)}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Open menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() =>
                                  router.push(`/admin/vehicles/${vehicle.id}`)
                                }
                              >
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem>Edit</DropdownMenuItem>
                              <DropdownMenuItem>Assign Driver</DropdownMenuItem>
                              <DropdownMenuItem>
                                Maintenance History
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600">
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Bus className="mb-2 h-12 w-12 text-muted-foreground" />
                <h3 className="mb-1 text-lg font-medium">No vehicles found</h3>
                <p className="text-sm text-muted-foreground">
                  {searchQuery
                    ? `No vehicles match "${searchQuery}"`
                    : "No vehicles have been added yet."}
                </p>
                {/* <Button
                  onClick={() => setSearchQuery("")}
                  className="mt-4 bg-blue-500 hover:bg-blue-600"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Vehicle
                </Button> */}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
