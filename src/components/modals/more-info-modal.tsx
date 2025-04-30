"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { IBranch, IDaySchedule } from "@/interfaces/branch.interface";
import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api";
import { X } from "lucide-react";

import React, { useState, useEffect } from "react";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";

// Global utility function for formatting US phone numbers
export const formatPhoneNumber = (phoneNumber: string) => {
  if (!phoneNumber) return phoneNumber;
  
  // Check if number starts with a plus sign
  const hasPlus = phoneNumber.startsWith('+');
  
  // Remove all non-digit characters
  const digits = phoneNumber.replace(/\D/g, '');
  
  // Format US phone number
  if (digits.length === 10) {
    // Standard US format (XXX) XXX-XXXX
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  } else if (digits.length === 11 && digits[0] === '1') {
    // US number with country code: +1 (XXX) XXX-XXXX (keeping the plus if it was there)
    return `${hasPlus ? '+' : ''}1 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
  }
  
  // For other international numbers, restore the plus if it was there
  if (hasPlus && digits.length > 0) {
    return `+${digits}`;
  }
  
  // Return original if not in expected US format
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
      time: formatHours(schedule),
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className="max-w-[605px] max-h-[80%] overflow-y-auto pt-0 px-0 [&>button[aria-label='Close']]:hidden"
        style={{ 
          msOverflowStyle: 'none', /* IE and Edge */
          scrollbarWidth: 'none',  /* Firefox */
        }}
        css={{
          "&::-webkit-scrollbar": {
            display: "none", /* Chrome, Safari and Opera */
          }
        }}
      >
        <DialogHeader className="px-4 sticky top-0 bg-white z-10 pt-6 pb-4 border-b flex items-center justify-between flex-row">
          <DialogTitle className="font-montserrat font-semibold text-2xl">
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

        <div className="px-5 pb-5">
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

          <div className="mt-3">
            <div className="text-sm md:text-lg flex space-x-4 pb-2 font-montserrat">
              <button
                className={`font-semibold pb-1 ${
                  activeTab === "store"
                    ? "border-b-2 border-zinc-800 text-zinc-800"
                    : "text-gray-500 border-b-2 border-transparent"
                }`}
                onClick={() => setActiveTab("store")}
              >
                Store Hours
              </button>
              <button
                className={`font-semibold pb-1 ${
                  activeTab === "pickup"
                    ? "border-b-2 border-zinc-800 text-zinc-800"
                    : "text-gray-500 border-b-2 border-transparent"
                }`}
                onClick={() => setActiveTab("pickup")}
              >
                Pickup Hours
              </button>
              <button
                className={`font-semibold pb-1 ${
                  activeTab === "delivery"
                    ? "border-b-2 border-zinc-800 text-zinc-800"
                    : "text-gray-500 border-b-2 border-transparent"
                }`}
                onClick={() => setActiveTab("delivery")}
              >
                Delivery Hours
              </button>
            </div>

            <div className="mt-2 space-y-2 font-inter">
              {(activeTab === "store"
                ? storeHours
                : activeTab === "pickup"
                ? pickupHours
                : deliveryHours
              ).map((schedule, index) => (
                <div
                  key={index}
                  className={`flex flex-col text-sm md:text-lg text-gray-700 ${
                    schedule.isToday ? "font-medium text-gray-900" : ""
                  }`}
                >
                  <div
                    className={`flex justify-between cursor-pointer text-gray-700 ${
                      schedule.isToday ? "font-medium text-gray-900" : ""
                    }`}
                    onClick={() => toggleDay(schedule.day)}
                  >
                    <span>{schedule.isToday ? "Today" : schedule.day}</span>
                    <span>
                      {schedule.time === "Closed" ? (
                        <span className="text-red-500 font-medium">Closed</span>
                      ) : (
                        <FaChevronDown 
                          className={`transition-transform text-zinc-600 duration-300 ease-in-out ${
                            expandedDay === schedule.day ? "rotate-180" : ""
                          }`}
                        />
                      )}
                    </span>
                  </div>
                  {expandedDay === schedule.day &&
                    schedule.time !== "Closed" && (
                      <div className="flex flex-col items-end pl-4">
                        {schedule.time.split(", ").map((timeRange, idx) => (
                          <div key={idx}>{timeRange}</div>
                        ))}
                      </div>
                    )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MoreInfoModal;
