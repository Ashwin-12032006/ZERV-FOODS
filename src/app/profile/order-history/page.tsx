"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { IOrder, OrderService } from "@/services/order.service";
import { useInfiniteQuery } from "@tanstack/react-query";
import React, { useRef, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import SkeletonOrderHistory from "@/components/skeletons/skeleton-order-history";
import SomethingWentWrong from "@/components/empty-states/something-went-wrong";
import { format } from "date-fns";
import Link from "next/link";
import { useSelector } from "react-redux";
import NoData from "@/components/empty-states/no-data";

const OrderCard = ({ order }: { order: IOrder }) => {
  return (
    <article className="bg-white p-3 rounded-lg space-y-2 text-sm md:text-base font-inter mb-4 capitalize">
      <div
        className={`px-3 py-1 rounded-lg w-fit ${getStatusColor(
          order?.orderStatus
        )}`}
      >
        {order?.orderStatus}
      </div>
      <p>
        Pickup from {order?.address?.city} |{" "}
        {format(new Date(order?.orderDate), "MM/dd/yyyy")}
      </p>
      <h2 className="font-medium">{order?.items[0]?.productName}</h2>
      <Dialog>
        <DialogTrigger asChild>
          <div className="underline cursor-pointer">View Order Details</div>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-montserrat text-lg md:text-xl">
              Order Details
            </DialogTitle>
          </DialogHeader>
          <div className="">
            <div className="font-montserrat text-lg font-medium pb-1">
              Items
            </div>
            <div className="space-y-3">
              {order?.items?.map((item: any, index: number) => (
                <div
                  key={index}
                  className="flex justify-between gap-2 items-center font-montserrat font-medium"
                >
                  <div className="flex flex-col text-lg">
                    <div className="">
                      {item?.quantity} x {item?.productName}
                    </div>
                    <div className="text-xs font-inter text-zinc-700">
                      {item?.description}
                    </div>
                  </div>
                  <div>${item?.price?.toFixed(2)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* <div className="border-y-2 border-zinc-200 py-2">
            <div className="space-y-2 font-montserrat font-medium">
              <div className="flex justify-between">
                <div>Subtotal</div>
                <div>${order?.subtotal?.toFixed(2)}</div>
              </div>
              <div className="flex justify-between">
                <div>Taxes</div>
                <div>${order?.taxes?.toFixed(2)}</div>
              </div>
              <div className="flex justify-between font-montserrat font-semibold">
                <div>Total</div>
                <div>${order?.total?.toFixed(2)}</div>
              </div>
            </div>
          </div> */}
        </DialogContent>
      </Dialog>
      <Link href={`/order?orderId=${order?.orderId}`}>
        <button className="bg-primary hover:bg-primary-hover w-full font-montserrat text-white px-4 py-2 rounded-lg mt-2">
          Reorder
        </button>
      </Link>
    </article>
  );
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "pending":
      return "bg-orange-100";
    case "placed":
      return "bg-zinc-100";
    case "preparing":
      return "bg-yellow-100";
    case "accepted":
      return "bg-green-100";
    case "orderRefunded":
      return "bg-green-200";
    default:
      return "";
  }
};

const OrderHistory = () => {
  const userId = useSelector((state: any) => state.system.user.user.userId);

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
      <ScrollArea className="h-[500px] rounded-lg pr-4">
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
      </ScrollArea>
    </main>
  );
};

export default OrderHistory;
