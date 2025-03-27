"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { StatusLabels } from "@/constants/order.constants";

export enum OrderStatus {
  PLACED = 'placed',
  ACCEPTED = 'accepted',
  PREPARING = 'preparing',
  READY_FOR_PICKUP = 'ready for pickup',
  RIDER_ASSIGNED = 'riderAssigned',
  ORDER_COMPLETED = 'order completed',
}

interface OrderStatusBarProps {
  currentStatus: string;
}

const statusOrder = [
  OrderStatus.PLACED,
  OrderStatus.ACCEPTED,
  OrderStatus.PREPARING,
  OrderStatus.READY_FOR_PICKUP,
  OrderStatus.RIDER_ASSIGNED,
  OrderStatus.ORDER_COMPLETED,
];

const OrderStatusBar: React.FC<OrderStatusBarProps> = ({ currentStatus }) => {
  const currentIndex = statusOrder.indexOf(currentStatus as OrderStatus);

  const getProgressValue = (status: OrderStatus) => {
    const statusMap = {
      [OrderStatus.PLACED]: 10,
      [OrderStatus.ACCEPTED]: 40,
      [OrderStatus.PREPARING]: 60,
      [OrderStatus.READY_FOR_PICKUP]: 80,
      [OrderStatus.RIDER_ASSIGNED]: 90,
      [OrderStatus.ORDER_COMPLETED]: 100,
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
          animate={{ width: `${getProgressValue(currentStatus as OrderStatus)}%` }}
          transition={{ duration: 2, ease: "easeInOut" }}
        />
      </div>
      <div className="flex justify-between font-inter text-xs md:text-base">
        {statusOrder.map((status, index) => (
          <div
            key={status}
            className={cn(
              currentStatus === status
                ? "text-primary animate-pulse font-medium"
                : ""
            )}
          >
            {StatusLabels[status]?.text}
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderStatusBar;
