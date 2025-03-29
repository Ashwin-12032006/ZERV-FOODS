"use client";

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
}

export default function MapWrapper({
  center,
  zoom = 15,
  markers = [],
}: MapWrapperProps) {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
  });

  const mapContainerStyle = {
    width: "100%",
    height: "200px",
    borderRadius: "10px",
  };

  if (!isLoaded) return <div>Loading map...</div>;

  return (
    <GoogleMap
      mapContainerStyle={mapContainerStyle}
      center={center}
      zoom={zoom}
      options={{
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true,
        zoomControl: false,
        cameraControl: false,
      }}
    >
      {markers.map((marker, index) => (
        <Marker key={index} position={marker.position} title={marker.title} />
      ))}
    </GoogleMap>
  );
}
