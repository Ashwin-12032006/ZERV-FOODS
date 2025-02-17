"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type OrderStatus = "received" | "preparing" | "readyforpickup" | "pickedup";

interface OrderStatusBarProps {
  currentStatus: OrderStatus;
}

const OrderStatusBar = ({ currentStatus }: OrderStatusBarProps) => {
  const getProgressValue = (status: OrderStatus) => {
    const statusMap = {
      received: 20,
      preparing: 40,
      readyforpickup: 80,
      pickedup: 100,
    };
    return statusMap[status];
  };

  return (
    <div className="space-y-4">
      <div className="font-inter text-sm md:text-base font-semibold">
        Order Status
      </div>
      <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-secondary rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${getProgressValue(currentStatus)}%` }}
          transition={{ duration: 2, ease: "easeInOut" }}
        />
      </div>
      <div className="flex justify-between font-inter text-xs md:text-base">
        <div
          className={cn(
            currentStatus === "received"
              ? "text-primary animate-pulse font-medium"
              : ""
          )}
        >
          Received
        </div>
        <div
          className={cn(
            currentStatus === "preparing"
              ? "text-primary animate-pulse font-medium"
              : ""
          )}
        >
          Preparing
        </div>
        <div
          className={cn(
            currentStatus === "readyforpickup"
              ? "text-primary animate-pulse font-medium"
              : ""
          )}
        >
          Ready for Pickup
        </div>
        <div
          className={cn(
            currentStatus === "pickedup"
              ? "text-primary animate-pulse font-medium"
              : ""
          )}
        >
          Picked Up
        </div>
      </div>
    </div>
  );
};

export default OrderStatusBar;
