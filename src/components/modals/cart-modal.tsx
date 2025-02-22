"use client";

import React from "react";
import { useRouter } from "next/navigation";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import CartItemCard from "./cart-item-card";
import chickenWrapImage from "@/assets/pngs/chicken-wrap.jpg";

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CartModal: React.FC<CartModalProps> = ({ isOpen, onClose }) => {
  const router = useRouter();

  const handleCheckout = () => {
    router.push("/checkout");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[745px] max-h-[600px] flex flex-col">
        <div className="bg-white pb-2">
          <DialogHeader>
            <DialogTitle className="font-montserrat font-semibold text-3xl">
              My Cart
            </DialogTitle>
          </DialogHeader>
        </div>
        <div className="overflow-y-auto space-y-6 flex-1 scrollbar-hide max-h-[600px]">
          <CartItemCard
            name="Classic Wraps Bundle"
            price={10.2}
            image={chickenWrapImage.src}
            onModify={() => console.log("Modify 1")}
            onRemove={() => console.log("Remove 1")}
          />

          <CartItemCard
            name="Classic Wraps Bundle"
            price={10.2}
            image={chickenWrapImage.src}
            onModify={() => console.log("Modify 2")}
            onRemove={() => console.log("Remove 2")}
          />

          <CartItemCard
            name="Classic Wraps Bundle"
            price={10.2}
            image={chickenWrapImage.src}
            onModify={() => console.log("Modify 3")}
            onRemove={() => console.log("Remove 3")}
          />
        </div>

        <div className="bg-background pt-2">
          <button
            onClick={handleCheckout}
            className="w-full bg-primary hover:bg-primary-hover font-montserrat font-medium text-lg text-white py-3 rounded-md"
          >
            Checkout | $ 20.2
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CartModal;
