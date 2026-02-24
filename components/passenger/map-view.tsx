"use client";

import { useEffect, useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Bus } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useWebSocket } from "@/components/websocket-provider";

interface MapViewProps {
  isLoading: boolean;
  tripId?: string;
  center?: [number, number];
  zoom?: number;
  markers?: Array<{
    position: [number, number];
    type: "vehicle" | "station";
    label?: string;
    id?: string;
  }>;
}

export function MapView({
  isLoading,
  tripId,
  center = [9.0222, 38.7468], // Default to Addis Ababa
  zoom = 13,
  markers = [],
}: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});
  const [mapLoaded, setMapLoaded] = useState(false);
  const { subscribe, isConnected } = useWebSocket();

  // Initialize map
  useEffect(() => {
    if (isLoading || !mapRef.current || leafletMapRef.current) return;

    // Import Leaflet icons
    const icon = L.icon({
      iconUrl: "/images/marker-icon.png",
      shadowUrl: "/images/marker-shadow.png",
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41],
    });

    const vehicleIcon = L.icon({
      iconUrl: "/images/fermata-logo.png",
      iconSize: [32, 32],
      iconAnchor: [16, 16],
      popupAnchor: [0, -16],
    });

    // Create map
    const map = L.map(mapRef.current).setView(center, zoom);

    // Add tile layer (OpenStreetMap)
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      crossOrigin: "anonymous",
    }).addTo(map);

    // Add markers
    markers.forEach((marker) => {
      const markerIcon = marker.type === "vehicle" ? vehicleIcon : icon;
      const leafletMarker = L.marker(marker.position, {
        icon: markerIcon,
      }).addTo(map);

      if (marker.label) {
        leafletMarker.bindPopup(marker.label);
      }

      if (marker.id) {
        markersRef.current[marker.id] = leafletMarker;
      }
    });

    leafletMapRef.current = map;
    setMapLoaded(true);

    // Cleanup
    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, [isLoading, center, zoom, markers]);

  // Update markers when they change
  useEffect(() => {
    if (!leafletMapRef.current || !mapLoaded) return;

    // Update existing markers and add new ones
    markers.forEach((marker) => {
      if (marker.id && markersRef.current[marker.id]) {
        // Update existing marker
        markersRef.current[marker.id].setLatLng(marker.position);
      } else if (marker.id) {
        // Add new marker
        const markerIcon =
          marker.type === "vehicle"
            ? L.icon({
                iconUrl: "/images/fermata-logo.png",
                iconSize: [32, 32],
                iconAnchor: [16, 16],
                popupAnchor: [0, -16],
              })
            : L.icon({
                iconUrl: "/images/marker-icon.png",
                shadowUrl: "/images/marker-shadow.png",
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41],
              });

        const leafletMarker = L.marker(marker.position, {
          icon: markerIcon,
        }).addTo(leafletMapRef.current!);

        if (marker.label) {
          leafletMarker.bindPopup(marker.label);
        }

        markersRef.current[marker.id] = leafletMarker;
      }
    });

    // Remove markers that no longer exist
    Object.keys(markersRef.current).forEach((id) => {
      if (!markers.find((m) => m.id === id)) {
        markersRef.current[id].remove();
        delete markersRef.current[id];
      }
    });
  }, [markers, mapLoaded]);

  // Connect to WebSocket for real-time updates if tripId is provided
  useEffect(() => {
    if (!tripId || !mapLoaded || !isConnected) return;

    // Subscribe to trip location updates
    const unsubscribe = subscribe(`trip:location:${tripId}`, (data) => {
      const { latitude, longitude } = data;

      // Update vehicle marker
      if (markersRef.current[tripId]) {
        markersRef.current[tripId].setLatLng([latitude, longitude]);
      } else if (leafletMapRef.current) {
        // Create marker if it doesn't exist
        const vehicleIcon = L.icon({
          iconUrl: "/images/fermata-logo.png",
          iconSize: [32, 32],
          iconAnchor: [16, 16],
          popupAnchor: [0, -16],
        });

        const marker = L.marker([latitude, longitude], { icon: vehicleIcon })
          .addTo(leafletMapRef.current)
          .bindPopup("Your vehicle");

        markersRef.current[tripId] = marker;
      }
    });

    // For demo purposes, simulate vehicle movement
    const interval = setInterval(() => {
      if (!leafletMapRef.current) return;

      // Generate a random position near the center
      const randomLat = center[0] + (Math.random() - 0.5) * 0.01;
      const randomLng = center[1] + (Math.random() - 0.5) * 0.01;

      // Create or update vehicle marker
      if (markersRef.current[tripId]) {
        markersRef.current[tripId].setLatLng([randomLat, randomLng]);
      } else {
        const vehicleIcon = L.icon({
          iconUrl: "/images/fermata-logo.png",
          iconSize: [32, 32],
          iconAnchor: [16, 16],
          popupAnchor: [0, -16],
        });

        const marker = L.marker([randomLat, randomLng], { icon: vehicleIcon })
          .addTo(leafletMapRef.current)
          .bindPopup("Your vehicle");

        markersRef.current[tripId] = marker;
      }
    }, 3000);

    // Cleanup
    return () => {
      clearInterval(interval);
      unsubscribe();
    };
  }, [tripId, mapLoaded, isConnected, subscribe, center]);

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
