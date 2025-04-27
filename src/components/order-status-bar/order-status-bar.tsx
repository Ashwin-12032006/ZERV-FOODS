"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { OrderStatus, StatusLabels } from "@/constants/order.constants";

interface OrderStatusBarProps {
  currentStatus: string;
  orderType?: 'pickup' | 'delivery';
  orderDetails: any;
}

const deliveryStatusOrder = [
  OrderStatus.PLACED,
  OrderStatus.ACCEPTED,
  OrderStatus.PREPARING,
  OrderStatus.READY_FOR_PICKUP,
  OrderStatus.RIDER_ASSIGNED,
  OrderStatus.ORDER_COMPLETED,
];

const pickupStatusOrder = [
  OrderStatus.PLACED,
  OrderStatus.ACCEPTED,
  OrderStatus.PREPARING,
  OrderStatus.READY_FOR_PICKUP,
  OrderStatus.ORDER_COMPLETED,
];

const OrderStatusBar: React.FC<OrderStatusBarProps> = ({ currentStatus, orderDetails }) => {
  const orderType = orderDetails?.orderType || 'delivery';
  // Choose the appropriate status order based on orderType
  const statusOrder = orderType === 'pickup' ? pickupStatusOrder : deliveryStatusOrder;

  const getProgressValue = (status: OrderStatus) => {
    if (orderType === 'pickup') {
      const pickupStatusMap = {
        [OrderStatus.PLACED]: 10,
        [OrderStatus.ACCEPTED]: 25,
        [OrderStatus.PREPARING]: 50,
        [OrderStatus.READY_FOR_PICKUP]: 75,
        [OrderStatus.ORDER_COMPLETED]: 100,
      };
      return pickupStatusMap[status] || 0;
    } else {
      const deliveryStatusMap = {
        [OrderStatus.PLACED]: 10,
        [OrderStatus.ACCEPTED]: 20,
        [OrderStatus.PREPARING]: 40,
        [OrderStatus.READY_FOR_PICKUP]: 60,
        [OrderStatus.RIDER_ASSIGNED]: 80,
        [OrderStatus.ORDER_COMPLETED]: 100,
      };
      return deliveryStatusMap[status] || 0;
    }
  };

  const currentStatusIndex = statusOrder.findIndex(
    (status) => status === currentStatus
  );

  return (
    <div className="space-y-4">
      <div className="font-inter text-lg font-semibold">Order Status</div>

      {/* Mobile View (Vertical) */}
      <div className="flex md:hidden">
        <div className="relative flex flex-col gap-8 w-full">
          <div className="absolute left-4 top-2 w-3 h-[calc(100%-16px)] bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className="w-full bg-secondary rounded-full absolute top-0"
              initial={{ height: 0 }}
              animate={{
                height: `${getProgressValue(currentStatus as OrderStatus)}%`,
              }}
              transition={{ duration: 2, ease: "easeInOut" }}
            />
          </div>

          <div className="flex flex-col gap-8 pl-11">
            {statusOrder.map((status, index) => (
              <div
                key={status}
                className={cn(
                  "relative flex items-center text-sm font-montserrat",
                  index <= currentStatusIndex
                    ? "text-primary font-medium "
                    : "",
                  currentStatus === status ? "animate-pulse" : ""
                )}
              >
                {StatusLabels[status]?.text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Desktop View (Horizontal) */}
      <div className="hidden md:block">
        <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-secondary rounded-full"
            initial={{ width: 0 }}
            animate={{
              width: `${getProgressValue(currentStatus as OrderStatus)}%`,
            }}
            transition={{ duration: 2, ease: "easeInOut" }}
          />
        </div>
        <div className="flex justify-between font-montserrat text-xs md:text-base mt-2">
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
    </div>
  );
};

export default OrderStatusBar;
