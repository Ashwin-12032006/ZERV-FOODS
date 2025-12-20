"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import CheckoutForm from "../checkout-form/checkout-form";
import { RazorpayCheckoutForm } from "../checkout-form/razorpay-checkout-form";
// Ensure this path is correct

interface CheckoutConfirmationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientSecret: string | null;
  stripePromise: Promise<any>;
  orderId: string | null;
  total: number;
  gateway?: "stripe" | "razorpay";
  customerInfo?: {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    address?: any;
    location?: any;
    deliveryTipAmount?: number;
  };
  onSuccess: (paymentIntent?: any) => void;
  onError: (error: any) => void;
}

const CheckoutConfirmationModal: React.FC<CheckoutConfirmationModalProps> = ({
  open,
  onOpenChange,
  clientSecret,
  stripePromise,
  orderId,
  total,
  gateway = "stripe",
  customerInfo,
  onSuccess,
  onError,
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-montserrat font-semibold text-2xl">
            Complete Your Payment
          </DialogTitle>
        </DialogHeader>

        {clientSecret ? (
          gateway === "razorpay" ? (
            <RazorpayCheckoutForm
              orderId={orderId}
              total={total}
              gatewayOrderId={clientSecret} // For Razorpay, clientSecret is the order_id
              customerInfo={customerInfo}
              onSuccess={onSuccess}
              onError={onError}
              onClose={() => onOpenChange(false)}
            />
          ) : (
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <CheckoutForm
                orderId={orderId}
                total={total}
                onSuccess={onSuccess}
                onError={onError}
              />
            </Elements>
          )
        ) : (
          <div className="flex flex-col items-center justify-center py-6">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            <p className="mt-4 text-gray-600">Loading payment form...</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CheckoutConfirmationModal;
