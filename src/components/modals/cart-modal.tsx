"use client";

import { RootState } from "@/store";
import { useRouter } from "next/navigation";
import React from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[580px] max-h-[600px] flex flex-col bg-gray-100">
        <div className=" pb-2">
          <DialogHeader>
            <DialogTitle className="font-montserrat font-semibold text-3xl">
              My Cart
            </DialogTitle>
          </DialogHeader>
        </div>
        <div
          className="overflow-y-auto space-y-2 flex-1 max-h-[600px]"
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

        <div className="">
          <button
            onClick={handleCheckout}
            className="w-full bg-primary hover:bg-primary-hover font-montserrat font-medium text-lg text-white py-3 rounded-md disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-primary"
            disabled={cartItems.length === 0}
          >
            Checkout | ${totalPrice.toFixed(2)}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CartModal;
