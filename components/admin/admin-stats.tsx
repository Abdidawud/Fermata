"use client";

import { useEffect, useRef } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface AdminStatsProps {
  isLoading: boolean;
}

export function AdminStats({ isLoading }: AdminStatsProps) {
  const chartRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (isLoading || !chartRef.current) return;

    const ctx = chartRef.current.getContext("2d");
    if (!ctx) return;

    // Clear previous chart
    ctx.clearRect(0, 0, chartRef.current.width, chartRef.current.height);

    // Mock data for the chart
    const months = ["Jan", "Feb", "Mar", "Apr", "May"];
    const bookings = [12, 19, 15, 25, 30];
    const trips = [8, 15, 12, 20, 25];

    // Chart dimensions
    const width = chartRef.current.width;
    const height = chartRef.current.height;
    const padding = 40;
    const chartWidth = width - 2 * padding;
    const chartHeight = height - 2 * padding;
    const barWidth = chartWidth / (months.length * 2 + 1);

    // Draw axes
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.strokeStyle = "#e2e8f0";
    ctx.stroke();

    // Draw x-axis labels
    ctx.textAlign = "center";
    ctx.fillStyle = "#64748b";
    ctx.font = "12px sans-serif";
    months.forEach((month, i) => {
      const x = padding + (i * 2 + 1) * barWidth + barWidth / 2;
      ctx.fillText(month, x, height - padding + 20);
    });

    // Draw y-axis labels
    ctx.textAlign = "right";
    const maxValue = Math.max(...bookings, ...trips);
    const yStep = chartHeight / 5;
    for (let i = 0; i <= 5; i++) {
      const y = height - padding - i * yStep;
      ctx.fillText(((maxValue * i) / 5).toString(), padding - 10, y + 5);

      // Draw horizontal grid lines
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.strokeStyle = "#e2e8f0";
      ctx.stroke();
    }

    // Draw bars for bookings
    bookings.forEach((value, i) => {
      const barHeight = (value / maxValue) * chartHeight;
      const x = padding + (i * 2 + 0.5) * barWidth;
      const y = height - padding - barHeight;

      ctx.fillStyle = "#3b82f6";
      ctx.fillRect(x, y, barWidth, barHeight);
    });

    // Draw bars for trips
    trips.forEach((value, i) => {
      const barHeight = (value / maxValue) * chartHeight;
      const x = padding + (i * 2 + 1.5) * barWidth;
      const y = height - padding - barHeight;

      ctx.fillStyle = "#10b981";
      ctx.fillRect(x, y, barWidth, barHeight);
    });

    // Draw legend
    const legendY = padding / 2;

    // Bookings legend
    ctx.fillStyle = "#3b82f6";
    ctx.fillRect(width / 2 - 100, legendY, 15, 15);
    ctx.fillStyle = "#64748b";
    ctx.textAlign = "left";
    ctx.fillText("Bookings", width / 2 - 80, legendY + 12);

    // Trips legend
    ctx.fillStyle = "#10b981";
    ctx.fillRect(width / 2 + 20, legendY, 15, 15);
    ctx.fillStyle = "#64748b";
    ctx.fillText("Trips", width / 2 + 40, legendY + 12);
  }, [isLoading]);

  if (isLoading) {
    return <Skeleton className="h-[300px] w-full" />;
  }

  return (
    <div className="h-[300px] w-full">
      <canvas
        ref={chartRef}
        width={600}
        height={300}
        className="w-full h-full"
      />
    </div>
  );
}
