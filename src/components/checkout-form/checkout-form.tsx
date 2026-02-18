"use client";

import React, { useEffect } from "react";
import {
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";

interface CheckoutFormProps {
  orderId: string | null;
  total: number;
  onSuccess: (paymentIntent: any) => void;
  onError: (error: any) => void;
}

const CheckoutForm: React.FC<CheckoutFormProps> = ({
  orderId,
  total,
  onSuccess,
  onError,
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState("");
  const [isReady, setIsReady] = React.useState(false);

  useEffect(() => {
    if (stripe && elements) {
      setIsReady(true);
    }
  }, [stripe, elements]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      console.log("Stripe.js hasn't loaded yet or elements is missing");
      setErrorMessage(
        "Payment system is initializing. Please try again in a moment."
      );
      return;
    }

    setLoading(true);

    try {
      console.log("Confirming payment for order:", orderId);
      const result = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/order?orderId=${orderId}`,
        },
        redirect: "if_required",
      });

      console.log("Payment confirmation result:", result);

      if (result.error) {
        console.error("Payment error:", result.error);
        setErrorMessage(
          result.error.message || "An error occurred during payment"
        );
        onError(result.error);
      } else if (result.paymentIntent && result.paymentIntent.status === "succeeded") {
        console.log("Payment succeeded:", result.paymentIntent);
        onSuccess(result.paymentIntent);
      }
    } catch (error) {
      console.error("Exception during payment confirmation:", error);
      setErrorMessage("An unexpected error occurred. Please try again.");
      onError(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement onReady={() => setIsReady(true)} />

      {errorMessage && (
        <div className="text-red-500 text-sm">{errorMessage}</div>
      )}

      <button
        type="submit"
        disabled={!stripe || !isReady || loading}
        className="bg-primary hover:bg-primary-hover text-white font-montserrat font-medium w-full text-lg p-2 rounded-lg disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? "Processing..." : (
          <>
            Pay <span className="rupee">₹</span>{total.toFixed(2)}
          </>
        )}
      </button>
    </form>
  );
};

export default CheckoutForm;
