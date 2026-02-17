"use client";

import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { setOrderType } from "@/store/order/order.slice";
import { cn } from "@/lib/utils";

const OrderTypeToggle = () => {
    const dispatch = useDispatch();
    const orderType = useSelector((state: any) => state?.order?.orderType);

    return (
        <div className="flex p-1 bg-zinc-100 rounded-full w-fit border border-zinc-200">
            <button
                onClick={() => dispatch(setOrderType("pickup"))}
                className={cn(
                    "px-3 py-2 rounded-full text-xs font-semibold transition-all duration-200 font-raleway",
                    orderType === "pickup"
                        ? "bg-white text-[#14A842] shadow-sm"
                        : "text-[#959595] hover:text-zinc-700"
                )}
            >
                Pickup
            </button>
            <button
                onClick={() => dispatch(setOrderType("delivery"))}
                className={cn(
                    "px-3 py-1 rounded-full text-xs font-semibold transition-all duration-200 font-raleway",
                    orderType === "delivery"
                        ? "bg-white text-[#14A842] shadow-sm"
                        : "text-zinc-500 hover:text-zinc-700"
                )}
            >
                Delivery
            </button>
        </div>
    );
};

export default OrderTypeToggle;
