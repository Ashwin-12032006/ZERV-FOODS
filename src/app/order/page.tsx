"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { UserService, OrderDetailsResponse } from "@/services/user.service";
import chickenWrapImage from "@/assets/pngs/chicken-wrap.jpg";
import OrderStatusBar from "@/components/order-status-bar/order-status-bar";
import { Confetti } from "@/components/magicui/confetti";
import { Compass } from "lucide-react";
import { OrderStatus, StatusLabels } from "@/constants/order.constants";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import NoData from "@/components/empty-states/no-data";
import confetti from "canvas-confetti";
import { ORDER_STATUSES_WITH_CONFETTI } from "@/constants/order.constants";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { formatPhoneNumber } from "@/components/modals/more-info-modal";

const shouldShowProgress = (status: string): boolean => {
  const progressStatuses = [
    OrderStatus.PLACED,
    OrderStatus.ACCEPTED,
    OrderStatus.PREPARING,
    OrderStatus.READY_FOR_PICKUP,
    OrderStatus.RIDER_ASSIGNED,
    OrderStatus.ORDER_COMPLETED,
  ];
  return progressStatuses.includes(status as OrderStatus);
};

const Order = () => {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  const {
    data: orderDetails,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["orderDetails", orderId],
    queryFn: async () => {
      if (!orderId) throw new Error("Order ID is required");
      const response = await UserService.getOrderDetails(orderId);
      return response.data;
    },
    enabled: !!orderId,
    refetchInterval: (data: any) => {
      if (data) {
        const terminalStatuses = [
          OrderStatus.ORDER_COMPLETED,
          OrderStatus.REFUNDED,
          OrderStatus.CANCELLED,
        ];

        if (terminalStatuses.includes(data.orderStatus as OrderStatus)) {
          return false;
        }
      }

      return 60000;
    },
  });

  const renderOrderStatus = () => {
    if (!orderDetails) return null;

    if (!shouldShowProgress(orderDetails.orderStatus)) {
      return (
        <section className="flex flex-col justify-center items-center gap-1 font-montserrat bg-white rounded-lg p-4">
          <div className="text-xl md:text-2xl font-semibold text-red-600">
            {StatusLabels[orderDetails.orderStatus as OrderStatus]?.text}{" "}
          </div>
          <div className="text-sm text-gray-600 text-center">
            {StatusLabels[orderDetails.orderStatus as OrderStatus].description}
          </div>
        </section>
      );
    }

    return (
      <section className="bg-white rounded-lg p-6">
        <OrderStatusBar currentStatus={orderDetails?.orderStatus} />
      </section>
    );
  };

  const handleGetDirections = () => {
    if (orderDetails?.branchInfo?.address) {
      const destination = encodeURIComponent(orderDetails.branchInfo.address);
      const url = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  if (isLoading) {
    return (
      <div className="relative max-w-screen-2xl space-y-4 mx-auto py-4 md:py-10 h-[90vh]">
        <div className="flex flex-col gap-2 justify-center items-center h-full font-montserrat">
          <LoadingSpinner size={60} className="text-primary" />
          <div className="text-lg text-zinc-500 font-medium">
            Hold on tight, we're almost there!
          </div>
        </div>
      </div>
    );
  }

  if (error || !orderDetails) {
    return (
      <div className="relative max-w-screen-2xl space-y-4 mx-auto py-4 md:py-10 h-[90vh]">
        <div className="flex flex-col gap-2 justify-center items-center h-full font-montserrat">
          <NoData text="Oh Dear! We couldn't find your order." icon="sparrow" />
        </div>
      </div>
    );
  }

  const orderDate = new Date(orderDetails?.orderDate);
  const formattedDate = orderDate.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  });
  const scalar = 2;
  const money = confetti.shapeFromText({ text: "💸", scalar });

  return (
    <main className="relative max-w-screen-2xl space-y-4 mx-auto py-4 md:py-10">
      {ORDER_STATUSES_WITH_CONFETTI.includes(
        orderDetails?.orderStatus as OrderStatus
      ) && (
        <Confetti
          options={{
            startVelocity: 30,
            spread: 150,
            particleCount: 100,
            shapes:
              orderDetails?.orderStatus === OrderStatus.REFUNDED
                ? [money]
                : undefined,
          }}
          className="pointer-events-none absolute h-[300px] right-0 -top-8 z-10 size-full"
        />
      )}

      <section className="flex flex-col justify-center items-center gap-1 font-inter bg-white rounded-lg p-4">
        <div className="relative font-montserrat text-xl md:text-3xl font-semibold">
          {StatusLabels[orderDetails.orderStatus as OrderStatus]?.text}
          {StatusLabels[orderDetails.orderStatus as OrderStatus]?.emoji}
        </div>
        <div className="text-xs font-inter text-zinc-600 text-center">
          {StatusLabels[orderDetails.orderStatus as OrderStatus]?.description}
        </div>
        <div className="text-sm md:text-base font-medium font-montserrat">
          {formattedDate}
        </div>
      </section>

      {renderOrderStatus()}

      <section className="flex flex-col gap-1 font-inter bg-white rounded-lg p-4">
        <div className="font-medium text-sm md:text-base">
          <span className="capitalize">{orderDetails?.orderType}</span> from{" "}
          {orderDetails?.branchInfo?.name}
        </div>
        <div className="flex text-xs md:text-sm justify-between items-center">
          <div>
            {orderDetails?.branchInfo?.address + ""}{" "}
            <a
              href={`tel:${orderDetails?.branchInfo?.phone}`}
              className="hover:text-primary cursor-pointer hover:underline transition-colors"
            >
              {formatPhoneNumber(orderDetails?.branchInfo?.phone)}
            </a>
          </div>
          <button
            onClick={handleGetDirections}
            className="flex items-center gap-1 underline cursor-pointer bg-transparent border-none text-left"
          >
            <Compass />
            <div>Get Directions</div>
          </button>
        </div>

        <div className="border-t border-gray-200 my-2" />
        {orderDetails?.orderType === "pickup" ? (
          <div className="font-semibold text-sm md:text-base">
            Once you arrive, visit the pickup shelf or cashier to get your order
          </div>
        ) : (
          <div className="font-semibold text-sm md:text-base">
            The delivery person will call you once they are on their way
          </div>
        )}
      </section>

      {orderDetails?.specialInstruction && (
        <section className="flex flex-col gap-2 font-inter bg-white rounded-lg p-4">
          <div className="font-medium text-sm md:text-base">
            Special Instructions
          </div>
          <div className="font-semibold text-sm md:text-base">
            {orderDetails?.specialInstruction}
          </div>
        </section>
      )}

      {orderDetails?.pointsToAdd > 0 && (
        <section className="flex flex-col gap-2 font-inter bg-white rounded-lg p-4">
          <div className="font-medium text-sm md:text-base">Rewards</div>
          <div className="bg-primary-light rounded-lg text-center p-4 flex flex-col justify-between items-center">
            <div className="font-medium text-xs md:text-base">
              <span className="font-semibold text-primary">Awesome 🎉!</span>{" "}
              You've earned {orderDetails?.pointsToAdd} bonus points.
            </div>
          </div>
        </section>
      )}

      <section className="flex flex-col gap-2 font-inter bg-white rounded-lg p-4">
        <div className="font-medium text-sm md:text-base">Order Items</div>
        {orderDetails.items.map((item, index) => (
          <div
            key={index}
            className="flex items-center gap-2 bg-zinc-200 p-2 rounded-lg"
          >
            <div
              className="aspect-sqare flex-shrink-0 min-w-[100px] min-h-[100px] rounded-lg overflow-hidden bg-cover bg-center"
              style={{ backgroundImage: `url(${item.imageUrl})` }}
            />
            <div className="flex flex-col gap-1 font-inter">
              <div className="text-base font-medium line-clamp-1">
                {item?.productName}
              </div>
              <div className="text-base font-medium">${item?.price}</div>
              <div className="line-clamp-2 md:line-clamp-3 text-xs md:text-sm">
                {item.modifierGroups && item.modifierGroups.length > 0
                  ? item.modifierGroups
                      .flatMap((group) =>
                        group.options.map((option) => option.optionName)
                      )
                      .join(", ")
                  : ""}
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-2 text-sm md:text-base font-inter bg-white rounded-lg p-4">
        <div className="font-medium">Order Summary</div>
        <div className="flex justify-between items-center">
          <div>Subtotal</div>
          <div>${(orderDetails?.total || 0).toFixed(2)}</div>
        </div>
        <div className="flex justify-between items-center">
          <div>Taxes</div>
          <div>${(orderDetails?.taxes || 0).toFixed(2)}</div>
        </div>
        <div className="border-t border-gray-200 my-1" />
        <div className="flex justify-between items-center text-lg font-semibold">
          <div>Total</div>
          <div>${(orderDetails?.total || 0).toFixed(2)}</div>
        </div>
      </section>

      <section className="flex flex-col justify-center items-center gap-2 font-inter bg-white rounded-lg p-4">
        <div className="font-medium font-montserrat text-base md:text-xl">
          Need Some Help ?
        </div>
        <div className="text-sm">
          For questions about your placed order, call the{" "}
          {orderDetails?.branchInfo?.name} at{" "}
          <a
            href={`tel:${orderDetails?.branchInfo?.phone}`}
            className="hover:text-primary cursor-pointer hover:underline transition-colors"
          >
            {formatPhoneNumber(orderDetails?.branchInfo?.phone)}
          </a>
        </div>
      </section>
    </main>
  );
};

export default Order;

"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { UserService, OrderDetailsResponse } from "@/services/user.service";
import chickenWrapImage from "@/assets/pngs/chicken-wrap.jpg";
import OrderStatusBar from "@/components/order-status-bar/order-status-bar";
import { Confetti } from "@/components/magicui/confetti";
import { Compass } from "lucide-react";
import { OrderStatus, StatusLabels } from "@/constants/order.constants";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import NoData from "@/components/empty-states/no-data";
import confetti from "canvas-confetti";
import { ORDER_STATUSES_WITH_CONFETTI } from "@/constants/order.constants";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { formatPhoneNumber } from "@/components/modals/more-info-modal";

const shouldShowProgress = (status: string): boolean => {
  const progressStatuses = [
    OrderStatus.PLACED,
    OrderStatus.ACCEPTED,
    OrderStatus.PREPARING,
    OrderStatus.READY_FOR_PICKUP,
    OrderStatus.RIDER_ASSIGNED,
    OrderStatus.ORDER_COMPLETED,
  ];
  return progressStatuses.includes(status as OrderStatus);
};

const Order = () => {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  const {
    data: orderDetails,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["orderDetails", orderId],
    queryFn: async () => {
      if (!orderId) throw new Error("Order ID is required");
      const response = await UserService.getOrderDetails(orderId);
      return response.data;
    },
    enabled: !!orderId,
    refetchInterval: (data: any) => {
      if (data) {
        const terminalStatuses = [
          OrderStatus.ORDER_COMPLETED,
          OrderStatus.REFUNDED,
          OrderStatus.CANCELLED,
        ];

        if (terminalStatuses.includes(data.orderStatus as OrderStatus)) {
          return false;
        }
      }

      return 60000;
    },
  });

  const renderOrderStatus = () => {
    if (!orderDetails) return null;

    if (!shouldShowProgress(orderDetails.orderStatus)) {
      return (
        <section className="flex flex-col justify-center items-center gap-1 font-montserrat bg-white rounded-lg p-4">
          <div className="text-xl md:text-2xl font-semibold text-red-600">
            {StatusLabels[orderDetails.orderStatus as OrderStatus]?.text}{" "}
          </div>
          <div className="text-sm text-gray-600 text-center">
            {StatusLabels[orderDetails.orderStatus as OrderStatus].description}
          </div>
        </section>
      );
    }

    return (
      <section className="bg-white rounded-lg p-6">
        <OrderStatusBar currentStatus={orderDetails?.orderStatus} />
      </section>
    );
  };

  const handleGetDirections = () => {
    if (orderDetails?.branchInfo?.address) {
      const destination = encodeURIComponent(orderDetails.branchInfo.address);
      const url = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  if (isLoading) {
    return (
      <div className="relative max-w-screen-2xl space-y-4 mx-auto py-4 md:py-10 h-[90vh]">
        <div className="flex flex-col gap-2 justify-center items-center h-full font-montserrat">
          <LoadingSpinner size={60} className="text-primary" />
          <div className="text-lg text-zinc-500 font-medium">
            Hold on tight, we're almost there!
          </div>
        </div>
      </div>
    );
  }

  if (error || !orderDetails) {
    return (
      <div className="relative max-w-screen-2xl space-y-4 mx-auto py-4 md:py-10 h-[90vh]">
        <div className="flex flex-col gap-2 justify-center items-center h-full font-montserrat">
          <NoData text="Oh Dear! We couldn't find your order." icon="sparrow" />
        </div>
      </div>
    );
  }

  const orderDate = new Date(orderDetails?.orderDate);
  const formattedDate = orderDate.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  });
  const scalar = 2;
  const money = confetti.shapeFromText({ text: "💸", scalar });

  return (
    <main className="relative max-w-screen-2xl space-y-4 mx-auto py-4 md:py-10">
      {ORDER_STATUSES_WITH_CONFETTI.includes(
        orderDetails?.orderStatus as OrderStatus
      ) && (
        <Confetti
          options={{
            startVelocity: 30,
            spread: 150,
            particleCount: 100,
            shapes:
              orderDetails?.orderStatus === OrderStatus.REFUNDED
                ? [money]
                : undefined,
          }}
          className="pointer-events-none absolute h-[300px] right-0 -top-8 z-10 size-full"
        />
      )}

      <section className="flex flex-col justify-center items-center gap-1 font-inter bg-white rounded-lg p-4">
        <div className="relative font-montserrat text-xl md:text-3xl font-semibold">
          {StatusLabels[orderDetails.orderStatus as OrderStatus]?.text}
          {StatusLabels[orderDetails.orderStatus as OrderStatus]?.emoji}
        </div>
        <div className="text-xs font-inter text-zinc-600 text-center">
          {StatusLabels[orderDetails.orderStatus as OrderStatus]?.description}
        </div>
        <div className="text-sm md:text-base font-medium font-montserrat">
          {formattedDate}
        </div>
      </section>

      {renderOrderStatus()}

      <section className="flex flex-col gap-1 font-inter bg-white rounded-lg p-4">
        <div className="font-medium text-sm md:text-base">
          <span className="capitalize">{orderDetails?.orderType}</span> from{" "}
          {orderDetails?.branchInfo?.name}
        </div>
        <div className="flex text-xs md:text-sm justify-between items-center">
          <div>
            {orderDetails?.branchInfo?.address + ""}{" "}
            <a
              href={`tel:${orderDetails?.branchInfo?.phone}`}
              className="hover:text-primary cursor-pointer hover:underline transition-colors"
            >
              {formatPhoneNumber(orderDetails?.branchInfo?.phone)}
            </a>
          </div>
          <button
            onClick={handleGetDirections}
            className="flex items-center gap-1 underline cursor-pointer bg-transparent border-none text-left"
          >
            <Compass />
            <div>Get Directions</div>
          </button>
        </div>

        <div className="border-t border-gray-200 my-2" />
        {orderDetails?.orderType === "pickup" ? (
          <div className="font-semibold text-sm md:text-base">
            Once you arrive, visit the pickup shelf or cashier to get your order
          </div>
        ) : (
          <div className="font-semibold text-sm md:text-base">
            The delivery person will call you once they are on their way
          </div>
        )}
      </section>

      {orderDetails?.specialInstruction && (
        <section className="flex flex-col gap-2 font-inter bg-white rounded-lg p-4">
          <div className="font-medium text-sm md:text-base">
            Special Instructions
          </div>
          <div className="font-semibold text-sm md:text-base">
            {orderDetails?.specialInstruction}
          </div>
        </section>
      )}

      {orderDetails?.pointsToAdd > 0 && (
        <section className="flex flex-col gap-2 font-inter bg-white rounded-lg p-4">
          <div className="font-medium text-sm md:text-base">Rewards</div>
          <div className="bg-primary-light rounded-lg text-center p-4 flex flex-col justify-between items-center">
            <div className="font-medium text-xs md:text-base">
              <span className="font-semibold text-primary">Awesome 🎉!</span>{" "}
              You've earned {orderDetails?.pointsToAdd} bonus points.
            </div>
          </div>
        </section>
      )}

      <section className="flex flex-col gap-2 font-inter bg-white rounded-lg p-4">
        <div className="font-medium text-sm md:text-base">Order Items</div>
        {orderDetails.items.map((item, index) => (
          <div
            key={index}
            className="flex items-center gap-2 bg-zinc-200 p-2 rounded-lg"
          >
            <div
              className="aspect-sqare flex-shrink-0 min-w-[100px] min-h-[100px] rounded-lg overflow-hidden bg-cover bg-center"
              style={{ backgroundImage: `url(${item.imageUrl})` }}
            />
            <div className="flex flex-col gap-1 font-inter">
              <div className="text-base font-medium line-clamp-1">
                {item?.productName}
              </div>
              <div className="text-base font-medium">${item?.price}</div>
              <div className="line-clamp-2 md:line-clamp-3 text-xs md:text-sm">
                {item.modifierGroups && item.modifierGroups.length > 0
                  ? item.modifierGroups
                      .flatMap((group) =>
                        group.options.map((option) => option.optionName)
                      )
                      .join(", ")
                  : ""}
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-2 text-sm md:text-base font-inter bg-white rounded-lg p-4">
        <div className="font-medium">Order Summary</div>
        <div className="flex justify-between items-center">
          <div>Subtotal</div>
          <div>${(orderDetails?.total || 0).toFixed(2)}</div>
        </div>
        <div className="flex justify-between items-center">
          <div>Taxes</div>
          <div>${(orderDetails?.taxes || 0).toFixed(2)}</div>
        </div>
        <div className="border-t border-gray-200 my-1" />
        <div className="flex justify-between items-center text-lg font-semibold">
          <div>Total</div>
          <div>${(orderDetails?.total || 0).toFixed(2)}</div>
        </div>
      </section>

      <section className="flex flex-col justify-center items-center gap-2 font-inter bg-white rounded-lg p-4">
        <div className="font-medium font-montserrat text-base md:text-xl">
          Need Some Help ?
        </div>
        <div className="text-sm">
          For questions about your placed order, call the{" "}
          {orderDetails?.branchInfo?.name} at{" "}
          <a
            href={`tel:${orderDetails?.branchInfo?.phone}`}
            className="hover:text-primary cursor-pointer hover:underline transition-colors"
          >
            {formatPhoneNumber(orderDetails?.branchInfo?.phone)}
          </a>
        </div>
      </section>
    </main>
  );
};

export default Order;
