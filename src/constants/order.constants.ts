export enum OrderStatus {
  PENDING = "pending",
  PLACED = "placed",
  ACCEPTED = "accepted",
  PREPARING = "preparing",
  READY_FOR_PICKUP = "readyForPickup",
  RIDER_ASSIGNED = "riderAssigned",
  ORDER_COMPLETED = "orderCompleted",
  REFUNDED = "orderRefunded",
  CANCELLED = "cancelled",
}

export const ORDER_STATUSES_WITH_CONFETTI = [
  OrderStatus.PLACED,
  OrderStatus.ACCEPTED,
  OrderStatus.REFUNDED,
  OrderStatus.READY_FOR_PICKUP,
];

export const StatusLabels: Record<
  OrderStatus,
  {
    text: string;
    emoji: string;
    description: string;
  }
> = {
  [OrderStatus.PENDING]: {
    text: "Pending",
    emoji: "⏳",
    description: "Your order is pending",
  },
  [OrderStatus.PLACED]: {
    text: "Order Placed",
    emoji: "🥳",
    description: "Your order has been received and is being processed",
  },
  [OrderStatus.ACCEPTED]: {
    text: "Order Accepted",
    emoji: "🎉",
    description: "Restaurant has confirmed your order",
  },
  [OrderStatus.PREPARING]: {
    text: "Preparing Your Order",
    emoji: "🥗",
    description: "Our chefs are preparing your delicious meal",
  },
  [OrderStatus.READY_FOR_PICKUP]: {
    text: "Ready for Pickup",
    emoji: "🎉",
    description: "Your order is ready! You can pick it up now",
  },
  [OrderStatus.RIDER_ASSIGNED]: {
    text: "Rider Assigned",
    emoji: "🛵",
    description: "A delivery partner is assigned to your order",
  },
  [OrderStatus.ORDER_COMPLETED]: {
    text: "Order Completed",
    emoji: "✨",
    description: "Thank you for ordering with us!",
  },
  [OrderStatus.REFUNDED]: {
    text: "Order Refunded",
    emoji: "💸",
    description: "Your payment has been refunded",
  },
  [OrderStatus.CANCELLED]: {
    text: "Order Cancelled",
    emoji: "😭",
    description: "This order has been cancelled",
  },
};

export const statusOrder = [
  OrderStatus.PLACED,
  OrderStatus.ACCEPTED,
  OrderStatus.PREPARING,
  OrderStatus.READY_FOR_PICKUP,
  OrderStatus.RIDER_ASSIGNED,
  OrderStatus.ORDER_COMPLETED,
];
