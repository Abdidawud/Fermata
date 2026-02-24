"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { useAuth } from "@/lib/auth-provider";
import { useTranslation } from "@/components/language-provider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertCircle,
  Car,
  Calendar,
  PenToolIcon as Tool,
  CheckCircle,
  XCircle,
  Camera,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function VehiclePage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [vehicle, setVehicle] = useState<any>(null);
  const [maintenanceRecords, setMaintenanceRecords] = useState([]);
  const [inspectionStatus, setInspectionStatus] = useState({
    lastInspection: null,
    nextInspection: null,
    status: "PASSED",
    items: [],
  });

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "DRIVER")) {
      return;
    }

    const fetchVehicleData = async () => {
      try {
        setIsLoading(true);
        // Fetch vehicle data from API
        const vehicleResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/vehicles?driverId=${user?.id}`
        );
        const vehicleData = await vehicleResponse.json();

        if (
          vehicleData.status === "success" &&
          vehicleData.data.vehicles.length > 0
        ) {
          setVehicle(vehicleData.data.vehicles[0]);

          // Fetch maintenance records
          const maintenanceResponse = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/maintenance?vehicleId=${vehicleData.data.vehicles[0].id}`
          );
          const maintenanceData = await maintenanceResponse.json();

          if (maintenanceData.status === "success") {
            setMaintenanceRecords(maintenanceData.data.records);
          }

          // Fetch inspection status
          const inspectionResponse = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/inspections?vehicleId=${vehicleData.data.vehicles[0].id}`
          );
          const inspectionData = await inspectionResponse.json();

          if (inspectionData.status === "success") {
            setInspectionStatus(inspectionData.data.inspection);
          }
        }
      } catch (error) {
        console.error("Error fetching vehicle data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchVehicleData();
    }
  }, [user, authLoading, router]);

  const getStatusBadge = (status: string) => {
    switch (status.toUpperCase()) {
      case "PASSED":
        return (
          <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
            <CheckCircle className="mr-1 h-3 w-3" />
            {t("vehicle.status.passed")}
          </span>
        );
      case "FAILED":
        return (
          <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
            <XCircle className="mr-1 h-3 w-3" />
            {t("vehicle.status.failed")}
          </span>
        );
      case "PENDING":
        return (
          <span className="inline-flex items-center rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800">
            <AlertCircle className="mr-1 h-3 w-3" />
            {t("vehicle.status.pending")}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800">
            {status}
          </span>
        );
    }
  };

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
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            {t("driver.vehicle_management")}
          </h2>
          <p className="text-muted-foreground">
            {t("driver.vehicle_management_description")}
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <Skeleton className="h-[200px] w-full" />
            <Skeleton className="h-[300px] w-full" />
          </div>
        ) : vehicle ? (
          <>
            <Card>
              <CardHeader>
                <CardTitle>{t("vehicle.details")}</CardTitle>
                <CardDescription>
                  {t("vehicle.assigned_vehicle")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <div className="aspect-video overflow-hidden rounded-lg bg-gray-100">
                      <img
                        src={
                          vehicle.imageUrl ||
                          "/placeholder.svg?height=300&width=500&query=bus"
                        }
                        alt={`${vehicle.make} ${vehicle.model}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <Label>{t("vehicle.make")}</Label>
                      <div className="mt-1 text-lg font-medium">
                        {vehicle.make}
                      </div>
                    </div>
                    <div>
                      <Label>{t("vehicle.model")}</Label>
                      <div className="mt-1 text-lg font-medium">
                        {vehicle.model}
                      </div>
                    </div>
                    <div>
                      <Label>{t("vehicle.year")}</Label>
                      <div className="mt-1 text-lg font-medium">
                        {vehicle.year}
                      </div>
                    </div>
                    <div>
                      <Label>{t("vehicle.license_plate")}</Label>
                      <div className="mt-1 text-lg font-medium">
                        {vehicle.licensePlate}
                      </div>
                    </div>
                    <div>
                      <Label>{t("vehicle.capacity")}</Label>
                      <div className="mt-1 text-lg font-medium">
                        {vehicle.capacity} {t("vehicle.seats")}
                      </div>
                    </div>
                    <div>
                      <Label>{t("vehicle.fuel_type")}</Label>
                      <div className="mt-1 text-lg font-medium">
                        {vehicle.fuelType}
                      </div>
                    </div>
                    <div>
                      <Label>{t("vehicle.mileage")}</Label>
                      <div className="mt-1 text-lg font-medium">
                        {vehicle.mileage.toLocaleString()} km
                      </div>
                    </div>
                    <div>
                      <Label>{t("vehicle.status")}</Label>
                      <div className="mt-1">
                        {getStatusBadge(vehicle.status)}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Tabs defaultValue="maintenance">
              <TabsList className="mb-4">
                <TabsTrigger value="maintenance">
                  <Tool className="mr-2 h-4 w-4" />
                  {t("vehicle.maintenance")}
                </TabsTrigger>
                <TabsTrigger value="inspection">
                  <CheckCircle className="mr-2 h-4 w-4" />
                  {t("vehicle.inspection")}
                </TabsTrigger>
                <TabsTrigger value="report">
                  <AlertCircle className="mr-2 h-4 w-4" />
                  {t("vehicle.report_issue")}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="maintenance">
                <Card>
                  <CardHeader>
                    <CardTitle>{t("vehicle.maintenance_records")}</CardTitle>
                    <CardDescription>
                      {t("vehicle.maintenance_history")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {maintenanceRecords.length > 0 ? (
                      <div className="space-y-4">
                        {maintenanceRecords.map((record: any, index) => (
                          <div key={index} className="rounded-lg border p-4">
                            <div className="flex items-center justify-between">
                              <div className="font-medium">{record.type}</div>
                              <div>{getStatusBadge(record.status)}</div>
                            </div>
                            <div className="mt-2 text-sm text-muted-foreground">
                              {new Date(record.date).toLocaleDateString()}
                            </div>
                            <div className="mt-2">{record.description}</div>
                            {record.nextDueDate && (
                              <div className="mt-2 text-sm">
                                {t("vehicle.next_due")}:{" "}
                                {new Date(
                                  record.nextDueDate
                                ).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 text-center">
                        <Tool className="mb-2 h-12 w-12 text-muted-foreground" />
                        <h3 className="mb-1 text-lg font-medium">
                          {t("vehicle.no_maintenance_records")}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {t("vehicle.no_maintenance_records_description")}
                        </p>
                      </div>
                    )}
                  </CardContent>
                  <CardFooter>
                    <Button className="ml-auto">
                      <Calendar className="mr-2 h-4 w-4" />
                      {t("vehicle.schedule_maintenance")}
                    </Button>
                  </CardFooter>
                </Card>
              </TabsContent>

              <TabsContent value="inspection">
                <Card>
                  <CardHeader>
                    <CardTitle>{t("vehicle.inspection_status")}</CardTitle>
                    <CardDescription>
                      {t("vehicle.last_inspection_results")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-6 grid gap-4 md:grid-cols-3">
                      <div className="rounded-lg border p-4">
                        <div className="text-sm font-medium text-muted-foreground">
                          {t("vehicle.last_inspection")}
                        </div>
                        <div className="mt-1 text-lg font-medium">
                          {inspectionStatus.lastInspection
                            ? new Date(
                                inspectionStatus.lastInspection
                              ).toLocaleDateString()
                            : t("vehicle.not_available")}
                        </div>
                      </div>
                      <div className="rounded-lg border p-4">
                        <div className="text-sm font-medium text-muted-foreground">
                          {t("vehicle.next_inspection")}
                        </div>
                        <div className="mt-1 text-lg font-medium">
                          {inspectionStatus.nextInspection
                            ? new Date(
                                inspectionStatus.nextInspection
                              ).toLocaleDateString()
                            : t("vehicle.not_scheduled")}
                        </div>
                      </div>
                      <div className="rounded-lg border p-4">
                        <div className="text-sm font-medium text-muted-foreground">
                          {t("vehicle.overall_status")}
                        </div>
                        <div className="mt-1">
                          {getStatusBadge(inspectionStatus.status)}
                        </div>
                      </div>
                    </div>

                    {inspectionStatus.items.length > 0 ? (
                      <div className="space-y-4">
                        {inspectionStatus.items.map((item: any, index) => (
                          <div key={index} className="rounded-lg border p-4">
                            <div className="flex items-center justify-between">
                              <div className="font-medium">{item.name}</div>
                              <div>{getStatusBadge(item.status)}</div>
                            </div>
                            <div className="mt-2">{item.notes}</div>
                            {item.condition && (
                              <div className="mt-2">
                                <div className="mb-1 flex items-center justify-between text-sm">
                                  <span>{t("vehicle.condition")}</span>
                                  <span>{item.condition}%</span>
                                </div>
                                <Progress
                                  value={item.condition}
                                  className="h-2"
                                />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 text-center">
                        <CheckCircle className="mb-2 h-12 w-12 text-muted-foreground" />
                        <h3 className="mb-1 text-lg font-medium">
                          {t("vehicle.no_inspection_data")}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {t("vehicle.no_inspection_data_description")}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="report">
                <Card>
                  <CardHeader>
                    <CardTitle>{t("vehicle.report_issue")}</CardTitle>
                    <CardDescription>
                      {t("vehicle.report_issue_description")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form className="space-y-4">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="issue-type">
                            {t("vehicle.issue_type")}
                          </Label>
                          <select
                            id="issue-type"
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <option value="">
                              {t("vehicle.select_issue_type")}
                            </option>
                            <option value="mechanical">
                              {t("vehicle.issue_types.mechanical")}
                            </option>
                            <option value="electrical">
                              {t("vehicle.issue_types.electrical")}
                            </option>
                            <option value="body">
                              {t("vehicle.issue_types.body")}
                            </option>
                            <option value="interior">
                              {t("vehicle.issue_types.interior")}
                            </option>
                            <option value="other">
                              {t("vehicle.issue_types.other")}
                            </option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="severity">
                            {t("vehicle.severity")}
                          </Label>
                          <select
                            id="severity"
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <option value="">
                              {t("vehicle.select_severity")}
                            </option>
                            <option value="low">
                              {t("vehicle.severity_levels.low")}
                            </option>
                            <option value="medium">
                              {t("vehicle.severity_levels.medium")}
                            </option>
                            <option value="high">
                              {t("vehicle.severity_levels.high")}
                            </option>
                            <option value="critical">
                              {t("vehicle.severity_levels.critical")}
                            </option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="description">
                          {t("vehicle.issue_description")}
                        </Label>
                        <Textarea
                          id="description"
                          placeholder={t("vehicle.describe_issue")}
                          className="min-h-[120px]"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>{t("vehicle.add_photos")}</Label>
                        <div className="grid gap-4 md:grid-cols-3">
                          <div className="flex aspect-square items-center justify-center rounded-lg border border-dashed">
                            <div className="flex flex-col items-center justify-center text-center">
                              <Camera className="mb-2 h-8 w-8 text-muted-foreground" />
                              <div className="text-xs text-muted-foreground">
                                {t("vehicle.click_to_upload")}
                              </div>
                              <input type="file" className="sr-only" />
                            </div>
                          </div>
                          <div className="flex aspect-square items-center justify-center rounded-lg border border-dashed">
                            <div className="flex flex-col items-center justify-center text-center">
                              <Camera className="mb-2 h-8 w-8 text-muted-foreground" />
                              <div className="text-xs text-muted-foreground">
                                {t("vehicle.click_to_upload")}
                              </div>
                              <input type="file" className="sr-only" />
                            </div>
                          </div>
                          <div className="flex aspect-square items-center justify-center rounded-lg border border-dashed">
                            <div className="flex flex-col items-center justify-center text-center">
                              <Camera className="mb-2 h-8 w-8 text-muted-foreground" />
                              <div className="text-xs text-muted-foreground">
                                {t("vehicle.click_to_upload")}
                              </div>
                              <input type="file" className="sr-only" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </form>
                  </CardContent>
                  <CardFooter>
                    <Button className="ml-auto bg-blue-500 hover:bg-blue-600">
                      {t("vehicle.submit_report")}
                    </Button>
                  </CardFooter>
                </Card>
              </TabsContent>
            </Tabs>
          </>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>{t("vehicle.no_vehicle")}</CardTitle>
              <CardDescription>
                {t("vehicle.no_vehicle_description")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Car className="mb-2 h-12 w-12 text-muted-foreground" />
                <h3 className="mb-1 text-lg font-medium">
                  {t("vehicle.no_assigned_vehicle")}
                </h3>
                <p className="mb-4 max-w-md text-sm text-muted-foreground">
                  {t("vehicle.contact_admin")}
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
