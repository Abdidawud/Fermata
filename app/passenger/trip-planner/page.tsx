"use client"

import { DashboardLayout } from "@/components/layouts/dashboard-layout"
import { TripPlanner } from "@/components/passenger/trip-planner"
import { useTranslation } from "@/components/language-provider"

export default function TripPlannerPage() {
  const { t } = useTranslation()

  return (
    <DashboardLayout>
      <div className="container py-6">
        <h1 className="mb-6 text-2xl font-bold">{t("passenger.trip_planner")}</h1>
        <TripPlanner />
      </div>
    </DashboardLayout>
  )
}
