"use client";

import { useEffect, useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Bus } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useAuth } from "@/lib/auth-provider";
import { tripService } from "@/lib/api";
import { useWebSocket } from "@/components/websocket-provider";

interface DriverMapProps {
  isLoading: boolean;
  tripId?: string;
}

export function DriverMap({ isLoading, tripId }: DriverMapProps) {
  const { user } = useAuth();
  const { sendMessage } = useWebSocket();
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [currentPosition, setCurrentPosition] = useState<
    [number, number] | null
  >(null);
  const [watchId, setWatchId] = useState<number | null>(null);

  // Initialize map
  useEffect(() => {
    if (isLoading || !mapRef.current || leafletMapRef.current) return;

    // Get current position
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCurrentPosition([latitude, longitude]);

        // Create map centered on current position
        const map = L.map(mapRef.current!).setView([latitude, longitude], 15);

        // Add tile layer (OpenStreetMap)
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          crossOrigin: "anonymous",
        }).addTo(map);

        // Add marker for current position
        const driverIcon = L.icon({
          iconUrl: "/images/fermata-logo.png",
          iconSize: [32, 32],
          iconAnchor: [16, 16],
          popupAnchor: [0, -16],
        });

        const marker = L.marker([latitude, longitude], { icon: driverIcon })
          .addTo(map)
          .bindPopup("Your current location");

        markerRef.current = marker;
        leafletMapRef.current = map;
        setMapLoaded(true);

        // Start watching position if on a trip
        if (tripId) {
          startWatchingPosition();
        }
      },
      (error) => {
        console.error("Error getting current position:", error);

        // Default to Addis Ababa if geolocation fails
        const defaultPosition: [number, number] = [9.0222, 38.7468];
        setCurrentPosition(defaultPosition);

        const map = L.map(mapRef.current!).setView(defaultPosition, 13);

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          crossOrigin: "anonymous",
        }).addTo(map);

        leafletMapRef.current = map;
        setMapLoaded(true);
      }
    );

    // Cleanup
    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }

      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [isLoading, tripId]);

  // Function to start watching position
  const startWatchingPosition = () => {
    if (!tripId) return;

    const id = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCurrentPosition([latitude, longitude]);

        // Update marker position
        if (markerRef.current && leafletMapRef.current) {
          markerRef.current.setLatLng([latitude, longitude]);
          leafletMapRef.current.panTo([latitude, longitude]);
        }

        // Send position update to server if on a trip
        if (tripId) {
          updateTripLocation(tripId, latitude, longitude);
        }
      },
      (error) => {
        console.error("Error watching position:", error);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 10000,
        timeout: 5000,
      }
    );

    setWatchId(id);
  };

  // Function to update trip location on the server
  const updateTripLocation = async (
    tripId: string,
    latitude: number,
    longitude: number
  ) => {
    try {
      // Update trip status with location data
      await tripService.updateTripStatus(tripId, "IN_PROGRESS", {
        currentLatitude: latitude,
        currentLongitude: longitude,
      });

      // Send real-time update via WebSocket
      sendMessage("trip:location:update", {
        tripId,
        latitude,
        longitude,
        driverId: user?.id,
      });
    } catch (error) {
      console.error("Error updating trip location:", error);
    }
  };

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
