import React, { useState, useEffect } from "react";
import { ChevronsUpDown, Info, ImageIcon, RefreshCw, Star, Clock, AlertCircle, ChevronDown } from "lucide-react";
import sampleOrderImage from "@/assets/pngs/sample-order.jpg";
import SelectPickupModal from "@/components/modals/select-pickup-modal";
import MoreInfoModal from "@/components/modals/more-info-modal";
import { useSelector, useDispatch } from "react-redux";
import { format, isToday, parse, isWithinInterval, set } from "date-fns";
import { useWebsiteConfig } from "@/context/webconfig-context";
import { ORDER_SAGA_ACTIONS } from "@/store/order/order.sagaActions";
import { formatPhoneNumber } from "@/components/modals/more-info-modal";
import { setOrderType, setSelectedOrder } from "@/store/order/order.slice";
import OrderTypeSwitcher from "@/components/order-type-switcher/order-type-switcher";
import moment from "moment";

const OrderDetails = ({ selectedBranch }) => {
  const [isPickupModalOpen, setIsPickupModalOpen] = useState(false);
  const [isMoreInfoModalOpen, setIsMoreInfoModalOpen] = useState(false);
  const orderType = useSelector((state) => state?.order?.orderType);
  const selectedOrder = useSelector((state) => state?.order?.selectedOrder);
  const { config } = useWebsiteConfig();
  const dispatch = useDispatch();
  const heroImage = config.heroSections?.[0]?.imageUrl;

  const formatSelectedDateTime = () => {
    if (
      !selectedOrder?.date ||
      !selectedOrder?.time?.open ||
      !selectedOrder?.time?.closed
    ) {
      return "Select date and time";
    }
    const timezone = selectedBranch?.timezone || 'UTC';
    const date = moment(selectedOrder.date).tz(timezone).toDate();

    if (selectedOrder.time.open === selectedOrder.time.closed) {
      const dateDisplay = isToday(date) ? "Today" : format(date, "MMMM do");
      const bufferTimeInMins = orderType === "delivery" ? Number(selectedBranch?.preparationTimeInMins) + 25 : Number(selectedBranch?.preparationTimeInMins) || 15;

      // Only show ASAP if branch is currently open (same logic as ASAP slot)
      const timezone = selectedBranch?.timezone || 'UTC';
      const now = moment().tz(timezone);
      let isWithinAnyInterval = false;
      const dayOfWeek = format(date, "EEEE").toLowerCase();
      const todaySchedule = selectedBranch?.hours?.[orderType === "pickup" ? "pickupHours" : "deliveryHours"]?.find(
        (schedule) => schedule.day === dayOfWeek && !schedule.isClosed
      );
      if (todaySchedule && todaySchedule.activeHours) {
        for (const slot of todaySchedule.activeHours) {
          const [openHours, openMinutes] = slot.open.split(":").map(Number);
          const [closeHours, closeMinutes] = slot.close.split(":").map(Number);
          const openTime = moment().tz(timezone).set({
            hour: openHours,
            minute: openMinutes,
            second: 0,
            millisecond: 0
          });
          const closeTime = moment().tz(timezone).set({
            hour: closeHours,
            minute: closeMinutes,
            second: 0,
            millisecond: 0
          });
          if (now.isBetween(openTime, closeTime, null, '[)')) {
            isWithinAnyInterval = true;
            break;
          }
        }
      }
      if (isWithinAnyInterval) {
        return `${dateDisplay}, ASAP - ${bufferTimeInMins} mins`;
      } else {
        // If not within interval, just show the time as normal
        const formatTimeString = (timeStr) => {
          // Use moment for time formatting instead of Date
          return moment(`1970-01-01T${timeStr}:00`).format("h:mm a");
        };
        return `${dateDisplay}, ${formatTimeString(selectedOrder.time.open)}`;
      }
    }

    const formatTimeString = (timeStr) => {
      // Use moment for time formatting instead of Date
      return moment(`1970-01-01T${timeStr}:00`).format("h:mm a");
    };

    const openTime = formatTimeString(selectedOrder.time.open);
    const closeTime = formatTimeString(selectedOrder.time.closed);

    const dateDisplay = isToday(date) ? "Today" : format(date, "MMMM do");
    return `${dateDisplay}, ${openTime}`;
  };

  const getBranchStatus = () => {
    if (!selectedBranch?.hours?.storeHours)
      return { isOpen: false, text: "Closed" };

    const days = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ];

    const timezone = selectedBranch?.timezone || 'UTC';
    const now = moment().tz(timezone);
    const currentDay = days[now.day()];

    const todaySchedule = selectedBranch.hours.storeHours.find(
      (schedule) => schedule.day === currentDay
    );

    if (!todaySchedule || todaySchedule.isClosed) {
      return { isOpen: false, text: "Closed" };
    }

    // Check if current time falls within any active hours slot
    for (const slot of todaySchedule.activeHours) {
      // Create moment objects for the opening and closing times in branch's timezone
      const [openHours, openMinutes] = slot.open.split(":").map(Number);
      const [closeHours, closeMinutes] = slot.close.split(":").map(Number);

      const openTime = moment().tz(timezone).set({
        hours: openHours,
        minutes: openMinutes,
        seconds: 0,
        milliseconds: 0
      });

      const closeTime = moment().tz(timezone).set({
        hours: closeHours,
        minutes: closeMinutes,
        seconds: 0,
        milliseconds: 0
      });

      // Check if current time is within this interval
      if (now.isBetween(openTime, closeTime, null, '[]')) {
        return {
          isOpen: true,
          text: `Open until ${closeTime.format("h:mm a")}`,
        };
      }
    }

    // Check if there's an upcoming slot today
    const upcomingSlots = todaySchedule.activeHours
      .map((slot) => {
        const [openHours, openMinutes] = slot.open.split(":").map(Number);
        const openTime = moment().tz(timezone).set({
          hours: openHours,
          minutes: openMinutes,
          seconds: 0,
          milliseconds: 0
        });
        return { slot, openTime };
      })
      .filter(({ openTime }) => openTime.isAfter(now))
      .sort((a, b) => a.openTime.valueOf() - b.openTime.valueOf());

    if (upcomingSlots.length > 0) {
      const nextOpeningTime = upcomingSlots[0].openTime;
      return {
        isOpen: false,
        text: `Closed, opens at ${nextOpeningTime.format("h:mm a")}`,
      };
    }

    // If we're after all slots for today
    return { isOpen: false, text: "Closed" };
  };

  const branchStatus = getBranchStatus();

  const handleSwitchOrderType = () => {
    // Toggle between pickup and delivery
    const newOrderType = orderType === "pickup" ? "delivery" : "pickup";

    // Dispatch action to update order type in Redux
    dispatch(setOrderType(newOrderType));

    // Reset the selectedOrder date and time
    dispatch(
      setSelectedOrder({
        date: "",
        time: { open: "", closed: "" },
      })
    );

    // Update the cart in the backend with the new order type
    dispatch({
      type: ORDER_SAGA_ACTIONS.APPEND_CART,
      payload: {
        action: "updateOrderType",
        orderType: newOrderType,
        branchId: selectedBranch.branchId,
      },
    });
  };

  useEffect(() => {
    if (selectedBranch?.timings) {
      const now = new Date();
      const currentHour = now.getHours();
      const currentMinutes = now.getMinutes();
      const currentTime = `${currentHour}:${currentMinutes}`;

      const availableSlot = selectedBranch.timings.find((timing) => {
        const [hours, minutes] = timing.open.split(":");
        const slotTime = new Date();
        slotTime.setHours(parseInt(hours), parseInt(minutes));

        return slotTime > now;
      });

      if (availableSlot) {
        dispatch({
          type: ORDER_SAGA_ACTIONS.APPEND_CART,
          payload: {
            action: "updateOrderType",
            orderType: "pickup",
            branchId: selectedBranch.branchId,
            date: now,
            time: {
              open: availableSlot.open,
              closed: availableSlot.closed,
            },
          },
        });
      }
    }
  }, [selectedBranch]);

  return (
    <>
      <div className="relative w-full overflow-hidden">
        {/* Full-width Background Image Section with Centered Content */}
        <div className="relative w-full h-[300px] md:h-[400px] flex items-center justify-center p-4">
          {heroImage ? (
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-700 hover:scale-105"
              style={{ backgroundImage: `url(${heroImage})` }}
            >
              <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" />
            </div>
          ) : (
            <div className="absolute inset-0 bg-zinc-200 flex items-center justify-center">
              <ImageIcon className="w-16 h-16 text-zinc-400" />
            </div>
          )}

          {/* Centered Floating Info Card - Now fully within the container */}
          <div className="relative bg-white w-full max-w-md rounded-[2rem] shadow-2xl px-6 py-6 md:px-8 flex flex-col gap-3.5 border border-white/20">
            {/* Middle part: Name and Address */}
            <div className="flex flex-col gap-1 text-center items-center">
              <h1 className="text-lg md:text-[1.85rem] font-bold text-[#1a1a1a] font-montserrat tracking-tight leading-tight">
                {selectedBranch.name}
              </h1>
              <div className="flex items-center justify-center gap-1 text-gray-500 group cursor-pointer" onClick={() => setIsMoreInfoModalOpen(true)}>
                <span className="text-[11px] md:text-xs font-medium leading-relaxed">{selectedBranch.address}</span>
                <ChevronDown size={14} className="text-primary shrink-0" />
              </div>
            </div>

            {/* Bottom part: Status and Switcher */}
            <div className="flex flex-col items-center gap-4">
              {/* Status Badge */}
              <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] md:text-[11px] font-bold transition-colors ${branchStatus.isOpen ? 'bg-primary/10 text-primary' : 'bg-[#fff0f0] text-[#ff5252]'}`}>
                <Clock className="w-3 h-3" />
                {branchStatus.text}
              </div>

              {/* Order Type Switcher (Capsule) */}
              <div className="bg-[#f2f2f2] p-1 rounded-full flex items-center w-fit min-w-[200px]">
                <button
                  onClick={() => orderType !== "pickup" && handleSwitchOrderType()}
                  className={`flex-1 py-1.5 px-6 rounded-full text-[11px] font-bold transition-all duration-300 ${orderType === "pickup"
                    ? "bg-white text-primary shadow-sm"
                    : "text-[#999] hover:text-[#777]"
                    }`}
                >
                  Pickup
                </button>
                <button
                  onClick={() => orderType !== "delivery" && handleSwitchOrderType()}
                  className={`flex-1 py-1.5 px-6 rounded-full text-[11px] font-bold transition-all duration-300 ${orderType === "delivery"
                    ? "bg-white text-primary shadow-sm"
                    : "text-[#999] hover:text-[#777]"
                    }`}
                >
                  Delivery
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <SelectPickupModal
        open={isPickupModalOpen}
        onOpenChange={setIsPickupModalOpen}
        branch={selectedBranch}
      />

      <MoreInfoModal
        isOpen={isMoreInfoModalOpen}
        onClose={() => setIsMoreInfoModalOpen(false)}
        branch={selectedBranch}
      />
    </>
  );
};

export default OrderDetails;
