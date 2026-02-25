"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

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
  Clock,
  Frown,
  Loader,
  MapPinHouse,
  MapPinOff,
  MapPinX,
  Moon,
  Search,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import "moment-timezone";
import { AddressService } from "@/services/address.service";
import debounce from "lodash.debounce";
import { Loader2 } from "lucide-react";
import {
  updateCustomerInfo,
  updateDeliveryTipAmount,
} from "@/store/system/system.slice";
import { toast } from "sonner";
import { format } from "date-fns";
import { mapTimezone } from "@/lib/timezone-utils";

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
  preSelectedOrderType?: "pickup" | "delivery";
  inline?: boolean;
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
const createDateTime = (date: Date, timeStr: string, timezone: string) => {
  const [hours, minutes] = timeStr.split(":").map(Number);
  // Create a moment object in the branch's timezone
  const dt = moment.tz(mapTimezone(timezone));
  // Set the date and time
  dt.set({
    year: date.getFullYear(),
    month: date.getMonth(),
    date: date.getDate(),
    hour: hours,
    minute: minutes,
    second: 0,
    millisecond: 0,
  });
  // Keep the time in the original timezone
  return dt;
};

const formatTimeDisplay = (timeStr: string) => {
  return format(new Date(`1970-01-01T${timeStr}:00`), "h:mm a");
};

// Helper to check if a branch is currently open
const isBranchOpen = (branch: IBranch, orderType: "pickup" | "delivery") => {
  if (!branch?.hours || !branch?.timezone) return false;

  try {
    const tzValue = mapTimezone(branch.timezone);
    const now = moment().tz(tzValue);
    const currentDay = now.format("dddd").toLowerCase();
    const hoursKey = orderType === "pickup" ? "pickupHours" : "deliveryHours";

    const hoursToCheck = branch.hours[hoursKey] || [];

    // 1. Check current day's schedule
    const todaySchedule = hoursToCheck.find(
      (schedule) => schedule.day === currentDay && !schedule.isClosed
    );

    if (todaySchedule?.activeHours) {
      const isOpenToday = todaySchedule.activeHours.some((period) => {
        const [openHours, openMins] = period.open.split(":").map(Number);
        const [closeHours, closeMins] = period.close.split(":").map(Number);

        const openTime = now.clone().set({ hour: openHours, minute: openMins, second: 0, millisecond: 0 });
        let closeTime = now.clone().set({ hour: closeHours, minute: closeMins, second: 0, millisecond: 0 });

        if (closeTime.isSameOrBefore(openTime)) {
          closeTime = closeTime.add(1, 'day');
        }

        return now.isSameOrAfter(openTime) && now.isBefore(closeTime);
      });

      if (isOpenToday) return true;
    }

    // 2. Check previous day's overnight hours
    const previousDayName = now.clone().subtract(1, 'day').format("dddd").toLowerCase();
    const previousDaySchedule = hoursToCheck.find(
      (schedule) => schedule.day === previousDayName && !schedule.isClosed
    );

    if (previousDaySchedule?.activeHours) {
      const isOpenFromYesterday = previousDaySchedule.activeHours.some((period) => {
        const [openHours, openMins] = period.open.split(":").map(Number);
        const [closeHours, closeMins] = period.close.split(":").map(Number);

        if (closeHours < openHours || (closeHours === openHours && closeMins < openMins)) {
          const yesterday = now.clone().subtract(1, 'day');
          const openTime = yesterday.clone().set({ hour: openHours, minute: openMins, second: 0, millisecond: 0 });
          const closeTime = now.clone().set({ hour: closeHours, minute: closeMins, second: 0, millisecond: 0 });

          return now.isSameOrAfter(openTime) && now.isBefore(closeTime);
        }
        return false;
      });

      if (isOpenFromYesterday) return true;
    }
  } catch (err) {
    console.error("Error in isBranchOpen:", err);
    return false;
  }

  return false;
};

const OrderNowModal: React.FC<OrderNowModalProps> = ({
  open,
  onOpenChange,
  onSelectBranch,
  preSelectedBranchId,
  preSelectedOrderType,
  inline = false,
}) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [selected, setSelected] = React.useState<"pickup" | "delivery">(
    preSelectedOrderType || "delivery"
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
  const [isMobile, setIsMobile] = useState<boolean | null>(null);

  // Detect screen size for mobile slide-up behavior
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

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

  // Use the query with React Query
  const { data: predictions, isLoading: isPredictionsLoading } = useQuery({
    queryKey: ["autocomplete", searchQuery],
    queryFn: async () => {
      if (!searchQuery || searchQuery.length < 3) {
        return { data: { predictions: [] } };
      }

      const result = await AddressService.autoComplete(searchQuery);
      return result;
    },
    enabled: searchQuery.length >= 3,
    staleTime: Infinity, // Keep the data fresh indefinitely
    gcTime: 1000 * 60 * 10, // Cache for 10 minutes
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

  // Sync local "selected" state with preSelectedOrderType from prop (parent/Redux)
  useEffect(() => {
    if (preSelectedOrderType) {
      setSelected(preSelectedOrderType);
    }
  }, [preSelectedOrderType]);

  // Get customer info from Redux
  const customerInfo = useSelector(
    (state: RootState) => state?.system?.customerInfo
  );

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

  // Helper function to calculate distance using Haversine formula
  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ) => {
    const R = 6371; // Earth's radius in km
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

    // Local check logic
    let localAvailable: { branchId: string }[] = [];
    if (data?.data?.items) {
      localAvailable = data.data.items
        .filter((branch: IBranch) => {
          // If deliveryRadiusKm is not set, we can't verify locally, so rely on API
          if (!branch.deliveryRadiusKm) return false;

          // Check if branch location coordinates exist
          if (
            !branch.location ||
            !branch.location.coordinates ||
            branch.location.coordinates.length < 2
          ) {
            return false;
          }

          const dist = calculateDistance(
            userLocation.lat,
            userLocation.lng,
            branch.location.coordinates[1],
            branch.location.coordinates[0]
          );
          // Check if distance is within the max delivery distance
          return dist <= branch.deliveryRadiusKm;
        })
        .map((b: IBranch) => ({ branchId: b.branchId }));
    }

    try {
      setIsCheckingDelivery(true);
      setLastCheckedAddress(addressData.address);

      const response = await AddressService.checkDeliveryAvailability(
        addressData.address,
        [userLocation.lng, userLocation.lat]
      );

      // Merge API results and local results
      const apiResults = response.data || [];
      const combinedIds = new Set([
        ...apiResults.map((b) => b.branchId),
        ...localAvailable.map((b) => b.branchId),
      ]);
      const finalAvailable = Array.from(combinedIds).map((id) => ({
        branchId: id,
      }));

      setAvailableDeliveryBranches(finalAvailable);
      setIsOutOfDeliveryRange(finalAvailable.length === 0);
    } catch (error) {
      console.error("Error checking delivery availability:", error);

      // Fallback to local check on error
      if (localAvailable.length > 0) {
        setAvailableDeliveryBranches(localAvailable);
        setIsOutOfDeliveryRange(false);
      } else {
        setIsOutOfDeliveryRange(true);
        setAvailableDeliveryBranches([]);
      }
    } finally {
      setIsCheckingDelivery(false);
    }
  }, [userLocation, addressData, lastCheckedAddress, data?.data?.items]);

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
        .filter(
          (branch: IBranch) =>
            branch.location &&
            branch.location.coordinates &&
            branch.location.coordinates.length >= 2
        )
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

  const getAvailableHours = (
    branch: IBranch,
    orderType: "pickup" | "delivery"
  ) => {
    const date = moment().tz(mapTimezone(branch?.timezone)).startOf("day").toDate();
    const bufferTimeInMins = Array.isArray(branch?.preparationTimeInMins)
      ? branch.preparationTimeInMins[0]
      : branch?.preparationTimeInMins || 15;
    if (!branch?.hours || !date) return [];
    const hoursKey = orderType === "pickup" ? "pickupHours" : "deliveryHours";
    const dayOfWeek = format(date, "EEEE").toLowerCase();
    const now = moment().tz(mapTimezone(branch?.timezone));
    const isToday = moment(date).tz(mapTimezone(branch?.timezone)).isSame(now, "day");
    const preparationTime = Array.isArray(branch?.preparationTimeInMins)
      ? branch.preparationTimeInMins[0]
      : branch?.preparationTimeInMins || 5;

    const daySchedule = branch.hours[hoursKey]?.find(
      (schedule) => schedule.day === dayOfWeek && !schedule.isClosed
    );

    if (!daySchedule || !daySchedule.activeHours) return [];

    const intervals = daySchedule.activeHours.map((period) => {
      const start = createDateTime(date, period.open, mapTimezone(branch?.timezone));
      const end = createDateTime(date, period.close, mapTimezone(branch?.timezone));
      return { start, end, open: period.open, close: period.close };
    });
    intervals.sort((a, b) => a.start.valueOf() - b.start.valueOf());

    let mergedIntervals: {
      start: moment.Moment;
      end: moment.Moment;
      open: string;
      close: string;
    }[] = [];
    intervals.forEach((interval) => {
      if (mergedIntervals.length === 0) {
        mergedIntervals.push({ ...interval });
      } else {
        let last = mergedIntervals[mergedIntervals.length - 1];
        if (interval.start <= last.end) {
          last.end = moment(Math.max(last.end.valueOf(), interval.end.valueOf()));
          last.close = interval.close; // update close time to latest
        } else {
          mergedIntervals.push({ ...interval });
        }
      }
    });

    let resultSlots: {
      value: string;
      label: string;
      openTime: string;
      closeTime: string;
      isASAP?: boolean;
    }[] = [];
    /* Scheduling disabled: comment out non-ASAP slot generation
    mergedIntervals.forEach((interval) => {
      let slot = moment(interval.start).add(bufferTimeInMins, "minutes");
      while (slot.isBefore(interval.end)) {
        const slotValue = slot.format("HH:mm");
        resultSlots.push({
          value: `${slotValue}-${slotValue}`,
          label: formatTimeDisplay(slotValue),
          openTime: slotValue,
          closeTime: slotValue,
        });
        slot = slot.add(bufferTimeInMins, "minutes");
      }
    });
    */

    // --- Only add ASAP if current time is within any open interval ---
    if (isToday) {
      const nowTime = moment().tz(mapTimezone(branch?.timezone));
      let isWithinAnyInterval = false;
      let currentInterval = null;
      mergedIntervals.forEach((interval) => {
        if (nowTime.isSameOrAfter(interval.start) && nowTime.isBefore(interval.end)) {
          isWithinAnyInterval = true;
          currentInterval = interval;
        }
      });

      // Remove slots before preparation time from now
      /* Scheduling disabled: comment out filtering of non-ASAP slots
      const candidateThreshold = nowTime.clone().add(preparationTime, "minutes");
      resultSlots = resultSlots.filter((slotObj) => {
        const [hours, minutes] = slotObj.openTime.split(":").map(Number);
        const slotDate = nowTime.clone().set({
          hour: hours,
          minute: minutes,
          second: 0,
          millisecond: 0,
        });
        return slotDate.isAfter(candidateThreshold);
      });
      */

      if (isWithinAnyInterval) {
        const nowHHmm = nowTime.format("HH:mm");
        resultSlots.unshift({
          value: `${nowHHmm}-${nowHHmm}`,
          label: bufferTimeInMins
            ? `ASAP - ${bufferTimeInMins} mins`
            : "ASAP",
          openTime: nowHHmm,
          closeTime: nowHHmm,
          isASAP: true,
        });
      }
    }

    return resultSlots;
  };

  const handleSelectBranch = (branch: IBranch) => {
    setSelectedBranch(branch);

    const timezone = mapTimezone(branch.timezone);

    // Convert current time to branch's timezone
    const now = moment().tz(mapTimezone(timezone));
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
      // Check if activeHours exists for the schedule
      const activeHours =
        "activeHours" in todaySchedule ? todaySchedule.activeHours : undefined;

      // Find the first available time slot for today if activeHours exists
      if (activeHours && activeHours.length > 0) {
        const availableSlot = activeHours.find((slot) => {
          // Create a moment object for the current time in branch's timezone
          const currentTime = moment().tz(timezone);

          // Parse the slot time and create a moment object in the same timezone
          const [hours, minutes] = slot.open.split(":").map(Number);
          const slotTime = moment().tz(mapTimezone(timezone)).set({
            hour: hours,
            minute: minutes,
            second: 0,
            millisecond: 0,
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
          const nextAvailableDay = moment().tz(mapTimezone(timezone)).add(1, "days");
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

  // Also update the apartment/unit input to update state only, not Redux
  const handleApartmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    console.log("Apartment input changed to:", value);
    setApartmentUnit(value);
    // Redux update is handled by the useEffect above
  };

  React.useEffect(() => {
    if (open && preSelectedOrderType) {
      setSelected(preSelectedOrderType);
    }
  }, [open, preSelectedOrderType]);

  // Handler for clicking Order button on a branch
  const handleOrderClick = (branch: IBranch) => {
    handleSelectBranch(branch);

    // Trigger confirmation logic
    const availableSlots = getAvailableHours(branch, selected);
    const initdata = moment().tz(branch?.timezone).toDate();
    const now = moment().tz(branch?.timezone);
    const isToday = moment(initdata)
      .tz(branch?.timezone)
      .isSame(now, "day");
    const selectedTime = availableSlots?.[0]?.value;
    let isWithinAnyInterval = false;
    let isASAP = false;
    let nowHHmm = now.format("HH:mm");
    if (isToday && branch?.hours) {
      const hoursKey = selected === "pickup" ? "pickupHours" : "deliveryHours";
      const dayOfWeek = format(initdata, "EEEE").toLowerCase();
      const daySchedule = branch.hours[hoursKey]?.find(
        (schedule) => schedule.day === dayOfWeek && !schedule.isClosed
      );
      if (daySchedule?.activeHours) {
        const nowTime = moment().tz(branch?.timezone);
        daySchedule.activeHours.forEach((period) => {
          const start = createDateTime(initdata, period.open, branch?.timezone);
          const end = createDateTime(initdata, period.close, branch?.timezone);
          if (nowTime.isSameOrAfter(start) && nowTime.isBefore(end)) {
            isWithinAnyInterval = true;
          }
        });
      }
    }
    if (
      isToday &&
      isWithinAnyInterval &&
      selectedTime === `${nowHHmm}-${nowHHmm}`
    ) {
      isASAP = true;
    } else if (
      isToday &&
      availableSlots.length > 0 &&
      availableSlots[0].isASAP &&
      selectedTime === availableSlots[0].value
    ) {
      isASAP = true;
      nowHHmm = availableSlots[0].openTime;
    }

    if (selectedTime) {
      const bufferTimeInMins = Array.isArray(branch?.preparationTimeInMins)
        ? branch.preparationTimeInMins[0]
        : branch?.preparationTimeInMins || 15;

      let openTime, computedCloseTime;
      if (isASAP) {
        openTime = nowHHmm;
        computedCloseTime = nowHHmm;
      } else {
        openTime = selectedTime.split("-")[0];
        const selectedDateTime = createDateTime(
          initdata,
          openTime,
          branch?.timezone
        );
        const afterBuffer = moment(selectedDateTime)
          .tz(branch?.timezone)
          .add(bufferTimeInMins, "minutes");
        computedCloseTime = afterBuffer.format("HH:mm");
      }
      const formattedDate = moment(initdata)
        .startOf("day")
        .format("YYYY-MM-DD");
      dispatch(
        setSelectedOrder({
          date: formattedDate,
          time: {
            open: openTime,
            closed: computedCloseTime,
          },
        })
      );
    } else {
      dispatch(
        setSelectedOrder({
          date: "",
          time: {
            open: "",
            closed: "",
          },
        })
      );
    }

    if (currentBranchId && currentBranchId !== branch.branchId) {
      dispatch(clearCart());
      if (userId) {
        UserService.clearCart(userId);
      }
      toast.info("Your cart has been cleared because you changed locations.");
    }
    if (onSelectBranch) {
      onSelectBranch(branch);
    }

    dispatch(setOrderType(selected));
    dispatch(updateDeliveryTipAmount(0));

    dispatch(
      setSelectedBranchData({
        branchId: branch.branchId,
        branchName: branch.name,
      })
    );

    dispatch(
      updateCustomerInfo({
        address: {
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

    dispatch({
      type: ORDER_SAGA_ACTIONS.APPEND_CART,
      payload: {
        action: "updateOrderType",
        orderType: selected,
        branchId: branch.branchId,
      },
    });

    onOpenChange(false);

    const currentPath = window.location.pathname;
    const isMenuPage = currentPath.includes("/menu");
    const isCheckoutPage = currentPath.includes("/checkout");
    const isProfilePage = currentPath.includes("/profile/rewards");

    if (!isCheckoutPage && !isProfilePage) {
      router.push(`/menu?branchId=${branch.branchId}`);
    }
  };

  // Don't render anything until we know if it's mobile or not (prevents flash)
  if (isMobile === null) {
    return null;
  }

  // Shared content for both mobile and desktop
  const modalContent = (
    <>
      <div className="flex flex-col gap-3 md:gap-5">
        {/* Pill-style toggle for Pickup/Delivery */}
        {!inline && (
          <div className="bg-zinc-100 p-1 rounded-full flex">
            <button
              className={cn(
                "flex-1 py-3.5 md:py-2.5 px-4 min-[2300px]:py-4 min-[2300px]:px-8 rounded-full text-base md:text-sm min-[2300px]:text-xl font-bold transition-all",
                selected === "delivery"
                  ? "bg-white shadow-sm text-[#14A842]"
                  : "text-zinc-600 hover:text-zinc-900"
              )}
              onClick={() => {
                setSelected("delivery");
                dispatch(setOrderType("delivery"));
                setSelectedBranch(null);
              }}
            >
              Delivery
            </button>
            <button
              className={cn(
                "flex-1 py-3.5 md:py-2.5 px-4 min-[2300px]:py-4 min-[2300px]:px-8 rounded-full text-base md:text-sm min-[2300px]:text-xl font-bold transition-all",
                selected === "pickup"
                  ? "bg-white shadow-sm text-[#14A842]"
                  : "text-zinc-600 hover:text-zinc-900"
              )}
              onClick={() => {
                setSelected("pickup");
                dispatch(setOrderType("pickup"));
                setSelectedBranch(null);
              }}
            >
              Pickup
            </button>
          </div>
        )}

        <div className="flex flex-col gap-2 md:gap-3 font-inter">
          {/* Search bar */}
          <div className="relative" ref={searchInputRef}>
            <div className="relative">
              <Search className="absolute left-3 min-[2300px]:left-5 top-1/2 -translate-y-1/2 h-5 w-5 min-[2300px]:h-7 min-[2300px]:w-7 text-zinc-400" />
              <input
                type="text"
                placeholder="Enter your address..."
                className="w-full py-3.5 md:py-3 min-[2300px]:py-5 pl-10 min-[2300px]:pl-14 pr-4 rounded-full text-sm md:text-sm min-[2300px]:text-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                onChange={handleSearchChange}
                value={inputValue}
                onFocus={() =>
                  inputValue.length >= 3 && setShowPredictions(true)
                }
              />
              {isPredictionsLoading && (
                <Loader className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-zinc-400" />
              )}
            </div>

            {/* Predictions dropdown */}
            {showPredictions && predictions?.data?.predictions && (
              <div className="absolute z-10 bg-white w-full mt-1 rounded-xl shadow-lg border border-zinc-200 overflow-hidden">
                {isPredictionsLoading ? (
                  <div className="p-3 text-center text-sm text-zinc-500">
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
                          className="px-4 py-3 hover:bg-zinc-50 cursor-pointer text-sm border-b border-zinc-100 last:border-b-0"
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

          {/* Apartment/Unit input - only for delivery */}
          {selected === "delivery" && (
            <div>
              <input
                id="apartmentUnit"
                type="text"
                placeholder="Unit Number / Apartment (Optional)"
                className="w-full py-3.5 min-[2300px]:py-5 px-4 min-[2300px]:px-8 rounded-full text-sm min-[2300px]:text-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                value={apartmentUnit}
                onChange={handleApartmentChange}
              />
            </div>
          )}

          {/* Show out of range warning for delivery */}
          {selected === "delivery" &&
            isOutOfDeliveryRange &&
            userLocation && (
              <div className="py-8 px-4 text-center text-sm border border-zinc-200 rounded-xl text-zinc-500 flex flex-col items-center justify-center gap-2">
                <MapPinOff className="w-8 h-8" />
                <p>
                  Currently, we&apos;re not available in your location. Please
                  choose a closer address or switch to pickup
                </p>
              </div>
            )}

          {/* Branch list - shown when address data is available */}
          {addressData &&
            !(selected === "delivery" && isOutOfDeliveryRange) && (
              <div className="max-h-[50vh] md:max-h-[320px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-200 scrollbar-track-transparent">
                {(isLoading || isCheckingDelivery) &&
                  selected === "delivery" &&
                  addressData ? (
                  <div className="py-8 flex flex-col items-center justify-center border border-zinc-200 rounded-xl text-sm text-zinc-500">
                    <Loader className="h-6 w-6 animate-spin mx-auto mb-2" />
                    <div>Checking Delivery Availability</div>
                  </div>
                ) : isLoading ? (
                  <div className="py-8 flex flex-col items-center justify-center border border-zinc-200 rounded-xl text-sm text-zinc-500">
                    <Loader className="h-6 w-6 animate-spin mx-auto mb-2" />
                    <div>Loading branches</div>
                  </div>
                ) : error ? (
                  <div className="py-8 flex flex-col items-center justify-center border border-zinc-200 rounded-xl text-sm text-zinc-500">
                    <Frown className="w-8 h-8 mb-2" />
                    <div>Error loading branches</div>
                  </div>
                ) : !sortedBranches || sortedBranches.length === 0 ? (
                  <div className="py-8 flex flex-col items-center justify-center border border-zinc-200 rounded-xl text-sm text-zinc-500">
                    <MapPinX className="w-8 h-8 mb-2" />
                    <div className="text-center">
                      {selected === "delivery"
                        ? "No branches available within delivery range"
                        : "No branches available"}
                    </div>
                  </div>
                ) : (
                  <div className="divide-y divide-zinc-100">
                    {sortedBranches.map(
                      (branch: IBranch & { distance?: number }) => {
                        const isOpen = isBranchOpen(branch, selected);
                        return (
                          <div
                            key={branch.branchId}
                            className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-left"
                          >
                            <div className="flex flex-col gap-1.5 flex-1">
                              <span className="font-bold text-lg min-[2300px]:text-2xl">
                                {branch.name}
                              </span>
                              <div className="flex items-center gap-1.5 text-base">
                                {isOpen ? (
                                  <>
                                    <Clock className="w-5 h-5 text-green-600" />
                                    <span className="text-green-600 font-medium">Open now</span>
                                  </>
                                ) : (
                                  <>
                                    <Moon className="w-5 h-5 text-zinc-500" />
                                    <span className="text-zinc-500">Closed</span>
                                  </>
                                )}
                              </div>
                              <div className="text-base min-[2300px]:text-lg text-zinc-500 leading-snug">
                                {branch.address}
                              </div>
                            </div>

                            <button
                              onClick={() => handleOrderClick(branch)}
                              className="px-6 py-3 min-[2300px]:px-8 min-[2300px]:py-4 text-base min-[2300px]:text-xl font-bold border-2 border-zinc-200 rounded-full hover:bg-zinc-50 transition-colors"
                            >
                              Order
                            </button>
                          </div>
                        );
                      }
                    )}
                  </div>
                )}
              </div>
            )}

          {/* For case where no address is entered yet - show all branches */}
          {!addressData &&
            !(selected === "delivery" && isOutOfDeliveryRange) && (
              <div className="max-h-[50vh] md:max-h-[320px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-200 scrollbar-track-transparent">
                {isLoading ||
                  (isCheckingDelivery && selected === "delivery") ? (
                  <div className="py-8 flex flex-col items-center justify-center border border-zinc-200 rounded-xl text-sm text-zinc-500">
                    <Loader className="h-6 w-6 animate-spin mx-auto mb-2" />
                    <div>
                      {selected === "delivery" && isCheckingDelivery
                        ? "Checking Delivery Availability"
                        : "Loading branches..."}
                    </div>
                  </div>
                ) : error ? (
                  <div className="py-8 flex flex-col items-center justify-center border border-zinc-200 rounded-xl text-sm text-zinc-500">
                    <Frown className="w-8 h-8 mb-2" />
                    <div>Error loading branches</div>
                  </div>
                ) : !data?.data?.items ||
                  (selected === "delivery" &&
                    sortedBranches?.length === 0) ? (
                  <div className="py-16 flex flex-col items-center justify-center border border-zinc-200 rounded-xl text-lg text-zinc-500">
                    {selected === "delivery" ? (
                      <MapPinHouse className="w-10 h-10 mb-3" />
                    ) : (
                      <MapPinX className="w-10 h-10 mb-3" />
                    )}
                    <div className="text-center px-4">
                      {selected === "delivery"
                        ? "Please enter your address to find branches that can deliver to you"
                        : "No branches available"}
                    </div>
                  </div>
                ) : (
                  <div className="divide-y divide-zinc-100">
                    {(selected === "delivery"
                      ? sortedBranches
                      : data.data.items
                    ).map((branch: IBranch & { distance?: number }) => {
                      const isOpen = isBranchOpen(branch, selected);
                      return (
                        <div
                          key={branch.branchId}
                          className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-left"
                        >
                          <div className="flex flex-col gap-1.5 flex-1">
                            <span className="font-bold text-lg">
                              {branch.name}
                            </span>
                            <div className="flex items-center gap-1.5 text-base">
                              {isOpen ? (
                                <>
                                  <Clock className="w-5 h-5 text-green-600" />
                                  <span className="text-green-600 font-medium">Open now</span>
                                </>
                              ) : (
                                <>
                                  <Moon className="w-5 h-5 text-zinc-500" />
                                  <span className="text-zinc-500">Closed</span>
                                </>
                              )}
                            </div>
                            <div className="text-base text-zinc-500 leading-snug">
                              {branch.address}
                            </div>
                          </div>

                          <button
                            onClick={() => handleOrderClick(branch)}
                            className="px-6 py-3 text-base font-bold border-2 border-zinc-200 rounded-full hover:bg-zinc-50 transition-colors"
                          >
                            Order
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
        </div>

      </div>
    </>
  );

  // Inline mode: render as embedded card (no Dialog/Sheet overlay) — used by template-2 hero
  if (inline) {
    return (
      <div className="relative z-50 bg-white rounded-2xl md:rounded-2xl shadow-[0_-8px_30px_rgb(0,0,0,0.12)] p-6 md:p-5 min-[2300px]:p-8 w-[90%] md:w-full md:max-w-[520px] min-[2300px]:w-[700px] mx-auto text-left mb-10 md:mb-0">
        <h2 className="font-montserrat font-bold text-2xl md:text-lg min-[2300px]:text-3xl mb-5 md:mb-4 min-[2300px]:mb-8">Order Details</h2>
        <div className="max-h-[70vh] md:max-h-[50vh] min-h-[380px] md:min-h-0 overflow-y-auto">
          {modalContent}
        </div>
      </div>
    );
  }

  // Mobile: Sheet sliding up from bottom
  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          className="h-[95dvh] rounded-t-2xl flex flex-col p-0 [&>button]:hidden"
        >
          {/* Close button */}
          <div className="absolute top-4 right-4 z-10">
            <button
              onClick={() => onOpenChange(false)}
              className="bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center w-9 h-9 shadow-md hover:bg-white transition-colors duration-200"
            >
              <X className="h-5 w-5 text-gray-700" />
            </button>
          </div>

          <div className="px-6 pt-6">
            <SheetHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <SheetTitle className="font-montserrat font-bold text-xl">
                Order details
              </SheetTitle>
            </SheetHeader>
          </div>
          <div className="flex-1 overflow-y-auto pb-6 px-6">
            {modalContent}
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  // Desktop: Centered Dialog (allows clicking outside to close)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto py-6 px-4 md:p-6 [&>button]:hidden">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0">
          <DialogTitle className="font-montserrat font-bold text-xl md:text-2xl">
            Order details
          </DialogTitle>
          <button
            onClick={() => onOpenChange(false)}
            className="rounded-full hover:bg-zinc-100 transition-colors p-1"
            aria-label="Close"
          >
            <X className="h-5 w-5 md:h-6 md:w-6" />
          </button>
        </DialogHeader>
        {modalContent}
      </DialogContent>
    </Dialog>
  );
};

export default OrderNowModal;
