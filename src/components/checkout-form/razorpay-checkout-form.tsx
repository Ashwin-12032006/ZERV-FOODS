"use client";

import React, { useEffect, useState } from "react";
import { Shield, Lock, CheckCircle2 } from "lucide-react";

interface RazorpayCheckoutFormProps {
  orderId: string;
  total: number;
  gatewayOrderId: string; // Razorpay order_id (from clientSecret)
  customerInfo?: {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
  };
  onSuccess: () => void;
  onError: (error: any) => void;
  onClose: () => void;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

export const RazorpayCheckoutForm: React.FC<RazorpayCheckoutFormProps> = ({
  orderId,
  total,
  gatewayOrderId,
  customerInfo,
  onSuccess,
  onError,
  onClose,
}) => {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Check if Razorpay is loaded
    if (typeof window !== "undefined" && window.Razorpay) {
      setIsReady(true);
    } else {
      // Load Razorpay SDK if not loaded
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => {
        setIsReady(true);
      };
      script.onerror = () => {
        setErrorMessage(
          "Failed to load payment gateway. Please refresh the page."
        );
        onError(new Error("Razorpay SDK failed to load"));
      };
      document.body.appendChild(script);
    }
  }, [onError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!window.Razorpay) {
      setErrorMessage(
        "Payment system is initializing. Please try again in a moment."
      );
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      console.log("Opening Razorpay checkout for order:", orderId);

      // Get Razorpay key from environment variable
      // For production: Set NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_XXXXX in .env.prod
      // For development: Set NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_XXXXX in .env.dev
      const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      
      if (!razorpayKey) {
        console.error("⚠️ NEXT_PUBLIC_RAZORPAY_KEY_ID is not set in environment variables.");
        setErrorMessage("Payment gateway is not configured. Please contact support.");
        setLoading(false);
        return;
      }

      const options = {
        key: razorpayKey,
        amount: Math.round(total * 100), // Convert to paise (₹625.25 → 62525)
        currency: "INR",
        order_id: gatewayOrderId, // Use gatewayOrderId as order_id
        name: "Zerv",
        description: `Order #${orderId}`,
        image: "/logo.png", // Optional: Your logo URL

        // Pre-fill customer details
        prefill: {
          name: customerInfo
            ? `${customerInfo.firstName} ${customerInfo.lastName}`
            : "",
          email: customerInfo?.email || "",
          contact: customerInfo?.phoneNumber || "",
        },

        // Success handler - handles redirect manually for better control
        handler: function (response: any) {
          console.log("✅ Razorpay Payment Success:", response);
          setLoading(false);
          
          // Call success callback which handles cart clearing and redirect
          // This ensures cart is cleared and success message is shown before redirect
          onSuccess();
        },

        // Modal configuration
        modal: {
          ondismiss: function () {
            console.log("❌ Payment cancelled by user");
            setLoading(false);
            onClose();
          },
          confirm_close: true,
          escape: true,
        },

        // Theme customization (match your app theme)
        theme: {
          color: "#3399cc",
          backdrop_color: "rgba(0,0,0,0.8)",
        },
      };

      const razorpayInstance = new window.Razorpay(options);

      // Handle payment failure
      razorpayInstance.on("payment.failed", function (response: any) {
        console.error("❌ Payment failed:", response.error);
        const errorMsg =
          response.error?.description || "Payment failed. Please try again.";
        setErrorMessage(errorMsg);
        setLoading(false);
        onError(response.error);
      });

      // Open checkout modal
      razorpayInstance.open();
    } catch (error: any) {
      console.error("Exception during Razorpay checkout:", error);
      setErrorMessage("An unexpected error occurred. Please try again.");
      setLoading(false);
      onError(error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Professional instruction section */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 mt-0.5">
            <div className="bg-blue-100 rounded-full p-2">
              <Shield className="h-5 w-5 text-blue-600" />
            </div>
          </div>
          <div className="flex-1 space-y-2">
            <h3 className="font-montserrat font-semibold text-gray-900 text-base">
              Secure Payment Process
            </h3>
            <p className="text-sm text-gray-700 leading-relaxed">
              Click the button below to complete your payment securely via Razorpay. Your transaction is protected with industry-standard encryption.
            </p>
            <div className="flex items-center gap-4 pt-2">
              <div className="flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-green-600" />
                <span className="text-xs text-gray-600 font-medium">SSL Secured</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                <span className="text-xs text-gray-600 font-medium">PCI Compliant</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {errorMessage && (
        <div className="text-red-500 text-sm bg-red-50 border border-red-200 rounded-lg p-3">
          {errorMessage}
        </div>
      )}

      {!isReady && (
        <div className="text-center py-4">
          <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          <p className="text-sm text-gray-600 mt-2">
            Loading payment gateway...
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={!isReady || loading}
        className="bg-primary hover:bg-primary-hover text-white font-montserrat font-medium w-full text-lg p-2 rounded-lg disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? "Processing..." : `Pay ₹${total.toFixed(2)}`}
      </button>
    </form>
  );
};

