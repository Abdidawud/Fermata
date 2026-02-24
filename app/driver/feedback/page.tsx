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
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, MessageSquare, ThumbsUp, ThumbsDown } from "lucide-react";
import { format } from "date-fns";

export default function DriverFeedbackPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState([]);
  const [stats, setStats] = useState({
    averageRating: 0,
    totalFeedback: 0,
    positive: 0,
    negative: 0,
    neutral: 0,
  });

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "DRIVER")) {
      return;
    }

    const fetchFeedback = async () => {
      try {
        setIsLoading(true);
        // Fetch feedback from API
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/feedback?driverId=${user?.id}`
        );
        const data = await response.json();

        if (data.status === "success") {
          setFeedback(data.data.feedback);
          setStats(data.data.stats);
        }
      } catch (error) {
        console.error("Error fetching feedback:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchFeedback();
    }
  }, [user, authLoading, router]);

  const renderStars = (rating: any) => {
    return Array(5)
      .fill(0)
      .map((_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
          }`}
        />
      ));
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
            {t("driver.feedback")}
          </h2>
          <p className="text-muted-foreground">
            {t("driver.feedback_description")}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("driver.average_rating")}
              </CardTitle>
              <Star className="h-4 w-4 text-yellow-400" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-full" />
              ) : (
                <>
                  <div className="flex items-center">
                    <div className="text-2xl font-bold">
                      {stats?.averageRating.toFixed(1)}
                    </div>
                    <div className="ml-2 flex">
                      {renderStars(Math.round(stats?.averageRating))}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t("driver.from_reviews")}
                    {stats?.totalFeedback}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("driver.positive_feedback")}
              </CardTitle>
              <ThumbsUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-full" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{stats?.positive}</div>
                  <p className="text-xs text-muted-foreground">
                    {((stats?.positive / stats?.totalFeedback) * 100).toFixed(
                      0
                    )}
                    % {t("driver.of_total")}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("driver.neutral_feedback")}
              </CardTitle>
              <MessageSquare className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-full" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{stats?.neutral}</div>
                  <p className="text-xs text-muted-foreground">
                    {((stats?.neutral / stats?.totalFeedback) * 100).toFixed(0)}
                    % {t("driver.of_total")}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("driver.negative_feedback")}
              </CardTitle>
              <ThumbsDown className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-full" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{stats?.negative}</div>
                  <p className="text-xs text-muted-foreground">
                    {((stats?.negative / stats?.totalFeedback) * 100).toFixed(
                      0
                    )}
                    % {t("driver.of_total")}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t("driver.passenger_feedback")}</CardTitle>
            <CardDescription>{t("driver.recent_feedback")}</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-8 w-full" />
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-24 w-full" />
                ))}
              </div>
            ) : feedback?.length > 0 ? (
              <div className="space-y-4">
                {feedback?.map((item: any) => (
                  <div key={item.id} className="rounded-lg border p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center">
                        <Avatar className="h-10 w-10">
                          <AvatarImage
                            src={item.passenger.avatar || "/placeholder.svg"}
                            alt={item.passenger.name}
                          />
                          <AvatarFallback>
                            {item.passenger.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="ml-4">
                          <div className="font-medium">
                            {item.passenger.name}
                          </div>
                          <div className="flex items-center">
                            <div className="mr-2 flex">
                              {renderStars(item.rating)}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {format(new Date(item.date), "MMM d, yyyy")}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div>
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            item.rating >= 4
                              ? "bg-green-100 text-green-800"
                              : item.rating >= 3
                              ? "bg-blue-100 text-blue-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {item.rating >= 4
                            ? t("driver.feedback_type.positive")
                            : item.rating >= 3
                            ? t("driver.feedback_type.neutral")
                            : t("driver.feedback_type.negative")}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2">{item.comment}</div>
                    {item.tripDetails && (
                      <div className="mt-2 text-sm text-muted-foreground">
                        {item.tripDetails.routeName} •{" "}
                        {format(new Date(item.tripDetails.date), "MMM d, yyyy")}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <MessageSquare className="mb-2 h-12 w-12 text-muted-foreground" />
                <h3 className="mb-1 text-lg font-medium">
                  {t("driver.no_feedback")}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {t("driver.no_feedback_description")}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
