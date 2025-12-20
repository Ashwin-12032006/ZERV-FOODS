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

export enum PaymentStatusEnum {
  PAYMENT_CREATED = 'created',
  REFUND_INITIATED = 'refundInitiated',
  REFUND_FAILED = 'refundFailed',
  REFUND_PROCESSED = 'refundProcessed',
  PARTIALLY_REFUNDED = 'partiallyRefunded',
  PAYMENT_FAILED = 'failed',
  PAYMENT_COMPLETED = 'completed',
  PAYMENT_PENDING = 'pending',
  PAYMENT_CANCELLED = 'cancelled'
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

export const PaymentStatusLabels: Record<
  PaymentStatusEnum,
  {
    text: string;
    emoji: string;
    description: string;
  }
> = {
  [PaymentStatusEnum.PAYMENT_CREATED]: {
    text: "Payment Created",
    emoji: "💰",
    description: "Your payment has been created",
  },
  [PaymentStatusEnum.REFUND_INITIATED]: {
    text: "Refund Initiated",
    emoji: "💸",
    description: "Your refund has been initiated and is being processed",
  },
  [PaymentStatusEnum.REFUND_FAILED]: {
    text: "Refund Failed",
    emoji: "❌",
    description: "There was an issue processing your refund, please contact support",
  },
  [PaymentStatusEnum.REFUND_PROCESSED]: {
    text: "Refund Processed",
    emoji: "💸",
    description: "Your refund has been processed successfully",
  },
  [PaymentStatusEnum.PARTIALLY_REFUNDED]: {
    text: "Partially Refunded",
    emoji: "💸",
    description: "Your order has been partially refunded",
  },
  [PaymentStatusEnum.PAYMENT_FAILED]: {
    text: "Payment Failed",
    emoji: "❌",
    description: "Your payment couldn't be processed",
  },
  [PaymentStatusEnum.PAYMENT_COMPLETED]: {
    text: "Payment Completed",
    emoji: "✅",
    description: "Your payment has been completed successfully",
  },
  [PaymentStatusEnum.PAYMENT_PENDING]: {
    text: "Payment Pending",
    emoji: "⏳",
    description: "Your payment is being processed",
  },
  [PaymentStatusEnum.PAYMENT_CANCELLED]: {
    text: "Payment Cancelled",
    emoji: "❌",
    description: "Your payment has been cancelled",
  },
};

export interface RefundStatusDescriptionProps {
  totalRefundAmount?: number;
}

export const getRefundStatusDescription = (
  status: PaymentStatusEnum, 
  props?: RefundStatusDescriptionProps
): string => {
  const amount = props?.totalRefundAmount ? `₹${props.totalRefundAmount.toFixed(2)}` : '';
  
  switch (status) {
    case PaymentStatusEnum.REFUND_INITIATED:
      return amount ? `Your refund of ${amount} has been initiated and is being processed` : 
        'Your refund has been initiated and is being processed';
    
    case PaymentStatusEnum.REFUND_PROCESSED:
      return amount ? `Your refund of ${amount} has been processed successfully` : 
        'Your refund has been processed successfully';
    
    case PaymentStatusEnum.REFUND_FAILED:
      return 'There was an issue processing your refund, please contact support';
    
    case PaymentStatusEnum.PARTIALLY_REFUNDED:
      return amount ? `Your order has been partially refunded with ${amount}` : 
        'Your order has been partially refunded';
    
    default:
      return '';
  }
};


export const PAYMENT_STATUSES_WITH_CONFETTI = [
  PaymentStatusEnum.REFUND_PROCESSED,
  PaymentStatusEnum.PARTIALLY_REFUNDED,
];

export const statusOrder = [
  OrderStatus.PLACED,
  OrderStatus.ACCEPTED,
  OrderStatus.PREPARING,
  OrderStatus.READY_FOR_PICKUP,
  OrderStatus.RIDER_ASSIGNED,
  OrderStatus.ORDER_COMPLETED,
];
