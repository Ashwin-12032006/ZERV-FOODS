"use client";

import React, { useMemo } from "react";
import { useLoadScript } from "@react-google-maps/api";
import { GoogleMap, Marker } from "@react-google-maps/api";

interface MapWrapperProps {
  center: {
    lat: number;
    lng: number;
  };
  zoom?: number;
  markers?: Array<{
    position: {
      lat: number;
      lng: number;
    };
    title?: string;
  }>;
  mapContainerStyle?: React.CSSProperties;
}

export default function MapWrapper({
  center,
  zoom = 15,
  markers = [],
  mapContainerStyle = {
    width: "100%",
    height: "100%",
    borderRadius: "2.5rem",
  },
}: MapWrapperProps) {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
  });

  const finalCenter = useMemo(() => {
    if (center && typeof center.lat === 'number' && !isNaN(center.lat) && typeof center.lng === 'number' && !isNaN(center.lng)) {
      return center;
    }
    return { lat: 11.0168, lng: 76.9558 }; // Default Coimbatore
  }, [center]);

  if (!isLoaded) return <div>Loading map...</div>;

  return (
    <GoogleMap
      mapContainerStyle={mapContainerStyle}
      center={finalCenter}
      zoom={zoom}
      options={{
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true,
        zoomControl: false,
        cameraControl: false,
      }}
    >
      {markers
        .filter(m => m.position && typeof m.position.lat === 'number' && !isNaN(m.position.lat) && typeof m.position.lng === 'number' && !isNaN(m.position.lng))
        .map((marker, index) => (
          <Marker key={index} position={marker.position} title={marker.title} />
        ))
      }
    </GoogleMap>
  );
}
