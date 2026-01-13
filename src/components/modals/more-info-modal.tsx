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
  SheetClose,
} from "@/components/ui/sheet";

import { IBranch, IDaySchedule } from "@/interfaces/branch.interface";
import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api";
import { X } from "lucide-react";

import React, { useState, useEffect } from "react";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";

// Global utility function for formatting Indian mobile numbers
export const formatPhoneNumber = (phoneNumber: string) => {
  if (!phoneNumber) return phoneNumber;

  const trimmed = phoneNumber.trim();

  // Remove all non-digit characters
  const digits = trimmed.replace(/\D/g, "");

  if (!digits) return phoneNumber;

  const formatLocalIndian = (local: string) => {
    if (local.length !== 10) return null;
    // Indian mobile numbers: group as 'XXXXX XXXXX'
    return `${local.slice(0, 5)} ${local.slice(5)}`;
  };

  // Case 1: +91XXXXXXXXXX or 91XXXXXXXXXX (with or without plus / separators)
  if (digits.length === 12 && digits.startsWith("91")) {
    const local = digits.slice(2); // last 10 digits
    const formattedLocal = formatLocalIndian(local);
    if (formattedLocal) {
      return `+91 ${formattedLocal}`;
    }
  }

  // Case 2: 0XXXXXXXXXX (leading 0 before 10‑digit mobile)
  if (digits.length === 11 && digits.startsWith("0")) {
    const local = digits.slice(1);
    const formattedLocal = formatLocalIndian(local);
    if (formattedLocal) {
      return `+91 ${formattedLocal}`;
    }
  }

  // Case 3: plain 10‑digit Indian mobile
  if (digits.length === 10) {
    const formattedLocal = formatLocalIndian(digits);
    if (formattedLocal) {
      return `+91 ${formattedLocal}`;
    }
  }

  // Fallback: numbers that contain an Indian mobile – take last 10 as local part
  if (digits.length > 10) {
    const local = digits.slice(-10);
    const formattedLocal = formatLocalIndian(local);
    if (formattedLocal) {
      return `+91 ${formattedLocal}`;
    }
  }

  // Return original if not in an expected Indian format
  return phoneNumber;
};

interface MoreInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  branch: IBranch | null;
}

const MoreInfoModal: React.FC<MoreInfoModalProps> = ({
  isOpen,
  onClose,
  branch,
}) => {
  const [activeTab, setActiveTab] = useState<"store" | "pickup" | "delivery">(
    "store"
  );
  const [expandedDay, setExpandedDay] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  // Detect screen size for mobile
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const formatHours = (schedule: IDaySchedule) => {
    if (schedule.isClosed) return "Closed";

    const formattedHours = schedule.activeHours
      .map((hour) => {
        return `${formatTime(hour.open)} - ${formatTime(hour.close)}`;
      })
      .join(", ");

    return formattedHours;
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? "PM" : "AM";
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  };

  const getCurrentDay = (): string => {
    const days = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ];
    const dayIndex = new Date().getDay();
    return days[dayIndex];
  };

  const currentDay = getCurrentDay();

  useEffect(() => {
    setExpandedDay(currentDay.charAt(0).toUpperCase() + currentDay.slice(1));
  }, [currentDay]);

  const getDaySchedules = (hoursArray: IDaySchedule[] | undefined) => {
    if (!hoursArray) return [];

    const sortedSchedules = [...hoursArray].sort((a, b) => {
      const dayOrder = [
        "sunday",
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
      ];
      const currentDayIndex = dayOrder.indexOf(currentDay);
      const aIndex = dayOrder.indexOf(a.day.toLowerCase());
      const bIndex = dayOrder.indexOf(b.day.toLowerCase());

      return (
        ((aIndex - currentDayIndex + 7) % 7) -
        ((bIndex - currentDayIndex + 7) % 7)
      );
    });

    return sortedSchedules.map((schedule) => ({
      day: schedule.day.charAt(0).toUpperCase() + schedule.day.slice(1),
      time: formatHours({
        ...schedule,
        activeHours: schedule.activeHours || []
      } as IDaySchedule),
      isToday: schedule.day.toLowerCase() === currentDay,
    }));
  };

  const pickupHours = branch ? getDaySchedules(branch.hours.pickupHours) : [];
  const deliveryHours = branch
    ? getDaySchedules(branch.hours.deliveryHours)
    : [];
  const storeHours = branch ? getDaySchedules(branch.hours.storeHours) : [];

  const mapContainerStyle = {
    width: "100%",
    height: "200px",
    borderRadius: "10px",
  };

  const toggleDay = (day: string) => {
    // Don't allow collapsing Today
    const todayFormatted = currentDay.charAt(0).toUpperCase() + currentDay.slice(1);
    if (day === todayFormatted && expandedDay === day) {
      return; // Keep Today expanded
    }
    setExpandedDay(expandedDay === day ? null : day);
  };

  const handleGetDirections = () => {
    if (branch) {
      const destination = encodeURIComponent(branch.address);
      const url = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  if (!branch) return null;

  // Shared content for both mobile and desktop
  const modalContent = (
    <div className="px-5 pb-5">
      {branch.location &&
        branch.location.coordinates &&
        branch.location.coordinates.length >= 2 ? (
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          center={{
            lat: branch.location.coordinates[1],
            lng: branch.location.coordinates[0],
          }}
          zoom={15}
          options={{
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: true,
            zoomControl: false,
            scaleControl: false,
            rotateControl: false,
            panControl: false,
            keyboardShortcuts: false,
            controlSize: 0,
            cameraControl: false,
          }}
        >
          <Marker
            position={{
              lat: branch.location.coordinates[1],
              lng: branch.location.coordinates[0],
            }}
            title={branch.name}
          />
        </GoogleMap>
      ) : (
        <div
          style={{ ...mapContainerStyle, backgroundColor: "#f0f0f0" }}
          className="flex items-center justify-center text-gray-500"
        >
          Location map unavailable
        </div>
      )}

      <div className="font-inter mt-3">
        <div className="font-montserrat font-semibold text-lg md:text-xl">
          {branch.name}
        </div>
        <div className="font-inter text-sm md:text-base font-normal">{branch.address}</div>
        <div className="flex items-center space-x-2 text-black-900">
          <p>
            <a
              href={`tel:${branch.phone}`}
              className="hover:text-primary text-sm md:text-base cursor-pointer hover:underline transition-colors"
            >
              {formatPhoneNumber(branch.phone)}
            </a>
          </p>
        </div>
      </div>

      <button
        onClick={handleGetDirections}
        className="w-full mt-3 h-fit bg-primary hover:bg-primary-hover font-montserrat font-medium text-base md:text-lg text-white py-2 rounded-md"
      >
        Get Directions
      </button>

      {/* Hours Section */}
      <div className="mt-5">
        {/* Tab Pills */}
        <div className="flex gap-2 pb-4 overflow-x-auto hide-scrollbar">
          <button
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${activeTab === "store"
              ? "bg-gray-900 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            onClick={() => setActiveTab("store")}
          >
            Store Hours
          </button>
          <button
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${activeTab === "pickup"
              ? "bg-gray-900 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            onClick={() => setActiveTab("pickup")}
          >
            Pickup Hours
          </button>
          <button
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${activeTab === "delivery"
              ? "bg-gray-900 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            onClick={() => setActiveTab("delivery")}
          >
            Delivery Hours
          </button>
        </div>

        {/* Hours List */}
        <div className="space-y-1 font-inter">
          {(activeTab === "store"
            ? storeHours
            : activeTab === "pickup"
              ? pickupHours
              : deliveryHours
          ).map((schedule, index) => (
            <div
              key={index}
              className={`rounded-lg transition-colors ${schedule.isToday
                ? "bg-gray-50 border border-gray-200"
                : "hover:bg-gray-50"
                }`}
            >
              <div
                className={`flex justify-between items-center p-3 cursor-pointer ${schedule.time !== "Closed" ? "" : "cursor-default"
                  }`}
                onClick={() => schedule.time !== "Closed" && toggleDay(schedule.day)}
              >
                <div className="flex items-center gap-2">
                  {schedule.isToday && (
                    <span className="w-2 h-2 rounded-full bg-gray-900" />
                  )}
                  <span className={`text-sm ${schedule.isToday ? "font-semibold text-gray-900" : "text-gray-700"}`}>
                    {schedule.isToday ? "Today" : schedule.day}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {schedule.time === "Closed" ? (
                    <span className="text-sm font-medium text-red-500">Closed</span>
                  ) : (
                    <>
                      <span className={`text-sm ${schedule.isToday ? "text-gray-900 font-medium" : "text-gray-500"}`}>
                        {(expandedDay === schedule.day || schedule.isToday) ? "" : schedule.time.split(", ")[0]}
                        {schedule.time.split(", ").length > 1 && expandedDay !== schedule.day && !schedule.isToday && (
                          <span className="text-gray-400 ml-1">+{schedule.time.split(", ").length - 1}</span>
                        )}
                      </span>
                      {!schedule.isToday && (
                        <FaChevronDown
                          className={`w-3 h-3 transition-transform text-gray-400 duration-200 ${expandedDay === schedule.day ? "rotate-180" : ""
                            }`}
                        />
                      )}
                    </>
                  )}
                </div>
              </div>
              {(expandedDay === schedule.day || schedule.isToday) && schedule.time !== "Closed" && (
                <div className="px-3 pb-3 pt-0">
                  <div className="flex flex-col gap-1 pl-4 border-l-2 border-gray-300">
                    {schedule.time.split(", ").map((timeRange, idx) => (
                      <span key={idx} className="text-sm text-gray-600">
                        {timeRange}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Mobile: Sheet sliding up from bottom
  if (isMobile) {
    return (
      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetContent
          side="bottom"
          className="h-[95dvh] rounded-t-3xl flex flex-col p-0 overflow-hidden [&>button]:hidden"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>More Info</SheetTitle>
          </SheetHeader>

          {/* Close button */}
          <div className="absolute top-4 right-4 z-10">
            <SheetClose className="bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center w-9 h-9 shadow-md hover:bg-white transition-colors duration-200">
              <X className="h-5 w-5 text-gray-700" />
            </SheetClose>
          </div>

          {/* Header */}
          <div className="px-5 pt-6 pb-4 border-b">
            <h2 className="font-montserrat font-bold text-xl">
              More Info
            </h2>
          </div>

          {/* Scrollable content */}
          <div
            className="flex-1 overflow-y-auto"
            style={{ scrollbarWidth: "none" }}
          >
            {modalContent}
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  // Desktop: Dialog
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="max-w-[605px] max-h-[80vh] overflow-y-auto pt-0 px-0 [&>button]:hidden"
        style={{ scrollbarWidth: 'none' }}
      >
        <DialogHeader className="px-4 sticky top-0 bg-white z-10 pt-6 pb-4 border-b flex items-center justify-between flex-row">
          <DialogTitle className="font-montserrat font-bold text-xl">
            More Info
          </DialogTitle>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-black transition-colors p-1"
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>
        </DialogHeader>
        {modalContent}
      </DialogContent>
    </Dialog>
  );
};

export default MoreInfoModal;
