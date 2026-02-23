"use client";

import React, { useState, useEffect } from "react";
import { MapPin, ChevronDown } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import LocationSearchModal from "../modals/location-search-modal";
import { updateCustomerInfo, updateCustomerLocation } from "@/store/system/system.slice";

import { useWebsiteConfig } from "@/context/webconfig-context";

const HeaderAddressInput = () => {
    const dispatch = useDispatch();
    const { config } = useWebsiteConfig();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const hasRequestedLocation = React.useRef(false);
    const customerInfo = useSelector((state: any) => state?.system?.customerInfo);
    const userLocation = useSelector((state: any) => state?.system?.customerInfo?.location);


    useEffect(() => {
        // Attempt to get user location on mount if not already stored
        if (!userLocation && "geolocation" in navigator && !hasRequestedLocation.current) {
            hasRequestedLocation.current = true;
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    dispatch(updateCustomerLocation({ lat: latitude, long: longitude }));
                },
                (error) => {
                    console.warn("HeaderAddressInput: Geolocation failed", error);
                },
                { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
            );
        }
    }, [dispatch, userLocation]);

    const formattedAddress = customerInfo?.address?.streetAddress
        ? `${customerInfo.address.streetAddress}`
        : "Enter your Address to view Nearby Branch";

    const handleLocationConfirm = (locationData: any) => {
        // LocationSearchModal already updates lat/lng in Redux
        if (locationData.addressData) {
            dispatch(updateCustomerInfo({
                address: {
                    streetAddress: locationData.addressData.address,
                    city: locationData.addressData.locality,
                    zipCode: locationData.addressData.pincode
                }
            }));
        }
    };

    return (
        <>
            <div className="relative flex items-center">
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 bg-white border border-zinc-200 rounded-full px-2 py-1.5 lg:px-3 lg:py-2.5 hover:bg-zinc-100 transition-colors w-[160px] sm:w-[200px] lg:w-[300px] pr-12"
                >
                    <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    <span className="text-xs text-[#959595] truncate font-medium flex-1 text-left">
                        {formattedAddress}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-zinc-400 shrink-0 ml-auto" />
                </button>
            </div>

            <LocationSearchModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                userLocation={userLocation}
                locationError={null}
                onLocationConfirm={handleLocationConfirm}
            />
        </>
    );
};

export default HeaderAddressInput;
