"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix Leaflet marker icon issue in Next.js
const icon = L.icon({
  iconUrl: "/images/fermata-logo.jpg",
  shadowUrl: "/images/fermata-logo.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Default position (can be centered on your city/country)
const DEFAULT_POSITION: [number, number] = [0, 0];
const DEFAULT_ZOOM = 2;

interface LocationPickerProps {
  onLocationSelect: (lat: number, lng: number) => void;
}

function LocationPicker({ onLocationSelect }: LocationPickerProps) {
  const map = useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      onLocationSelect(lat, lng);
    },
  });

  return null;
}

interface LocationMapProps {
  latitude: number;
  longitude: number;
  onLocationSelect: (lat: number, lng: number) => void;
}

export default function LocationMap({
  latitude,
  longitude,
  onLocationSelect,
}: LocationMapProps) {
  const [position, setPosition] = useState<[number, number]>(
    latitude && longitude ? [latitude, longitude] : DEFAULT_POSITION
  );

  // Update marker position when lat/lng props change
  useEffect(() => {
    if (latitude && longitude) {
      setPosition([latitude, longitude]);
    }
  }, [latitude, longitude]);

  // Try to get user's current location on component mount
  useEffect(() => {
    if (navigator.geolocation && (!latitude || !longitude)) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setPosition([latitude, longitude]);
          onLocationSelect(latitude, longitude);
        },
        (error) => {
          console.error("Error getting current location:", error);
        }
      );
    }
  }, []);

  return (
    <div className="h-[400px] w-full overflow-hidden">
      <MapContainer
        center={position}
        zoom={DEFAULT_ZOOM}
        style={{ height: "100%", width: "100%" }}
        className="z-0"
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={position} icon={icon} />
        <LocationPicker onLocationSelect={onLocationSelect} />
      </MapContainer>
    </div>
  );
}
