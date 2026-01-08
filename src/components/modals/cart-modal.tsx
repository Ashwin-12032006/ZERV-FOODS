"use client";

import { RootState } from "@/store";
import { useRouter } from "next/navigation";
import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { UserService } from "@/services/user.service";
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
import { reorderCartItems } from "@/store/order/order.slice";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import CartItemCard from "./cart-item-card";
import SortableCartItem from "./sortable-cart-item";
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

  const handleRemoveItem = (itemId: string) => { };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className={`flex flex-col [&>button]:hidden ${isMobile
          ? "h-[95dvh] rounded-t-3xl p-0 overflow-hidden"
          : "h-full sm:max-w-md bg-gray-50"
          }`}
      >
        <SheetHeader className="sr-only">
          <SheetTitle>My Cart</SheetTitle>
        </SheetHeader>

        {/* Close button */}
        <div className="absolute top-4 right-4 z-10">
          <SheetClose className="bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center w-9 h-9 shadow-md hover:bg-white transition-colors duration-200">
            <X className="h-5 w-5 text-gray-700" />
          </SheetClose>
        </div>

        {/* Header */}
        <div className={isMobile ? "px-5 pt-6 pb-4" : "px-4 pt-4 pb-2"}>
          <h2 className="font-montserrat font-bold text-xl">
            My Cart
          </h2>
        </div>

        {/* Scrollable content */}
        <div
          className={`overflow-y-auto flex-1 bg-gray-50 ${isMobile ? "px-4 py-2" : "px-4 py-2"}`}
          style={{ scrollbarWidth: "none" }}
        >
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 text-center py-16">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                <ShoppingCart className="w-8 h-8 text-gray-400" />
              </div>
              <p className="font-montserrat text-lg text-gray-500">Your cart is empty</p>
              <p className="text-sm text-gray-400">Add items to get started</p>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={cartItems.map((item: any, index: number) =>
                  `${item.productId}-${item.cartItemId || item.branchId}-${index}`
                )}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-3">
                  {cartItems.map((item: any, index: number) => (
                    <SortableCartItem
                      key={`${item.productId}-${item.cartItemId || item.branchId}-${index}`}
                      id={`${item.productId}-${item.cartItemId || item.branchId}-${index}`}
                      item={item}
                      cart={cart}
                      existingItemIndex={index}
                      userPoints={userPoints}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>

        {/* Footer */}
        <div className={`border-t border-gray-100 bg-white ${isMobile ? "p-4" : "p-4"}`}>
          {cartItems.length > 0 && (
            <div className="mb-3">
              <MealDonationBanner />
            </div>
          )}
          <button
            onClick={handleCheckout}
            className="w-full bg-primary hover:bg-primary-hover font-montserrat font-semibold text-base text-white py-3.5 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-primary transition-colors"
            disabled={cartItems.length === 0}
          >
            Checkout · <span className="rupee">₹</span>{totalPrice.toFixed(2)}
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default CartModal;
