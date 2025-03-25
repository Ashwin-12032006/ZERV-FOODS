"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader, Loader2, X } from "lucide-react";
import { GoogleMap, Marker, useLoadScript } from "@react-google-maps/api";
import { AddressService } from "@/services/address.service";
import { useDispatch } from "react-redux";
import { updateCustomerLocation } from "@/store/system/system.slice";

interface LocationSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  userLocation: { lat: number; lng: number } | null;
  locationError: string | null;
  onLocationConfirm: (location: {
    lat: number;
    lng: number;
    addressData?: AddressData | null;
  }) => void;
}

interface AddressData {
  address: string;
  pincode: string;
  locality: string;
}

const LocationSearchModal = ({
  isOpen,
  onClose,
  userLocation,
  locationError,
  onLocationConfirm,
}: LocationSearchModalProps) => {
  const dispatch = useDispatch();
  const [markerPosition, setMarkerPosition] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const [addressData, setAddressData] = useState<AddressData | null>(null);
  const [isAddressLoading, setIsAddressLoading] = useState(false);
  const [addressError, setAddressError] = useState<string | null>(null);

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
  });

  const mapRef = useRef<google.maps.Map | null>(null);

  useEffect(() => {
    if (userLocation) {
      setMarkerPosition(userLocation);
    }
  }, [userLocation]);

  // Modify the useEffect to fetch address whenever marker position changes
  useEffect(() => {
    // Only fetch address if the modal is open and we have a valid marker position
    if (markerPosition && isOpen) {
      // Reset any existing address data and fetch new data
      setAddressData(null);
      handleLocateMe();
    }
  }, [markerPosition, isOpen]);

  const onMapLoad = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
  }, []);

  const handleMarkerDragEnd = (e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      const newPosition = {
        lat: e.latLng.lat(),
        lng: e.latLng.lng(),
      };
      setMarkerPosition(newPosition);
      console.log("Marker moved to:", newPosition);
      // No need to call handleLocateMe here as the useEffect will handle it
    }
  };

  const handleMapClick = (e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      const newPosition = {
        lat: e.latLng.lat(),
        lng: e.latLng.lng(),
      };
      setMarkerPosition(newPosition);
      console.log("Marker set to clicked position:", newPosition);
      // No need to call handleLocateMe here as the useEffect will handle it
    }
  };

  const handleLocateMe = async () => {
    if (!markerPosition) return;

    try {
      setIsAddressLoading(true);
      setAddressError(null);
      const data = await AddressService.locateUser(
        markerPosition.lat,
        markerPosition.lng
      );
      setAddressData(data?.data);
    } catch (error) {
      console.error("Error fetching address:", error);
      setAddressError("Failed to fetch address information. Please try again.");
    } finally {
      setIsAddressLoading(false);
    }
  };

  const handleConfirmLocation = () => {
    if (markerPosition) {
      // Update Redux store with the selected location
      dispatch(
        updateCustomerLocation({
          lat: markerPosition.lat,
          long: markerPosition.lng,
        })
      );

      // Call the passed onLocationConfirm callback with the location AND address data
      onLocationConfirm({
        ...markerPosition,
        addressData: addressData,
      });

      // Close the modal
      onClose();
    }
  };

  const mapContainerStyle = {
    width: "100%",
    height: "300px",
    borderRadius: "10px",
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto"
        style={{ scrollbarWidth: "none" }}
      >
        <DialogHeader>
          <DialogTitle className="font-montserrat text-xl flex items-center justify-between">
            <span>Select Your Location</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {locationError ? (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              <p>{locationError}</p>
              <p className="text-sm mt-2">
                Please enable location access in your browser settings.
              </p>
            </div>
          ) : !userLocation ? (
            <div className="flex justify-center items-center h-[200px]">
              <Loader className="h-12 w-12 animate-spin text-primary" />
            </div>
          ) : (
            <div className="space-y-4">
              {isLoaded ? (
                <div>
                  <GoogleMap
                    mapContainerStyle={mapContainerStyle}
                    center={markerPosition || userLocation}
                    zoom={15}
                    onLoad={onMapLoad}
                    onClick={handleMapClick}
                    options={{
                      mapTypeControl: false,
                      streetViewControl: false,
                      fullscreenControl: true,
                      zoomControl: true,
                    }}
                  >
                    {markerPosition && (
                      <Marker
                        position={markerPosition}
                        draggable={true}
                        onDragEnd={handleMarkerDragEnd}
                      />
                    )}
                  </GoogleMap>
                </div>
              ) : (
                <div className="h-[300px] flex items-center justify-center bg-gray-100 rounded-lg">
                  <p>Loading map...</p>
                </div>
              )}

              {/* Address details section - always visible with placeholder state */}
              <div className="min-h-[100px] bg-gray-50 rounded-lg">
                <h3 className="font-medium text-sm text-gray-800 font-montserrat">
                  Address Details
                </h3>
                {isAddressLoading ? (
                  <div className="h-[80px] flex flex-col items-center justify-center">
                    <Loader className="h-5 w-5 animate-spin text-primary mr-2" />
                    <span className="text-xs font-montserrat">Hold on..</span>
                  </div>
                ) : addressData ? (
                  <>
                    <p className="text-sm mt-1">{addressData.address}</p>
                    <div className="flex flex-row justify-between text-sm">
                      <div>
                        <span className="text-gray-600">Locality:</span>{" "}
                        {addressData.locality}
                      </div>
                      <div>
                        <span className="text-gray-600">Pincode:</span>{" "}
                        {addressData.pincode}
                      </div>
                    </div>
                  </>
                ) : addressError ? (
                  <div className="text-sm text-red-600 mt-2">
                    {addressError}
                  </div>
                ) : (
                  <p className="text-sm mt-1 text-gray-500">
                    Click "Locate Me" to get address details for the selected
                    location
                  </p>
                )}
              </div>

              {/* Buttons in a side-by-side layout */}
              <div className="grid grid-cols-1 gap-3">
                <button
                  className="border border-primary bg-primary text-white hover:bg-primary-hover font-montserrat font-medium py-2 px-4 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={handleConfirmLocation}
                  disabled={!addressData}
                >
                  Confirm Location
                </button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LocationSearchModal;
