"use client";

import { RootState } from "@/store";
import { useRouter } from "next/navigation";
import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { UserService } from "@/services/user.service";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import CartItemCard from "./cart-item-card";
import { ShoppingCart, X } from "lucide-react";
import MealDonationBanner from "@/components/meal-donation-banner";

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CartModal: React.FC<CartModalProps> = ({ isOpen, onClose }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const cart = useSelector((state: RootState) => state?.order?.cart);
  const cartItems = Array.isArray(cart?.items) ? cart.items : [];
  const [isMobile, setIsMobile] = useState(false);
  const userId = useSelector((state: RootState) => state?.system?.user?.user?.userId);
  const isAuthenticated = useSelector((state: RootState) => state?.system?.user?.isAuthenticated);

  // Fetch user rewards to calculate redeemable quantities
  const { data: rewardsData } = useQuery({
    queryKey: ["userRewards", userId],
    queryFn: () => UserService.getUserRewards(userId),
    retry: false,
    enabled: !!userId && isAuthenticated && isOpen,
  });

  const userPoints = rewardsData?.data?.items?.[0]?.rewardPoints || 0;

  // Detect screen size for Sheet side prop
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const calculateItemPrice = (item: any) => {
    // Base item price
    let itemPrice = typeof item.price === "number" ? item.price : 0;

    // Add modifier prices
    if (item.modifierGroups && Array.isArray(item.modifierGroups)) {
      item.modifierGroups.forEach((group: any) => {
        if (group.options && Array.isArray(group.options)) {
          group.options.forEach((option: any) => {
            if (typeof option.price === "number") {
              itemPrice += option.price;
            }
          });
        }
      });
    }

    // Multiply by quantity
    return itemPrice * (typeof item.quantity === "number" ? item.quantity : 1);
  };

  const totalPrice = cartItems.reduce(
    (sum: number, item: any) => {
      // For reward items, only charge for items beyond what can be redeemed
      if (item?.IsAddedFromRewards) {
        const pointsToRedeem = item?.pointsToRedeem || 500;
        const redeemableQuantity = Math.floor(userPoints / pointsToRedeem);
        const paidQuantity = Math.max(0, (item?.quantity || 1) - redeemableQuantity);
        
        // Calculate price per item (base + modifiers)
        let itemPrice = typeof item.price === "number" ? item.price : 0;
        if (item.modifierGroups && Array.isArray(item.modifierGroups)) {
          item.modifierGroups.forEach((group: any) => {
            if (group.options && Array.isArray(group.options)) {
              group.options.forEach((option: any) => {
                if (typeof option.price === "number") {
                  itemPrice += option.price;
                }
              });
            }
          });
        }
        
        return sum + (itemPrice * paidQuantity);
      }
      return sum + calculateItemPrice(item);
    },
    0
  );

  const handleCheckout = () => {
    router.push("/checkout");
    onClose();
  };

  const handleRemoveItem = (itemId: string) => {};

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent 
        side={isMobile ? "bottom" : "right"} 
        className={`flex flex-col bg-gray-100 [&>button]:hidden ${
          isMobile ? "h-[85vh] max-h-[85vh] rounded-t-2xl p-0" : "h-full sm:max-w-md"
        }`}
      >
        {/* Close button */}
        <div className="absolute top-4 right-4 z-10">
          <button
            onClick={onClose}
            className="bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center w-9 h-9 shadow-md hover:bg-white transition-colors duration-200"
          >
            <X className="h-5 w-5 text-gray-700" />
          </button>
        </div>
        
        <div className={isMobile ? "px-6 pt-6" : ""}>
          <SheetHeader className="pb-2">
            <SheetTitle className="font-montserrat font-semibold text-3xl">
              My Cart
            </SheetTitle>
          </SheetHeader>
        </div>

        <div
          className={`overflow-y-auto space-y-2 flex-1 ${isMobile ? "px-6" : ""}`}
          style={{ scrollbarWidth: "none" }}
        >
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center gap-2 text-center py-8 text-gray-500">
              <div className="flex flex-col items-center gap-2 text-center py-8 text-zinc-400">
                <ShoppingCart className="w-12 h-12 " />
                <p className="font-montserrat text-lg">Your cart is empty.</p>
              </div>
            </div>
          ) : (
            cartItems.map((item: any, index: number) => (
              <CartItemCard
                key={`${item.productId}-${item.branchId || ""}-${index}`}
                name={item?.name}
                productName={item?.productName}
                price={item?.price}
                image={item?.image}
                onModify={() => console.log(`Modify ${item.id}`)}
                onRemove={() => handleRemoveItem(item.id)}
                cart={cart}
                item={item}
                existingItemIndex={index}
                userPoints={userPoints}
              />
            ))
          )}
        </div>

        <div className={`pt-4 border-t border-gray-200 space-y-3 ${isMobile ? "px-6 pb-6" : ""}`}>
          {cartItems.length > 0 && <MealDonationBanner />}
          <button
            onClick={handleCheckout}
            className="w-full bg-primary hover:bg-primary-hover font-montserrat font-medium text-lg text-white py-3 rounded-md disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-primary"
            disabled={cartItems.length === 0}
          >
            Checkout | ${totalPrice.toFixed(2)}
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default CartModal;
