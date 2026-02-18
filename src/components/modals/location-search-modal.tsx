"use client";

import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader, Loader2, X, Search, MapPin } from "lucide-react";
import { GoogleMap, Marker, useLoadScript } from "@react-google-maps/api";
import { AddressService } from "@/services/address.service";
import { useDispatch } from "react-redux";
import { updateCustomerLocation } from "@/store/system/system.slice";
import { useQuery } from "@tanstack/react-query";
import debounce from "lodash.debounce";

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
  openedFromValidation?: boolean;
}

interface AddressData {
  address: string;
  pincode: string;
  locality: string;
}

interface Prediction {
  description: string;
  place_id: string;
  structured_formatting: {
    main_text: string;
    secondary_text: string;
  };
}

const LocationSearchModal = ({
  isOpen,
  onClose,
  userLocation,
  locationError,
  onLocationConfirm,
  openedFromValidation = false,
}: LocationSearchModalProps) => {
  const dispatch = useDispatch();
  const [markerPosition, setMarkerPosition] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const [addressData, setAddressData] = useState<AddressData | null>(null);
  const [isAddressLoading, setIsAddressLoading] = useState(false);
  const [addressError, setAddressError] = useState<string | null>(null);

  // Search related states
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showPredictions, setShowPredictions] = useState<boolean>(false);
  const [selectedPrediction, setSelectedPrediction] =
    useState<Prediction | null>(null);

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
  });

  const mapRef = useRef<google.maps.Map | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const {
    data: predictions,
    isLoading: isPredictionsLoading,
    error: predictionsError,
  } = useQuery({
    queryKey: ["autocomplete", searchQuery],
    queryFn: async () => {
      if (!searchQuery || searchQuery.length < 3)
        return { data: { predictions: [] } };
      const result = await AddressService.autoComplete(searchQuery);
      return result;
    },
    enabled: searchQuery.length >= 3,
  });

  const fetchAddressFromCoordinates = useCallback(async (lat: number, lng: number) => {
    try {
      setIsAddressLoading(true);
      setAddressError(null);
      if (isNaN(lat) || isNaN(lng)) {
        throw new Error("Invalid coordinates");
      }
      const response = await AddressService.locateUser(lat, lng);
      setAddressData(response?.data);

      dispatch(
        updateCustomerLocation({
          lat,
          long: lng,
        })
      );
    } catch (error) {
      console.error("Error fetching address:", error);
      setAddressError("Failed to fetch address information. Please try again.");
    } finally {
      setIsAddressLoading(false);
    }
  }, [dispatch]);

  const fetchPlaceDetails = async (placeId: string) => {
    try {
      const placeDetails = await AddressService.getPlaceDetails(placeId);
      const { lat, lng } = placeDetails.data.result.geometry.location;

      setMarkerPosition({ lat, lng });

      if (mapRef.current) {
        mapRef.current.panTo({ lat, lng });
        mapRef.current.setZoom(16);
      }

      await fetchAddressFromCoordinates(lat, lng);
    } catch (error) {
      console.error("Error fetching place details:", error);
      setAddressError("Failed to fetch location details. Please try again.");
    }
  };

  const debouncedSetSearchQuery = useCallback(
    debounce((value: string) => {
      setSearchQuery(value);
      if (value.length >= 3) {
        setShowPredictions(true);
      } else {
        setShowPredictions(false);
      }
    }, 300),
    []
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    debouncedSetSearchQuery(value);
  };

  const handlePredictionSelect = (prediction: Prediction) => {
    setSelectedPrediction(prediction);
    setSearchQuery(prediction.description);
    setShowPredictions(false);

    fetchPlaceDetails(prediction.place_id);
  };

  const handleGetCurrentLocation = useCallback(() => {
    if (!("geolocation" in navigator)) {
      console.error("Geolocation not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude: lat, longitude: lng } = position.coords;
        const newPos = { lat, lng };
        setMarkerPosition(newPos);
        if (mapRef.current) {
          mapRef.current.panTo(newPos);
          mapRef.current.setZoom(15);
        }
      },
      (error) => {
        console.error("Geolocation error:", error);
        setAddressError("Permission denied or location unavailable.");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, []);

  const hasInitialized = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      hasInitialized.current = false;
      return;
    }

    if (isOpen && !hasInitialized.current) {
      if (openedFromValidation) {
        setMarkerPosition(null);
        setAddressData(null);
        setSearchQuery("");
        setSelectedPrediction(null);
        hasInitialized.current = true;
      } else if (userLocation) {
        const lat = typeof userLocation.lat === 'number' ? userLocation.lat : parseFloat(userLocation.lat as any);
        const lng = typeof userLocation.lng === 'number' ? userLocation.lng :
          (typeof (userLocation as any).long === 'number' ? (userLocation as any).long : parseFloat((userLocation as any).long));

        if (!isNaN(lat) && !isNaN(lng)) {
          setMarkerPosition({ lat, lng });
          hasInitialized.current = true;
        } else {
          handleGetCurrentLocation();
          hasInitialized.current = true;
        }
      } else {
        handleGetCurrentLocation();
        hasInitialized.current = true;
      }
    }
  }, [isOpen, openedFromValidation, userLocation, handleGetCurrentLocation]);

  useEffect(() => {
    if (markerPosition && isOpen) {
      // Only fetch if we don't already have address data for this position
      // or if we're initializing
      fetchAddressFromCoordinates(markerPosition.lat, markerPosition.lng);
    }
  }, [markerPosition, isOpen, fetchAddressFromCoordinates]);

  useEffect(() => {
    if (addressData?.address) {
      setSearchQuery(addressData.address);
    }
  }, [addressData?.address]);

  // Derive center for map
  const mapCenter = useMemo(() => {
    const isValid = (pos: any) => {
      if (!pos) return false;
      const lat = typeof pos.lat === 'number' ? pos.lat : parseFloat(pos.lat);
      const lng = typeof pos.lng === 'number' ? pos.lng :
        (typeof pos.long === 'number' ? pos.long : parseFloat(pos.lng || pos.long));
      return !isNaN(lat) && !isNaN(lng);
    };

    if (isValid(markerPosition)) return markerPosition as { lat: number; lng: number };

    if (isValid(userLocation)) {
      const lat = typeof userLocation!.lat === 'number' ? userLocation!.lat : parseFloat(userLocation!.lat as any);
      const lng = typeof userLocation!.lng === 'number' ? userLocation!.lng :
        (typeof (userLocation as any).long === 'number' ? (userLocation as any).long : parseFloat((userLocation as any).long));
      return { lat, lng };
    }

    return { lat: 11.0168, lng: 76.9558 }; // Default Coimbatore
  }, [markerPosition, userLocation]);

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
    }
  };

  const handleConfirmLocation = () => {
    if (markerPosition) {
      dispatch(
        updateCustomerLocation({
          lat: markerPosition.lat,
          long: markerPosition.lng,
        })
      );

      onLocationConfirm({
        ...markerPosition,
        addressData: addressData,
      });

      onClose();
    }
  };

  const mapContainerStyle = {
    width: "100%",
    height: "300px",
    borderRadius: "10px",
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchInputRef.current &&
        !searchInputRef.current.contains(event.target as Node)
      ) {
        setShowPredictions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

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
          {/* Search bar */}
          <div className="relative" ref={searchInputRef}>
            <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden focus-within:border-primary transition-colors">
              <button
                type="button"
                onClick={handleGetCurrentLocation}
                className="p-2.5 text-zinc-400 hover:text-primary transition-colors border-r border-gray-200 bg-gray-50"
              >
                <MapPin size={18} />
              </button>
              <input
                type="text"
                placeholder="Search for an address"
                className="w-full py-2.5 px-4 outline-none text-sm"
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={() =>
                  searchQuery.length >= 3 && setShowPredictions(true)
                }
              />
              <div className="bg-primary p-2.5 text-white">
                <Search size={20} />
              </div>
            </div>

            {/* Predictions dropdown */}
            {showPredictions && predictions?.data?.predictions && (
              <div className="absolute z-10 bg-white w-full mt-1 rounded-lg shadow-lg border border-gray-200">
                {isPredictionsLoading ? (
                  <div className="p-3 text-center text-sm text-gray-500">
                    <Loader2 className="h-4 w-4 animate-spin mx-auto mb-1" />
                    Loading suggestions...
                  </div>
                ) : predictions.data.predictions.length > 0 ? (
                  <ul>
                    {predictions.data.predictions
                      .slice(0, 6)
                      .map((prediction) => (
                        <li
                          key={prediction.place_id}
                          className="p-2 hover:bg-gray-100 cursor-pointer text-sm truncate line-clamp-1"
                          onClick={() => handlePredictionSelect(prediction)}
                        >
                          {prediction.description}
                        </li>
                      ))}
                  </ul>
                ) : (
                  <div className="p-3 text-center text-sm text-gray-500">
                    No suggestions found
                  </div>
                )}
              </div>
            )}
          </div>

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
          ) : null}
          <div className="space-y-4">
            {isLoaded ? (
              <div>
                <GoogleMap
                  mapContainerStyle={mapContainerStyle}
                  center={mapCenter}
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
            <div className="min-h-[100px] bg-gray-50 rounded-lg p-3">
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
                  Search or select a location on the map to get address
                  details
                </p>
              )}
            </div>

            {/* Confirm button */}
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
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LocationSearchModal;
