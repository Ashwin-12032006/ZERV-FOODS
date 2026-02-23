import React, { useState, useEffect } from "react";
import { ImageIcon, Clock, ChevronDown } from "lucide-react";
import SelectPickupModal from "@/components/modals/select-pickup-modal";
import MoreInfoModal from "@/components/modals/more-info-modal";
import { useSelector, useDispatch } from "react-redux";
import { format, isToday } from "date-fns";
import { useWebsiteConfig } from "@/context/webconfig-context";
import { ORDER_SAGA_ACTIONS } from "@/store/order/order.sagaActions";
import { setOrderType, setSelectedOrder } from "@/store/order/order.slice";
import OrderTypeSwitcher from "@/components/order-type-switcher/order-type-switcher";
import moment from "moment";
import { mapTimezone, getSafeTimezone } from "@/lib/timezone-utils";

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
    const timezone = getSafeTimezone(selectedBranch?.timezone);
    const date = moment(selectedOrder.date).tz(timezone).toDate();

    if (selectedOrder.time.open === selectedOrder.time.closed) {
      const dateDisplay = isToday(date) ? "Today" : format(date, "MMMM do");
      const bufferTimeInMins = orderType === "delivery" ? Number(selectedBranch?.preparationTimeInMins) + 25 : Number(selectedBranch?.preparationTimeInMins) || 15;

      // Only show ASAP if branch is currently open (same logic as ASAP slot)
      const timezone = getSafeTimezone(selectedBranch?.timezone);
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
          const openTime = moment().tz(mapTimezone(timezone)).set({
            hour: openHours,
            minute: openMinutes,
            second: 0,
            millisecond: 0
          });
          const closeTime = moment().tz(mapTimezone(timezone)).set({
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

    const timezone = getSafeTimezone(selectedBranch?.timezone);
    const now = moment().tz(timezone);
    
    // 1. Check if we're open RIGHT NOW
    const currentDayName = days[now.day()];
    const todaySchedule = selectedBranch.hours.storeHours.find(
      (s) => s.day === currentDayName
    );

    if (todaySchedule && !todaySchedule.isClosed && todaySchedule.activeHours) {
      for (const slot of todaySchedule.activeHours) {
        const [oH, oM] = slot.open.split(":").map(Number);
        const [cH, cM] = slot.close.split(":").map(Number);
        
        const openTime = now.clone().set({ hour: oH, minute: oM, second: 0, millisecond: 0 });
        const closeTime = now.clone().set({ hour: cH, minute: cM, second: 0, millisecond: 0 });

        if (now.isBetween(openTime, closeTime, null, '[]')) {
          return {
            isOpen: true,
            text: `Open until ${closeTime.format("h:mm a")}`,
          };
        }
      }
    }

    // 2. Not open now. Find the NEXT available slot in the next 7 days.
    for (let i = 0; i < 7; i++) {
      const checkDay = now.clone().add(i, 'days');
      const dayName = days[checkDay.day()];
      const schedule = selectedBranch.hours.storeHours.find(s => s.day === dayName);

      if (schedule && !schedule.isClosed && schedule.activeHours && schedule.activeHours.length > 0) {
        // Sort slots by time to find the earliest opening
        const sortedSlots = [...schedule.activeHours].sort((a, b) => a.open.localeCompare(b.open));
        
        for (const slot of sortedSlots) {
          const [oH, oM] = slot.open.split(":").map(Number);
          const openTime = checkDay.clone().set({ hour: oH, minute: oM, second: 0, millisecond: 0 });

          // Return the first opening slot that is in the future
          if (openTime.isAfter(now)) {
            const timeFormat = openTime.format("h:mm a");
            const dayPrefix = i === 0 ? "" : i === 1 ? "Tomorrow " : `${checkDay.format("ddd")} `;
            return {
              isOpen: false,
              text: `Closed Open at ${dayPrefix}${timeFormat}`,
            };
          }
        }
      }
    }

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
            orderType: "delivery",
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
          <div className="relative bg-white w-fit rounded-[1.7rem] shadow-2xl px-6 py-6 md:px-8 flex flex-col gap-3.5 border border-white/20">
            {/* Middle part: Name and Address */}
            <div className="flex flex-col gap-1 text-left items-start">
              <h1 className="text-lg md:text-[1.85rem] font-bold text-[#1a1a1a] font-raleway tracking-tight leading-tight">
                {selectedBranch.name}
              </h1>
              <div className="flex items-center justify-start gap-1 text-[#818181] group cursor-pointer" onClick={() => setIsMoreInfoModalOpen(true)}>
                <span className="text-[11px] md:text-lg font-lexend leading-relaxed">{selectedBranch.address}</span>
                <ChevronDown size={14} className="text-primary shrink-0" />
              </div>
            </div>

            {/* Bottom part: Status and Switcher */}
            <div className="flex flex-col items-start gap-4">
              {/* Status Badge */}
              <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[10px] md:text-[11px] font-Inter transition-colors ${branchStatus.isOpen ? 'bg-primary/10 text-primary' : 'bg-[#FFE6E6] text-[#D93838]'}`}>
                <Clock className="w-3 h-3" />
                {branchStatus.text}
              </div>

              {/* Order Type Switcher (Capsule) */}
              <div className="bg-[#F0F0F0] p-1 rounded-full flex items-center w-fit min-w-[200px]">
                <button
                  onClick={() => orderType !== "delivery" && handleSwitchOrderType()}
                  className={`flex-1 py-1.5 px-6 rounded-full text-[11px] font-bold transition-all duration-300 ${orderType === "delivery"
                    ? "bg-white text-primary shadow-sm"
                    : "text-[#999] hover:text-[#777]"
                    }`}
                >
                  Delivery
                </button>
                <button
                  onClick={() => orderType !== "pickup" && handleSwitchOrderType()}
                  className={`flex-1 py-1.5 px-6 rounded-full text-[11px] font-bold transition-all duration-300 ${orderType === "pickup"
                    ? "bg-white text-primary shadow-sm"
                    : "text-[#999] hover:text-[#777]"
                    }`}
                >
                  Pickup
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
