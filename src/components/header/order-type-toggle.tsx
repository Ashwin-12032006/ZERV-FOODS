"use client";

import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setOrderType, setSelectedBranchData } from "@/store/order/order.slice";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";

const OrderTypeToggle = () => {
    const dispatch = useDispatch();
    const pathname = usePathname();
    const rawOrderType = useSelector((state: any) => state?.order?.orderType);
    // console.log("OrderTypeToggle Rendering: rawOrderType =", rawOrderType);

    // Normalize orderType and provide a fallback to ensure something is always active
    const orderType = useMemo(() => {
        if (!rawOrderType) return "pickup";
        // Handle cases where backend might return an object
        if (typeof rawOrderType === 'object') {
            return (rawOrderType as any).value || "pickup";
        }
        return rawOrderType;
    }, [rawOrderType]);

    useEffect(() => {
        dispatch(setOrderType("pickup"));
    }, [dispatch, pathname]);

    const handleTypeChange = (type: "pickup" | "delivery") => {
        dispatch(setOrderType(type));
        dispatch(setSelectedBranchData({ branchId: null, branchName: null }));
    };

    return (
        <div className="bg-zinc-100 p-1 rounded-full flex border border-zinc-200">
            <button
                className={cn(
                    "flex-1 py-1.5 px-3 rounded-full text-sm font-medium transition-all duration-200 font-raleway",
                    orderType === "pickup"
                        ? "bg-white shadow-sm text-[#14A842]"
                        : "text-zinc-600 hover:text-zinc-900"
                )}
                onClick={() => handleTypeChange("pickup")}
            >
                Pickup
            </button>
            <button
                className={cn(
                    "flex-1 py-1.5 px-3 rounded-full text-sm font-medium transition-all duration-200 font-raleway",
                    orderType === "delivery"
                        ? "bg-white shadow-sm text-[#14A842]"
                        : "text-zinc-600 hover:text-zinc-900"
                )}
                onClick={() => handleTypeChange("delivery")}
            >
                Delivery
            </button>
        </div>
    );
};

export default OrderTypeToggle;
