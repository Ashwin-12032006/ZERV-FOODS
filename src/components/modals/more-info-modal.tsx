"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import React, { useState } from "react";
import { Phone } from "lucide-react";

interface MoreInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const MoreInfoModal: React.FC<MoreInfoModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<"pickup" | "delivery">("pickup");

  const pickupHours = [
    { day: "Sunday", time: "11:00 AM - 9:30 PM" },
    { day: "Monday", time: "11:00 AM - 9:30 PM" },
    { day: "Tuesday", time: "11:00 AM - 9:30 PM" },
    { day: "Wednesday", time: "11:00 AM - 9:30 PM" },
    { day: "Thursday", time: "11:00 AM - 10:00 PM" },
    { day: "Today", time: "11:00 AM - 10:00 PM" },
    { day: "Saturday", time: "11:00 AM - 10:00 PM" },
  ];

  const deliveryHours = [
    { day: "Sunday", time: "12:00 PM - 9:00 PM" },
    { day: "Monday", time: "12:00 PM - 9:00 PM" },
    { day: "Tuesday", time: "12:00 PM - 9:00 PM" },
    { day: "Wednesday", time: "12:00 PM - 9:00 PM" },
    { day: "Thursday", time: "12:00 PM - 9:30 PM" },
    { day: "Today", time: "12:00 PM - 9:30 PM" },
    { day: "Saturday", time: "12:00 PM - 10:00 PM" },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[745px] max-h-[800px] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-montserrat font-semibold text-3xl">
            More Info
          </DialogTitle>
        </DialogHeader>

        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d42407.81655406818!2d-86.77766844889118!3d36.15065208874243!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8864688664480277%3A0x91ffc7cb5291f1c6!2sShelby%20Park!5e1!3m2!1sen!2sus!4v1738772204785!5m2!1sen!2sus"
          width="100%"
          height="200"
          style={{ border: 0, borderRadius: 10 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />

        <div className=" space-y-[12px]">
          <h4 className="font-montserrat font-semibold text-[20px] leading-[24.38px] underline decoration-2">
            The Taste of Italy - US Downtown
          </h4>

          <p className="font-inter font-normal text-[16px] leading-[19.36px]">
            123 Main Street, Chicago, IL 60601, United States
          </p>

          <div className="flex items-center space-x-2 text-black-900">
            <Phone className="w-4 h-4" />
            <p className="text-[16px] leading-[19.36px]">+1 (555) 123-4567</p>
          </div>
        </div>

        <button className="w-full h-[50px] bg-[#2A635C] text-xl text-white py-2  rounded-md">
          Get Directions
        </button>
        <div className="w-[692px] border-t-[2px] border-[#D7D7D7]  mx-auto"></div>

        <div className="">
          <div className="flex space-x-4  pb-2">
            <button
              className={`text-xl font-semibold pb-1 ${
                activeTab === "pickup"
                  ? "border-b-2 border-gray-800  text-gray-900"
                  : "text-gray-500"
              }`}
              onClick={() => setActiveTab("pickup")}
            >
              Pickup Hours
            </button>
            <button
              className={`text-xl font-semibold pb-1 ${
                activeTab === "delivery"
                  ? "border-b-2 border-gray-800 text-gray-900"
                  : "text-gray-500"
              }`}
              onClick={() => setActiveTab("delivery")}
            >
              Delivery Hours
            </button>
          </div>

          <div className="mt-2 space-y-1">
            {(activeTab === "pickup" ? pickupHours : deliveryHours).map(
              (schedule, index) => (
                <div
                  key={index}
                  className={`flex justify-between text-lg text-gray-700 ${
                    schedule.day === "Today"
                      ? "font-bold text-xl text-gray-900"
                      : ""
                  }`}
                >
                  <span>{schedule.day}</span>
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
