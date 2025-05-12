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
import moment from "moment";
import "moment-timezone";

// Add a helper function to create a Date with the given time string on a selected date
const createDateTime = (date, timeStr, timezone) => {
  const [hours, minutes] = timeStr.split(":").map(Number);
  // Create a moment object in the branch's timezone
  const dt = moment.tz(timezone);
  // Set the date and time
  dt.set({
    year: date.getFullYear(),
    month: date.getMonth(),
    date: date.getDate(),
    hour: hours,
    minute: minutes,
    second: 0,
    millisecond: 0
  });
  // Keep the time in the original timezone
  return dt;
};

const formatTimeDisplay = (timeStr) => {
  return format(new Date(`1970-01-01T${timeStr}:00`), "h:mm a");
};

const SelectPickupModal = ({ open, onOpenChange, branch }) => {
  const dispatch = useDispatch();
  const orderType = useSelector((state) => state?.order?.orderType);
  const selectedOrder = useSelector((state) => state?.order?.selectedOrder);
  const timezone = branch?.timezone || 'UTC';
  
  const [date, setDate] = useState(() => {
    if (selectedOrder?.date) {
      return moment(selectedOrder.date).tz(timezone).toDate();
    }
    return moment().tz(timezone).toDate();
  });
  
  const [selectedTime, setSelectedTime] = useState(() => {
    if (selectedOrder?.time?.open && selectedOrder?.time?.closed) {
      return `${selectedOrder.time.open}-${selectedOrder.time.closed}`;
    }
    return "";
  });
  
  const [calendarOpen, setCalendarOpen] = useState(false);

  const bufferTimeInMins = branch?.preparationTimeInMins || 15;
  const displayBufferTime = orderType === "delivery" 
    ? Number(bufferTimeInMins) + 25 
    : Number(bufferTimeInMins);
  
  const isMissingDateOrTime =
    !selectedOrder?.date ||
    !selectedOrder?.time?.open ||
    !selectedOrder?.time?.closed;

  const orderTypeDisplay = orderType
    ? orderType.charAt(0).toUpperCase() + orderType.slice(1)
    : "";

  useEffect(() => {
    if (selectedOrder?.date) {
      setDate(moment(selectedOrder.date, "YYYY-MM-DD").tz(timezone).toDate());
    }
    
    if (selectedOrder?.time?.open && selectedOrder?.time?.closed) {
      setSelectedTime(`${selectedOrder.time.open}-${selectedOrder.time.closed}`);
    }
  }, [selectedOrder, timezone]);

  const handleDateChange = (newDate) => {
    if (newDate) {
      // Convert the selected date to the branch's timezone
      const dateInTimezone = moment(newDate).tz(timezone).toDate();
      setDate(dateInTimezone);
      setSelectedTime("");
    }
    setCalendarOpen(false);
  };

  const getAvailableHours = () => {
    if (!branch?.hours || !date) return [];
    const hoursKey = orderType === "pickup" ? "pickupHours" : "deliveryHours";
    const dayOfWeek = format(date, "EEEE").toLowerCase();
    const now = moment().tz(timezone);
    const isToday = moment(date).tz(timezone).isSame(now, 'day');
    const preparationTime = branch?.preparationTimeInMins || 5;

    const daySchedule = branch.hours[hoursKey]?.find(
      (schedule) => schedule.day === dayOfWeek && !schedule.isClosed
    );

    if (!daySchedule) return [];

    const intervals = daySchedule.activeHours.map((period) => {
      const start = createDateTime(date, period.open, timezone);
      const end = createDateTime(date, period.close, timezone);
      return { start, end, open: period.open, close: period.close };
    });
    intervals.sort((a, b) => a.start - b.start);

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
          last.close = interval.close; // update close time to latest
        } else {
          mergedIntervals.push({ ...interval });
        }
      }
    });

    let resultSlots = [];
    mergedIntervals.forEach((interval) => {
      let slot = moment(interval.start).add(bufferTimeInMins, 'minutes');
      while (slot.isBefore(interval.end)) {
        const slotValue = slot.format("HH:mm");
        resultSlots.push({
          value: `${slotValue}-${slotValue}`,
          label: formatTimeDisplay(slotValue),
          openTime: slotValue,
          closeTime: slotValue,
        });
        slot = slot.add(bufferTimeInMins, 'minutes');
      }
    });

    // --- Only add ASAP if current time is within any open interval ---
    if (isToday) {
      const nowTime = moment().tz(timezone);
      let isWithinAnyInterval = false;
      let isBeforeAllIntervals = false;
      if (mergedIntervals.length > 0) {
        // If now is before the first interval's start, it's before opening
        if (nowTime.isBefore(moment(mergedIntervals[0].start))) {
          isBeforeAllIntervals = true;
        }
        // If now is within any interval, it's open
        mergedIntervals.forEach((interval) => {
          const intervalStart = moment(interval.start);
          const intervalEnd = moment(interval.end);
          if (nowTime.isSameOrAfter(intervalStart) && nowTime.isBefore(intervalEnd)) {
            isWithinAnyInterval = true;
          }
        });
      }

      const candidateThreshold = moment().tz(timezone).add(preparationTime, 'minutes');
      resultSlots = resultSlots.filter((slotObj) => {
        const [hours, minutes] = slotObj.openTime.split(":").map(Number);
        const slotDate = moment(date).tz(timezone).set({
          hour: hours,
          minute: minutes,
          second: 0,
          millisecond: 0
        });
        return slotDate.isAfter(candidateThreshold);
      });

      let closingAsapAdded = false;
      if (isWithinAnyInterval) {
        mergedIntervals.forEach((interval) => {
          const closeMoment = moment(date).tz(timezone).set({
            hour: Number(interval.close.split(":")[0]),
            minute: Number(interval.close.split(":")[1]),
            second: 0,
            millisecond: 0
          });
          const bufferStart = closeMoment.clone().subtract(bufferTimeInMins, "minutes");
          if (
            nowTime.isBefore(closeMoment) &&
            (nowTime.isSameOrAfter(bufferStart) || resultSlots.length === 0)
          ) {
            const closeValue = closeMoment.format("HH:mm");
            if (!resultSlots.some(slot => slot.value === `${closeValue}-${closeValue}`)) {
              resultSlots.unshift({
                value: `${closeValue}-${closeValue}`,
                label: displayBufferTime
                  ? `ASAP - ${displayBufferTime} mins`
                  : "ASAP",
                openTime: closeValue,
                closeTime: closeValue,
                isClosing: true,
              });
              closingAsapAdded = true;
            }
          }
        });

        if (resultSlots.length > 0 && !resultSlots[0].isClosing && !closingAsapAdded) {
          resultSlots[0].label = displayBufferTime
            ? `ASAP - ${displayBufferTime} mins`
            : "ASAP";
        }
      } else {
        // If before all intervals or after closing, never show ASAP
        resultSlots = resultSlots.map((slot) => ({
          ...slot,
          label: formatTimeDisplay(slot.openTime),
          isClosing: false,
        }));
      }
    }

    return resultSlots;
  };

  useEffect(() => {
    if (open) {
      const availableSlots = getAvailableHours();
      
      // If we have a selected order with a time
      if (selectedOrder?.time?.open) {
        // Try to find a matching slot with the same open time
        const matchingSlot = availableSlots.find(
          slot => slot.openTime === selectedOrder.time.open
        );
        
        if (matchingSlot) {
          // If found, set the time using the slot's value format
          setSelectedTime(matchingSlot.value);
          return;
        }
      }
      
      // If no match found or no time in selectedOrder, check current selectedTime
      if (selectedTime) {
        // If currently selected time isn't in available slots, reset to first available
        if (!availableSlots.some(slot => slot.value === selectedTime)) {
          if (availableSlots.length > 0) {
            setSelectedTime(availableSlots[0].value);
          } else {
            setSelectedTime("");
          }
        }
      } 
      // If no time selected at all but slots are available, select first one
      else if (availableSlots.length > 0) {
        setSelectedTime(availableSlots[0].value);
      }
    }
  }, [open, date, orderType, selectedOrder?.time]);

  const handleConfirm = () => {
    if (selectedTime) {
      const availableSlots = getAvailableHours();
      const now = moment().tz(timezone);
      const isToday = moment(date).tz(timezone).isSame(now, 'day');
      const isASAP =
        isToday &&
        availableSlots?.length > 0 &&
        selectedTime === availableSlots[0]?.value;
      const openTime = selectedTime.split("-")[0];
      let computedCloseTime = openTime;
      if (!isASAP) {
        const selectedDateTime = createDateTime(date, openTime, timezone);
        const afterBuffer = moment(selectedDateTime).tz(timezone).add(bufferTimeInMins, 'minutes');
        computedCloseTime = format(afterBuffer.toDate(), "HH:mm");
      }
      const formattedDate = moment(date).startOf('day').format("YYYY-MM-DD");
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
    const timezone = branch?.timezone || 'UTC';
    const now = moment().tz(timezone);
    const isToday = date && timezone ? moment(date).tz(timezone).isSame(now, 'day') : false;
    const selectedSlot = availableSlots.find(
      (slot) => slot.value === selectedTime
    );
    if (selectedSlot) {
      // Only show ASAP if the label is ASAP (which only happens if within interval)
      if (
        isToday &&
        availableSlots.length &&
        selectedSlot.value === availableSlots[0].value &&
        availableSlots[0].label.startsWith("ASAP")
      ) {
        return availableSlots[0].label;
      }
      return selectedSlot.label;
    }
    return selectedTime;
  })();

  const availableHours = getAvailableHours();

  const isConfirmDisabled = !date || !selectedTime;

  const handleOpenChange = (isOpen) => {
    if (isMissingDateOrTime && !isOpen) {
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
        </AlertDialogHeader>
        <div className="flex flex-col md:flex-row h-full items-center justify-between gap-2">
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
                    day_selected:
                      "bg-primary text-white",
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
              <SelectContent className="font-inter text-base max-h-[40vh] overflow-y-auto">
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
            className="w-full rounded-lg py-2 font-montserrat text-base font-medium border border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </button>
          <button
            className={cn(
              "w-full rounded-lg py-2 font-montserrat text-base font-medium",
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
