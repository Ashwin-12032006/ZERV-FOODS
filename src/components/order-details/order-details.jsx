import React, { useState, useEffect } from "react";
import { ChevronsUpDown, Info, ImageIcon, RefreshCw } from "lucide-react";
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
      <div className="bg-white flex flex-col gap-6 md:gap-0 md:flex-row justify-between items-center p-4 rounded-lg">
        <div className="flex flex-col gap-4 font-inter w-full md:w-fit">
          <div className="flex-col gap-1">
            <p className="text-sm font-medium text-gray-500">
              Ordering From
            </p>
            <h2 className="font-montserrat text-2xl font-bold text-gray-900">
              {selectedBranch.name}
            </h2>
          </div>
          <div className="text-base">
            <div>{selectedBranch.address}</div>
            <div className="flex items-center gap-1">
              <a
                href={`tel:${selectedBranch.phone}`}
                className="hover:text-primary cursor-pointer hover:underline transition-colors"
              >
                {formatPhoneNumber(selectedBranch.phone)}
              </a>
            </div>
          </div>
          <div className="flex flex-col gap-3 text-base">
            <div className="flex items-center gap-3 flex-wrap">
              <span
                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                  branchStatus.isOpen 
                    ? "bg-green-50 text-green-600" 
                    : "bg-red-50 text-red-600"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${branchStatus.isOpen ? 'bg-green-500' : 'bg-red-500'}`} />
                {branchStatus?.text}
              </span>
              <button
                className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                onClick={() => setIsMoreInfoModalOpen(true)}
              >
                <Info className="w-4 h-4" />
                More Info
              </button>
            </div>
            <div className="flex flex-col gap-2">
              <button
                className="flex items-center text-sm md:text-base gap-2 border-2 border-zinc-200 rounded-lg p-2 w-fit cursor-pointer hover:bg-zinc-100"
                onClick={() => setIsPickupModalOpen(true)}
              >
                <div className="border-r border-zinc-200 pr-2">
                  {orderType === "pickup" ? "Pickup" : "Delivery"}
                </div>
                <div className="flex items-center gap-1">
                  {formatSelectedDateTime()}
                  <ChevronsUpDown className="w-4 h-4" />
                </div>
              </button>

              <OrderTypeSwitcher branchId={selectedBranch.branchId} />
            </div>
          </div>
        </div>

        {heroImage ? (
          <div
            className="aspect-video w-full md:w-[658px] h-auto rounded-lg overflow-hidden bg-cover bg-center"
            style={{ backgroundImage: `url(${heroImage})` }}
          />
        ) : (
          <div className="aspect-video w-full md:w-[658px] h-auto rounded-lg overflow-hidden bg-zinc-100 flex items-center justify-center">
            <ImageIcon className="w-12 h-12 text-zinc-400" />
          </div>
        )}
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
