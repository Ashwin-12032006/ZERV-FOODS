"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { IOrder, OrderService } from "@/services/order.service";
import { useInfiniteQuery } from "@tanstack/react-query";
import React, { useRef, useCallback, useState } from "react";
import SkeletonOrderHistory from "@/components/skeletons/skeleton-order-history";
import SomethingWentWrong from "@/components/empty-states/something-went-wrong";
import { format } from "date-fns";
import Link from "next/link";
import { useSelector } from "react-redux";
import NoData from "@/components/empty-states/no-data";
import { OrderStatus } from "@/constants/order.constants";
import OrderNowModal from "@/components/modals/order-now-modal";

const getStatusDisplayText = (status: string): string => {
  switch (status) {
    case OrderStatus.PENDING:
      return "Pending";
    case OrderStatus.PLACED:
      return "Placed";
    case OrderStatus.PREPARING:
      return "Preparing";
    case OrderStatus.ACCEPTED:
      return "Accepted";
    case OrderStatus.REFUNDED:
      return "Refunded";
    case OrderStatus.CANCELLED:
      return "Cancelled";
    case OrderStatus.ORDER_COMPLETED:
      return "Completed";
    default:
      return status ? status.charAt(0).toUpperCase() + status.slice(1) : "";
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case OrderStatus.PENDING:
      return "bg-orange-100";
    case OrderStatus.PLACED:
      return "bg-zinc-100";
    case OrderStatus.PREPARING:
      return "bg-yellow-100";
    case OrderStatus.ACCEPTED:
      return "bg-green-100";
    case OrderStatus.REFUNDED:
      return "bg-green-200";
    case OrderStatus.CANCELLED:
      return "bg-red-200";
    case OrderStatus.ORDER_COMPLETED:
      return "bg-green-200";
    default:
      return "";
  }
};

const OrderHistory = () => {
  const userId = useSelector((state: any) => state?.system?.user?.user?.userId);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [selectedOrderBranchId, setSelectedOrderBranchId] = useState<
    string | null
  >(null);

  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["orders", userId],
    queryFn: ({ pageParam = 0 }) =>
      OrderService.getOrders({
        skip: pageParam,
        limit: 10,
        userId: userId,
      }),
    getNextPageParam: (lastPage, allPages) => {
      const { totalItems, limit, skip } = lastPage.data;
      if (skip + limit >= totalItems) {
        return undefined;
      }
      return skip + limit;
    },
    initialPageParam: 0,
    enabled: !!userId,
  });

  const observer = useRef<IntersectionObserver | null>(null);

  const lastOrderElementRef = useCallback(
    (node: HTMLElement | null) => {
      if (isFetchingNextPage) return;

      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasNextPage) {
            fetchNextPage();
          }
        },
        { threshold: 0.5 }
      );

      if (node) observer.current.observe(node);
    },
    [fetchNextPage, hasNextPage, isFetchingNextPage]
  );

  const handleReorder = (branchId: string) => {
    setSelectedOrderBranchId(branchId);
    setOrderModalOpen(true);
  };

  const handleSelectBranch = () => {
    // Just close the modal when a branch is selected
    setOrderModalOpen(false);
  };

  // OrderCard component with Reorder button that opens modal
  const OrderCard = ({ order }: { order: IOrder }) => {
    return (
      <article className="bg-white p-3 rounded-lg space-y-2 text-sm md:text-base font-inter mb-4 capitalize">
        <div
          className={`px-3 py-1 rounded-lg w-fit ${getStatusColor(
            order?.orderStatus
          )}`}
        >
          {getStatusDisplayText(order?.orderStatus)}
        </div>
        <p>
          Pickup from {order?.address?.city} |{" "}
          {format(new Date(order?.orderDate), "MM/dd/yyyy")}
        </p>
        <h2 className="font-medium">{order?.items[0]?.productName}</h2>
        <Link
          href={`/order?orderId=${order?.orderId}`}
          className="underline font-medium font-inter text-sm hover:text-primary cursor-pointer"
        >
          View Order Details
        </Link>

        <button
          onClick={() => handleReorder(order?.branchId)}
          className="bg-primary hover:bg-primary-hover w-full font-montserrat text-white px-4 py-2 rounded-lg mt-2"
        >
          Reorder
        </button>
      </article>
    );
  };

  if (isLoading) return <SkeletonOrderHistory />;
  if (error) return <SomethingWentWrong />;

  const orders = data?.pages.flatMap((page) => page.data.items) || [];

  if (orders.length === 0) {
    return (
      <main className="max-w-2xl mx-auto space-y-6">
        <h1 className="font-montserrat text-3xl font-semibold">
          Order History
        </h1>
        <div className="h-[300px] flex flex-col gap-3 items-center justify-center">
          <NoData text="Your flavor journey is waiting to begin! Place your first order and start building your tasty history." />
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-2xl mx-auto space-y-4">
      <h1 className="font-montserrat text-3xl font-semibold">Order History</h1>
      <div className="pr-4">
        {orders.map((order: IOrder, index: number) => {
          const isLastElement = index === orders.length - 1;

          return (
            <div
              key={order?.orderId}
              ref={isLastElement ? lastOrderElementRef : null}
            >
              <OrderCard order={order} />
            </div>
          );
        })}

        {isFetchingNextPage && (
          <div className="flex justify-center py-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          </div>
        )}
      </div>

      <OrderNowModal
        open={orderModalOpen}
        onOpenChange={setOrderModalOpen}
        onSelectBranch={handleSelectBranch}
        preSelectedBranchId={selectedOrderBranchId || undefined}
      />
    </main>
  );
};

export default OrderHistory;
