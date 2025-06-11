"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { UserService } from "@/services/user.service";
import OrderStatusBar from "@/components/order-status-bar/order-status-bar";
import { Confetti } from "@/components/magicui/confetti";
import { Compass, Info } from "lucide-react";
import {
  OrderStatus,
  StatusLabels,
  PaymentStatusEnum,
  PaymentStatusLabels,
  PAYMENT_STATUSES_WITH_CONFETTI,
  getRefundStatusDescription,
  ORDER_STATUSES_WITH_CONFETTI
} from "@/constants/order.constants";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import NoData from "@/components/empty-states/no-data";
import confetti from "canvas-confetti";
import { useQuery } from "@tanstack/react-query";
import { formatPhoneNumber } from "@/components/modals/more-info-modal";
import moment from "moment";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/store/store";
import { ORDER_SAGA_ACTIONS } from "@/store/order/order.sagaActions";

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

const isRefundStatus = (paymentStatus?: string): boolean => {
  if (!paymentStatus) return false;

  const refundStatuses = [
    PaymentStatusEnum.REFUND_INITIATED,
    PaymentStatusEnum.REFUND_FAILED,
    PaymentStatusEnum.REFUND_PROCESSED,
    PaymentStatusEnum.PARTIALLY_REFUNDED,
  ];

  return refundStatuses.includes(paymentStatus as PaymentStatusEnum);
};

const isPaymentFailedStatus = (paymentStatus?: string): boolean => {
  if (!paymentStatus) return false;
  return paymentStatus === PaymentStatusEnum.PAYMENT_FAILED;
};

const Order = () => {
  const dispatch = useDispatch();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const user = useSelector((state: RootState) => state?.system?.user);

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

        const terminalPaymentStatuses = [
          PaymentStatusEnum.REFUND_PROCESSED,
          PaymentStatusEnum.REFUND_FAILED,
          PaymentStatusEnum.PARTIALLY_REFUNDED,
        ];

        if (
          terminalStatuses.includes(data.orderStatus as OrderStatus) ||
          (data.paymentStatus &&
            terminalPaymentStatuses.includes(
              data.paymentStatus as PaymentStatusEnum
            ))
        ) {
          return false;
        }
      }

      return 60000;
    },
  });

  // Poll GET_CART every 10s if order status is pending, placed, accepted, or preparing
  React.useEffect(() => {
    const allowedStatuses = [
      OrderStatus.PENDING,
      OrderStatus.PLACED,
      OrderStatus.ACCEPTED,
      OrderStatus.PREPARING,
    ];
    let intervalId: NodeJS.Timeout | null = null;

    if (
      orderDetails &&
      allowedStatuses.includes(orderDetails.orderStatus as OrderStatus)
    ) {
      intervalId = setInterval(() => {
        dispatch({
          type: ORDER_SAGA_ACTIONS.GET_CART,
          payload: { loader: false },
        });
      }, 10000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [orderDetails?.orderStatus, dispatch]);

  const showRefundStatus = orderDetails && isRefundStatus(orderDetails?.paymentStatus);
  const statusToShow = orderDetails && (showRefundStatus
    ? PaymentStatusLabels[orderDetails.paymentStatus as PaymentStatusEnum]
    : StatusLabels[orderDetails.orderStatus as OrderStatus]);

  const shouldShowConfetti = orderDetails && (showRefundStatus
    ? PAYMENT_STATUSES_WITH_CONFETTI.includes(
        orderDetails.paymentStatus as PaymentStatusEnum
      )
    : ORDER_STATUSES_WITH_CONFETTI.includes(
        orderDetails.orderStatus as OrderStatus
      ));
      
  const shouldShowSideCannons = orderDetails?.orderStatus === OrderStatus.ORDER_COMPLETED;
  const scalar = 3;
  const money = confetti.shapeFromText({ text: "🪙", scalar });

  React.useEffect(() => {
    if (shouldShowSideCannons) {
      runCannons();
    }
  }, [shouldShowSideCannons]);

  const runCannons = () => {
    const end = Date.now() + 2 * 1000;
    const colors = ["#a786ff", "#fd8bbc", "#eca184", "#4ade80"];

    const frame = () => {
      if (Date.now() < end) {
        confetti({
          particleCount: 4,
          angle: 60,
          spread: 55,
          startVelocity: 60,
          origin: { x: 0, y: 0.5 },
          colors: colors,
        });
        confetti({
          particleCount: 4,
          angle: 120,
          spread: 55,
          startVelocity: 60,
          origin: { x: 1, y: 0.5 },
          colors: colors,
        });

        requestAnimationFrame(frame);
      }
    };

    frame();
  };

  const handleGetDirections = () => {
    if (orderDetails?.branchInfo?.address) {
      const destination = encodeURIComponent(orderDetails?.branchInfo?.address);
      const url = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const getOrderTimeDisplay = () => {
    if (
      orderDetails &&
      "orderTime" in orderDetails &&
      typeof orderDetails.orderTime === "object" &&
      orderDetails.orderTime !== null &&
      "from" in orderDetails.orderTime &&
      "to" in orderDetails.orderTime
    ) {
      if (orderDetails.orderTime.from === orderDetails.orderTime.to) {
        return "ASAP";
      }

      const fromTime = moment(
        orderDetails.orderTime.from as string,
        "HH:mm"
      ).format("h:mm A");
      const toTime = moment(
        orderDetails.orderTime.to as string,
        "HH:mm"
      ).format("h:mm A");
      return `${fromTime} - ${toTime}`;
    }

    if (orderDetails?.orderDateTime) {
      return moment(orderDetails.orderDateTime as string).format("h:mm A");
    }

    return "";
  };

  const renderOrderStatus = () => {
    if (!orderDetails) return null;

    if (isPaymentFailedStatus(orderDetails?.paymentStatus)) {
      return (
        <section className="flex flex-col justify-center items-center gap-1 font-montserrat bg-white rounded-lg p-4">
          <div className="text-xl md:text-2xl font-semibold text-red-600">
            {
              PaymentStatusLabels[
                orderDetails?.paymentStatus as PaymentStatusEnum
              ]?.text
            }{" "}
          </div>
          <div className="text-sm text-gray-600 text-center">
            {
              PaymentStatusLabels[
                orderDetails?.paymentStatus as PaymentStatusEnum
              ]?.description
            }
          </div>
        </section>
      );
    }

    if (isRefundStatus(orderDetails?.paymentStatus)) {
      const refundDescription = getRefundStatusDescription(
        orderDetails?.paymentStatus as PaymentStatusEnum,
        { totalRefundAmount: orderDetails?.totalRefundAmount }
      );
      return (
        <section className="flex flex-col justify-center items-center gap-1 font-montserrat bg-white rounded-lg p-4">
          <div className="text-xl md:text-2xl font-semibold text-red-600">
            {
              PaymentStatusLabels[
                orderDetails?.paymentStatus as PaymentStatusEnum
              ]?.text
            }{" "}
          </div>
          <div className="text-sm text-gray-600 text-center">
            {refundDescription}
          </div>
        </section>
      );
    }

    if (!shouldShowProgress(orderDetails?.orderStatus)) {
      return (
        <section className="flex flex-col justify-center items-center gap-1 font-montserrat bg-white rounded-lg p-4">
          <div className="text-xl md:text-2xl font-semibold text-red-600">
            {StatusLabels[orderDetails?.orderStatus as OrderStatus]?.text}{" "}
          </div>
          <div className="text-sm text-gray-600 text-center">
            {
              StatusLabels[orderDetails?.orderStatus as OrderStatus]
                ?.description
            }
          </div>
        </section>
      );
    }

    return (
      <section className="bg-white rounded-lg p-6">
        <OrderStatusBar
          orderDetails={orderDetails}
          currentStatus={orderDetails?.orderStatus}
          orderType={orderDetails?.orderType as "pickup" | "delivery"}
        />
      </section>
    );
  };

  if (isLoading) {
    return (
      <div className="relative max-w-screen-2xl space-y-4 mx-auto py-4 md:py-10 h-[90vh]">
        <div className="flex flex-col gap-2 justify-center items-center h-full font-montserrat">
          <LoadingSpinner size={60} className="text-primary" />
          <div className="text-lg text-zinc-500 font-medium">
            Hold on tight, we&apos;re almost there!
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
  });
  const orderTimeDisplay = getOrderTimeDisplay();

  return (
    <main className="relative max-w-screen-2xl space-y-4 mx-auto py-4 md:py-10">
      {shouldShowConfetti && (
        <Confetti
          options={{
            startVelocity: 30,
            spread: 150,
            particleCount: 100,
            shapes:
              showRefundStatus ||
              orderDetails?.orderStatus === OrderStatus.REFUNDED
                ? [money]
                : undefined,
          }}
          className="pointer-events-none absolute h-[300px] right-0 -top-8 z-10 size-full"
        />
      )}

      <section className="flex flex-col justify-center items-center gap-1 font-inter bg-white rounded-lg p-4">
        <div className="relative font-montserrat text-xl md:text-3xl font-semibold">
          {statusToShow?.text}
          {statusToShow?.emoji}
        </div>
        <div className="text-xs font-inter text-zinc-600 text-center">
          {statusToShow?.description}
        </div>
        <div className="text-sm md:text-base font-medium font-montserrat">
          {formattedDate}
          {orderTimeDisplay && <span> • {orderTimeDisplay}</span>}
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

      {orderDetails?.specialInstructions && (
        <section className="flex flex-col gap-2 font-inter bg-white rounded-lg p-4">
          <div className="font-medium text-sm md:text-base">
            Special Instructions
          </div>
          <div className="font-semibold text-sm md:text-base">
            {orderDetails?.specialInstructions}
          </div>
        </section>
      )}

      {user?.isAuthenticated && orderDetails?.totalPointsToBeAdded > 0 &&
        orderDetails?.orderStatus !== OrderStatus.CANCELLED && (
          <section className="flex flex-col gap-2 font-inter bg-white rounded-lg p-4">
            <div className="font-medium text-sm md:text-base">Rewards</div>
            <div className="bg-primary-light rounded-lg text-center p-4 flex flex-col justify-between items-center">
              <div className="font-medium text-xs md:text-base">
                <span className="font-semibold text-primary">Awesome 🎉!</span>{" "}
                This order earned you {orderDetails?.totalPointsToBeAdded} reward
                points.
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
                        group.options.map((option: any) => option.optionName)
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
          <div>${(orderDetails?.subtotal || 0).toFixed(2)}</div>
        </div>
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-1">
            Taxes and Fees
            <div className="relative inline-block">
              <button
                type="button"
                className="inline-flex items-center justify-center p-1"
                onMouseEnter={(e) => {
                  const tooltip = e.currentTarget.nextElementSibling;
                  if (tooltip) (tooltip as HTMLElement).style.display = "block";
                }}
                onMouseLeave={(e) => {
                  const tooltip = e.currentTarget.nextElementSibling;
                  if (tooltip) (tooltip as HTMLElement).style.display = "none";
                }}
                onClick={(e) => {
                  const tooltip = e.currentTarget.nextElementSibling;
                  if (tooltip) {
                    const isVisible =
                      (tooltip as HTMLElement).style.display === "block";
                    (tooltip as HTMLElement).style.display = isVisible
                      ? "none"
                      : "block";
                  }
                }}
              >
                <Info className="h-4 w-4 text-gray-500 hover:text-primary transition-colors cursor-pointer" />
              </button>
              <div className="absolute z-50 hidden bg-white p-3 shadow-lg rounded-md border border-gray-200 w-48 -left-20 top-6">
                <div className="space-y-2 text-sm text-center"><p>
                  This includes taxes and a small ordering fee charged by our online provider for processing your order.
                </p></div>
                <div className="absolute w-3 h-3 bg-white transform rotate-45 -top-1.5 left-[82px] border-t border-l border-gray-200"></div>
              </div>
            </div>
          </div>
          <div>
            $
            {(
              (orderDetails?.taxes || 0) + (orderDetails?.platformFee || 0)
            ).toFixed(2)}
          </div>
        </div>
        {orderDetails?.deliveryFee > 0 && (
          <div className="flex justify-between items-center">
            <div>Delivery Fee</div>
            <div>${(orderDetails?.deliveryFee || 0).toFixed(2)}</div>
          </div>
        )}
        {orderDetails?.couponDiscountAmount > 0 && (
          <div className="flex justify-between items-center">
            <div>Discount</div>
            <div>- ${(orderDetails?.couponDiscountAmount || 0).toFixed(2)}</div>
          </div>
        )}
        {orderDetails?.tip > 0 && (
          <div className="flex justify-between items-center">
            <div>Tip</div>
            <div>${(orderDetails?.tip || 0).toFixed(2)}</div>
          </div>
        )}
        {orderDetails?.deliveryTipAmount > 0 && (
          <div className="flex justify-between items-center">
            <div>Tip</div>
            <div>${(orderDetails?.deliveryTipAmount || 0).toFixed(2)}</div>
          </div>
        )}
        {orderDetails?.pointsToRedeem > 0 && (
          <div className="flex justify-between items-center text-red-600">
            <div>Redeemed Points</div>
            <div>-${(orderDetails?.pointsToRedeem || 0).toFixed(2)}</div>
          </div>
        )}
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
