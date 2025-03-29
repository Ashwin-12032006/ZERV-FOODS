"use client";

import React, { useState, useEffect } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Calendar } from "../ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { IBranch } from "@/interfaces/branch.interface";
import { useSelector, useDispatch } from "react-redux";
import { setSelectedOrder } from "@/store/order/order.slice";
import { ORDER_SAGA_ACTIONS } from "@/store/order/order.sagaActions";

// Add a helper function to create a Date with the given time string on a selected date
const createDateTime = (date, timeStr) => {
  const [hours, minutes] = timeStr.split(":").map(Number);
  const dt = new Date(date);
  dt.setHours(hours, minutes, 0, 0);
  return dt;
};

const formatTimeDisplay = (timeStr) => {
  // Use a fixed base date to format the time string correctly regardless of current date/time.
  return format(new Date(`1970-01-01T${timeStr}:00`), "h:mmaaa");
};

const SelectPickupModal = ({ open, onOpenChange, branch }) => {
  const [date, setDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);
  // New state for buffer time in minutes
  const [bufferTime, setBufferTime] = useState(15);
  const dispatch = useDispatch();
  const orderType = useSelector((state) => state?.order?.orderType);
  const selectedOrder = useSelector((state) => state?.order?.selectedOrder);

  // Check if the modal should be forcibly kept open
  const isMissingDateOrTime =
    !selectedOrder?.date ||
    !selectedOrder?.time?.open ||
    !selectedOrder?.time?.closed;

  const orderTypeDisplay = orderType
    ? orderType.charAt(0).toUpperCase() + orderType.slice(1)
    : "";

  const handleDateChange = (newDate) => {
    setDate(newDate);
    // Reset time selection when date changes
    setSelectedTime("");
    setCalendarOpen(false);
  };

  // Get available hours based on selected date and order type by first merging intervals and then generating slots.
  const getAvailableHours = () => {
    if (!branch?.hours || !date) return [];
    const hoursKey = orderType === "pickup" ? "pickupHours" : "deliveryHours";
    const dayOfWeek = format(date, "EEEE").toLowerCase();
    const now = new Date();
    const isToday =
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate();
    const preparationTime = 5; // minutes

    const daySchedule = branch.hours[hoursKey]?.find(
      (schedule) => schedule.day === dayOfWeek && !schedule.isClosed
    );
    if (!daySchedule) return [];

    // Create intervals from activeHours.
    const intervals = daySchedule.activeHours.map((period) => ({
      start: createDateTime(date, period.open),
      end: createDateTime(date, period.close),
    }));
    intervals.sort((a, b) => a.start - b.start);
    // Merge overlapping intervals.
    let mergedIntervals = [];
    intervals.forEach((interval) => {
      if (mergedIntervals.length === 0) {
        mergedIntervals.push({ ...interval });
      } else {
        let last = mergedIntervals[mergedIntervals.length - 1];
        if (interval.start <= last.end) {
          last.end = new Date(
            Math.max(last.end.getTime(), interval.end.getTime())
          );
        } else {
          mergedIntervals.push({ ...interval });
        }
      }
    });

    let resultSlots = [];
    mergedIntervals.forEach((interval) => {
      // Create slots based solely on opening and closing times.
      let slot = new Date(interval.start.getTime() + bufferTime * 60000);
      while (slot < interval.end) {
        const slotValue = format(slot, "HH:mm");
        resultSlots.push({
          value: `${slotValue}-${slotValue}`,
          label: formatTimeDisplay(slotValue),
          openTime: slotValue,
          closeTime: slotValue,
        });
        slot = new Date(slot.getTime() + bufferTime * 60000);
      }
    });
    // For today, filter out slots before (now + preparationTime).
    if (isToday) {
      const candidateThreshold = new Date(
        now.getTime() + preparationTime * 60000
      );
      resultSlots = resultSlots.filter((slotObj) => {
        // Convert slot time to a Date on the selected day.
        const [hours, minutes] = slotObj.openTime.split(":").map(Number);
        const slotDate = new Date(date);
        slotDate.setHours(hours, minutes, 0, 0);
        return slotDate >= candidateThreshold;
      });
      if (resultSlots.length > 0) {
        resultSlots[0].label = "ASAP";
      }
    }
    return resultSlots;
  };

  // Set first available time slot when component mounts or modal opens
  useEffect(() => {
    if (open) {
      const availableSlots = getAvailableHours();
      if (availableSlots.length > 0 && !selectedTime) {
        setSelectedTime(availableSlots[0].value);
      }
    }
  }, [open, date, orderType, bufferTime]);

  const handleConfirm = () => {
    console.log("selectedTime", selectedTime);
    if (selectedTime) {
      const availableSlots = getAvailableHours();
      const now = new Date();
      const isToday =
        date.getFullYear() === now.getFullYear() &&
        date.getMonth() === now.getMonth() &&
        date.getDate() === now.getDate();
      const isASAP =
        isToday &&
        availableSlots.length > 0 &&
        selectedTime === availableSlots[0].value;
      const openTime = selectedTime.split("-")[0];
      let computedCloseTime = openTime;
      if (!isASAP) {
        const selectedDateTime = createDateTime(date, openTime);
        const afterBuffer = new Date(
          selectedDateTime.getTime() + bufferTime * 60000
        );
        computedCloseTime = format(afterBuffer, "HH:mm");
      }
      const formattedDate = format(date, "yyyy-MM-dd");
      dispatch(
        setSelectedOrder({
          date: formattedDate,
          time: {
            open: openTime,
            closed: computedCloseTime,
          },
        })
      );
      dispatch({
        type: ORDER_SAGA_ACTIONS.APPEND_CART,
        payload: {
          action: "updateOrderType",
          orderType: orderType,
          branchId: branch.branchId,
        },
      });
      onOpenChange(false);
    }
  };

  const displayTime = (() => {
    const availableSlots = getAvailableHours();
    const now = new Date();
    const isToday =
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate();
    const selectedSlot = availableSlots.find(
      (slot) => slot.value === selectedTime
    );
    if (selectedSlot) {
      if (
        isToday &&
        availableSlots.length &&
        selectedSlot.value === availableSlots[0].value
      ) {
        return "ASAP";
      }
      return selectedSlot.label;
    }
    return selectedTime;
  })();

  // Compute availableHours for later JSX usage.
  const availableHours = getAvailableHours();

  const isConfirmDisabled = !date || !selectedTime;

  // Prevent closing if date/time is missing
  const handleOpenChange = (isOpen) => {
    if (isMissingDateOrTime && !isOpen) {
      // Don't allow closing if date/time is missing
      return;
    }
    onOpenChange(isOpen);
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent className="sm:max-w-[600px] max-h-[650px] overflow-y-auto">
        <AlertDialogHeader className="w-fit">
          <AlertDialogTitle className="font-montserrat font-bold text-2xl">
            Select {orderTypeDisplay} Date And Time
          </AlertDialogTitle>
          <AlertDialogDescription className="font-inter text-base">
            Choose your {orderType} location and time.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="flex h-full items-center justify-between gap-2">
          <div className="w-full flex flex-col gap-1 ">
            <div className="font-inter text-base text-zinc-500 ">
              Select Date
            </div>
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger className="w-full" asChild>
                <button
                  className={cn(
                    "flex items-center gap-3 font-inter justify-between text-left font-normal border border-zinc-200 rounded-lg p-2 hover:bg-zinc-200",
                    !date && "text-muted-foreground"
                  )}
                >
                  {date ? (
                    format(date, "PPP")
                  ) : (
                    <span className="font-inter">Pick a date</span>
                  )}
                  <CalendarIcon className=" h-4 w-4" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  classNames={{
                    day_today: `bg-zinc-200`,
                    day_selected:
                      "bg-primary text-neutral-50 hover:bg-primary hover:text-neutral-50 focus:bg-primary focus:text-neutral-50 dark:bg-neutral-50 dark:text-primary dark:hover:bg-neutral-50 dark:hover:text-primary dark:focus:bg-neutral-50 dark:focus:text-primary rounded-full",
                  }}
                  mode="single"
                  fromDate={new Date()}
                  selected={date}
                  onSelect={handleDateChange}
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="w-full flex flex-col gap-1">
            <div className="font-inter text-base text-zinc-500 ">
              Select Time
            </div>
            <Select
              value={selectedTime}
              onValueChange={(value) => setSelectedTime(value)}
            >
              <SelectTrigger className="w-full p-2 font-inter text-base rounded-lg hover:bg-zinc-200">
                <SelectValue placeholder="Pick a time">
                  {displayTime}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="font-inter text-base">
                <SelectGroup>
                  {availableHours.length > 0 ? (
                    availableHours.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem disabled>No Slots Available</SelectItem>
                  )}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex gap-2 mt-2">
          <button
            className="w-1/2 rounded-lg py-2 font-montserrat text-base font-medium border border-zinc-300 text-gray-700 hover:bg-zinc-100"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </button>
          <button
            className={cn(
              "w-1/2 rounded-lg py-2 font-montserrat text-base font-medium",
              !isConfirmDisabled
                ? "bg-primary text-white hover:bg-primary-hover"
                : "bg-zinc-300 text-gray-500 cursor-not-allowed"
            )}
            onClick={handleConfirm}
            disabled={isConfirmDisabled}
          >
            Confirm
          </button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default SelectPickupModal;
