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
import { Input } from "@/components/ui/input";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  Download,
  MoreHorizontal,
  CreditCard,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function PaymentHistoryPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [payments, setPayments] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "PASSENGER")) {
      return;
    }

    const fetchPayments = async () => {
      try {
        setIsLoading(true);
        // Fetch payments from API
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/payments?userId=${user?.id}`
        );
        const data = await response.json();

        if (data.status === "success") {
          setPayments(data.data.payments);
        }
      } catch (error) {
        console.error("Error fetching payments:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchPayments();
    }
  }, [user, authLoading, router]);

  const filteredPayments = payments.filter(
    (payment: any) =>
      payment.bookingReference
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      payment.paymentMethod.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.status.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
        return (
          <Badge className="bg-green-500">
            {t("payment.status.completed")}
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-yellow-500">{t("payment.status.pending")}</Badge>
        );
      case "failed":
        return (
          <Badge className="bg-red-500">{t("payment.status.failed")}</Badge>
        );
      case "refunded":
        return (
          <Badge className="bg-blue-500">{t("payment.status.refunded")}</Badge>
        );
      default:
        return <Badge className="bg-gray-500">{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "pending":
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "refunded":
        return <CreditCard className="h-4 w-4 text-blue-500" />;
      default:
        return null;
    }
  };

  if (authLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user || user.role !== "PASSENGER") {
    return null;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            {t("passenger.payment_history")}
          </h2>
          <p className="text-muted-foreground">
            {t("passenger.payment_history_description")}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t("passenger.transactions")}</CardTitle>
            <CardDescription>
              {t("passenger.view_all_transactions")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-6 flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("passenger.search_transactions")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1"
              />
              <Button variant="outline" size="icon">
                <Download className="h-4 w-4" />
                <span className="sr-only">{t("actions.download")}</span>
              </Button>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-8 w-full" />
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : filteredPayments.length > 0 ? (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("payment.date")}</TableHead>
                      <TableHead>{t("payment.booking_reference")}</TableHead>
                      <TableHead>{t("payment.amount")}</TableHead>
                      <TableHead>{t("payment.method")}</TableHead>
                      <TableHead>{t("payment.status")}</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPayments.map((payment: any) => (
                      <TableRow key={payment.id}>
                        <TableCell>
                          {format(new Date(payment.date), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell>{payment.bookingReference}</TableCell>
                        <TableCell>{payment.amount}</TableCell>
                        <TableCell>{payment.paymentMethod}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(payment.status)}
                            {getStatusBadge(payment.status)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">
                                  {t("actions.open_menu")}
                                </span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                {t("actions.view_details")}
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                {t("actions.download_receipt")}
                              </DropdownMenuItem>
                              {payment.status.toLowerCase() === "completed" && (
                                <DropdownMenuItem>
                                  {t("actions.request_refund")}
                                </DropdownMenuItem>
                              )}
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
                <CreditCard className="mb-2 h-12 w-12 text-muted-foreground" />
                <h3 className="mb-1 text-lg font-medium">
                  {t("passenger.no_transactions")}
                </h3>
                <p className="mb-4 text-sm text-muted-foreground">
                  {searchQuery
                    ? `${t("passenger.no_transactions_match")}: ${searchQuery}`
                    : t("passenger.no_transactions_yet")}
                </p>
                <Button
                  onClick={() => router.push("/passenger/trip-planner")}
                  className="bg-blue-500 hover:bg-blue-600"
                >
                  {t("passenger.book_trip")}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
