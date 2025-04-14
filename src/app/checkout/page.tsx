"use client";

import { MenuService } from "@/services/menu.service";
import { UserService } from "@/services/user.service";
import { loadStripe } from "@stripe/stripe-js";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ChevronsUpDown } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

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
import { setCustomerInfo } from "@/store/system/system.slice";
import { LocateFixed, MapPin } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";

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
  const cart = useSelector((state: RootState) => state?.order?.cart);
  const orderType = useSelector((state: RootState) => state?.order?.orderType);
  const cartItems = Array.isArray(cart?.items) ? cart.items : [];
  const customerInfo = useSelector(
    (state: RootState) => state?.system?.customerInfo
  );
  const [selectedBranch, setSelectedBranch] = React.useState<
    IBranchResponse["data"] | null
  >(null);
  const [tipPercentage, setTipPercentage] = React.useState<number>(0);
  const [customTip, setCustomTip] = React.useState<string>("");
  const [selectedTip, setSelectedTip] = React.useState<number | null>(20);
  const [clientSecret, setClientSecret] = React.useState<string | null>(null);
  const [orderId, setOrderId] = React.useState<string | null>(null);
  const [showPaymentForm, setShowPaymentForm] = React.useState(false);
  const [isCheckoutModalOpen, setCheckoutModalOpen] = React.useState(false);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [stripePromise, setStripePromise] = React.useState<Promise<any> | null>(
    null
  );

  // Add userId from Redux state
  const user = useSelector((state: RootState) => state?.system?.user);
  // Add state for utensils preference
  const [includeUtensils, setIncludeUtensils] = React.useState(false);
  // Add new state for special instructions
  const [specialInstructions, setSpecialInstructions] = React.useState("");
  // Add new state for controlling the location modal
  const [isLocationModalOpen, setLocationModalOpen] = React.useState(false);
  // Add state for user's location and location error
  const [userLocation, setUserLocation] = React.useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [locationError, setLocationError] = React.useState<string | null>(null);
  const [isPickupModalOpen, setIsPickupModalOpen] = useState(false);
  const selectedOrder = useSelector(
    (state: RootState) => state?.order?.selectedOrder
  );

  const totalPrice = cartItems.reduce(
    (sum, item) =>
      sum +
      (typeof item.price === "number" ? item.price : 0) *
        (typeof item.quantity === "number" ? item.quantity : 1),
    0
  );

  const totalPriceWithTip =
    totalPrice +
    (tipPercentage > 0 ? tipPercentage : customTip ? parseInt(customTip) : 0);

  // Query to fetch branch details using branchId from cart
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

  // Set branch data when it's loaded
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

  // Helper function to get current day's pickup hours
  const getCurrentDayPickupHours = () => {
    if (!selectedBranch?.hours?.pickupHours) return null;

    const days = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ];
    const today = days[new Date().getDay()];

    const todayHours = selectedBranch.hours.pickupHours.find(
      (dayHours) => dayHours.day.toLowerCase() === today
    );

    if (!todayHours || todayHours.isClosed || !todayHours.activeHours.length) {
      return "Closed today";
    }

    return todayHours.activeHours
      .map((hours) => `${hours.open} - ${hours.close}`)
      .join(", ");
  };

  const handleOrder = async () => {
    try {
      if (!user?.user?.userId) {
        toast.error("User ID not found. Please try again or log in.");
        throw new Error("User ID not found");
      }

      let orderData = {
        orderDate: selectedOrder?.date,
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
        specialInstruction: specialInstructions,
        connectedAccountId: selectedBranch?.stripeInfo?.stripeAccountId,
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
        orderData.deliveryTipAmount = deliveryTipAmount;
      }

      // Create order first
      const response = await UserService.createOrder(orderData);

      if (response?.data?.order?.orderId) {
        setOrderId(response.data.order.orderId);

        // Then create a payment intent for this order
        const paymentData = {
          orderId: response.data.orderId,
          amount: Math.round(totalPriceWithTip * 100), // Convert to cents for Stripe
          currency: "usd",
        };

        if (response?.data?.clientSecret) {
          setClientSecret(response.data.clientSecret);
          return true;
        } else {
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

  // Handle payment error
  const handlePaymentError = (error) => {
    toast.error("Payment failed. Please try again.");
  };

  // Handle payment success
  const handlePaymentSuccess = () => {
    toast.success("Payment successful! Your order has been placed.");
    // Redirect to order confirmation page or home page
    router.push("/orders");
  };

  // Function to handle customer info change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    dispatch(setCustomerInfo({ ...customerInfo, [name]: value }));
  };

  
  // Function to calculate and set the delivery tip amount
  const handleTipChange = (percentage: number) => {
    // If the same tip percentage is clicked again, deselect it
    if (selectedTip === percentage) {
      setTipPercentage(0);
      setSelectedTip(null);
      setCustomTip("");
      dispatch(setCustomerInfo({ ...customerInfo, deliveryTipAmount: 0 }));
    } else {
      // Otherwise, select the new percentage
      // const percentage = 20;
      const tipAmount = parseFloat((subtotal * (percentage / 100)).toFixed(2));
      setTipPercentage(tipAmount);
      setSelectedTip(percentage);
      setCustomTip("");
      dispatch(
        setCustomerInfo({ ...customerInfo, deliveryTipAmount: tipAmount })
      );
    }
  };

  const handleCustomTipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;

    // Only allow numbers
    if (inputValue === "" || /^\d+$/.test(inputValue)) {
      setCustomTip(inputValue);
      const numericValue = parseInt(inputValue) || 0;
      setTipPercentage(0); // Reset percentage tip when custom tip is used
      setSelectedTip(null);
      dispatch(
        setCustomerInfo({ ...customerInfo, deliveryTipAmount: numericValue })
      );
    }
  };

  // Add this new handler for address changes
  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    dispatch(
      setCustomerInfo({
        ...customerInfo,
        address: {
          ...customerInfo.address,
          [name]: value,
        },
      })
    );
  };
  // const subtotal = cart?.subtotal || 0;
  // const taxes = cart?.taxes || 0;
  // const platformFee = cart?.platformFee || 0;
  // const pointsRedeemed = cart?.pointsToBeRedeemed || 0;
  
  // const customTipValue = customTip ? parseFloat(customTip) : 0;
  // const deliveryTipAmount = customTip
  //   ? customTipValue
  //   : selectedTip
  //   ? (subtotal * selectedTip) / 100
  //   : 0;
  
  // const total =
  //   subtotal + taxes + platformFee + deliveryTipAmount - pointsRedeemed;
    
  const subtotal = cart?.subtotal || 0;
  const taxes = cart?.taxes || 0;
  const tips = cart?.tips || 0;
  // Calculate the numeric value of the custom tip
  const customTipValue = customTip ? parseInt(customTip) : 0;
  // Updated to handle both tip types correctly
  const deliveryTipAmount = customTip ? customTipValue : selectedTip
  ? (subtotal * selectedTip) / 100
  : 0;
  // const pickupTipAmount = customTip ? customTipValue : selectedTip
  // ? (subtotal * selectedTip) / 100
  // : 0;
  const total = subtotal +  taxes + tips + deliveryTipAmount;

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
        !customerInfo?.lastName?.trim() ||
        !customerInfo?.email?.trim() ||
        !customerInfo?.phoneNumber?.trim()
      ) {
        throw new Error(
          "Please fill in all required user information (First Name, Last Name, Email, Phone Number)"
        );
      }

      // Call handleOrder which will get the client secret
      await handleOrder();
      // If successful (no errors thrown), open the modal
      setCheckoutModalOpen(true);
    } catch (error) {
      toast.error(
        error?.message || error?.response?.data?.message || "An error occurred"
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // Get user location when the modal opens
  useEffect(() => {
    if (isLocationModalOpen) {
      getUserLocation();
    }
  }, [isLocationModalOpen]);

  // Function to get the user's current location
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

  // Update the handler to use the address data
  const handleLocationConfirm = (locationData: {
    lat: number;
    lng: number;
    addressData?: AddressData | null;
  }) => {
    // If address data is available from the modal
    if (locationData.addressData) {
      const { locality, pincode } = locationData.addressData;

      // Update Redux store with both location and address fields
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
      // Just update the location if no address data
      toast.success("Location updated successfully!");
    }

    setLocationModalOpen(false);
  };

  // Check if pickup/delivery details are missing
  useEffect(() => {
    // Check if any required pickup/delivery details are missing
    if (
      !selectedOrder?.date ||
      !selectedOrder?.time?.open ||
      !selectedOrder?.time?.closed
    ) {
      setIsPickupModalOpen(true);
    }
  }, [selectedOrder]);

  return (
    <>
      <main className="max-w-screen-2xl space-y-4 mx-auto pb-14 mt-4">
        <CheckoutBreadcrumb branchId={selectedBranch?.branchId} />
        <section className="">
          <div className="flex flex-col md:flex-row gap-3 h-full md:min-h-screen">
            {/* info section */}
            <div className="w-full md:w-[60%] py-6 space-y-3">
              <div className="flex flex-col gap-2">
                <span className="font-montserrat font-bold text-lg md:text-xl px-3">
                  Order Info
                </span>
                <div className="bg-white rounded-xl p-3 space-y-3">
                  {branchLoading ? (
                    <div className="p-4 text-center">
                      Loading branch information...
                    </div>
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
                            ? `${
                                orderType === "pickup" ? "Pickup" : "Delivery"
                              } | ${format(
                                selectedOrder.date,
                                "MMMM do"
                              )} at ${formatTimeDisplay(
                                selectedOrder.time.open
                              )}`
                            : `Schedule ${
                                orderType === "pickup" ? "Pickup" : "Delivery"
                              } Time`}

                          <ChevronsUpDown className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="font-inter space-y-1">
                        <div className="font-montserrat font-medium text-base lg:text-2xl">
                          {selectedBranch.name}
                        </div>
                        <div className="text-sm md:text-base">
                          {selectedBranch.address}
                        </div>

                        <div className="mt-2">
                          <OrderTypeSwitcher
                            branchId={selectedBranch.branchId}
                            onSwitch={() => {
                              setIsPickupModalOpen(true);
                            }}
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
                      className="font-inter leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-sm md:text-base"
                    >
                      Include utensils & napkins
                    </label>
                  </div>
                  <div className="flex flex-col gap-1 relative">
                    <label
                      htmlFor="specialInstructions"
                      className="font-inter text-sm md:text-base"
                    >
                      Special Instructions
                    </label>
                    <textarea
                      id="specialInstructions"
                      value={specialInstructions}
                      onChange={(e) => {
                        // Limit input to 100 characters
                        if (e.target.value.length <= 100) {
                          setSpecialInstructions(e.target.value);
                        }
                      }}
                      maxLength={100}
                      placeholder="Add any special instructions for your order here..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary min-h-[80px] resize-none font-inter text-sm"
                    />
                    <div className="absolute bottom-2 right-3 text-gray-400 text-xs font-inter">
                      {100 - specialInstructions.length}/100 characters
                      remaining
                    </div>
                  </div>
                </div>
              </div>

              {!user?.isAuthenticated && (
                <div className="flex flex-col gap-2">
                  <span className="font-montserrat font-bold text-lg md:text-xl px-3">
                    Your Info
                  </span>
                  <div className="bg-white rounded-xl p-3 space-y-3">
                    <div className="flex flex-col gap-3">
                      <div className="font-inter grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label htmlFor="firstName" className="font-inter">
                            First Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            id="firstName"
                            name="firstName"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="e.g., John"
                            value={customerInfo?.firstName}
                            onChange={handleInputChange}
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label htmlFor="lastName" className="font-inter">
                            Last Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            id="lastName"
                            name="lastName"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="e.g., Doe"
                            value={customerInfo?.lastName}
                            onChange={handleInputChange}
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label htmlFor="email" className="font-inter">
                            Email <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="email"
                            id="email"
                            name="email"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="e.g., johndoe@gmail.com"
                            value={customerInfo?.email}
                            onChange={handleInputChange}
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label htmlFor="phone" className="font-inter">
                            Phone Number <span className="text-red-500">*</span>
                          </label>
                          <PhoneInput
                            country={"us"}
                            value={customerInfo?.phoneNumber || ""}
                            onChange={(phone) => {
                              dispatch(
                                setCustomerInfo({
                                  ...customerInfo,
                                  phoneNumber: "+" + phone,
                                })
                              );
                            }}
                            containerClass="!w-full !font-montserrat !font-medium !text-zinc-700 !rounded-lg"
                            inputClass="!w-full !h-[50px] !border-2 !border-zinc-200 !rounded-lg"
                            buttonClass="!border-2 !border-zinc-200 !rounded-l-lg"
                            inputStyle={{
                              width: "100%",
                              fontSize: "16px",
                            }}
                            dropdownStyle={{
                              width: "300px",
                              maxHeight: "300px",
                              borderRadius: "8px",
                            }}
                            enableSearch={true}
                            searchPlaceholder="Search for your country"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* New separate Address section */}
              {/* {cart?.orderType === "delivery" && (
                <div className="flex flex-col gap-2">
                  <span className="font-montserrat font-bold text-lg md:text-xl px-3">
                    Address
                  </span>
                  <div className="bg-white rounded-xl p-3 space-y-3">
                    <div className="flex flex-col gap-3">
                      <div className="font-inter grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div
                          className="md:col-span-2 font-montserrat font-medium bg-primary w-fit text-white rounded-lg p-2 flex items-center justify-between cursor-pointer gap-1 hover:bg-primary-hover"
                          onClick={() => setLocationModalOpen(true)}
                        >
                          <LocateFixed />
                          <span>Find Your Location</span>
                        </div>
                        <div className="flex flex-col gap-1 md:col-span-2">
                          <label htmlFor="streetAddress" className="font-inter">
                            Street Address{" "}
                            <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            id="streetAddress"
                            name="streetAddress"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="e.g., 14 Oak Avenue"
                            value={customerInfo?.address?.streetAddress || ""}
                            onChange={handleAddressChange}
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label htmlFor="apartment" className="font-inter">
                            Apartment/Unit{" "}
                            <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            id="apartment"
                            name="apartment"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="e.g., Unit 102"
                            value={customerInfo?.address?.apartment || ""}
                            onChange={handleAddressChange}
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label htmlFor="city" className="font-inter">
                            City <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            id="city"
                            name="city"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="e.g., Riverside"
                            value={customerInfo?.address?.city || ""}
                            onChange={handleAddressChange}
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label htmlFor="zipCode" className="font-inter">
                            ZIP Code <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            id="zipCode"
                            name="zipCode"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="e.g., 92507"
                            value={customerInfo?.address?.zipCode || ""}
                            onChange={handleAddressChange}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )} */}
            </div>

            {/* cart items section */}
            <div className="w-full md:w-[40%] space-y-4 border-l border-zinc-300 p-3 ">
              <div className="min-h-[200px] max-h-[500px] overflow-y-auto">
                <ScrollArea className="h-full pr-4">
                  <div className="space-y-2 pb-2">
                    {cartItems.length === 0 ? (
                      <div className="flex items-center justify-center py-6">
                        <NoData icon="cart" text="Your cart is empty" />
                      </div>
                    ) : (
                      cartItems.map((item, index) => (
                        <CartItemCard
                          key={`${item.productId}-${
                            item.branchId || ""
                          }-${index}`}
                          onModify={() => console.log(`Modify ${item.id}`)}
                          onRemove={() => console.log(`Remove ${item.id}`)}
                          cart={cart}
                          item={item}
                          isSmallButton={true}
                        />
                      ))
                    )}
                  </div>
                </ScrollArea>
              </div>

              {cartItems.length > 0 && (
                <>
                  {/* Hide the tip section if order type is pickup */}
                  
                    <div className="bg-white rounded-lg p-3 space-y-2">
                      <div className="font-inter font-medium text-lg">
                        Add a Tip
                      </div>
                      <div
                        className="flex items-center h-16 gap-2 text-sm md:text-base font-inter overflow-x-auto pb-4 md:pb-0"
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
                          <span>${(subtotal * 0.1).toFixed(2)}</span>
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
                          <span>${(subtotal * 0.15).toFixed(2)}</span>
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
                          <span>${(subtotal * 0.2).toFixed(2)}</span>
                        </div>
                        <div
                          className={`bg-zinc-300 justify-center h-full flex flex-col rounded-lg p-2 ${
                            customTip ? "border-2 border-primary" : ""
                          }`}
                        >
                          <span>Custom</span>
                          <input
                            type="text"
                            value={customTip}
                            onChange={handleCustomTipChange}
                            className="w-full border border-gray-300 rounded-lg px-2"
                            placeholder="Enter amount"
                            pattern="\d*"
                          />
                        </div>
                      </div>
                    </div>

                  <div className="bg-white p-3 space-y-2 rounded-lg font-inter">
                    <div className="font-medium text-lg">Order Summary</div>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <div>Subtotal</div>
                        <div>${(subtotal || 0)?.toFixed(2)}</div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          Taxes and Fees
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
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between font-medium">
                                  <span>Tax:</span>
                                  <span>${(taxes || 0)?.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between font-medium">
                                  <span>Ordering Fee:</span>
                                  <span>
                                    ${(cart?.platformFee || 0)?.toFixed(2)}
                                  </span>
                                </div>
                              </div>
                              <div className="absolute w-3 h-3 bg-white transform rotate-45 -top-1.5 left-[82px] border-t border-l border-gray-200"></div>
                            </div>
                          </div>
                        </div>
                        <div>
                          $
                          {((taxes || 0) + (cart?.platformFee || 0))?.toFixed(
                            2
                          )}
                        </div>
                      </div>

                      {/* Only show tip in the summary if order type is not pickup AND a tip amount is selected */}
                      { deliveryTipAmount > 0 && (
                        <div className="flex items-center justify-between">
                          <div>Tip</div>
                          <div>${(deliveryTipAmount || 0)?.toFixed(2)}</div>
                        </div>
                      )}

                      {cart?.pointsToBeRedeemed > 0 && (
                        <div className="flex items-center justify-between text-red-600">
                          <div>Redeemed Points</div>
                          <div>
                            -{(cart?.pointsToBeRedeemed || 0)?.toFixed(2)}
                          </div>
                        </div>
                      )}
                      <Separator
                        className="bg-zinc-300"
                        orientation="horizontal"
                      />

                      <div className="flex items-center justify-between text-lg font-montserrat font-medium">
                        <div>Total</div>
                        <div>${total?.toFixed(2)}</div>
                      </div>
                    </div>

                    {cart?.totalPointsToBeAdded > 0 && (
                      <div className="bg-primary-light p-2 rounded-lg font-inter flex justify-center font-medium items-center">
                        Awesome 🎉! This order earns you rewards{" "}
                        {cart?.totalPointsToBeAdded} points
                      </div>
                    )}

                    <button
                      onClick={handleProceedToPayment}
                      disabled={isProcessing}
                      className="bg-primary hover:bg-primary-hover text-white font-montserrat font-medium w-full text-lg p-2 rounded-lg disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {isProcessing ? "Processing..." : "Proceed to Payment"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>

        <CheckoutConfirmationModal
          open={isCheckoutModalOpen}
          onOpenChange={setCheckoutModalOpen}
          clientSecret={clientSecret}
          stripePromise={stripePromise}
          orderId={orderId}
          total={total}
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
      </main>
    </>
  );
};

// Add this helper function to format the time display
const formatTimeDisplay = (timeStr) => {
  const [hours, minutes] = timeStr.split(":");
  const timeDate = new Date();
  timeDate.setHours(parseInt(hours), parseInt(minutes));
  return format(timeDate, "h:mm a");
};

export default CheckoutPage;
