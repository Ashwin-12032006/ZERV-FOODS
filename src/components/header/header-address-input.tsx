"use client";

import React, { useState } from "react";
import { MapPin, ChevronDown } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import LocationSearchModal from "../modals/location-search-modal";
import { updateCustomerInfo } from "@/store/system/system.slice";

const HeaderAddressInput = () => {
    const dispatch = useDispatch();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const customerInfo = useSelector((state: any) => state?.system?.customerInfo);
    const userLocation = useSelector((state: any) => state?.system?.customerInfo?.location);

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
            <button
                onClick={() => setIsModalOpen(true)}
                className="hidden md:flex items-center gap-2 bg-zinc-50 border border-zinc-200 rounded-full px-3 py-1.5 hover:bg-zinc-100 transition-colors w-[300px]"
            >
                <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                <span className="text-xs text-[#959595] truncate font-medium flex-1 text-left">
                    {formattedAddress}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-400 shrink-0 ml-auto" />
            </button>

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
