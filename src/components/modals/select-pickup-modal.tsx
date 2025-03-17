"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { format, parse, addMinutes, isAfter, isToday } from "date-fns";
import { cn } from "@/lib/utils";
import { IBranch } from "@/interfaces/branch.interface";

interface SelectPickupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  branch: IBranch;
  onConfirm: (selectedDate: Date, selectedTime: string) => void;
}

const SelectPickupModal: React.FC<SelectPickupModalProps> = ({
  open,
  onOpenChange,
  branch,
  onConfirm,
}) => {
  const [date, setDate] = React.useState<Date>(new Date());
  const [pickupTimes, setPickupTimes] = React.useState<string[]>([]);
  const [selectedTime, setSelectedTime] = React.useState<string>("");

  useEffect(() => {
    if (branch && date) {
      const dayName = format(date, "eeee").toLowerCase();
      const daySchedule = branch.hours.pickupHours.find(
        (schedule) =>
          schedule.day.toLowerCase() === dayName && !schedule.isClosed
      );

      if (daySchedule) {
        const times: string[] = [];
        daySchedule.activeHours.forEach(({ open, close }) => {
          if (open && close) {
            let currentTime = parse(open, "HH:mm", new Date());
            const endTime = parse(close, "HH:mm", new Date());

            while (currentTime < endTime) {
              if (!isToday(date) || isAfter(currentTime, new Date())) {
                times.push(format(currentTime, "hh:mm a"));
              }
              currentTime = addMinutes(currentTime, 15);
            }
          }
        });
        setPickupTimes(times);

        // Default to the next available time
        if (times.length > 0) {
          setSelectedTime(times[0]);
        }
      } else {
        setPickupTimes([]);
        setSelectedTime("");
      }
    }
  }, [branch, date]);

  const handleConfirm = () => {
    if (selectedTime) {
      onConfirm(date, selectedTime);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[650px] overflow-y-auto">
        <DialogHeader className="w-fit">
          <DialogTitle className="font-montserrat font-bold text-2xl">
            Select Pickup Location
          </DialogTitle>
          <DialogDescription className="font-inter text-base">
            Choose your pickup location and time.
          </DialogDescription>
        </DialogHeader>
        <div className="flex h-full items-center justify-between gap-2">
          <div className="w-full flex flex-col gap-1 ">
            <div className="font-inter text-base text-zinc-500 ">
              Select Date
            </div>
            <Popover>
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
                  onSelect={setDate}
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="w-full flex flex-col gap-1">
            <div className="font-inter text-base text-zinc-500 ">
              Select Time
            </div>
            {pickupTimes.length > 0 ? (
              <Select
                value={selectedTime}
                onValueChange={(value) => setSelectedTime(value)}
              >
                <SelectTrigger className="w-full p-2 font-inter text-base rounded-lg hover:bg-zinc-200">
                  <SelectValue placeholder="Pick a time" />
                </SelectTrigger>
                <SelectContent className="font-inter text-base">
                  <SelectGroup>
                    {pickupTimes.map((time, index) => (
                      <SelectItem key={index} value={time}>
                        {time}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            ) : (
              <div className="text-sm text-zinc-500">No available times</div>
            )}
          </div>
        </div>
        <button
          className="w-full rounded-lg py-2 bg-primary text-white font-montserrat hover:bg-primary-hover text-base font-medium"
          onClick={handleConfirm}
        >
          Confirm
        </button>
      </DialogContent>
    </Dialog>
  );
};

export default SelectPickupModal;
