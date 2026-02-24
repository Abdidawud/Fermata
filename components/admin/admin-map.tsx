"use client";

import { useEffect, useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Bus } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useWebSocket } from "@/components/websocket-provider";

interface AdminMapProps {
  isLoading: boolean;
}

export function AdminMap({ isLoading }: AdminMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});
  const [mapLoaded, setMapLoaded] = useState(false);
  const [activeTrips, setActiveTrips] = useState<any[]>([]);
  const { subscribe, isConnected } = useWebSocket();

  // Initialize map
  useEffect(() => {
    if (isLoading || !mapRef.current || leafletMapRef.current) return;

    // Create map centered on Addis Ababa
    const map = L.map(mapRef.current).setView([9.0222, 38.7468], 12);

    // Add tile layer (OpenStreetMap)
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      crossOrigin: "anonymous",
    }).addTo(map);

    leafletMapRef.current = map;
    setMapLoaded(true);

    // Fetch active trips
    fetchActiveTrips();

    // Set up interval to refresh active trips
    const intervalId = setInterval(fetchActiveTrips, 30000); // every 30 seconds

    // Cleanup
    return () => {
      clearInterval(intervalId);
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, [isLoading]);

  // Fetch active trips
  const fetchActiveTrips = async () => {
    try {
      // For demo purposes, create some mock active trips
      const mockTrips = [
        {
          id: "trip1",
          currentLatitude: 9.0222,
          currentLongitude: 38.7468,
          route: { name: "Route 1" },
          driver: { name: "John Doe" },
          vehicle: { plateNumber: "ABC-1234" },
          status: "IN_PROGRESS",
        },
        {
          id: "trip2",
          currentLatitude: 9.0322,
          currentLongitude: 38.7568,
          route: { name: "Route 2" },
          driver: { name: "Jane Smith" },
          vehicle: { plateNumber: "XYZ-5678" },
          status: "IN_PROGRESS",
        },
      ];

      setActiveTrips(mockTrips);
      updateMarkers(mockTrips);

      // In a real implementation, you would fetch from your API:
      // const response = await api.get("/trips", { params: { status: "IN_PROGRESS" } });
      // if (response.data.status === "success") {
      //   setActiveTrips(response.data.data.trips);
      //   updateMarkers(response.data.data.trips);
      // }
    } catch (error) {
      console.error("Error fetching active trips:", error);
    }
  };

  // Update markers on the map
  const updateMarkers = (trips: any[]) => {
    if (!leafletMapRef.current) return;

    // Create vehicle icon
    const vehicleIcon = L.icon({
      iconUrl: "/images/fermata-logo.png",
      iconSize: [32, 32],
      iconAnchor: [16, 16],
      popupAnchor: [0, -16],
    });

    // Update existing markers and add new ones
    trips.forEach((trip) => {
      if (!trip.currentLatitude || !trip.currentLongitude) return;

      const position: [number, number] = [
        trip.currentLatitude,
        trip.currentLongitude,
      ];

      if (markersRef.current[trip.id]) {
        // Update existing marker
        markersRef.current[trip.id].setLatLng(position);
      } else {
        // Add new marker
        const marker = L.marker(position, { icon: vehicleIcon }).addTo(
          leafletMapRef.current!
        ).bindPopup(`
            <b>${trip.route.name}</b><br>
            Driver: ${trip.driver.name}<br>
            Vehicle: ${trip.vehicle.plateNumber}<br>
            Status: ${trip.status}
          `);

        markersRef.current[trip.id] = marker;
      }
    });

    // Remove markers for trips that are no longer active
    Object.keys(markersRef.current).forEach((tripId) => {
      if (!trips.find((trip) => trip.id === tripId)) {
        markersRef.current[tripId].remove();
        delete markersRef.current[tripId];
      }
    });
  };

  // Subscribe to WebSocket for real-time updates
  useEffect(() => {
    if (!mapLoaded || !isConnected) return;

    // Subscribe to all trip location updates
    const unsubscribe = subscribe("trip:location:update", (data) => {
      const { tripId, latitude, longitude } = data;

      // Update marker position
      if (markersRef.current[tripId] && leafletMapRef.current) {
        markersRef.current[tripId].setLatLng([latitude, longitude]);
      }

      // Update active trips data
      setActiveTrips((prev) =>
        prev.map((trip) =>
          trip.id === tripId
            ? {
                ...trip,
                currentLatitude: latitude,
                currentLongitude: longitude,
              }
            : trip
        )
      );
    });

    // For demo purposes, simulate vehicle movement
    const interval = setInterval(() => {
      if (activeTrips.length === 0) return;

      const updatedTrips = activeTrips.map((trip) => {
        // Add small random movement
        return {
          ...trip,
          currentLatitude: trip.currentLatitude + (Math.random() - 0.5) * 0.005,
          currentLongitude:
            trip.currentLongitude + (Math.random() - 0.5) * 0.005,
        };
      });

      setActiveTrips(updatedTrips);
      updateMarkers(updatedTrips);
    }, 3000);

    return () => {
      clearInterval(interval);
      unsubscribe();
    };
  }, [mapLoaded, isConnected, subscribe, activeTrips]);

  if (isLoading) {
    return <Skeleton className="h-full w-full" />;
  }

  return (
    <div ref={mapRef} className="h-full w-full">
      {!mapLoaded && (
        <div className="flex h-full w-full items-center justify-center">
          <div className="flex flex-col items-center">
            <Bus className="h-8 w-8 animate-pulse text-blue-500" />
            <p className="mt-2 text-sm text-muted-foreground">Loading map...</p>
          </div>
        </div>
      )}
    </div>
  );
}
