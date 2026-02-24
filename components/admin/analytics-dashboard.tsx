"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AdminStats } from "@/components/admin/admin-stats"
import { CalendarIcon, Download, Filter } from "lucide-react"
import { format } from "date-fns"

export function AnalyticsDashboard() {
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [dateRange, setDateRange] = useState<"day" | "week" | "month" | "year">("month")

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Analytics Dashboard</h2>
          <p className="text-muted-foreground">Detailed insights and statistics about the platform.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-[240px] justify-start text-left font-normal">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, "PPP") : <span>Pick a date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
            </PopoverContent>
          </Popover>

          <Select value={dateRange} onValueChange={(value) => setDateRange(value as any)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Daily</SelectItem>
              <SelectItem value="week">Weekly</SelectItem>
              <SelectItem value="month">Monthly</SelectItem>
              <SelectItem value="year">Yearly</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline">
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </Button>

          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="demographics">Demographics</TabsTrigger>
          <TabsTrigger value="geographic">Geographic</TabsTrigger>
          <TabsTrigger value="financial">Financial</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <AdminStats isLoading={false} />
        </TabsContent>

        <TabsContent value="demographics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Age Distribution</CardTitle>
                <CardDescription>User age demographics</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <DemographicsChart type="age" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Gender Distribution</CardTitle>
                <CardDescription>User gender demographics</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <DemographicsChart type="gender" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>User Types</CardTitle>
                <CardDescription>Distribution by user type</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <DemographicsChart type="userType" />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="geographic" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Trip Heatmap</CardTitle>
              <CardDescription>Popular routes and destinations</CardDescription>
            </CardHeader>
            <CardContent className="h-[500px]">
              <GeographicChart />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financial" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Breakdown</CardTitle>
                <CardDescription>By payment method</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <FinancialChart type="paymentMethod" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Revenue Trends</CardTitle>
                <CardDescription>Monthly comparison</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <FinancialChart type="trends" />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Forecast</CardTitle>
              <CardDescription>Projected revenue for next 6 months</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              <FinancialChart type="forecast" />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function DemographicsChart({ type }: { type: "age" | "gender" | "userType" }) {
  // This would be replaced with actual chart implementation
  // Using recharts or other charting library
  return (
    <div className="flex h-full items-center justify-center text-muted-foreground">
      {type === "age" && (
        <div className="w-full">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart
              data={[
                { age: "18-24", count: 120 },
                { age: "25-34", count: 380 },
                { age: "35-44", count: 250 },
                { age: "45-54", count: 190 },
                { age: "55-64", count: 140 },
                { age: "65+", count: 80 },
              ]}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="age" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" name="Users" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {type === "gender" && (
        <div className="w-full">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={[
                  { name: "Male", value: 540 },
                  { name: "Female", value: 620 },
                  { name: "Other", value: 40 },
                ]}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                <Cell fill="#8884d8" />
                <Cell fill="#82ca9d" />
                <Cell fill="#ffc658" />
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {type === "userType" && (
        <div className="w-full">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={[
                  { name: "Regular", value: 850 },
                  { name: "Premium", value: 250 },
                  { name: "Business", value: 100 },
                ]}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                <Cell fill="#0088FE" />
                <Cell fill="#00C49F" />
                <Cell fill="#FFBB28" />
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

function GeographicChart() {
  // This would be replaced with actual map visualization
  // Using Leaflet.js or other mapping library
  return (
    <div className="flex h-full items-center justify-center text-muted-foreground">
      <div className="text-center">
        <p>Geographic heatmap visualization would be displayed here</p>
        <p className="text-sm">Using Leaflet.js with heatmap overlay</p>
      </div>
    </div>
  )
}

function FinancialChart({ type }: { type: "paymentMethod" | "trends" | "forecast" }) {
  // This would be replaced with actual chart implementation

  if (type === "paymentMethod") {
    return (
      <div className="w-full">
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={[
                { name: "Credit Card", value: 65 },
                { name: "Mobile Money", value: 20 },
                { name: "Bank Transfer", value: 10 },
                { name: "Cash", value: 5 },
              ]}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              <Cell fill="#0088FE" />
              <Cell fill="#00C49F" />
              <Cell fill="#FFBB28" />
              <Cell fill="#FF8042" />
            </Pie>
            <Tooltip formatter={(value) => [`${value}%`, "Percentage"]} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (type === "trends") {
    return (
      <div className="w-full">
        <ResponsiveContainer width="100%" height={250}>
          <LineChart
            data={[
              { month: "Jan", current: 25000, previous: 21000 },
              { month: "Feb", current: 27500, previous: 22000 },
              { month: "Mar", current: 26000, previous: 20000 },
              { month: "Apr", current: 28000, previous: 23000 },
              { month: "May", current: 29500, previous: 24000 },
              { month: "Jun", current: 31000, previous: 25000 },
            ]}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip formatter={(value) => [`$${value}`, "Revenue"]} />
            <Legend />
            <Line type="monotone" dataKey="current" name="2024" stroke="#8884d8" activeDot={{ r: 8 }} />
            <Line type="monotone" dataKey="previous" name="2023" stroke="#82ca9d" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    )
  }

  if (type === "forecast") {
    return (
      <div className="w-full">
        <ResponsiveContainer width="100%" height={250}>
          <LineChart
            data={[
              { month: "Jul", actual: 32000, forecast: 32000 },
              { month: "Aug", actual: 31500, forecast: 31500 },
              { month: "Sep", actual: 33000, forecast: 33000 },
              { month: "Oct", forecast: 34500 },
              { month: "Nov", forecast: 36000 },
              { month: "Dec", forecast: 38000 },
            ]}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip formatter={(value) => [`$${value}`, "Revenue"]} />
            <Legend />
            <Line type="monotone" dataKey="actual" name="Actual" stroke="#8884d8" strokeWidth={2} />
            <Line type="monotone" dataKey="forecast" name="Forecast" stroke="#82ca9d" strokeDasharray="5 5" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    )
  }

  return null
}

// Import these at the top of the file
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
