"use client";

import { RootState } from "@/store";
import { useRouter } from "next/navigation";
import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import CartItemCard from "./cart-item-card";
import { Leaf, ShoppingCart } from "lucide-react";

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
    (sum, item) => sum + calculateItemPrice(item),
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
        className={`flex flex-col bg-gray-100 ${
          isMobile ? "h-[85vh] max-h-[85vh]" : "h-full sm:max-w-md"
        }`}
      >
        <SheetHeader className="pb-2">
          <SheetTitle className="font-montserrat font-semibold text-3xl">
            My Cart
          </SheetTitle>
        </SheetHeader>

        <div
          className="overflow-y-auto space-y-2 flex-1"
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
            cartItems.map((item, index) => (
              <CartItemCard
                key={`${item.productId}-${item.branchId || ""}-${index}`}
                name={item?.name}
                price={item?.price}
                image={item?.image}
                quantity={item?.quantity}
                onModify={() => console.log(`Modify ${item.id}`)}
                onRemove={() => handleRemoveItem(item.id)}
                cart={cart}
                item={item}
                existingItemIndex={index}
              />
            ))
          )}
        </div>

        <div className="pt-4 border-t border-gray-200">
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
