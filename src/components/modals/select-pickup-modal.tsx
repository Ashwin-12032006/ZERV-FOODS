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
import { mapTimezone, getSafeTimezone } from "@/lib/timezone-utils";

// Helper: create a moment object in the given timezone with the given date and time string
const createDateTime = (date, timeStr, timezone) => {
  const [hours, minutes] = timeStr.split(":").map(Number);
  // Use moment.tz to create a moment in the branch's timezone
  return moment.tz({
    year: date.year(),
    month: date.month(),
    date: date.date(),
    hour: hours,
    minute: minutes,
    second: 0,
    millisecond: 0
  }, mapTimezone(timezone));
};

const formatTimeDisplay = (timeStr) => {
  // Use moment for formatting
  return moment(`1970-01-01T${timeStr}:00`).format("h:mm a");
};

const SelectPickupModal = ({ open, onOpenChange, branch }) => {
  const dispatch = useDispatch();
  const orderType = useSelector((state) => state?.order?.orderType);
  const selectedOrder = useSelector((state) => state?.order?.selectedOrder);
  const timezone = getSafeTimezone(branch?.timezone);

  // Use moment objects for date state
  const [date, setDate] = useState(() => {
    if (selectedOrder?.date) {
      return moment.tz(selectedOrder.date, mapTimezone(timezone));
    }
    return moment.tz(mapTimezone(timezone));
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
      setDate(moment.tz(selectedOrder.date, timezone));
    }
    if (selectedOrder?.time?.open && selectedOrder?.time?.closed) {
      setSelectedTime(`${selectedOrder.time.open}-${selectedOrder.time.closed}`);
    }
  }, [selectedOrder, timezone]);

  const handleDateChange = (newDate) => {
    if (newDate) {
      // Convert to moment in branch's timezone
      setDate(moment.tz(newDate, timezone));
      setSelectedTime("");
    }
    setCalendarOpen(false);
  };

  const getAvailableHours = () => {
    if (!branch?.hours || !date) return [];
    const hoursKey = orderType === "pickup" ? "pickupHours" : "deliveryHours";
    const dayOfWeek = date.format("dddd").toLowerCase();
    const now = moment().tz(mapTimezone(timezone));
    const isToday = date.isSame(now, 'day');
    const preparationTime = branch?.preparationTimeInMins || 5;

    const daySchedule = branch.hours[hoursKey]?.find(
      (schedule) => schedule.day === dayOfWeek && !schedule.isClosed
    );

    if (!daySchedule || !daySchedule.activeHours) return [];

    const intervals = daySchedule.activeHours.map((period) => {
      const start = createDateTime(date, period.open, timezone);
      const end = createDateTime(date, period.close, timezone);
      return { start, end, open: period.open, close: period.close };
    });
    intervals.sort((a, b) => a.start.valueOf() - b.start.valueOf());

    let mergedIntervals = [];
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

    /*
    Scheduling temporarily disabled.
    To restore scheduled time slots, uncomment the block below and
    remove the ASAP-only return that follows.*/

    let resultSlots = [];
    mergedIntervals.forEach((interval) => {
      let slot = interval.start.clone().add(bufferTimeInMins, 'minutes');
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
      const nowTime = moment().tz(mapTimezone(timezone));
      let isWithinAnyInterval = false;
      let currentInterval = null;
      mergedIntervals.forEach((interval) => {
        if (nowTime.isSameOrAfter(interval.start) && nowTime.isBefore(interval.end)) {
          isWithinAnyInterval = true;
          currentInterval = interval;
        }
      });

      // Remove slots before preparation time from now
      const candidateThreshold = nowTime.clone().add(preparationTime, 'minutes');
      resultSlots = resultSlots.filter((slotObj) => {
        const [hours, minutes] = slotObj.openTime.split(":").map(Number);
        const slotDate = nowTime.clone().set({
          hour: hours,
          minute: minutes,
          second: 0,
          millisecond: 0
        });
        return slotDate.isAfter(candidateThreshold);
      });

      if (isWithinAnyInterval) {
        const nowHHmm = nowTime.format("HH:mm");
        resultSlots.unshift({
          value: `${nowHHmm}-${nowHHmm}`,
          label: displayBufferTime
            ? `ASAP - ${displayBufferTime} mins`
            : "ASAP",
          openTime: nowHHmm,
          closeTime: nowHHmm,
          isASAP: true,
        });
      }
    }

    return resultSlots;
  }
  /*

  // ===== ASAP-ONLY MODE START -  DELETE WHEN ENABLING SCHEDULED ORDERS =====
  // If currently open, return only an ASAP slot; otherwise none.
  const nowTime = moment().tz(timezone);
  const isOpenNow = mergedIntervals.some(
    (interval) => nowTime.isSameOrAfter(interval.start) && nowTime.isBefore(interval.end)
  );
  if (!isOpenNow) return [];
  const nowHHmm = nowTime.format("HH:mm");
  return [
    {
      value: `${nowHHmm}-${nowHHmm}`,
      label: displayBufferTime ? `ASAP - ${displayBufferTime} mins` : "ASAP",
      openTime: nowHHmm,
      closeTime: nowHHmm,
      isASAP: true,
    },
  ];
  // ===== ASAP-ONLY MODE END =====
};
*/
  useEffect(() => {
    if (open) {
      const availableSlots = getAvailableHours();

      if (selectedOrder?.time?.open) {
        const matchingSlot = availableSlots.find(
          slot => slot.openTime === selectedOrder.time.open
        );
        if (matchingSlot) {
          setSelectedTime(matchingSlot.value);
          return;
        }
      }

      if (selectedTime) {
        if (!availableSlots.some(slot => slot.value === selectedTime)) {
          if (availableSlots.length > 0) {
            setSelectedTime(availableSlots[0].value);
          } else {
            setSelectedTime("");
          }
        }
      }
      else if (availableSlots.length > 0) {
        setSelectedTime(availableSlots[0].value);
      }
    }
  }, [open, date, orderType, selectedOrder?.time]);

  const handleConfirm = () => {
    if (selectedTime) {
      const availableSlots = getAvailableHours();
      const now = moment().tz(mapTimezone(timezone));
      const isToday = date.isSame(now, 'day');
      let isWithinAnyInterval = false;
      let isASAP = false;
      let nowHHmm = now.format("HH:mm");
      if (isToday && branch?.hours) {
        const hoursKey = orderType === "pickup" ? "pickupHours" : "deliveryHours";
        const dayOfWeek = date.format("dddd").toLowerCase();
        const daySchedule = branch.hours[hoursKey]?.find(
          (schedule) => schedule.day === dayOfWeek && !schedule.isClosed
        );
        if (daySchedule?.activeHours) {
          const nowTime = moment().tz(mapTimezone(timezone));
          daySchedule.activeHours.forEach((period) => {
            const start = createDateTime(date, period.open, timezone);
            const end = createDateTime(date, period.close, timezone);
            if (nowTime.isSameOrAfter(start) && nowTime.isBefore(end)) {
              isWithinAnyInterval = true;
            }
          });
        }
      }
      // Check if selectedTime is ASAP (open/close = now)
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
        // fallback for ASAP as first slot
        isASAP = true;
        nowHHmm = availableSlots[0].openTime;
      }

      let openTime, computedCloseTime;
      if (isASAP) {
        openTime = nowHHmm;
        computedCloseTime = nowHHmm;
      } else {
        openTime = selectedTime.split("-")[0];
        const selectedDateTime = createDateTime(date, openTime, timezone);
        const afterBuffer = selectedDateTime.clone().add(bufferTimeInMins, 'minutes');
        computedCloseTime = afterBuffer.format("HH:mm");
      }
      const formattedDate = date.clone().startOf('day').format("YYYY-MM-DD");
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
    const now = moment().tz(mapTimezone(timezone));
    const isToday = date && timezone ? date.isSame(now, 'day') : false;
    const selectedSlot = availableSlots.find(
      (slot) => slot.value === selectedTime
    );
    if (selectedSlot) {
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
                    date.format("ll")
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
                  fromDate={moment.tz(mapTimezone(timezone)).toDate()}
                  selected={date.toDate()}
                  onSelect={(d) => handleDateChange(moment.tz(d, mapTimezone(timezone)))}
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
