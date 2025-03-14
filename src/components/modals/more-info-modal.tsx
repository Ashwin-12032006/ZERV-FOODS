"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { IBranch, IDaySchedule } from "@/interfaces/branch.interface";
import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api";
import { Phone } from "lucide-react";
import React, { useState } from "react";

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
  const [activeTab, setActiveTab] = useState<"pickup" | "delivery">("pickup");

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

  const getDaySchedules = (hoursArray: IDaySchedule[] | undefined) => {
    if (!hoursArray) return [];

    return hoursArray.map((schedule) => ({
      day: schedule.day.charAt(0).toUpperCase() + schedule.day.slice(1),
      time: formatHours(schedule),
      isToday: schedule.day.toLowerCase() === currentDay,
    }));
  };

  const pickupHours = branch ? getDaySchedules(branch.hours.pickupHours) : [];
  const deliveryHours = branch
    ? getDaySchedules(branch.hours.deliveryHours)
    : [];

  const mapContainerStyle = {
    width: "100%",
    height: "200px",
    borderRadius: "10px",
  };

  if (!branch) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[745px] max-h-[80%] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-montserrat font-semibold text-2xl">
            More Info
          </DialogTitle>
        </DialogHeader>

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
              zoomControl: true,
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

        <div className="space-y-1 font-inter">
          <div className="font-montserrat font-semibold text-lg underline">
            {branch.name}
          </div>
          <div className="font-inter font-normal">{branch.address}</div>
          <div className="flex items-center space-x-2 text-black-900">
            <Phone className="w-4 h-4" />
            <p>{branch.phone}</p>
          </div>
        </div>

        <button className="w-full h-fit bg-primary hover:bg-primary-hover font-montserrat font-medium text-lg text-white py-2 rounded-md">
          Get Directions
        </button>
        <div className="w-full border-t-2 border-zinc-300 mx-auto"></div>

        <div className="">
          <div className="text-lg flex space-x-4 pb-2 font-montserrat">
            <button
              className={` font-semibold pb-1  ${
                activeTab === "pickup"
                  ? "border-b-2 border-gray-800 text-gray-900"
                  : "text-gray-500 border-b-2 border-transparent"
              }`}
              onClick={() => setActiveTab("pickup")}
            >
              Pickup Hours
            </button>
            <button
              className={` font-semibold pb-1  ${
                activeTab === "delivery"
                  ? "border-b-2 border-gray-800 text-gray-900"
                  : "text-gray-500 border-b-2 border-transparent"
              }`}
              onClick={() => setActiveTab("delivery")}
            >
              Delivery Hours
            </button>
          </div>

          <div className="mt-2 space-y-2 font-inter">
            {(activeTab === "pickup" ? pickupHours : deliveryHours).map(
              (schedule, index) => (
                <div
                  key={index}
                  className={`flex justify-between text-lg text-gray-700 ${
                    schedule.isToday ? "font-medium text-gray-900" : ""
                  }`}
                >
                  <span>{schedule.isToday ? "Today" : schedule.day}</span>
                  <span>{schedule.time}</span>
                </div>
              )
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MoreInfoModal;
