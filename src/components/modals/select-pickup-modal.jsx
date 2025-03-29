"use client";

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

import React, { useState, useEffect } from "react";
import { Calendar } from "../ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { IBranch } from "@/interfaces/branch.interface";
import { useSelector, useDispatch } from "react-redux";
import { setSelectedOrder } from "@/store/order/order.slice";
import { ORDER_SAGA_ACTIONS } from "@/store/order/order.sagaActions";

const formatTimeDisplay = (timeStr) => {
  const [hours, minutes] = timeStr.split(":");
  const timeDate = new Date();
  timeDate.setHours(parseInt(hours), parseInt(minutes));
  return format(timeDate, "h:mmaaa");
};

const SelectPickupModal = ({ open, onOpenChange, branch }) => {
  const [date, setDate] = React.useState(new Date());
  const [selectedTime, setSelectedTime] = React.useState("");
  const [calendarOpen, setCalendarOpen] = React.useState(false);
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

  // Get available hours based on selected date and order type
  const getAvailableHours = () => {
    if (!branch?.hours || !date) return [];

    const hoursKey = orderType === "pickup" ? "pickupHours" : "deliveryHours";
    const dayOfWeek = format(date, "EEEE").toLowerCase();
    const now = new Date();
    const isToday = format(date, "yyyy-MM-dd") === format(now, "yyyy-MM-dd");

    const daySchedule = branch.hours[hoursKey]?.find(
      (schedule) => schedule.day === dayOfWeek && !schedule.isClosed
    );

    if (!daySchedule) return [];

    // Get all time slots for this day
    let timeSlots = daySchedule.activeHours.map(({ open, close }) => ({
      value: `${open}-${close}`,
      label: `${formatTimeDisplay(open)} - ${formatTimeDisplay(close)}`,
      openTime: open, // Keep raw values for comparison
      closeTime: close, // Add close time for comparison
    }));

    // Filter out past time slots if the selected date is today
    if (isToday) {
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      const currentTotalMinutes = currentHour * 60 + currentMinute;
      const bufferMinutes = 15; // 15-minute buffer for preparation

      timeSlots = timeSlots.filter((slot) => {
        // Parse closing time
        const [closeHours, closeMinutes] = slot.closeTime
          .split(":")
          .map(Number);
        const closeTotalMinutes = closeHours * 60 + closeMinutes;

        // Keep slot if closing time is in the future (with buffer)
        return closeTotalMinutes > currentTotalMinutes + bufferMinutes;
      });

      // Add ASAP option at the top for today only
      if (timeSlots.length > 0) {
        const currentTime = format(now, "HH:mm");
        timeSlots.unshift({
          value: `${currentTime}-${currentTime}`,
          label: "ASAP",
          openTime: currentTime,
          closeTime: currentTime,
        });
      }
    }

    return timeSlots;
  };

  // Set first available time slot when component mounts or modal opens
  useEffect(() => {
    if (open) {
      const availableSlots = getAvailableHours();
      if (availableSlots.length > 0 && !selectedTime) {
        setSelectedTime(availableSlots[0].value);
      }
    }
  }, [open, date, orderType]);

  const handleConfirm = () => {
    console.log("selectedTime", selectedTime);
    if (selectedTime) {
      const [openTime, closedTime] = selectedTime.split("-");
      const formattedDate = format(date, "yyyy-MM-dd");

      // 1. First, update Redux state with new date/time
      dispatch(
        setSelectedOrder({
          date: formattedDate,
          time: {
            open: openTime,
            closed: closedTime,
          },
        })
      );

      // 2. Use the updateOrderType action since it properly handles date/time in saga
      dispatch({
        type: ORDER_SAGA_ACTIONS.APPEND_CART,
        payload: {
          action: "updateOrderType",
          orderType: orderType, // Need to include current orderType
          branchId: branch.branchId,
          // No need to include date/time here - the saga will get it from Redux state
        },
      });

      onOpenChange(false);
    }
  };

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
                  {selectedTime &&
                    (() => {
                      // If it's the ASAP option (open and close times are the same)
                      const [open, close] = selectedTime.split("-");
                      if (open === close) {
                        return "ASAP";
                      }
                      // Otherwise show the regular time format
                      return `${formatTimeDisplay(open)} - ${formatTimeDisplay(
                        close
                      )}`;
                    })()}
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
