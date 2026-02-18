"use client";

import { MenuService } from "@/services/menu.service";
import { UserService } from "@/services/user.service";
import { loadStripe } from "@stripe/stripe-js";
import { useQuery } from "@tanstack/react-query";
import { format, isToday } from "date-fns";
import { ChevronsUpDown, MapPinHouse, Tag } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

// Declare Razorpay global
declare global {
  interface Window {
    Razorpay: any;
  }
}

import CheckoutBreadcrumb from "@/components/checkout-breadcrumb/checkout-breadcrumb";
import NoData from "@/components/empty-states/no-data";
import CartItemCard from "@/components/modals/cart-item-card";
import CheckoutConfirmationModal from "@/components/modals/checkout-confirmation-modal";
import LocationSearchModal from "@/components/modals/location-search-modal";
import SelectPickupModal from "@/components/modals/select-pickup-modal";
import OrderTypeSwitcher from "@/components/order-type-switcher/order-type-switcher";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { RootState } from "@/store/store";
import {
  setCustomerInfo,
  setAppliedCoupon,
  clearAppliedCoupon,
} from "@/store/system/system.slice";
import { ORDER_SAGA_ACTIONS } from "@/store/order/order.sagaActions";
import SignInModal from "@/components/modals/auth-modals/sign-in-modal";

import { LocateFixed, MapPin } from "lucide-react";
import { Info } from "lucide-react";
import moment from "moment";
import "moment-timezone";
import { Input } from "@/components/ui/input";
import { mapTimezone } from "@/lib/timezone-utils";
import Link from "next/link";
import { clearCart, reorderCartItems } from "@/store/order/order.slice";
import MealDonationBanner from "@/components/meal-donation-banner";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import SortableCartItem from "@/components/modals/sortable-cart-item";

// Define interface for branch data based on the sample response
interface IBranchResponse {
  statusCode: number;
  timestamp: string;
  method: string;
  path: string;
  message: string;
  data: {
    _id: string;
    name: string;
    restaurantId: string;
    address: string;
    phone: string;
    email: string;
    timezone: string;
    taxRate: number;
    stripeKey: string;
    doorDashKey: string;
    cuisineType: string[];
    hours: {
      storeHours: Array<{
        day: string;
        activeHours: Array<{ open: string; close: string }>;
        isClosed: boolean;
      }>;
      pickupHours: Array<{
        day: string;
        activeHours: Array<{ open: string; close: string }>;
        isClosed: boolean;
      }>;
      deliveryHours: Array<{
        day: string;
        activeHours: Array<{ open: string; close: string }>;
        isClosed: boolean;
      }>;
    };
    preparationTimeInMins: number[];
    branchId: string;
    createdAt: string;
    updatedAt: string;
    __v: number;
    location?: {
      type: string;
      coordinates: number[];
    };
    stripeInfo?: {
      stripeAccountId: string;
    };
  };
}

// Update the interface to include the address data type
interface AddressData {
  address: string;
  pincode: string;
  locality: string;
}

const CheckoutPage = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const appliedCouponCode = useSelector(
    (state: RootState) => state.system.appliedCouponCode
  );
  const cart = useSelector((state: RootState) => state?.order?.cart);
  const orderType = useSelector((state: RootState) => state?.order?.orderType);
  const cartUpdateProcessing = useSelector(
    (state: RootState) => state?.order?.cartUpdateProcessing
  );
  // Add couponApplying selector
  const couponApplying = useSelector(
    (state: RootState) => state?.order?.couponApplying
  );
  const removingCoupon = useSelector(
    (state: RootState) => state?.order?.removingCoupon
  );
  const cartItems = Array.isArray(cart?.items) ? cart.items : [];
  const customerInfo = useSelector(
    (state: RootState) => state?.system?.customerInfo
  );
  const userId = useSelector((state: RootState) => state?.system?.user?.user?.userId);
  const isAuthenticated = useSelector((state: RootState) => state?.system?.user?.isAuthenticated);

  // Fetch user rewards to calculate redeemable quantities
  const { data: rewardsData } = useQuery({
    queryKey: ["userRewards", userId],
    queryFn: () => UserService.getUserRewards(userId),
    retry: false,
    enabled: !!userId && isAuthenticated,
  });

  const userPoints = rewardsData?.data?.items?.[0]?.rewardPoints || 0;
  const [selectedBranch, setSelectedBranch] = React.useState<
    IBranchResponse["data"] | null
  >(null);

  // May be use in future (Tip)
  // const [tipPercentage, setTipPercentage] = React.useState<number>(0);
  // const [customTip, setCustomTip] = React.useState<string>("");
  // const [selectedTip, setSelectedTip] = React.useState<number | null>(20);

  const [clientSecret, setClientSecret] = React.useState<string | null>(null);
  const [orderId, setOrderId] = React.useState<string | null>(null);
  const [showPaymentForm, setShowPaymentForm] = React.useState(false);
  const [isCheckoutModalOpen, setCheckoutModalOpen] = React.useState(false);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [stripePromise, setStripePromise] = React.useState<Promise<any> | null>(
    null
  );
  const [razorpayLoaded, setRazorpayLoaded] = React.useState(false);
  const [paymentGateway, setPaymentGateway] = React.useState<"stripe" | "razorpay">("stripe");

  const user = useSelector((state: RootState) => state?.system?.user);
  const [includeUtensils, setIncludeUtensils] = React.useState(true);
  const [promotionalEmails, setPromotionalEmails] = React.useState(true);
  const [promotionalTexts, setPromotionalTexts] = React.useState(false);
  const [specialInstructions, setSpecialInstructions] = React.useState("");
  const [isLocationModalOpen, setLocationModalOpen] = React.useState(false);
  const [userLocation, setUserLocation] = React.useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [locationError, setLocationError] = React.useState<string | null>(null);
  const [isPickupModalOpen, setIsPickupModalOpen] = useState(false);
  const selectedOrder = useSelector(
    (state: RootState) => state?.order?.selectedOrder
  );
  const [couponInput, setCouponInput] = useState<string>("");
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  // Add phone error state
  const [phoneError, setPhoneError] = useState<string | null>(null);

  const { data: branchData, isLoading: branchLoading } = useQuery({
    queryKey: ["branch", cart?.branchId],
    queryFn: async () => {
      if (cart?.branchId) {
        return await MenuService.getBranchById(cart.branchId);
      }
      return null;
    },
    enabled: !!cart?.branchId,
  });

  useEffect(() => {
    if (branchData) {
      setSelectedBranch(branchData);
    }
  }, [branchData]);

  useEffect(() => {
    const loadStripeLibrary = async () => {
      try {
        const stripe = await loadStripe(
          process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!,
          {
            stripeAccount: selectedBranch?.stripeInfo?.stripeAccountId,
          }
        );
        setStripePromise(stripe);
      } catch (err) {
        setStripePromise(null);
      }
    };

    loadStripeLibrary();
  }, [selectedBranch?.stripeInfo?.stripeAccountId]);

  // Load Razorpay SDK
  useEffect(() => {
    const loadRazorpaySDK = () => {
      if (typeof window !== "undefined" && window.Razorpay) {
        setRazorpayLoaded(true);
        return;
      }

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => setRazorpayLoaded(true);
      script.onerror = () => {
        console.error("Failed to load Razorpay SDK");
        setRazorpayLoaded(false);
      };
      document.body.appendChild(script);
    };

    loadRazorpaySDK();
  }, []);

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Handle drag end
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = cartItems.findIndex((item: any) =>
        `${item.productId}-${item.cartItemId || item.branchId}-${cartItems.indexOf(item)}` === active.id
      );
      const newIndex = cartItems.findIndex((item: any) =>
        `${item.productId}-${item.cartItemId || item.branchId}-${cartItems.indexOf(item)}` === over.id
      );

      if (oldIndex !== -1 && newIndex !== -1) {
        const reorderedItems = arrayMove(cartItems, oldIndex, newIndex);
        dispatch(reorderCartItems(reorderedItems));
      }
    }
  };

  useEffect(() => {
    if (cart) {
      if ("getPromotionalEmails" in cart) {
        setPromotionalEmails(Boolean(cart.getPromotionalEmails));
      }

      if ("getPromotionalTexts" in cart) {
        setPromotionalTexts(Boolean(cart.getPromotionalTexts));
      }
    }
  }, [cart]);

  // Helper function to detect gateway from ID
  const detectGatewayFromId = (gatewayOrderId: string): "stripe" | "razorpay" => {
    if (!gatewayOrderId) return "stripe";

    if (gatewayOrderId.startsWith("pi_")) {
      return "stripe";
    } else if (gatewayOrderId.startsWith("order_")) {
      return "razorpay";
    }

    return "stripe"; // Default fallback
  };

  const formatTimeDisplay = (timeStr: any) => {
    if (
      selectedOrder?.time?.open === selectedOrder?.time?.closed &&
      selectedOrder?.date &&
      selectedBranch
    ) {
      // ASAP logic: Only show ASAP if branch is currently open for the selected order type and day
      const timezone = selectedBranch?.timezone || "UTC";
      const date = moment(selectedOrder.date).tz(mapTimezone(timezone)).toDate();
      const orderTypeKey =
        orderType === "pickup" ? "pickupHours" : "deliveryHours";
      const dayOfWeek = format(date, "EEEE").toLowerCase();
      let isWithinAnyInterval = false;
      const todaySchedule = selectedBranch?.hours?.[orderTypeKey]?.find(
        (schedule: any) => schedule.day === dayOfWeek && !schedule.isClosed
      );
      if (todaySchedule && todaySchedule.activeHours) {
        const now = moment().tz(mapTimezone(timezone));
        for (const slot of todaySchedule.activeHours) {
          const [openHours, openMinutes] = slot.open.split(":").map(Number);
          const [closeHours, closeMinutes] = slot.close.split(":").map(Number);
          const openTime = moment().tz(mapTimezone(timezone)).set({
            hour: openHours,
            minute: openMinutes,
            second: 0,
            millisecond: 0,
          });
          const closeTime = moment().tz(mapTimezone(timezone)).set({
            hour: closeHours,
            minute: closeMinutes,
            second: 0,
            millisecond: 0,
          });
          if (now.isBetween(openTime, closeTime, null, "[)")) {
            isWithinAnyInterval = true;
            break;
          }
        }
      }
      const bufferTimeInMins =
        orderType === "delivery"
          ? Number(selectedBranch?.preparationTimeInMins) + 25
          : Number(selectedBranch?.preparationTimeInMins) || 15;
      if (isWithinAnyInterval) {
        return `ASAP - ${bufferTimeInMins} mins`;
      } else {
        // If not within interval, just show the time as normal
        if (!timeStr) return "";
        const [hours, minutes] = timeStr.split(":");
        return moment().set({ hour: parseInt(hours), minute: parseInt(minutes) }).format("h:mm a");
      }
    }

    if (!timeStr) return "";
    const [hours, minutes] = timeStr.split(":");
    return moment().set({ hour: parseInt(hours), minute: parseInt(minutes) }).format("h:mm a");
  };

  const handleOrder = async () => {
    try {
      if (!user?.user?.userId) {
        toast.error("User ID not found. Please try again or log in.");
        throw new Error("User ID not found");
      }

      let orderData = {
        orderDate: moment(selectedOrder?.date).format("YYYY-MM-DD"),
        orderTime: {
          from: selectedOrder?.time?.open,
          to: selectedOrder?.time?.closed,
        },
        userId: user.user.userId,
        customerInfo: {
          firstName: customerInfo.firstName,
          lastName: customerInfo.lastName,
          email: customerInfo.email,
          phoneNumber: customerInfo.phoneNumber,
        },
        includeUtensils: includeUtensils,
        getPromotionalEmails: promotionalEmails,
        getPromotionalTexts: promotionalTexts,
        specialInstruction: specialInstructions,
        connectedAccountId: selectedBranch?.stripeInfo?.stripeAccountId,
        deliveryTipAmount: 0,

        // deliveryTipAmount: Math.round(deliveryTipAmount * 1e2) / 1e2,
      };

      if (cart?.orderType === "delivery") {
        const addressData: any = {
          apartment: customerInfo.address?.apartment || "",
          streetAddress: customerInfo.address?.streetAddress || "",
          city: customerInfo.address?.city || "",
          zipCode: customerInfo.address?.zipCode || "",
        };

        addressData.location = customerInfo.location;

        orderData.address = addressData;
      }

      const response = await UserService.createOrder(orderData);

      if (response?.data?.order?.orderId) {
        setOrderId(response.data.order.orderId);

        if (response?.data?.clientSecret) {
          setClientSecret(response.data.clientSecret);

          // Detect payment gateway
          const gateway = response?.data?.gateway ||
            detectGatewayFromId(response.data.gatewayOrderId || response.data.clientSecret);
          setPaymentGateway(gateway);
          console.log("Payment gateway detected:", gateway);

          return true;
        } else {
          // If total is zero and no clientSecret, just go to order details and clear cart and coupon
          if (total === 0) {
            toast.success("Order placed successfully!");
            dispatch(clearAppliedCoupon());
            dispatch(clearCart());
            router.push(`/order?orderId=${response.data.order.orderId}`);
            return false;
          }
          toast.error("Could not initialize payment. Please try again.");
          throw new Error("No client secret in response");
        }
      } else {
        toast.error("Could not create order. Please try again.");
        throw new Error("No orderId in response");
      }
    } catch (error) {
      throw error;
    }
  };

  const handlePaymentError = (error: any) => {
    toast.error("Payment failed. Please try again.");
  };

  const handlePaymentSuccess = (orderIdParam?: string) => {
    toast.success("Payment successful! Your order has been placed.");
    // Clear applied coupon and cart after successful payment
    dispatch(clearAppliedCoupon());
    dispatch(clearCart());
    // Redirect to order details page (same as Stripe)
    const redirectOrderId = orderIdParam || orderId;
    if (redirectOrderId) {
      router.push(`/order?orderId=${redirectOrderId}`);
    } else {
      router.push("/orders");
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    dispatch(setCustomerInfo({ ...customerInfo, [name]: value }));
    // Clear phone error if editing phone
    if (name === "phoneNumber") setPhoneError(null);
  };

  // May be in future we use Tips
  // const handleTipChange = (percentage: number) => {
  //   if (selectedTip === percentage) {
  //     setTipPercentage(0);
  //     setSelectedTip(null);
  //     setCustomTip("");
  //     dispatch(setCustomerInfo({ ...customerInfo, deliveryTipAmount: 0 }));
  //   } else {
  //     const tipAmount = parseFloat((subtotal * (percentage / 100)).toFixed(2));
  //     setTipPercentage(tipAmount);
  //     setSelectedTip(percentage);
  //     setCustomTip("");
  //     dispatch(
  //       setCustomerInfo({ ...customerInfo, deliveryTipAmount: tipAmount })
  //     );
  //   }
  // };

  // const handleCustomTipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const inputValue = e.target.value;

  //   if (
  //     inputValue === "" ||
  //     (/^\d+$/.test(inputValue) && parseInt(inputValue) <= 1000)
  //   ) {
  //     setCustomTip(inputValue);
  //     const numericValue = parseInt(inputValue) || 0;
  //     setTipPercentage(0);
  //     setSelectedTip(null);
  //     dispatch(
  //       setCustomerInfo({ ...customerInfo, deliveryTipAmount: numericValue })
  //     );
  //   }
  // };

  // Coupon apply handler
  const handleApplyCoupon = () => {
    if (!couponInput.trim()) return;
    // If user is not authenticated, open sign-in modal and return
    if (!user?.isAuthenticated) {
      setIsSignInOpen(true);
      return;
    }
    // Set couponApplying to true
    dispatch({ type: "order/setCouponApplying", payload: true });
    dispatch(setAppliedCoupon({ couponCode: couponInput.trim() }));
    if (cart && cart.items && cart.items.length > 0) {
      dispatch({
        type: ORDER_SAGA_ACTIONS.UPDATE_CART_COUPON,
        payload: {},
      });
    }
    // setCouponInput("");
  };

  // Coupon remove handler
  const handleRemoveCoupon = () => {
    dispatch({ type: "order/setRemovingCoupon", payload: true });
    // dispatch(orderSlice.actions.setRemovingCoupon(true)); 
    dispatch(clearAppliedCoupon());
    if (cart && cart.items && cart.items.length > 0) {
      dispatch({
        type: ORDER_SAGA_ACTIONS.UPDATE_CART_COUPON,
        payload: {},
      });
    }
    setCouponInput("");
  };

  const subtotal = cart?.subtotal || 0;
  const deliveryFee = cart?.deliveryFee || 0;
  const taxes = cart?.taxes || 0;
  const platformFee = cart?.platformFee || 0;
  // const customTipValue = customTip ? parseInt(customTip) : 0;
  const deliveryTipAmount = 0

  // const deliveryTipAmount = customTip
  //   ? customTipValue
  //   : selectedTip
  //     ? (subtotal * selectedTip) / 100
  //     : 0;
  const couponDiscountAmount = cart?.couponDiscountAmount || 0;
  const pointsToBeRedeemed = cart?.pointsToBeRedeemed || 0;

  // Calculate total manually to ensure delivery fee is always included
  // Formula: subtotal + taxes + platformFee + deliveryFee (if delivery) + deliveryTipAmount - couponDiscountAmount - pointsToBeRedeemed
  const total =
    subtotal +
    taxes +
    platformFee +
    (orderType === "delivery" ? deliveryFee : 0) +
    deliveryTipAmount -
    couponDiscountAmount -
    pointsToBeRedeemed;

  const handleProceedToPayment = async () => {
    setIsProcessing(true);

    try {
      // First check if pickup/delivery time is selected
      if (
        !selectedOrder?.date ||
        !selectedOrder?.time?.open ||
        !selectedOrder?.time?.closed
      ) {
        setIsProcessing(false);
        setIsPickupModalOpen(true);
        toast.info(`Please select a ${orderType} time first`);
        return;
      }

      // Validate user information
      if (
        !customerInfo?.firstName?.trim() ||
        !customerInfo?.email?.trim() ||
        !customerInfo?.phoneNumber?.trim()
      ) {
        throw new Error(
          "Please fill in all required user information (First Name, Email, Phone Number)"
        );
      }

      // Phone validation for unauthenticated users
      if (!user?.isAuthenticated) {
        // Remove +91 and check for 10 digits
        const phone = (customerInfo?.phoneNumber || "").replace(/^\+91/, "");
        if (!/^\d{10}$/.test(phone)) {
          setPhoneError("Phone number is not valid");
          setIsProcessing(false);
          return;
        }
      }

      // Call handleOrder which will get the client secret
      await handleOrder();
      // If successful (no errors thrown), open the modal
      setCheckoutModalOpen(true);
    } catch (error) {
      toast.error(
        error?.response?.data?.message || error?.message || "An error occurred"
      );
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    if (isLocationModalOpen) {
      getUserLocation();
    }
  }, [isLocationModalOpen]);

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,

          });
          setLocationError(null);
        },
        (error) => {
          setLocationError(
            "Unable to get your current location. Please allow location access."
          );
        }
      );
    } else {
      setLocationError("Geolocation is not supported by your browser.");
    }
  };

  const handleLocationConfirm = (locationData: {
    lat: number;
    lng: number;
    addressData?: AddressData | null;
  }) => {
    if (locationData.addressData) {
      const { locality, pincode } = locationData.addressData;

      dispatch(
        setCustomerInfo({
          ...customerInfo,
          address: {
            ...customerInfo.address,
            city: locality || customerInfo.address?.city || "",
            zipCode: pincode || customerInfo.address?.zipCode || "",
          },
        })
      );

      toast.success("Location and address details updated successfully!");
    } else {
      toast.success("Location updated successfully!");
    }

    setLocationModalOpen(false);
  };

  return (
    <>
      <main className="max-w-screen-2xl space-y-4 mx-auto pb-14 mt-4">
        <CheckoutBreadcrumb branchId={selectedBranch?.branchId} />
        <section className="">
          <div className="flex flex-col md:flex-row gap-3 h-full ">
            {/* info section */}
            <div className="w-full md:w-[60%] py-6 space-y-3">
              <div className="flex flex-col gap-2">
                <span className="font-montserrat font-bold text-lg md:text-xl px-3">
                  Order Info
                </span>
                <div className="bg-white rounded-xl p-3 space-y-3">
                  {branchLoading ? (
                    <div className="p-4 text-center w-full h-20 rounded-lg bg-zinc-200 animate-pulse"></div>
                  ) : selectedBranch ? (
                    <>
                      <div className="bg-zinc-200 flex flex-col md:flex-row justify-between gap-3 font-montserrat font-medium md:text-lg p-2 rounded-lg">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-5 h-5 text-primary" />
                          <span className="capitalize">
                            {orderType} from {selectedBranch.name}
                          </span>
                        </div>

                        <button
                          onClick={() => setIsPickupModalOpen(true)}
                          className="w-fit rounded-lg py-2 px-3 bg-primary text-white hover:bg-primary-hover font-montserrat font-medium flex flex-row items-center justify-center gap-1 text-sm flex-nowrap"
                        >
                          {selectedOrder?.date && selectedOrder?.time?.open
                            ? `${orderType === "pickup" ? "Pickup" : "Delivery"
                            } | ${format(
                              moment(selectedOrder.date)
                                .tz(selectedBranch?.timezone || "UTC")
                                .toDate(),
                              "MMMM do"
                            )} at ${formatTimeDisplay(
                              selectedOrder.time.open
                            )}`
                            : `Schedule ${orderType === "pickup" ? "Pickup" : "Delivery"
                            } Time`}

                          <ChevronsUpDown className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="font-montserrat space-y-1">
                        <div className="font-montserrat font-medium text-base lg:text-2xl">
                          {selectedBranch.name}
                        </div>
                        <div className="text-sm md:text-base">
                          {selectedBranch.address}
                        </div>

                        <div className="mt-2">
                          <OrderTypeSwitcher
                            branchId={selectedBranch.branchId}
                            onSwitch={() => { }}
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="p-4 text-center text-red-500">
                      No branch information available. Please select a branch.
                    </div>
                  )}

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="utensils"
                      checked={includeUtensils}
                      onCheckedChange={(checked) =>
                        setIncludeUtensils(checked as boolean)
                      }
                      className="!accent-primary"
                    />
                    <label
                      htmlFor="utensils"
                      className="font-montserrat leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-sm md:text-base cursor-pointer"
                    >
                      Include cutlery and tissues
                    </label>
                  </div>
                  <div className="flex flex-col gap-1 relative">
                    <label
                      htmlFor="specialInstructions"
                      className="font-montserrat text-sm md:text-base"
                    >
                      Special Instructions
                    </label>
                    <textarea
                      id="specialInstructions"
                      value={specialInstructions}
                      onChange={(e) => {
                        if (e.target.value.length <= 100) {
                          setSpecialInstructions(e.target.value);
                        }
                      }}
                      maxLength={100}
                      placeholder="Add any special instructions for your order here..."
                      className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary min-h-[80px] resize-none font-montserrat text-sm"
                    />
                    <div className="absolute bottom-2 right-3 text-gray-400 text-xs font-montserrat">
                      {100 - specialInstructions.length}/100 characters
                      remaining
                    </div>
                  </div>
                </div>
              </div>

              {orderType === "delivery" && (
                <div className="flex flex-col gap-2">
                  <span className="font-montserrat font-bold text-lg md:text-xl px-3">
                    Delivery Details
                  </span>
                  <div className="bg-white rounded-xl p-3 space-y-3">
                    <div className="flex items-center gap-2">
                      <MapPinHouse className="w-5 h-5 text-primary" />
                      <div>
                        Delivering to{" "}
                        <span className="font-medium">
                          {customerInfo.address.streetAddress}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {!user?.isAuthenticated && (
                <div className="flex flex-col gap-2">
                  <span className="font-montserrat font-bold text-lg md:text-xl px-3">
                    Your Info
                  </span>
                  <div className="bg-white rounded-xl p-3 space-y-3">
                    <div className="flex flex-col gap-3">
                      <div className="font-montserrat grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label htmlFor="firstName" className="font-montserrat">
                            First Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            id="firstName"
                            name="firstName"
                            className="w-full px-3 py-2 border-2 h-[40px] border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="e.g., John"
                            value={customerInfo?.firstName}
                            onChange={handleInputChange}
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label htmlFor="lastName" className="font-montserrat">
                            Last Name
                          </label>
                          <input
                            type="text"
                            id="lastName"
                            name="lastName"
                            className="w-full px-3 py-2 border-2 h-[40px] border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="e.g., Doe"
                            value={customerInfo?.lastName}
                            onChange={handleInputChange}
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label htmlFor="email" className="font-montserrat">
                            Email <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="email"
                            id="email"
                            name="email"
                            className="w-full px-3 py-2 border-2 h-[40px] border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="e.g., johndoe@gmail.com"
                            value={customerInfo?.email}
                            onChange={handleInputChange}
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label htmlFor="phone" className="font-montserrat">
                            Phone Number <span className="text-red-500">*</span>
                          </label>
                          <PhoneInput
                            country={"in"}
                            onlyCountries={["in"]}
                            disableDropdown={true}
                            countryCodeEditable={false}
                            value={customerInfo?.phoneNumber || ""}
                            onChange={(phone) => {
                              dispatch(
                                setCustomerInfo({
                                  ...customerInfo,
                                  phoneNumber: "+" + phone,
                                })
                              );
                              setPhoneError(null);
                            }}
                            containerClass="!w-full !font-montserrat !font-medium !text-zinc-700 !rounded-lg"
                            inputClass="!w-full !py-2 !h-[40px] !border-2 !rounded-lg !border-gray-300"
                            buttonClass="!border-2 !border-gray-300 !rounded-l-lg"
                            inputStyle={{
                              width: "100%",
                              fontSize: "16px",
                            }}
                          />
                          {phoneError && (
                            <span className="text-red-500 text-xs mt-1">
                              {phoneError}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="hidden md:block bg-white rounded-xl p-3 space-y-3">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center space-x-2 cursor-pointer">
                    <Checkbox
                      checked={promotionalEmails}
                      onCheckedChange={(checked) =>
                        setPromotionalEmails(checked as boolean)
                      }
                      id="promotionalEmails"
                      className="!accent-primary"
                    />
                    <label
                      htmlFor="promotionalEmails"
                      className="font-montserrat leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-sm md:text-base cursor-pointer"
                    >
                      Get promotional emails from {selectedBranch?.name}
                    </label>
                  </div>
                  <div className="flex items-center space-x-2 cursor-pointer">
                    <Checkbox
                      checked={promotionalTexts}
                      onCheckedChange={(checked) =>
                        setPromotionalTexts(checked as boolean)
                      }
                      id="promotionalTexts"
                      className="!accent-primary"
                    />
                    <label
                      htmlFor="promotionalTexts"
                      className="font-montserrat leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-sm md:text-base cursor-pointer"
                    >
                      Get promotional texts from {selectedBranch?.name}
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* cart items section */}
            <div className="w-full md:w-[40%] space-y-4 border-l border-zinc-300 p-0 md:p-3 ">
              <div className="min-h-[200px] max-h-[500px] overflow-y-auto">
                <ScrollArea className="h-full pr-0 md:pr-4">
                  <div className="space-y-2 pb-2">
                    {cartItems.length === 0 ? (
                      <div className="flex items-center justify-center py-6">
                        <NoData icon="cart" text="Your cart is empty" />
                      </div>
                    ) : (
                      cartItems.map((item: any, index: number) => (
                        <CartItemCard
                          key={`${item.productId}-${item.branchId || ""
                            }-${index}`}
                          name={item?.name}
                          productName={item?.productName}
                          price={item?.price}
                          image={item?.image}
                          onModify={() => console.log(`Modify ${item.id}`)}
                          onRemove={() => console.log(`Remove ${item.id}`)}
                          cart={cart}
                          item={item}
                          isSmallButton={true}
                          existingItemIndex={index}
                          userPoints={userPoints}
                        />
                      ))
                    )}
                  </div>
                </ScrollArea>
              </div>

              {cartItems.length > 0 && (
                <>
                  <div className="block md:hidden bg-white rounded-xl p-3 space-y-3">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center space-x-2 cursor-pointer">
                        <Checkbox
                          checked={promotionalEmails}
                          onCheckedChange={(checked) =>
                            setPromotionalEmails(checked as boolean)
                          }
                          id="promotionalEmails"
                          className="!accent-primary"
                        />
                        <label
                          htmlFor="promotionalEmails"
                          className="font-montserrat leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-sm md:text-base cursor-pointer"
                        >
                          Get promotional emails from {selectedBranch?.name}
                        </label>
                      </div>
                      <div className="flex items-center space-x-2 cursor-pointer">
                        <Checkbox
                          checked={promotionalTexts}
                          onCheckedChange={(checked) =>
                            setPromotionalTexts(checked as boolean)
                          }
                          id="promotionalTexts"
                          className="!accent-primary"
                        />
                        <label
                          htmlFor="promotionalTexts"
                          className="font-montserrat leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-sm md:text-base cursor-pointer"
                        >
                          Get promotional texts from {selectedBranch?.name}
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* <div className="bg-white rounded-lg p-3 space-y-2">
                    <div className="font-montserrat font-medium text-lg">
                      Add a Tip
                    </div>
                    <div
                      className="flex items-center h-18 gap-2 text-sm md:text-base font-montserrat overflow-x-auto pb-4 md:pb-0"
                      style={{ scrollbarWidth: "none" }}
                    >
                      <div
                        className={`h-full flex flex-col rounded-lg p-2 cursor-pointer ${
                          selectedTip === 10
                            ? "bg-primary text-white"
                            : "bg-zinc-300"
                        }`}
                        onClick={() => handleTipChange(10)}
                      >
                        <span>10%</span>
                        <span><span className="font-sans">₹</span>{(subtotal * 0.1).toFixed(2)}</span>
                      </div>
                      <div
                        className={`h-full flex flex-col rounded-lg p-2 cursor-pointer ${
                          selectedTip === 15
                            ? "bg-primary text-white"
                            : "bg-zinc-300"
                        }`}
                        onClick={() => handleTipChange(15)}
                      >
                        <span>15%</span>
                        <span><span className="font-sans">₹</span>{(subtotal * 0.15).toFixed(2)}</span>
                      </div>
                      <div
                        className={`h-full flex flex-col rounded-lg p-2 cursor-pointer ${
                          selectedTip === 20
                            ? "bg-primary text-white"
                            : "bg-zinc-300"
                        }`}
                        onClick={() => handleTipChange(20)}
                      >
                        <span>20%</span>
                        <span><span className="font-sans">₹</span>{(subtotal * 0.2).toFixed(2)}</span>
                      </div>
                      <div
                        className={` justify-center h-full flex flex-col rounded-lg p-2 ${
                          customTip ? "bg-primary text-white" : "bg-zinc-300"
                        }`}
                      >
                        <span>Custom</span>
                        <Input
                          type="number"
                          max={1000}
                          min={1}
                          value={customTip}
                          onChange={handleCustomTipChange}
                          className="w-full py-0 md:py-1 h-fit bg-white px-2 focus:outline-none !focus:ring-2 !focus:ring-primary text-zinc-900"
                          placeholder="Tip"
                          pattern="\d*"
                        />
                      </div>
                    </div>
                  </div> */}

                  {/* Coupons Section */}
                  {/* Only show coupon section if user is authenticated */}
                  <div className="bg-white rounded-lg p-3 space-y-2">


                    <div className="font-montserrat font-medium text-lg mb-2">
                      Coupons
                    </div>
                    {/* Always show input and button when no coupon is applied */}
                    {(!appliedCouponCode || couponApplying) && (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          className="flex-1 px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary font-montserrat text-sm"
                          placeholder="Enter coupon code"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !couponApplying)
                              handleApplyCoupon();
                          }}
                          disabled={couponApplying}
                        />
                        <button
                          className="bg-primary hover:bg-primary-hover text-white font-montserrat font-medium px-4 py-2 rounded-lg disabled:opacity-60 flex items-center justify-center"
                          onClick={handleApplyCoupon}
                          disabled={!couponInput.trim() || couponApplying}
                        >
                          {couponApplying && (
                            <svg
                              className="animate-spin h-5 w-5 mr-2 text-white"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                            >
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                              ></circle>
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8v8z"
                              ></path>
                            </svg>
                          )}
                          {couponApplying ? "Applying..." : "Apply Coupon"}
                        </button>
                      </div>
                    )}
                    {/* Show coupon code with remove button when coupon is applied and not applying */}
                    {appliedCouponCode && !couponApplying && (
                      <div className="flex items-center justify-between bg-[#E0EDEC] px-3 py-2 rounded-lg">
                        <span className="flex items-center gap-2 font-montserrat text-base text-[#333333]">
                          <Tag size={16} />
                          {appliedCouponCode}
                        </span>
                        <button
                          className="ml-2 text-zinc-500 hover:text-red-500 font-bold text-lg px-2"
                          onClick={handleRemoveCoupon}
                          aria-label="Remove coupon"
                        >
                          ×
                        </button>
                      </div>
                    )}
                  </div>
                  {/* End Coupons Section */}

                  < div className="bg-white p-3 space-y-2 rounded-lg font-montserrat" >
                    <div className="font-medium text-lg">Order Summary</div>
                    <MealDonationBanner />
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <div>Subtotal</div>
                        <div><span className="font-sans">₹</span>{(subtotal || 0)?.toFixed(2)}</div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          Taxes
                          <div className="relative inline-block">
                            <button
                              type="button"
                              className="inline-flex items-center justify-center p-1"
                              onMouseEnter={(e) => {
                                const tooltip =
                                  e.currentTarget.nextElementSibling;
                                if (tooltip)
                                  (tooltip as HTMLElement).style.display =
                                    "block";
                              }}
                              onMouseLeave={(e) => {
                                const tooltip =
                                  e.currentTarget.nextElementSibling;
                                if (tooltip)
                                  (tooltip as HTMLElement).style.display =
                                    "none";
                              }}
                              onClick={(e) => {
                                const tooltip =
                                  e.currentTarget.nextElementSibling;
                                if (tooltip) {
                                  const isVisible =
                                    (tooltip as HTMLElement).style.display ===
                                    "block";
                                  (tooltip as HTMLElement).style.display =
                                    isVisible ? "none" : "block";
                                }
                              }}
                            >
                              <Info className="h-4 w-4 text-gray-500 hover:text-primary transition-colors cursor-pointer" />
                            </button>
                            <div className="absolute z-50 hidden bg-white p-3 shadow-lg rounded-md border border-gray-200 w-48 -left-20 top-6">
                              <div className="space-y-2 text-sm w-full">

                                <div className="flex flex-col gap-1 pt-2 border-gray-100">
                                  <div className="flex justify-between items-center text-xs">
                                    <span className="text-gray-600">SGST</span>
                                    <span className="font-medium">
                                      <span className="font-sans">₹</span>{(taxes / 2).toFixed(2)}
                                    </span>
                                  </div>
                                  <div className="flex justify-between items-center text-xs">
                                    <span className="text-gray-600">CGST</span>
                                    <span className="font-medium">
                                      <span className="font-sans">₹</span>{(taxes / 2).toFixed(2)}
                                    </span>
                                  </div>

                                </div>
                              </div>
                              <div className="absolute w-3 h-3 bg-white transform rotate-45 -top-1.5 left-[82px] border-t border-l border-gray-200"></div>
                            </div>
                          </div>
                        </div>
                        <div>
                          <span className="font-sans">₹</span>
                          {((taxes || 0))?.toFixed(
                            2
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>Platform Fee</div>
                        <div><span className="font-sans">₹</span> {(platformFee || 0)?.toFixed(2)}</div>
                      </div>
                      {deliveryTipAmount > 0 && <div className="flex items-center justify-between">
                        <div>Tip</div>
                        <div><span className="font-sans">₹</span> {(deliveryTipAmount || 0)?.toFixed(2)}</div>
                      </div>}
                      {orderType === "delivery" && (
                        <div className="flex items-center justify-between">
                          <div>Delivery Fee</div>
                          {cartUpdateProcessing ? (
                            <div className="w-16 h-6 bg-gray-200 animate-pulse rounded"></div>
                          ) : (
                            <div><span className="font-sans">₹</span>{(deliveryFee || 0)?.toFixed(2)}</div>
                          )}
                        </div>
                      )}

                      {/* Coupon Discount Amount */}
                      {couponDiscountAmount > 0 && (
                        <div className="flex items-center justify-between text-green-600">
                          <div>Discount</div>
                          {removingCoupon ? (
                            <div className="w-20 h-7 bg-gray-200 animate-pulse rounded"></div>
                          ) : (
                            <div>
                              -<span className="font-sans">₹</span>
                              {couponDiscountAmount?.toFixed(2)}
                            </div>
                          )}
                        </div>
                      )}
                      {cart?.pointsToBeRedeemed > 0 && (
                        <div className="flex items-center justify-between text-red-600">
                          <div>Redeemed Points</div>
                          <div>
                            -<span className="font-sans">₹</span>{(cart?.pointsToBeRedeemed || 0)?.toFixed(2)}
                          </div>
                        </div>
                      )}
                      <Separator
                        className="bg-zinc-300"
                        orientation="horizontal"
                      />

                      <div className="flex items-center justify-between text-lg  font-medium">
                        <div>Total</div>
                        {removingCoupon || cartUpdateProcessing ? (
                          <div className="w-20 h-7 bg-gray-200 animate-pulse rounded"></div>
                        ) : (
                          <div><span className="font-sans">₹</span>{total?.toFixed(2)}</div>
                        )}
                      </div>
                    </div>

                    {
                      cart?.totalPointsToBeAdded > 0 && (
                        <div className="bg-primary-light p-2 rounded-lg font-montserrat flex justify-center font-medium items-center text-sm md:text-base">
                          {user?.isAuthenticated
                            ? `Awesome 🎉! This order earns you ${cart?.totalPointsToBeAdded} reward points`
                            : `Sign in to earn ${cart?.totalPointsToBeAdded} reward points`}
                        </div>
                      )
                    }

                    <button
                      onClick={handleProceedToPayment}
                      disabled={isProcessing}
                      className="bg-primary hover:bg-primary-hover text-white font-montserrat font-medium w-full text-lg p-2 rounded-lg disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {isProcessing
                        ? "Please Wait..."
                        : total === 0
                          ? "Place Order"
                          : "Proceed to Payment"}
                    </button>

                    {
                      !user?.isAuthenticated && (
                        <div>
                          <div className="text-xs text-zinc-500 leading-tight">
                            By signing up, you agree to receive email and SMS
                            notifications from {selectedBranch?.name} and our
                            technology partner, zerv, for order updates and account
                            access. You can choose to receive promotional emails or
                            texts (msg & data rates may apply) by selecting the
                            corresponding options on this page. You can opt out of
                            marketing messages at any time by clicking "unsubscribe"
                            in emails or replying "STOP" to text messages. By
                            continuing, you consent to our{" "}
                            <Link
                              href="/terms-of-use"
                              className="underline hover:text-primary"
                              target="_blank"
                            >
                              Terms of Use
                            </Link>{" "}
                            and{" "}
                            <Link
                              href="/privacy-policy"
                              className="underline hover:text-primary"
                              target="_blank"
                            >
                              Privacy Policy
                            </Link>
                            .
                          </div>
                        </div>)
                    }
                  </div >
                </>
              )}
            </div >
          </div >
        </section >

        <CheckoutConfirmationModal
          open={isCheckoutModalOpen}
          onOpenChange={setCheckoutModalOpen}
          clientSecret={clientSecret}
          stripePromise={stripePromise}
          orderId={orderId}
          total={total}
          gateway={paymentGateway}
          customerInfo={customerInfo}
          onSuccess={handlePaymentSuccess}
          onError={handlePaymentError}
        />

        {/* Add the location search modal */}
        <LocationSearchModal
          isOpen={isLocationModalOpen}
          onClose={() => setLocationModalOpen(false)}
          userLocation={userLocation}
          locationError={locationError}
          onLocationConfirm={handleLocationConfirm}
        />

        {/* Add the select pickup modal */}
        <SelectPickupModal
          open={isPickupModalOpen}
          onOpenChange={setIsPickupModalOpen}
          branch={selectedBranch}
        />
        {/* Sign In Modal for coupon application */}
        <SignInModal open={isSignInOpen} onOpenChange={setIsSignInOpen} />
      </main >
    </>
  );
};

export default CheckoutPage;
