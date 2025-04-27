"use client";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import MapWrapper from "@/components/map-wrapper";
import { IBranch } from "@/interfaces/branch.interface";
import { MenuService } from "@/services/menu.service";

import { UserService } from "@/services/user.service";
import { ORDER_SAGA_ACTIONS } from "@/store/order/order.sagaActions";
import {
  clearCart,
  setOrderType,
  setSelectedBranchData,
  setSelectedOrder,
} from "@/store/order/order.slice";
import { useQuery } from "@tanstack/react-query";
import {
  Frown,
  Loader,
  LocateFixed,
  MapPinHouse,
  MapPinOff,
  MapPinX,
  Package,
  Store,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import "moment-timezone";
import { AddressService } from "@/services/address.service";
import debounce from "lodash.debounce";
import { Loader2, Search } from "lucide-react";
import {
  updateCustomerInfo,
  updateDeliveryTipAmount,
} from "@/store/system/system.slice";
import { toast } from "sonner";

// Define types for the Redux state
interface OrderState {
  cart?: {
    branchId?: string;
  };
}

interface SystemState {
  user?: {
    user?: {
      userId?: string;
    };
  };
  customerInfo?: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phoneNumber?: string;
    address?: {
      streetAddress?: string;
      apartment?: string;
      city?: string;
      zipCode?: string;
    };
    location?: {
      coordinates?: [number, number];
    };
  };
}

interface RootState {
  order: OrderState;
  system: SystemState;
}

interface OrderNowModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectBranch?: (branch: IBranch) => void;
  preSelectedBranchId?: string;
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
  preSelectedBranchId,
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
    (state: RootState) => state?.order?.cart?.branchId
  );
  const userId = useSelector(
    (state: RootState) => state?.system?.user?.user?.userId
  );

  const { data, isLoading, error } = useQuery({
    queryKey: ["branches"],
    queryFn: MenuService.getAllBranches,
  });

  // Add state for available delivery branches
  const [availableDeliveryBranches, setAvailableDeliveryBranches] = useState<
    Array<{ branchId: string }>
  >([]);
  const [isCheckingDelivery, setIsCheckingDelivery] = useState(false);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showPredictions, setShowPredictions] = useState<boolean>(false);
  const [addressData, setAddressData] = useState<AddressData | null>(null);
  const [apartmentUnit, setApartmentUnit] = useState<string>("");

  const searchInputRef = useRef<HTMLInputElement>(null);
  const [inputValue, setInputValue] = useState<string>("");

  const [isOutOfDeliveryRange, setIsOutOfDeliveryRange] = useState(false);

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
      if (
        !searchQuery ||
        searchQuery.length < 3 ||
        searchQuery === lastSearchQuery
      )
        return { data: { predictions: [] } };

      // Update last query when we make an actual API call
      setLastSearchQuery(searchQuery);
      const result = await AddressService.autoComplete(searchQuery);
      return result;
    },
    enabled: searchQuery.length >= 3 && searchQuery !== lastSearchQuery, // Only run query when search query is at least 3 characters AND different from last query
    staleTime: Infinity, // Keep the data fresh indefinitely
    gcTime: 1000 * 60 * 10, // Cache for 10 minutes (previously cacheTime)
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

  // Get customer info from Redux
  const customerInfo = useSelector(
    (state: RootState) => state?.system?.customerInfo
  );

  // Effect to load saved address from Redux when modal opens
  useEffect(() => {
    if (open && customerInfo) {
      // If we have customer info with address in Redux, load it
      if (customerInfo.address) {
        // Set apartment unit from Redux
        if (customerInfo.address.apartment) {
          setApartmentUnit(customerInfo.address.apartment);
        }

        // If we have coordinates, set user location
        if (customerInfo.location?.coordinates?.length === 2) {
          // Redux stores as [lng, lat], but we need {lat, lng}
          setUserLocation({
            lat: customerInfo.location.coordinates[1],
            lng: customerInfo.location.coordinates[0],
          });

          // Create address data object from Redux
          if (customerInfo.address.streetAddress) {
            setAddressData({
              address: customerInfo.address.streetAddress,
              locality: customerInfo.address.city || "",
              pincode: customerInfo.address.zipCode || "",
            });

            // Set the input value to show the address
            setInputValue(customerInfo.address.streetAddress);
          }
        }
      }
    }
  }, [open, customerInfo]);

  // Handle pre-selected branch when data loads
  useEffect(() => {
    if (open && preSelectedBranchId && data?.data?.items) {
      const branch = data.data.items.find(
        (branch: IBranch) => branch.branchId === preSelectedBranchId
      );
      if (branch) {
        setSelectedBranch(branch);
        // Show toast instead of confirmation message
      }
    }
  }, [open, preSelectedBranchId, data?.data?.items]);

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
      console.log("Failed to fetch location details. Please try again.");
    }
  };

  const fetchAddressFromCoordinates = async (lat: number, lng: number) => {
    try {
      setIsCheckingDelivery(true);
      const response = await AddressService.locateUser(lat, lng);
      setAddressData(response?.data);

      // Show toast instead of confirmation message
      toast.success(
        `Address found: ${response?.data?.address || "Location selected"}`
      );

      // Keep existing apartment unit if we already have one
      const existingApartment =
        apartmentUnit || customerInfo?.address?.apartment || "";

      // Store address in Redux immediately after fetching
      dispatch(
        updateCustomerInfo({
          address: {
            apartment: existingApartment,
            streetAddress: response?.data?.address || "",
            city: response?.data?.locality || "",
            zipCode: response?.data?.pincode || "",
          },
          location: {
            type: "Point",
            coordinates: [lng, lat],
          },
        })
      );
    } catch (error) {
      console.error("Error fetching address:", error);
      toast.error("Failed to fetch address information. Please try again.");
    } finally {
      setIsCheckingDelivery(false);
    }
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
          toast.error(
            "Unable to get your location. Please enable location services."
          );
        }
      );
    } else {
      toast.error("Geolocation is not supported by your browser.");
    }
  };

  // Helper function to calculate distance using Haversine formula
  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ) => {
    const R = 3959; // Earth's radius in miles (changed from 6371 km)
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

  // Replace the existing useEffect that calculates sortedBranches with two separate functions:
  // 1. A function to check delivery availability
  const [lastCheckedAddress, setLastCheckedAddress] = useState<string>("");

  const checkDeliveryAvailability = useCallback(async () => {
    // Don't make API call if we don't have location data or address
    if (!userLocation || !addressData?.address) return;

    // Don't make API call if the address hasn't changed since last check
    if (lastCheckedAddress === addressData.address) {
      console.log(
        "Skipping delivery API call - address unchanged:",
        addressData.address
      );
      return;
    }

    console.log("Making delivery API call for address:", addressData.address);

    try {
      setIsCheckingDelivery(true);
      setLastCheckedAddress(addressData.address);

      const response = await AddressService.checkDeliveryAvailability(
        addressData.address,
        [userLocation.lng, userLocation.lat]
      );

      setAvailableDeliveryBranches(response.data || []);
      setIsOutOfDeliveryRange((response.data || []).length === 0);
    } catch (error) {
      console.error("Error checking delivery availability:", error);
      setIsOutOfDeliveryRange(true);
      setAvailableDeliveryBranches([]);
    } finally {
      setIsCheckingDelivery(false);
    }
  }, [userLocation, addressData, lastCheckedAddress]);

  // 2. Effect to trigger the delivery check when location or address changes
  useEffect(() => {
    if (selected === "delivery" && userLocation && addressData?.address) {
      checkDeliveryAvailability();
    } else {
      // Reset delivery range flag when not in delivery mode
      setIsOutOfDeliveryRange(false);
    }
  }, [selected, userLocation, addressData, checkDeliveryAvailability]);

  // 3. Separate effect to update Redux when apartment changes (without triggering API)
  useEffect(() => {
    // Skip initial render and only update if we have actual data
    if (!addressData || !userLocation) return;

    // Create a stable reference for the customer info to compare
    const updatedCustomerInfo = {
      address: {
        ...(apartmentUnit.trim() && { apartment: apartmentUnit.trim() }),
        streetAddress: addressData?.address || "",
        city: addressData?.locality || "",
        zipCode: addressData?.pincode || "",
      },
      location: {
        type: "Point",
        coordinates: [userLocation.lng, userLocation.lat],
      },
    };

    // Check if the current Redux customerInfo is different from what we want to update
    const currentApartment = customerInfo?.address?.apartment || "";
    const currentAddress = customerInfo?.address?.streetAddress || "";

    // Only dispatch if there's a change to avoid infinite loops
    if (apartmentUnit.trim() !== currentApartment) {
      console.log("Only apartment changed, avoiding delivery API check");
      dispatch(updateCustomerInfo(updatedCustomerInfo));
    } else if (addressData.address !== currentAddress) {
      dispatch(updateCustomerInfo(updatedCustomerInfo));
    }
  }, [apartmentUnit, addressData, userLocation, dispatch, customerInfo]);

  // Modify the existing sortedBranches logic
  const sortedBranches = React.useMemo(() => {
    if (!data?.data?.items) return [];

    // For delivery mode, filter branches based on API response
    if (selected === "delivery") {
      if (!availableDeliveryBranches.length) return [];

      // Only return branches that are in the available delivery branches list
      return data.data.items.filter((branch: IBranch) =>
        availableDeliveryBranches.some(
          (available) => available.branchId === branch.branchId
        )
      );
    }

    // For pickup mode, sort by distance if userLocation is available
    if (userLocation) {
      return [...data.data.items]
        .map((branch: IBranch) => {
          const distance = calculateDistance(
            userLocation.lat,
            userLocation.lng,
            branch.location.coordinates[1],
            branch.location.coordinates[0]
          );
          return { ...branch, distance };
        })
        .sort((a, b) => a.distance - b.distance);
    }

    // Default case - just return all branches
    return data.data.items;
  }, [data?.data?.items, userLocation, selected, availableDeliveryBranches]);

  const handleSelectBranch = (branch: IBranch) => {
    setSelectedBranch(branch);
    console.log("Selected branch:", branch);

    // Map timezone to IANA format
    const timezoneMap: { [key: string]: string } = {
      "US/Eastern": "America/New_York",
      "US/Central": "America/Chicago",
      "US/Mountain": "America/Denver",
      "US/Pacific": "America/Los_Angeles",
      "US/Alaska": "America/Anchorage",
      "US/Hawaii": "Pacific/Honolulu",
      "Pacific/Midway": "Pacific/Midway"
    };

    const timezone = timezoneMap[branch.timezone] || branch.timezone;
    console.log("Using timezone:", timezone);
    
    // Convert current time to branch's timezone
    const now = moment().tz(timezone);
    const currentDay = now.format("dddd").toLowerCase();
    console.log("Current time in branch timezone:", now.format());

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
      // Check if activeHours exists for the schedule
      const activeHours =
        "activeHours" in todaySchedule ? todaySchedule.activeHours : undefined;

      // Find the first available time slot for today if activeHours exists
      if (activeHours && activeHours.length > 0) {
        const availableSlot = activeHours.find((slot) => {
          // Create a moment object for the current time in branch's timezone
          const currentTime = moment().tz(timezone);
          
          // Parse the slot time and create a moment object in the same timezone
          const [hours, minutes] = slot.open.split(':').map(Number);
          const slotTime = moment().tz(timezone).set({
            hour: hours,
            minute: minutes,
            second: 0,
            millisecond: 0
          });

          console.log("Comparing times:", {
            currentTime: currentTime.format(),
            slotTime: slotTime.format(),
            isAfter: slotTime.isAfter(currentTime)
          });

          // Compare times
          return slotTime.isAfter(currentTime);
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
          const nextAvailableDay = moment().tz(timezone).add(1, "days");
          let found = false;

          // Look up to 7 days ahead
          for (let i = 1; i <= 7; i++) {
            const nextDay = nextAvailableDay.format("dddd").toLowerCase();
            const nextDaySchedule = hoursToCheck.find(
              (schedule) => schedule.day === nextDay && !schedule.isClosed
            );

            const nextDayActiveHours =
              nextDaySchedule && "activeHours" in nextDaySchedule
                ? nextDaySchedule.activeHours
                : undefined;

            if (
              nextDaySchedule &&
              nextDayActiveHours &&
              nextDayActiveHours.length > 0
            ) {
              // Use the first time slot of the next available day
              dispatch({
                type: ORDER_SAGA_ACTIONS.APPEND_CART,
                payload: {
                  action: "updateDateTime",
                  branchId: branch.branchId,
                  date: nextAvailableDay.format("YYYY-MM-DD"),
                  time: {
                    open: nextDayActiveHours[0].open,
                    closed: nextDayActiveHours[0].close,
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
        // Handle case where activeHours doesn't exist or is empty
        console.log("No active hours defined for today");
      }
    } else {
      // If today is closed, find next available day
      const nextAvailableDay = moment().tz(timezone).add(1, "days");
      let found = false;

      // Look up to 7 days ahead
      for (let i = 1; i <= 7; i++) {
        const nextDay = nextAvailableDay.format("dddd").toLowerCase();
        const nextDaySchedule = hoursToCheck.find(
          (schedule) => schedule.day === nextDay && !schedule.isClosed
        );

        const nextDayActiveHours =
          nextDaySchedule && "activeHours" in nextDaySchedule
            ? nextDaySchedule.activeHours
            : undefined;

        if (
          nextDaySchedule &&
          nextDayActiveHours &&
          nextDayActiveHours.length > 0
        ) {
          dispatch({
            type: ORDER_SAGA_ACTIONS.APPEND_CART,
            payload: {
              action: "updateDateTime",
              branchId: branch.branchId,
              date: nextAvailableDay.format("YYYY-MM-DD"),
              time: {
                open: nextDayActiveHours[0].open,
                closed: nextDayActiveHours[0].close,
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
        dispatch(clearCart());
        if (userId) {
          UserService.clearCart(userId);
        }
        toast.info("Your cart has been cleared because you changed locations.");
      }
      if (onSelectBranch) {
        onSelectBranch(selectedBranch);
      }

      dispatch(setOrderType(selected));
      dispatch(updateDeliveryTipAmount(0));

      dispatch(
        setSelectedBranchData({
          branchId: selectedBranch.branchId,
          branchName: selectedBranch.name,
        })
      );

      dispatch(
        setSelectedOrder({
          date: "",
          time: { open: "", closed: "" },
        })
      );

      // Always update customer info, with or without apartment info
      dispatch(
        updateCustomerInfo({
          address: {
            // Include apartment only if it has a value
            ...(apartmentUnit.trim() && { apartment: apartmentUnit.trim() }),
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
      const isProfilePage =
        window.location.pathname.includes("/profile/rewards");
      if (!isProfilePage) {
        router.push(`/menu?branchId=${selectedBranch.branchId}`);
      }
    }
  };

  // Also update the apartment/unit input to update state only, not Redux
  const handleApartmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    console.log("Apartment input changed to:", value);
    setApartmentUnit(value);
    // Redux update is handled by the useEffect above
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="sm:max-w-[745px] max-h-[700px] overflow-y-auto py-8 px-2 md:p-6">
        <AlertDialogHeader className="flex flex-row items-center justify-between space-y-0">
          <AlertDialogTitle className="font-montserrat font-bold text-2xl">
            Order Now
          </AlertDialogTitle>
          <button
            onClick={() => onOpenChange(false)}
            className="rounded-full hover:bg-zinc-100 transition-colors p-1"
            aria-label="Close"
          >
            <X className="h-6 w-6" />
          </button>
        </AlertDialogHeader>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <div className="font-inter font-medium">Select Order Type</div>
            <div className="flex flex-col md:flex-row justify-between gap-1 md:gap-3 w-full overflow-x-auto">
              <div
                className={`flex items-center border-2 justify-between flex-1 p-3 sm:p-4 rounded-lg cursor-pointer ${
                  selected === "pickup"
                    ? "bg-secondary text-white border-transparent"
                    : "border-2 border-zinc-200 hover:border-primary transition-colors"
                }`}
                onClick={() => setSelected("pickup")}
              >
                <div className="flex flex-col gap-1 font-inter">
                  <span className="font-montserrat text-base sm:text-lg font-medium">
                    Pickup
                  </span>
                  <span className="text-xs sm:text-sm line-clamp-2">
                    Get it faster and save on fees
                  </span>
                </div>

                <Store className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0 ml-2" />
              </div>
              <div
                className={`flex items-center border-2 justify-between flex-1 p-3 sm:p-4 rounded-lg cursor-pointer ${
                  selected === "delivery"
                    ? "bg-secondary text-white border-transparent"
                    : " border-2 border-zinc-200 hover:border-primary transition-colors"
                }`}
                onClick={() => setSelected("delivery")}
              >
                <div className="flex flex-col gap-1 font-inter">
                  <span className="font-montserrat text-base sm:text-lg font-medium">
                    Delivery
                  </span>
                  <span className="text-xs sm:text-sm line-clamp-2">
                    Fast, fresh, and at your door
                  </span>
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
                <div className="flex-1 overflow-hidden flex rounded-lg">
                  <input
                    type="text"
                    placeholder="Search for an address"
                    className="w-full outline-none py-2 px-4 rounded-l-lg text-sm border-2 border-r-0 border-zinc-300 focus:ring-2 focus:ring-primary focus:border-primary"
                    onChange={handleSearchChange}
                    value={inputValue}
                    onFocus={() =>
                      inputValue.length >= 3 && setShowPredictions(true)
                    }
                  />
                  <div className="bg-primary p-2 text-white rounded-r-lg">
                    {isPredictionsLoading ? (
                      <Loader className="h-5 w-5 animate-spin" />
                    ) : (
                      <Search size={20} />
                    )}
                  </div>
                </div>

                {/* Current location button with matching styling */}
                <button
                  className="border-2 border-zinc-300 rounded-lg p-2 flex items-center justify-center hover:bg-gray-50"
                  onClick={handleNearbySearch}
                  title="Use my current location"
                >
                  <LocateFixed className="text-primary" size={20} />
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
                        .map((prediction: Prediction) => (
                          <li
                            key={prediction.place_id}
                            className="p-2 hover:bg-gray-100 cursor-pointer text-sm truncate line-clamp-1"
                            onClick={() => {
                              setInputValue(prediction.description);
                              setShowPredictions(false);
                              fetchPlaceDetails(prediction.place_id);
                            }}
                          >
                            {prediction.description}
                          </li>
                        ))}
                    </ul>
                  ) : (
                    <div className="p-3 text-center text-sm text-zinc-500">
                      No Suggestions Found
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Apartment/Unit input - only for delivery, now explicitly marked as optional */}
            {selected === "delivery" && (
              <div className="mb-2">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="apartmentUnit"
                    className="font-inter text-zinc-600"
                  >
                    Unit Number/Apartment{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="flex-1 rounded-lg overflow-hidden flex">
                    <input
                      id="apartmentUnit"
                      type="text"
                      placeholder="Unit Number / Apartment (Optional)"
                      className="w-full py-2 px-4 outline-none text-sm border-2 border-zinc-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                      value={apartmentUnit}
                      onChange={handleApartmentChange}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Show out of range warning for delivery */}
            {selected === "delivery" &&
              isOutOfDeliveryRange &&
              userLocation && (
                <div className="h-[200px] mb-4 p-4 text-center text-sm md:text-base border-2 border-zinc-300 rounded-lg text-zinc-400 flex flex-col items-center justify-center gap-2">
                  <MapPinOff className="w-10 h-10" />
                  <p>
                    Currently, we&apos;re not available in your location. Please
                    choose a closer address or switch to pickup
                  </p>
                </div>
              )}

            {/* Branch list heading - now shown immediately when address data is available */}
            {addressData &&
              !(selected === "delivery" && isOutOfDeliveryRange) && (
                <div className="font-inter font-medium mb-1">
                  Branches Near Your Location
                </div>
              )}

            {/* Branch list - now shown immediately when address data is available */}
            {addressData &&
              !(selected === "delivery" && isOutOfDeliveryRange) && (
                <div className="h-[200px] overflow-y-auto">
                  {(isLoading || isCheckingDelivery) &&
                  selected === "delivery" &&
                  addressData ? (
                    <div className="h-full flex flex-col items-center justify-center border-2 border-zinc-300 rounded-lg p-4 text-sm md:text-base text-zinc-400">
                      <Loader className="h-8 w-8 animate-spin mx-auto mb-1" />
                      <div className="">Checking Delivery Availability</div>
                    </div>
                  ) : isLoading ? (
                    <div className="h-full flex flex-col items-center justify-center border-2 border-zinc-300 rounded-lg p-4 text-sm md:text-base text-zinc-400">
                      <Loader className="h-8 w-8 animate-spin mx-auto mb-1" />
                      <div className="">Loading branches</div>
                    </div>
                  ) : error ? (
                    <div className="h-full flex flex-col items-center justify-center border-2 border-zinc-300 rounded-lg p-4 text-sm md:text-base text-zinc-400">
                      <Frown className="w-10 h-10" />
                      <div className="">Error loading branches</div>
                    </div>
                  ) : !sortedBranches || sortedBranches.length === 0 ? (
                    <div className="flex flex-col gap-2 items-center justify-center h-full text-zinc-400 border-2 border-zinc-300 rounded-lg p-4">
                      <MapPinX className="w-10 h-10" />
                      <div className="text-center">
                        <span>
                          {selected === "delivery"
                            ? "No branches available within delivery range"
                            : "No branches available"}
                        </span>
                      </div>
                    </div>
                  ) : (
                    sortedBranches.map(
                      (branch: IBranch & { distance?: number }) => (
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
                            {/* Display distance if available */}
                            {typeof branch.distance === "number" && (
                              <div className="text-xs text-primary font-medium mt-1">
                                {branch.distance.toFixed(1)} miles away
                                {selected === "delivery" && (
                                  <span className="ml-1 text-green-600">
                                    (Available for delivery)
                                  </span>
                                )}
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
                      )
                    )
                  )}
                </div>
              )}

            {/* For case where no address is entered yet - show all branches */}
            {!addressData &&
              !(selected === "delivery" && isOutOfDeliveryRange) && (
                <>
                  <div className="font-inter font-medium mb-1">
                    {selected === "delivery"
                      ? "Enter Your Address to Check Delivery"
                      : "All Branches"}
                  </div>
                  <div className="h-[200px] overflow-y-auto scrollbar
        scrollbar-thumb-rounded-full scrollbar-track-rounded-full  
        scrollbar-thumb-zinc-400 scrollbar-w-1">
                    {isLoading ||
                    (isCheckingDelivery && selected === "delivery") ? (
                      <div className="text-center py-4">
                        {selected === "delivery" && isCheckingDelivery
                          ? "Checking delivery availability..."
                          : "Loading branches..."}
                      </div>
                    ) : error ? (
                      <div className="text-center py-4 text-red-500">
                        Error loading branches
                      </div>
                    ) : !data?.data?.items ||
                      (selected === "delivery" &&
                        sortedBranches?.length === 0) ? (
                      <div className="w-full flex flex-col gap-2 items-center justify-center h-full text-zinc-400 border-2 border-zinc-300 rounded-lg p-4">
                        {selected === "delivery" ? (
                            <MapPinHouse className="w-10 h-10" />
                          ) : (
                            <MapPinX className="w-10 h-10" />
                          )}
                        <div className="text-center">
                          {selected === "delivery"
                            ? "Please enter your address to find branches that can deliver to you"
                            : "No branches available"}
                        </div>
                      </div>
                    ) : (
                      // If in delivery mode, use filtered branches. Otherwise, show all branches
                      (selected === "delivery"
                        ? sortedBranches
                        : data.data.items
                      ).map((branch: IBranch & { distance?: number }) => (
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
                            <span className="font-montserrat font-semibold text-base md:text-lg underline">
                              {branch.name}
                            </span>
                            <div className="text-xs md:text-sm">
                              {branch.address}
                            </div>
                            {/* Display distance if available */}
                            {typeof branch.distance === "number" && (
                              <div className="text-xs text-primary font-medium mt-1">
                                {branch.distance.toFixed(1)} miles away
                                {selected === "delivery" && (
                                  <span className="ml-1 text-green-600">
                                    (Available for delivery)
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          <div>
                            <div className="w-[100px] h-[100px] hidden md:block overflow-hidden rounded-md">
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
                </>
              )}
          </div>

          <button
            className={`font-montserrat font-semibold text-base md:text-lg rounded-lg p-3 ${
              selectedBranch &&
              !(selected === "delivery" && isOutOfDeliveryRange) &&
              !(selected === "delivery" && apartmentUnit.trim() === "")
                ? "bg-primary hover:bg-primary-hover text-white"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
            onClick={handleConfirmLocation}
            disabled={
              !selectedBranch ||
              (selected === "delivery" && isOutOfDeliveryRange) ||
              (selected === "delivery" && apartmentUnit.trim() === "")
            }
          >
            {selected === "delivery" && isOutOfDeliveryRange
              ? "Location Out of Delivery Range"
              : selectedBranch
              ? "Confirm Location"
              : "Please Select a Location"}
          </button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default OrderNowModal;
