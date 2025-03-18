"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/store";
import { useQuery } from "@tanstack/react-query";
import { MenuService } from "@/services/menu.service";

import CartItemCard from "@/components/modals/cart-item-card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import chickenWrapImage from "@/assets/pngs/chicken-wrap.jpg";
import CheckoutBreadcrumb from "@/components/checkout-breadcrumb/checkout-breadcrumb";
import { MapPin, Phone } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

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
  };
}

const CheckoutPage = () => {
  const router = useRouter();
  const cart = useSelector((state: RootState) => state.order.cart);
  const cartItems = Array.isArray(cart?.items) ? cart.items : [];
  const [selectedBranch, setSelectedBranch] = useState<IBranchResponse["data"] | null>(null);
  
  const totalPrice = cartItems.reduce((sum, item) => 
    sum + ((typeof item.price === 'number' ? item.price : 0) * 
           (typeof item.quantity === 'number' ? item.quantity : 1)), 
    0
  );

  // Query to fetch branch details using branchId from cart
  const { data: branchData, isLoading: branchLoading } = useQuery({
    queryKey: ["branch", cart?.branchId],
    queryFn: async () => {
      console.log("Fetching branch data for branchId:", cart?.branchId);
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
      console.log("Branch data loaded:", branchData);
      setSelectedBranch(branchData);
    }
  }, [branchData]);

  // Helper function to get current day's pickup hours
  const getCurrentDayPickupHours = () => {
    if (!selectedBranch?.hours?.pickupHours) return null;
    
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const today = days[new Date().getDay()];
    
    const todayHours = selectedBranch.hours.pickupHours.find(
      (dayHours) => dayHours.day.toLowerCase() === today
    );
    
    if (!todayHours || todayHours.isClosed || !todayHours.activeHours.length) {
      return "Closed today";
    }
    
    return todayHours.activeHours.map(hours => 
      `${hours.open} - ${hours.close}`
    ).join(", ");
  };

  const handleOrder = () => {
    router.push("/order");
  };
  return (
    <main className="my-4 max-w-screen-2xl mx-auto">
      <CheckoutBreadcrumb />
      <section className="">
        <div className="flex flex-col md:flex-row gap-3 h-full md:min-h-screen">
          {/* info section */}
          <div className="w-full md:w-[60%] py-6 space-y-3">
            <div className="flex flex-col gap-2">
              <span className="font-montserrat font-bold text-lg md:text-xl px-2 md:px-0">
                Order Info
              </span>
              <div className="bg-white rounded-xl p-3 space-y-3">
                {branchLoading ? (
                  <div className="p-4 text-center">Loading branch information...</div>
                ) : selectedBranch ? (
                  <>
                    <div className="bg-zinc-200 flex items-center gap-1 font-montserrat font-medium md:text-lg p-2 rounded-lg">
                      <MapPin className="w-5 h-5 text-primary" />
                      <span>Pickup from {selectedBranch.name}</span>
                    </div>
                    <div className="font-inter space-y-1">
                      <div className="font-montserrat font-medium text-base lg:text-2xl">
                        {selectedBranch.name}
                      </div>
                      <div className="text-sm md:text-base">
                        {selectedBranch.address}
                      </div>
                      <div className="flex items-center gap-1 text-sm md:text-base">
                        <Phone className="w-4 h-4" />
                        <span>{selectedBranch.phone}</span>
                      </div>
                      <div className="text-sm text-gray-600">
                        <span className="font-medium">Today's Pickup Hours:</span> {getCurrentDayPickupHours()}
                      </div>
                      <div className="text-sm text-gray-600">
                        <span className="font-medium">Tax Rate:</span> {selectedBranch.taxRate}%
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="p-4 text-center text-red-500">
                    No branch information available. Please select a branch.
                  </div>
                )}
                <div className="flex items-center space-x-2">
                  <Checkbox id="utensils" />
                  <label
                    htmlFor="utensils"
                    className="font-inter leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-sm md:text-base"
                  >
                    Include utensils & napkins
                  </label>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-montserrat font-bold text-lg md:text-xl px-2 md:px-0">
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
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="e.g., John"
                        value={cart.customerInfo?.firstName || ""}
                        readOnly
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label htmlFor="lastName" className="font-inter">
                        Last Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="lastName"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="e.g., Doe"
                        value={cart.customerInfo?.lastName || ""}
                        readOnly
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label htmlFor="email" className="font-inter">
                        Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="e.g., johndoe@gmail.com"
                        value={cart.customerInfo?.email || ""}
                        readOnly
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label htmlFor="phone" className="font-inter">
                        Phone Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="eg: +1 (555) 000-0000"
                        value={cart.customerInfo?.phoneNumber || ""}
                        readOnly
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label htmlFor="company" className="font-inter">
                        Company Name
                      </label>
                      <input
                        type="text"
                        id="company"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="e.g., abc (optional)"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* cart items section */}
          <div className="w-full md:w-[40%] space-y-4 border-l border-zinc-300 pl-3 ">
            <ScrollArea className="h-[500px]">
              <div className="space-y-2">
                {cartItems.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    Your cart is empty
                  </div>
                ) : (
                  cartItems.map((item, index) => (
                    <CartItemCard
                      key={`${item.productId}-${item.branchId || ''}-${index}`}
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

            <div className="bg-white rounded-lg p-3 space-y-2">
              <div className="font-inter font-medium text-lg">Add a Tip</div>
              <div className="flex items-center h-16 gap-2 font-inter">
                <div className="bg-zinc-300 h-full flex flex-col rounded-lg p-2">
                  <span>10%</span>
                  <span>$0.80</span>
                </div>
                <div className="bg-zinc-300 h-full flex flex-col rounded-lg p-2">
                  <span>10%</span>
                  <span>$0.80</span>
                </div>
                <div className="bg-zinc-300 h-full flex flex-col rounded-lg p-2">
                  <span>10%</span>
                  <span>$0.80</span>
                </div>
                <div className="bg-zinc-300 justify-center h-full flex flex-col rounded-lg p-2">
                  <span>Others</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-3 space-y-2 rounded-lg font-inter">
              <div className="font-medium text-lg">Order Summary</div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div>Subtotal</div>
                  <div>$ {totalPrice.toFixed(2)}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div>Taxes</div>
                  <div>$ 5.10</div>
                </div>
                <Separator className="bg-zinc-300" orientation="horizontal" />
                <div className="flex items-center justify-between text-lg font-montserrat font-medium">
                  <div>Total</div>
                  <div>$ {(totalPrice + 5.10).toFixed(2)}</div>
                </div>
              </div>

              <div className="bg-mint p-2 rounded-lg font-inter flex justify-center font-medium items-center">
                Awesome 🎉! This order earns you rewards 200 points
              </div>

              <button
                onClick={handleOrder}
                className="bg-primary hover:bg-primary-hover text-white font-montserrat font-medium w-full text-lg p-2 rounded-lg"
              >
                Place Order
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default CheckoutPage;
