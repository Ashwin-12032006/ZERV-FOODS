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
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";

interface OrderNowModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectBranch?: (branch: IBranch) => void;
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

    return [...data.data.items].sort((a, b) => {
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
  }, [data?.data?.items, userLocation]);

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
            <div className="font-inter">Select Order Type</div>
            <div className="flex flex-col md:flex-row justify-between gap-3 w-full overflow-x-auto max-h-[200px] md:max-h-none">
              <div
                className={`flex items-center border-2 justify-between flex-1 p-4 rounded-lg cursor-pointer ${
                  selected === "pickup"
                    ? "bg-secondary text-white border-transparent"
                    : "border-2 border-zinc-200"
                }`}
                onClick={() => setSelected("pickup")}
              >
                <div className="flex flex-col gap-1 font-inter">
                  <span className="font-montserrat text-lg font-medium">
                    Pickup
                  </span>
                  <span>Get it faster and save on fees</span>
                </div>

                <Store className="w-6 h-6" />
              </div>
              <div
                className={`flex items-center border-2  justify-between flex-1 p-4 rounded-lg cursor-pointer ${
                  selected === "delivery"
                    ? "bg-secondary text-white border-transparent"
                    : " border-2 border-zinc-200"
                }`}
                onClick={() => setSelected("delivery")}
              >
                <div className="flex flex-col gap-1 font-inter">
                  <span className="font-montserrat text-lg font-medium">
                    Delivery
                  </span>
                  <span>Fast, fresh, and at your door</span>
                </div>

                <Package className="w-8 h-8 " />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 font-inter">
            <div className="font-inter">Select Location</div>

            <div className="h-[200px] overflow-y-auto">
              <div
                className="mb-2 border-2 w-full border-zinc-300 rounded-lg p-3 flex items-center justify-between cursor-pointer hover:bg-gray-50"
                onClick={handleNearbySearch}
              >
                <span>Search by Nearby Locations</span>
                <LocateFixed />
              </div>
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
          </div>
          <button
            className={`font-montserrat font-semibold text-lg rounded-lg p-3 ${
              selectedBranch
                ? "bg-primary hover:bg-primary-hover text-white"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
            onClick={handleConfirmLocation}
            disabled={!selectedBranch}
          >
            {selectedBranch ? "Confirm Location" : "Please Select a Location"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OrderNowModal;
