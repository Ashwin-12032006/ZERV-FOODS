"use client";

import React from "react";
import { IBranch } from "@/interfaces/branch.interface";
import MapWrapper from "@/components/map-wrapper";
import { Clock, Phone, MapPin, ChevronDown } from "lucide-react";
import { format } from "date-fns";

interface AboutUsProps {
    branch: IBranch;
}

const AboutUs: React.FC<AboutUsProps> = ({ branch }) => {
    if (!branch) return null;

    const currentDay = format(new Date(), "EEEE"); // e.g., "Monday"

    // Helper to format hours
    const startCase = (str: string) => str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

    const getTodayHours = (hoursArray: any[]) => {
        const todaySchedule = hoursArray?.find(h => h.day.toLowerCase() === currentDay.toLowerCase());
        if (!todaySchedule || todaySchedule.isClosed) return "Closed";

        // Check for activeHours array first (from IDaySchedule)
        if (todaySchedule.activeHours && todaySchedule.activeHours.length > 0) {
            const { open, close } = todaySchedule.activeHours[0];
            // Simple formatting assuming HH:mm string or similar. 
            // If standard format is needed, we would parse. 
            // Assuming backend sends "10:00 AM" or similar format is rendered directly
            return `${open} - ${close}`;
        }

        // Fallback to direct open/close (from IHours)
        if (todaySchedule.open && todaySchedule.close) {
            return `${todaySchedule.open} - ${todaySchedule.close}`;
        }

        return "Closed";
    };

    const deliveryHours = getTodayHours(branch.hours?.deliveryHours || []);
    const pickupHours = getTodayHours(branch.hours?.pickupHours || []);

    // Coordinates: [longitude, latitude] for GeoJSON
    const lat = branch.location?.coordinates?.[1] || 0;
    const lng = branch.location?.coordinates?.[0] || 0;

    const mapCenter = { lat, lng };
    const markers = [{ position: mapCenter, title: branch.name }];

    return (
        <div className="w-full max-w-full mx-auto px-4 md:px-0 py-8">
            <div className="flex flex-col md:flex-row gap-8 items-start">
                {/* Left: Info */}
                <div className="md:w-1/3 flex flex-col gap-6">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">{branch.name}</h2>
                        <div className="text-gray-500 text-sm mb-4 flex items-start gap-2">
                            <span>{branch.address}</span>
                            <ChevronDown className="w-4 h-4 text-green-600 mt-0.5" />
                        </div>
                        <div className="text-gray-500 text-sm mb-6">
                            {branch.phone}
                        </div>

                        <div>
                            <h3 className="text-sm font-semibold text-gray-500 mb-2">Open Hours</h3>
                            <p className="font-bold text-black mb-2">Today</p>

                            <div className="grid grid-cols-[80px_1fr] gap-y-2 text-sm text-gray-600 mb-4">
                                <span>Delivery :</span>
                                <span>{deliveryHours}</span>

                                <span>Pickup :</span>
                                <span>{pickupHours}</span>
                            </div>

                            <button className="text-green-600 font-semibold text-sm hover:underline">
                                View Full Schedule
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right: Map */}
                <div className="md:w-2/3 w-full h-[300px] md:h-[400px] rounded-3xl overflow-hidden relative shadow-sm border border-zinc-100">
                    {/* Custom Map Wrapper */}
                    <MapWrapper
                        center={mapCenter}
                        zoom={15}
                        markers={markers}
                        mapContainerStyle={{ width: "100%", height: "100%" }}
                    />
                </div>
            </div>
        </div>
    );
};

export default AboutUs;
