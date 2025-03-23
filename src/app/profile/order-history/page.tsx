"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { IOrder, OrderService } from "@/services/order.service";
import { useQuery } from "@tanstack/react-query";
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import SkeletonOrderHistory from "@/components/skeletons/skeleton-order-history";
import SomethingWentWrong from "@/components/empty-states/something-went-wrong";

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
        {new Date(order?.orderDateTime).toLocaleDateString()}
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
                  className="flex justify-between items-center font-montserrat font-medium"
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

          <div className="border-y-2 border-zinc-200 py-2">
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
          </div>
        </DialogContent>
      </Dialog>
      <button className="bg-primary hover:bg-primary-hover w-full font-montserrat text-white px-4 py-2 rounded-lg">
        Reorder
      </button>
    </article>
  );
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "placed":
      return "bg-zinc-100";
    case "preparing":
      return "bg-yellow-100";
    case "accepted":
      return "bg-green-100";
    default:
      return "";
  }
};

const OrderHistory = () => {
  const {
    data: orders,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["orders"],
    queryFn: OrderService.getOrders,
  });

  if (isLoading) return <SkeletonOrderHistory />;
  if (error) return <SomethingWentWrong />;

  return (
    <main className="max-w-2xl mx-auto space-y-4">
      <h1 className="font-montserrat text-3xl font-semibold">Order History</h1>
      <ScrollArea className="h-[500px] rounded-lg">
        {orders?.data?.items.map((order: IOrder) => (
          <OrderCard key={order?.orderId} order={order} />
        ))}
      </ScrollArea>
    </main>
  );
};

export default OrderHistory;
