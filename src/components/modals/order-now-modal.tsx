"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import MapWrapper from "@/components/map-wrapper";
import { IBranch } from "@/interfaces/branch.interface";
import { MenuService } from "@/services/menu.service";

import { UserService } from "@/services/user.service";
import { ORDER_SAGA_ACTIONS } from "@/store/order/order.sagaActions";
import {
  clearCart,
  setOrderType,
  setSelectedOrder,
} from "@/store/order/order.slice";
import { useQuery } from "@tanstack/react-query";
import { LocateFixed, Package, Store } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import { GoogleMap, Marker, useLoadScript } from "@react-google-maps/api";
import { AddressService } from "@/services/address.service";
import debounce from "lodash.debounce";
import { Loader2, Search } from "lucide-react";
import { updateCustomerInfo } from "@/store/system/system.slice";

interface OrderNowModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectBranch?: (branch: IBranch) => void;
}

// Add the interfaces for predictions
interface Prediction {
  description: string;
  place_id: string;
  structured_formatting: {
    main_text: string;
    secondary_text: string;
  };
}

interface AddressData {
  address: string;
  pincode: string;
  locality: string;
}

const OrderNowModal: React.FC<OrderNowModalProps> = ({
  open,
  onOpenChange,
  onSelectBranch,
}) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [selected, setSelected] = React.useState<"pickup" | "delivery">(
    "pickup"
  );
  const [userLocation, setUserLocation] = React.useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [selectedBranch, setSelectedBranch] = React.useState<IBranch | null>(
    null
  );
  const currentBranchId = useSelector(
    (state: any) => state?.order?.cart?.branchId
  );
  const userId = useSelector((state: any) => state?.system?.user?.user?.userId);

  const { data, isLoading, error } = useQuery({
    queryKey: ["branches"],
    queryFn: MenuService.getAllBranches,
  });

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showPredictions, setShowPredictions] = useState<boolean>(false);
  const [selectedPrediction, setSelectedPrediction] =
    useState<Prediction | null>(null);
  const [addressData, setAddressData] = useState<AddressData | null>(null);
  const [isAddressLoading, setIsAddressLoading] = useState(false);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [apartmentUnit, setApartmentUnit] = useState<string>("");

  const searchInputRef = useRef<HTMLInputElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const [isDraggingMarker, setIsDraggingMarker] = useState(false);
  const [inputValue, setInputValue] = useState<string>("");

  const [isOutOfDeliveryRange, setIsOutOfDeliveryRange] = useState(false);

  // Load Google Maps script
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
  });

  // Create a debounced function for API calls
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedSearch = useCallback(
    debounce((query: string) => {
      if (query.length >= 3) {
        setSearchQuery(query);
        setShowPredictions(true);
      } else {
        setShowPredictions(false);
      }
    }, 500), // 500ms delay
    []
  );

  // Keep track of the last query we used for API call
  const [lastSearchQuery, setLastSearchQuery] = useState<string>("");

  // Use the query with React Query
  const { data: predictions, isLoading: isPredictionsLoading } = useQuery({
    queryKey: ["autocomplete", searchQuery],
    queryFn: async () => {
      if (!searchQuery || searchQuery.length < 3 || searchQuery === lastSearchQuery)
        return { data: { predictions: [] } };
      
      // Update last query when we make an actual API call
      setLastSearchQuery(searchQuery);
      const result = await AddressService.autoComplete(searchQuery);
      return result;
    },
    enabled: searchQuery.length >= 3 && searchQuery !== lastSearchQuery, // Only run query when search query is at least 3 characters AND different from last query
    staleTime: Infinity, // Keep the data fresh indefinitely
    cacheTime: 1000 * 60 * 10, // Cache for 10 minutes
  });

  // Handle input changes
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value); // Update the input field immediately
    debouncedSearch(value); // Debounce the actual API call
  };

  // Clear the search when modal closes
  useEffect(() => {
    if (!open) {
      setInputValue("");
      setSearchQuery("");
      setShowPredictions(false);
    }
  }, [open]);

  const handlePredictionSelect = (prediction: Prediction) => {
    setSelectedPrediction(prediction);
    setInputValue(prediction.description);
    setShowPredictions(false);

    fetchPlaceDetails(prediction.place_id);
  };

  const fetchPlaceDetails = async (placeId: string) => {
    try {
      // Get place details with coordinates
      const placeDetails = await AddressService.getPlaceDetails(placeId);
      const { lat, lng } = placeDetails.data.result.geometry.location;

      // Set the user location using these coordinates
      setUserLocation({ lat, lng });

      // Fetch address details using the coordinates
      await fetchAddressFromCoordinates(lat, lng);
    } catch (error) {
      console.error("Error fetching place details:", error);
      setAddressError("Failed to fetch location details. Please try again.");
    }
  };

  const fetchAddressFromCoordinates = async (lat: number, lng: number) => {
    try {
      setIsAddressLoading(true);
      setAddressError(null);
      const response = await AddressService.locateUser(lat, lng);
      setAddressData(response?.data);
    } catch (error) {
      console.error("Error fetching address:", error);
      setAddressError("Failed to fetch address information. Please try again.");
    } finally {
      setIsAddressLoading(false);
    }
  };

  const onMapLoad = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
  }, []);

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

  React.useEffect(() => {
    if (data?.data?.items) {
      // Handle success here
      // This is equivalent to what you might have been trying to do with onSuccess
    }
  }, [data]);

  const handleNearbySearch = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.error("Error getting location:", error);
          alert(
            "Unable to get your location. Please enable location services."
          );
        }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  // Helper function to calculate distance using Haversine formula
  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ) => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const sortedBranches = React.useMemo(() => {
    if (!data?.data?.items || !userLocation) return data?.data?.items;

    const branches = [...data.data.items].sort((a, b) => {
      const distanceA = calculateDistance(
        userLocation.lat,
        userLocation.lng,
        a.location.coordinates[1],
        a.location.coordinates[0]
      );
      const distanceB = calculateDistance(
        userLocation.lat,
        userLocation.lng,
        b.location.coordinates[1],
        b.location.coordinates[0]
      );
      return distanceA - distanceB;
    });

    // Check if we're in delivery mode and if all branches are too far
    if (selected === "delivery") {
      const isAnyBranchInRange = branches.some(branch => {
        const distance = calculateDistance(
          userLocation.lat,
          userLocation.lng,
          branch.location.coordinates[1],
          branch.location.coordinates[0]
        );
        return distance <= 10; // 10km delivery radius
      });
      
      setIsOutOfDeliveryRange(!isAnyBranchInRange);
    } else {
      setIsOutOfDeliveryRange(false);
    }

    return branches;
  }, [data?.data?.items, userLocation, selected]);

  const handleSelectBranch = (branch: IBranch) => {
    setSelectedBranch(branch);

    const now = moment();
    const currentDay = now.format("dddd").toLowerCase();

    // Get hours based on order type
    const hoursToCheck =
      selected === "pickup"
        ? branch.hours.pickupHours
        : branch.hours.deliveryHours;

    // Find today's schedule
    const todaySchedule = hoursToCheck.find(
      (schedule) => schedule.day === currentDay && !schedule.isClosed
    );

    if (todaySchedule) {
      // Find the first available time slot for today
      const availableSlot = todaySchedule.activeHours.find((slot) => {
        const slotTime = moment(slot.open, "HH:mm");
        const slotDateTime = moment(now).set({
          hour: slotTime.get("hour"),
          minute: slotTime.get("minute"),
          second: 0,
        });
        return slotDateTime.isAfter(now);
      });

      if (availableSlot) {
        // If we found an available slot for today
        dispatch({
          type: ORDER_SAGA_ACTIONS.APPEND_CART,
          payload: {
            action: "updateDateTime",
            branchId: branch.branchId,
            date: now.format("YYYY-MM-DD"),
            time: {
              open: availableSlot.open,
              closed: availableSlot.close,
            },
          },
        });
      } else {
        // If no slots available today, look for next available day
        let nextAvailableDay = moment().add(1, "days");
        let found = false;

        // Look up to 7 days ahead
        for (let i = 1; i <= 7; i++) {
          const nextDay = nextAvailableDay.format("dddd").toLowerCase();
          const nextDaySchedule = hoursToCheck.find(
            (schedule) => schedule.day === nextDay && !schedule.isClosed
          );

          if (nextDaySchedule && nextDaySchedule.activeHours.length > 0) {
            // Use the first time slot of the next available day
            dispatch({
              type: ORDER_SAGA_ACTIONS.APPEND_CART,
              payload: {
                action: "updateDateTime",
                branchId: branch.branchId,
                date: nextAvailableDay.format("YYYY-MM-DD"),
                time: {
                  open: nextDaySchedule.activeHours[0].open,
                  closed: nextDaySchedule.activeHours[0].close,
                },
              },
            });
            found = true;
            break;
          }
          nextAvailableDay.add(1, "days");
        }

        // If no available slots found in the next 7 days
        if (!found) {
          console.log("No available time slots found in the next 7 days");
        }
      }
    } else {
      // If today is closed, find next available day
      let nextAvailableDay = moment().add(1, "days");
      let found = false;

      // Look up to 7 days ahead
      for (let i = 1; i <= 7; i++) {
        const nextDay = nextAvailableDay.format("dddd").toLowerCase();
        const nextDaySchedule = hoursToCheck.find(
          (schedule) => schedule.day === nextDay && !schedule.isClosed
        );

        if (nextDaySchedule && nextDaySchedule.activeHours.length > 0) {
          dispatch({
            type: ORDER_SAGA_ACTIONS.APPEND_CART,
            payload: {
              action: "updateDateTime",
              branchId: branch.branchId,
              date: nextAvailableDay.format("YYYY-MM-DD"),
              time: {
                open: nextDaySchedule.activeHours[0].open,
                closed: nextDaySchedule.activeHours[0].close,
              },
            },
          });
          found = true;
          break;
        }
        nextAvailableDay.add(1, "days");
      }

      if (!found) {
        console.log("No available time slots found in the next 7 days");
      }
    }
  };

  const handleConfirmLocation = () => {
    if (selectedBranch) {
      if (currentBranchId && currentBranchId !== selectedBranch.branchId) {
        // Alert the user that the cart will be cleared
        dispatch(clearCart());
        UserService.clearCart(userId);
      }
      if (onSelectBranch) {
        onSelectBranch(selectedBranch);
      }

      // First update the Redux store with the order type
      dispatch(setOrderType(selected));

      // Reset the selectedOrder date and time
      dispatch(
        setSelectedOrder({
          date: "",
          time: { open: "", closed: "" },
        })
      );

      // If delivery is selected and we have apartment info, store it
      if (selected === "delivery" && apartmentUnit.trim()) {
        // Store apartment info in customer info
        dispatch(
          updateCustomerInfo({
            address: {
              apartment: apartmentUnit,
              // You could also include other address details here if available
              streetAddress: addressData?.address || "",
              city: addressData?.locality || "",
              zipCode: addressData?.pincode || "",
            },
            location: {
              type: "Point",
              coordinates: [userLocation?.lng, userLocation?.lat],
            },
          })
        );
      } else {
        if ((userLocation?.lng, userLocation?.lat)) {
          dispatch(
            updateCustomerInfo({
              location: {
                type: "Point",
                coordinates: [userLocation?.lng, userLocation?.lat],
              },
            })
          );
        }
      }

      // Then update the cart in the backend with the new order type
      dispatch({
        type: ORDER_SAGA_ACTIONS.APPEND_CART,
        payload: {
          action: "updateOrderType",
          orderType: selected,
          branchId: selectedBranch.branchId,
        },
      });

      onOpenChange(false);
      router.push(`/menu?branchId=${selectedBranch.branchId}`);
    }
  };

  // Handle when map is clicked to move marker
  const handleMapClick = (e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      const newPosition = {
        lat: e.latLng.lat(),
        lng: e.latLng.lng(),
      };
      setUserLocation(newPosition);
      // We're still fetching address on click, as this is a deliberate user action
      fetchAddressFromCoordinates(newPosition.lat, newPosition.lng);
    }
  };

  // Handle when marker is dragged
  const handleMarkerDragStart = () => {
    setIsDraggingMarker(true);
  };

  const handleMarkerDragEnd = (e: google.maps.MapMouseEvent) => {
    setIsDraggingMarker(false);
    if (e.latLng) {
      const newPosition = {
        lat: e.latLng.lat(),
        lng: e.latLng.lng(),
      };
      // Just update the marker position without calling the address API
      setUserLocation(newPosition);

      // Don't call fetchAddressFromCoordinates here
      // Instead, add a button to refresh the address if needed
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[745px] max-h-[700px] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-montserrat font-bold text-2xl">
            Order Now
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <div className="font-inter font-medium">Select Order Type</div>
            <div className="flex flex-row justify-between gap-3 w-full overflow-x-auto">
              <div
                className={`flex items-center border-2 justify-between flex-1 p-3 sm:p-4 rounded-lg cursor-pointer ${
                  selected === "pickup"
                    ? "bg-secondary text-white border-transparent"
                    : "border-2 border-zinc-200"
                }`}
                onClick={() => setSelected("pickup")}
              >
                <div className="flex flex-col gap-1 font-inter">
                  <span className="font-montserrat text-base sm:text-lg font-medium">
                    Pickup
                  </span>
                  <span className="text-xs sm:text-sm line-clamp-2">Get it faster and save on fees</span>
                </div>

                <Store className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0 ml-2" />
              </div>
              <div
                className={`flex items-center border-2 justify-between flex-1 p-3 sm:p-4 rounded-lg cursor-pointer ${
                  selected === "delivery"
                    ? "bg-secondary text-white border-transparent"
                    : " border-2 border-zinc-200"
                }`}
                onClick={() => setSelected("delivery")}
              >
                <div className="flex flex-col gap-1 font-inter">
                  <span className="font-montserrat text-base sm:text-lg font-medium">
                    Delivery
                  </span>
                  <span className="text-xs sm:text-sm line-clamp-2">Fast, fresh, and at your door</span>
                </div>

                <Package className="w-5 h-5 sm:w-8 sm:h-8 flex-shrink-0 ml-2" />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 font-inter">
            {/* Search bar with current location button */}
            <div className="relative mb-2" ref={searchInputRef}>
              <div className="flex items-center gap-2">
                {/* Search input with matching styling */}
                <div className="flex-1 border-2 border-zinc-300 rounded-lg overflow-hidden flex">
                  <input
                    type="text"
                    placeholder="Search for an address"
                    className="w-full py-2 px-4 outline-none text-sm"
                    onChange={handleSearchChange}
                    value={inputValue}
                    onFocus={() =>
                      inputValue.length >= 3 && setShowPredictions(true)
                    }
                  />
                  <div className="bg-primary p-2 text-white">
                    {isPredictionsLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Search size={20} />
                    )}
                  </div>
                </div>

                {/* Current location button with matching styling */}
                <button
                  className="border-2 border-zinc-300 rounded-lg p-2 h-[42px] w-[42px] flex items-center justify-center hover:bg-gray-50"
                  onClick={handleNearbySearch}
                  title="Use my current location"
                >
                  <LocateFixed className="text-primary" />
                </button>
              </div>

              {/* Predictions dropdown */}
              {showPredictions && predictions?.data?.predictions && (
                <div className="absolute z-10 bg-white w-[calc(100%-50px)] mt-1 rounded-lg shadow-lg border border-gray-200">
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
                            onClick={() => {
                              setInputValue(prediction.description);
                              setSelectedPrediction(prediction);
                              setShowPredictions(false);
                              fetchPlaceDetails(prediction.place_id);
                            }}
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

            {/* Apartment/Unit input - only for delivery */}
            {selected === "delivery" && (
              <div className="mb-2">
                <div className="flex-1 border-2 border-zinc-300 rounded-lg overflow-hidden flex">
                  <input
                    type="text"
                    placeholder="Unit Number / Apartment"
                    className="w-full py-2 px-4 outline-none text-sm"
                    value={apartmentUnit}
                    onChange={(e) => setApartmentUnit(e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* Selected location status - without the heading */}

            {/* Map - only shown for delivery orders */}
            {/* {isLoaded && userLocation && selected === "delivery" && (
              <div className="mb-4">
                <div className="flex justify-between items-center text-xs text-gray-500 mb-1">
                  <span>
                    Click anywhere on the map or drag the pin to adjust your
                    location
                  </span>
                </div>
                <GoogleMap
                  mapContainerStyle={{
                    width: "100%",
                    height: "200px",
                    borderRadius: "10px",
                    border: "2px solid #e5e7eb",
                  }}
                  center={userLocation}
                  zoom={15}
                  onLoad={onMapLoad}
                  onClick={handleMapClick}
                  options={{
                    mapTypeControl: false,
                    streetViewControl: false,
                    fullscreenControl: false,
                    zoomControl: true,
                  }}
                >
                  {userLocation && (
                    <Marker
                      position={userLocation}
                      draggable={true}
                      onDragStart={handleMarkerDragStart}
                      onDragEnd={handleMarkerDragEnd}
                      animation={
                        isDraggingMarker
                          ? google.maps.Animation.BOUNCE
                          : undefined
                      }
                    />
                  )}
                </GoogleMap>
              </div>
            )} */}

            {/* Show out of range warning for delivery */}
            {selected === "delivery" && isOutOfDeliveryRange && userLocation && (
              <div className="mb-4 p-4 text-center bg-violet-50 border-2 border-violet-300 rounded-3xl text-violet-700">
                
                <p>Currently, we're not available in your location. Please choose a closer address or switch to pickup</p>
               
              </div>
            )}

            {/* Branch list heading - only show if not out of range or in pickup mode */}
            {!(selected === "delivery" && isOutOfDeliveryRange) && (
              <div className="font-inter font-medium mb-1">
                {userLocation
                  ? "Branches Near Selected Location"
                  : "All Branches"}
              </div>
            )}

            {/* Branch list - only show if not out of range or in pickup mode */}
            {!(selected === "delivery" && isOutOfDeliveryRange) && (
              <div className="h-[200px] overflow-y-auto">
                {isLoading ? (
                  <div className="text-center py-4">Loading branches...</div>
                ) : error ? (
                  <div className="text-center py-4 text-red-500">
                    Error loading branches
                  </div>
                ) : !sortedBranches ? (
                  <div className="text-center py-4">No branches available</div>
                ) : (
                  sortedBranches.map((branch: IBranch) => (
                    <div
                      key={branch.branchId}
                      className={`border-2 w-full rounded-lg p-3 flex items-center justify-between mb-3 cursor-pointer ${
                        selectedBranch?.branchId === branch.branchId
                          ? "border-primary bg-primary/10"
                          : "border-zinc-300 hover:bg-zinc-100"
                      }`}
                      onClick={() => handleSelectBranch(branch)}
                    >
                      <div className="flex flex-col">
                        <span className="font-montserrat font-semibold text-lg underline">
                          {branch.name}
                        </span>
                        <div className="text-sm">{branch.address}</div>
                        {/* Add distance info if userLocation exists */}
                        {userLocation && (
                          <div className="text-xs text-primary font-medium mt-1">
                            {calculateDistance(
                              userLocation.lat,
                              userLocation.lng,
                              branch.location.coordinates[1],
                              branch.location.coordinates[0]
                            ).toFixed(1)}{" "}
                            km away
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="w-[100px] h-[100px] overflow-hidden rounded-md">
                          <MapWrapper
                            center={{
                              lat: branch?.location?.coordinates[1],
                              lng: branch?.location?.coordinates[0],
                            }}
                            zoom={10}
                            markers={[
                              {
                                position: {
                                  lat: branch?.location?.coordinates[1],
                                  lng: branch?.location?.coordinates[0],
                                },
                                title: branch?.name,
                              },
                            ]}
                          />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
          <button
            className={`font-montserrat font-semibold text-lg rounded-lg p-3 ${
              selectedBranch && !(selected === "delivery" && isOutOfDeliveryRange)
                ? "bg-primary hover:bg-primary-hover text-white"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
            onClick={handleConfirmLocation}
            disabled={!selectedBranch || (selected === "delivery" && isOutOfDeliveryRange)}
          >
            {selected === "delivery" && isOutOfDeliveryRange 
              ? "Location Out of Delivery Range" 
              : selectedBranch 
                ? "Confirm Location" 
                : "Please Select a Location"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OrderNowModal;
