import { ScrollArea } from "@/components/ui/scroll-area";
import React from "react";

interface Order {
  id: string;
  status: "scheduled" | "completed" | "cancelled";
  pickupLocation: string;
  pickupDate: string;
  itemName: string;
}

const OrderCard = ({ order }: { order: Order }) => {
  const statusConfig = {
    scheduled: {
      text: "Scheduled for pickup",
      className: "text-red-700 bg-red-100",
    },
    completed: {
      text: "Completed",
      className: "text-green-700 bg-green-100",
    },
    cancelled: {
      text: "Cancelled",
      className: "text-gray-700 bg-gray-100",
    },
  };
  const status = statusConfig[order.status];

  return (
    <article className="bg-white p-3 rounded-lg space-y-2 text-sm md:text-base font-inter mb-4">
      <div className={`px-3 py-1 rounded-lg w-fit ${status.className}`}>
        {status.text}
      </div>
      <p>
        Pickup from {order.pickupLocation} | {order.pickupDate}
      </p>
      <h2 className="font-medium">{order.itemName}</h2>
      <button className="underline cursor-pointer">View Order Details</button>
      <button className="bg-primary hover:bg-primary-hover w-full font-montserrat text-white px-4 py-2 rounded-lg">
        Reorder
      </button>
    </article>
  );
};

const MOCK_ORDERS: Order[] = [
  {
    id: "1",
    status: "scheduled",
    pickupLocation: "The Taste of Italy - US Downtown",
    pickupDate: "Jan 01, 2025 13:00",
    itemName: "Classic Wraps Bundle",
  },
  {
    id: "2",
    status: "completed",
    pickupLocation: "The Taste of Italy - US Downtown",
    pickupDate: "Jan 01, 2025 13:00",
    itemName: "Classic Wraps Bundle",
  },
  {
    id: "3",
    status: "cancelled",
    pickupLocation: "The Taste of Italy - US Downtown",
    pickupDate: "Jan 01, 2025 13:00",
    itemName: "Classic Wraps Bundle",
  },
];

const OrderHistory = () => {
  return (
    <main className="max-w-2xl mx-auto space-y-4">
      <h1 className="font-montserrat text-3xl font-semibold">Order History</h1>
      <ScrollArea className="h-[500px] rounded-lg">
        {MOCK_ORDERS.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </ScrollArea>
    </main>
  );
};

export default OrderHistory;
