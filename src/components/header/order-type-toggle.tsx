"use client";

import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setOrderType, setSelectedBranchData } from "@/store/order/order.slice";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";

type OrderTypeToggleProps = {
    onAfterSelect?: (type: "pickup" | "delivery") => void;
};

const OrderTypeToggle = ({ onAfterSelect }: OrderTypeToggleProps = {}) => {
    const dispatch = useDispatch();
    const pathname = usePathname();
    const rawOrderType = useSelector((state: any) => state?.order?.orderType);

    // Normalize orderType and provide a fallback to ensure something is always active
    const orderType = useMemo(() => {
        if (!rawOrderType) return "delivery";
        // Handle cases where backend might return an object
        if (typeof rawOrderType === 'object') {
            return (rawOrderType as any).value || "delivery";
        }
        return rawOrderType;
    }, [rawOrderType]);

    useEffect(() => {
        dispatch(setOrderType("delivery"));
    }, [dispatch, pathname]);

    const handleTypeChange = (type: "pickup" | "delivery") => {
        dispatch(setOrderType(type));
        dispatch(setSelectedBranchData({ branchId: null, branchName: null }));
        onAfterSelect?.(type);
    };

    return (
        <div className="bg-zinc-100 p-1 md:p-1 rounded-full flex border border-zinc-200 shrink-0">
            <button
                className={cn(
                    "flex-1 py-2 px-4 md:py-1 md:px-2 lg:py-1.5 lg:px-3 rounded-full text-xs md:text-xs lg:text-sm font-medium transition-all duration-200 font-raleway whitespace-nowrap",
                    orderType === "delivery"
                        ? "bg-white shadow-sm text-[#14A842]"
                        : "text-zinc-600 hover:text-zinc-900"
                )}
                onClick={() => handleTypeChange("delivery")}
            >
                Delivery
            </button>
            <button
                className={cn(
                    "flex-1 py-2 px-4 md:py-1 md:px-2 lg:py-1.5 lg:px-3 rounded-full text-xs md:text-xs lg:text-sm font-medium transition-all duration-200 font-raleway whitespace-nowrap",
                    orderType === "pickup"
                        ? "bg-white shadow-sm text-[#14A842]"
                        : "text-zinc-600 hover:text-zinc-900"
                )}
                onClick={() => handleTypeChange("pickup")}
            >
                Pickup
            </button>
        </div>
    );
};

export default OrderTypeToggle;
