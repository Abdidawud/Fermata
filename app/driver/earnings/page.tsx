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
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BarChart,
  LineChart,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
} from "@/components/ui/chart";
import {
  CreditCard,
  Download,
  Calendar,
  TrendingUp,
  DollarSign,
  Clock,
} from "lucide-react";
import {
  format,
  subDays,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
} from "date-fns";

export default function EarningsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [earnings, setEarnings] = useState([]);
  const [timeframe, setTimeframe] = useState("week");
  const [stats, setStats] = useState({
    totalEarnings: 0,
    completedTrips: 0,
    averagePerTrip: 0,
    hoursWorked: 0,
  });

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "DRIVER")) {
      return;
    }

    const fetchEarnings = async () => {
      try {
        setIsLoading(true);
        // Fetch earnings from API
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/earnings?driverId=${user?.id}&timeframe=${timeframe}`
        );
        const data = await response.json();

        if (data.status === "success") {
          setEarnings(data.data.earnings);
          setStats(data.data.stats);
        }
      } catch (error) {
        console.error("Error fetching earnings:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchEarnings();
    }
  }, [user, authLoading, router, timeframe]);

  // Generate chart data
  const generateChartData = () => {
    let startDate, endDate;

    if (timeframe === "week") {
      startDate = subDays(new Date(), 6);
      endDate = new Date();
    } else {
      startDate = startOfMonth(new Date());
      endDate = endOfMonth(new Date());
    }

    const days = eachDayOfInterval({ start: startDate, end: endDate });

    return days.map((day) => {
      const dayStr = format(day, "yyyy-MM-dd");
      const earning = earnings.find((e: any) => e.date === dayStr) || {
        amount: 0,
        trips: 0,
      };

      return {
        date: format(day, "MMM dd"),
        earnings: earning.amount,
        trips: earning.trips,
      };
    });
  };

  const chartData = generateChartData();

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
            <h2 className="text-2xl font-bold tracking-tight">
              {t("driver.earnings")}
            </h2>
            <p className="text-muted-foreground">
              {t("driver.earnings_description")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Select value={timeframe} onValueChange={setTimeframe}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder={t("driver.select_timeframe")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">{t("driver.this_week")}</SelectItem>
                <SelectItem value="month">{t("driver.this_month")}</SelectItem>
                <SelectItem value="year">{t("driver.this_year")}</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon">
              <Download className="h-4 w-4" />
              <span className="sr-only">{t("actions.download")}</span>
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("driver.total_earnings")}
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-full" />
              ) : (
                <>
                  <div className="text-2xl font-bold">
                    ${stats.totalEarnings.toFixed(2)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {timeframe === "week"
                      ? t("driver.this_week")
                      : timeframe === "month"
                      ? t("driver.this_month")
                      : t("driver.this_year")}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("driver.completed_trips")}
              </CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-full" />
              ) : (
                <>
                  <div className="text-2xl font-bold">
                    {stats.completedTrips}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t("driver.trips_completed")}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("driver.average_per_trip")}
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-full" />
              ) : (
                <>
                  <div className="text-2xl font-bold">
                    ${stats.averagePerTrip.toFixed(2)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t("driver.per_trip")}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("driver.hours_worked")}
              </CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-full" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{stats.hoursWorked}</div>
                  <p className="text-xs text-muted-foreground">
                    {t("driver.hours")}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t("driver.earnings_overview")}</CardTitle>
            <CardDescription>
              {timeframe === "week"
                ? t("driver.earnings_last_7_days")
                : timeframe === "month"
                ? t("driver.earnings_this_month")
                : t("driver.earnings_this_year")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : (
              <ChartContainer
                className="h-[300px]"
                config={{
                  bar: {
                    label: t("driver.bar_chart"),
                    color: "#2563eb",
                  },
                }}
              >
                <>
                  <h1>{t("driver.daily_earnings")}</h1>
                  <ChartLegend />
                  <BarChart data={chartData} dataKey="earnings">
                    <ChartTooltipContent />
                  </BarChart>
                  <LineChart data={chartData} dataKey="trips">
                    <ChartTooltipContent />
                  </LineChart>
                </>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("driver.payment_history")}</CardTitle>
            <CardDescription>{t("driver.recent_payments")}</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-8 w-full" />
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : earnings.length > 0 ? (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("payment.date")}</TableHead>
                      <TableHead>{t("driver.trips_count")}</TableHead>
                      <TableHead>{t("driver.hours")}</TableHead>
                      <TableHead>{t("payment.amount")}</TableHead>
                      <TableHead>{t("payment.status")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {earnings.map((earning: any, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          {format(new Date(earning.date), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell>{earning.trips}</TableCell>
                        <TableCell>{earning.hours}</TableCell>
                        <TableCell>${earning.amount.toFixed(2)}</TableCell>
                        <TableCell>
                          <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                            {t("payment.status.completed")}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <CreditCard className="mb-2 h-12 w-12 text-muted-foreground" />
                <h3 className="mb-1 text-lg font-medium">
                  {t("driver.no_earnings")}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {t("driver.no_earnings_description")}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
