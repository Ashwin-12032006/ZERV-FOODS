"use client";

import { Product } from "@/services/menu.service";
import { ORDER_SAGA_ACTIONS } from "@/store/order/order.sagaActions";
import { RootState } from "@/store/store";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";

interface QuantityControlProps {
  stopPropagation?: boolean;
  branchId: string;
  item: any; // Using any for now to handle extra properties like cartItemId
  isSmallButton?: boolean;
  modifiersChanged?: boolean;
  onAddToCartClick?: (e: React.MouseEvent) => void;
  productDetails?: any;
  selectedModifiers?: any;
  existingItemIndex?: number;
  isMenuCard?: boolean;
  isFeaturedCard?: boolean;
  variant?: 'default' | 'outline' | 'cart-pill';
}

const QuantityControl: React.FC<QuantityControlProps> = ({
  stopPropagation = true,
  branchId,
  item,
  isSmallButton = false,
  modifiersChanged = false,
  onAddToCartClick,
  productDetails,
  selectedModifiers,
  existingItemIndex,
  isMenuCard = false,
  isFeaturedCard = false,
  variant = 'default',
}) => {

  const dispatch = useDispatch();
  const hashMapKey = item?.cartItemId ? `${item?.cartItemId}` : `${item?.productId}`;
  const cartMap = useSelector((state: RootState) => state?.order?.cartMap) as any;
  const quantity = cartMap[hashMapKey]?.quantity ?? 0;
  const [direction, setDirection] = useState(1);
  const hasModifiers = item?.modifierGroups?.length > 0;
  // Add this function to validate required modifiers
  const validateRequiredModifiers = () => {
    const requiredGroups = productDetails?.modifierGroups?.filter(
      (group: any) => group.isRequired
    );
    const missingGroups = requiredGroups?.filter(
      (group: any) => !selectedModifiers[group.modifierGroupId]?.length
    );

    if (missingGroups?.length) {
      throw new Error("Please select all required modifier groups.");
    }
  };

  const orderType = useSelector((state: RootState) => state.order.orderType);
  const customerInfo = useSelector((state: RootState) => state.system.customerInfo);

  // Add local state to prevent double execution
  const [isUpdating, setIsUpdating] = useState(false);

  const updateCart = (action: string, qty: number) => {
    if (orderType === "delivery" && !customerInfo?.address?.streetAddress) {
      toast.error("Please add a delivery address first.");
      return;
    }

    if (!(item?.productId + branchId)) {
      console.error("Missing productId, BranchId for item:", item, branchId);
      return;
    }

    // Then update quantity
    dispatch({
      type: action === 'update' ? ORDER_SAGA_ACTIONS.UPDATE_CART_ITEM : ORDER_SAGA_ACTIONS.APPEND_CART,
      payload: {
        action,
        item,
        branchId,
        qty,
        existingItemIndex,
      },
    });
  };

  const handleIncrement = (e: React.MouseEvent) => {
    if (stopPropagation) e.stopPropagation();
    if (isUpdating) return;

    if (isMenuCard && hasModifiers) {
      if (onAddToCartClick) {
        onAddToCartClick(e);
      }
      return;
    }

    setIsUpdating(true);
    setTimeout(() => setIsUpdating(false), 300);

    // Use absolute update for existing items to prevent double-increment issues
    if (quantity > 0) {
      updateCart("update", quantity + 1);
    } else {
      updateCart("add", 1);
    }
  };

  // Handle decrement for menu card - we should probably open the modal to let user choose which one to remove if multiple, 
  // or show the cart. For now, we follow the same pattern as handleIncrement.
  const handleDecrement = (e: React.MouseEvent) => {
    if (stopPropagation) e.stopPropagation();
    if (isUpdating) return;

    if (isMenuCard && hasModifiers) {
      if (onAddToCartClick) {
        onAddToCartClick(e);
      }
      return;
    }

    setIsUpdating(true);
    setTimeout(() => setIsUpdating(false), 300);

    // Use absolute update for existing items > 1 to prevent double-decrement
    if (quantity > 1) {
      updateCart("update", quantity - 1);
    } else {
      updateCart("sub", 1);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    if (stopPropagation) e.stopPropagation();
    if (isUpdating) return;

    if (isMenuCard && hasModifiers) {
      if (onAddToCartClick) {
        onAddToCartClick(e);
      }
      return;
    } else {
      try {
        if (!isMenuCard) validateRequiredModifiers();

        setIsUpdating(true);
        setTimeout(() => setIsUpdating(false), 300);

        updateCart("add", 1);
      } catch (error: any) {
        toast.error(error.message || "An error occurred");
      }
    }
  };

  // If quantity is 0 and it's a small button, show a plus icon button
  if (quantity === 0 && isSmallButton) {
    return (
      <motion.button
        className="bg-white text-zinc-900 font-montserrat font-medium text-sm p-2 rounded-full shadow-md hover:bg-zinc-100 transition-colors"
        onClick={handleAddToCart}
      >
        <Plus className="w-5 h-5" />
      </motion.button>
    );
  }

  const MotionButton = motion.button as any;

  if (quantity === 0) {
    if (variant === 'outline') {
      return (
        <MotionButton
          className="bg-white border border-primary/20 hover:border-primary text-primary hover:bg-primary/5 font-inter font-bold text-[14px] md:text-base w-[90px] md:w-[110px] h-[34px] md:h-[40px] rounded-full transition-all shadow-sm active:scale-95 flex items-center justify-center gap-1.5 shrink-0"
          onClick={handleAddToCart}
        >
          <Plus className="w-4 h-4 md:w-5 md:h-5" />
          Add
        </MotionButton>
      );
    }

    if (isFeaturedCard) {
      return (
        <MotionButton
          className="relative overflow-hidden group/btn px-5 py-2 rounded-xl transition-all duration-300 active:scale-95 shadow-lg shadow-black/20"
          onClick={handleAddToCart}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {/* Glass Background */}
          <div className="absolute inset-0 bg-white/20 backdrop-blur-xl border border-white/30 group-hover/btn:bg-white/30 transition-colors" />

          {/* Animated Shine Effect */}
          {(() => {
            const MotionDiv = motion.div as any;
            return (
              <MotionDiv
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full"
                animate={{ x: ["100%", "-100%"] }}
                transition={{ repeat: Infinity, duration: 4, ease: "linear", repeatDelay: 2 }}
              />
            );
          })()}

          <span className="relative flex items-center gap-1.5 text-white font-bold font-montserrat tracking-wide text-[13px] md:text-sm drop-shadow-sm uppercase">
            <Plus className="w-3.5 h-3.5 md:w-4 md:h-4 stroke-[3]" />
            ADD
          </span>
        </MotionButton>
      );
    }
    return (
      <MotionButton
        className="bg-primary hover:bg-primary-hover text-white font-montserrat font-medium text-base px-6 py-2 rounded-lg w-full transition-colors shadow-sm"
        onClick={handleAddToCart}
      >
        Add To Cart
      </MotionButton>
    );
  }

  const MotionDiv = motion.div as any;
  const isFeaturedStyle = isFeaturedCard;

  return (
    <MotionDiv
      animate={{ width: variant === 'cart-pill' ? 70 : (variant === 'outline' ? (window.innerWidth < 768 ? 90 : 110) : (isSmallButton ? 80 : (isFeaturedStyle ? 110 : 120))) }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={`relative flex items-center justify-center overflow-hidden ${variant === 'outline' ? "h-[34px] md:h-[40px]" : "h-7 md:h-8"} ${variant === 'cart-pill'
        ? "bg-white border border-primary/30 rounded-full shadow-sm"
        : variant === 'outline'
          ? "bg-white border border-primary/20 rounded-full shadow-sm"
          : isFeaturedStyle
            ? "bg-white/10 backdrop-blur-2xl border border-white/30 rounded-xl py-0.5 shadow-xl"
            : "bg-white text-gray-950 rounded-full shadow-xl"
        }`}
    >
      <div className={`flex items-center w-full justify-between ${variant === 'cart-pill' ? "px-1" : (isFeaturedStyle ? "px-2" : "px-3")} p-1`}>
        <button
          onClick={handleDecrement}
          className={`group flex items-center justify-center rounded-lg p-0.5 transition-all ${variant === 'cart-pill'
            ? "text-primary hover:bg-primary/5"
            : isFeaturedStyle ? "hover:bg-white/20 text-white" : "hover:bg-black/5 text-gray-950"
            }`}
        >
          <Minus
            className={`${(isSmallButton || isFeaturedStyle || variant === 'cart-pill') ? "h-3.5 w-3.5" : "h-4 w-4"} ${isFeaturedStyle ? "stroke-[3]" : ""}`}
          />
        </button>

        <AnimatePresence mode="popLayout" initial={false}>
          {(() => {
            const MotionSpan = motion.span as any;
            return (
              <MotionSpan
                key={quantity}
                initial={{ y: 5, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -5, opacity: 0 }}
                className={`text-center font-bold font-montserrat ${variant === 'cart-pill'
                  ? "text-xs md:text-sm text-primary"
                  : isFeaturedStyle ? "text-base text-white" : "text-base text-gray-950"
                  }`}
              >
                {quantity}
              </MotionSpan>
            );
          })()}
        </AnimatePresence>

        <button
          onClick={handleIncrement}
          className={`group flex items-center justify-center rounded-lg p-0.5 transition-all ${variant === 'cart-pill'
            ? "text-primary hover:bg-primary/5"
            : isFeaturedStyle ? "hover:bg-white/20 text-white" : "hover:bg-black/5 text-gray-950"
            }`}
        >
          <Plus
            className={`${(isSmallButton || isFeaturedStyle || variant === 'cart-pill') ? "h-3.5 w-3.5" : "h-4 w-4"} ${isFeaturedStyle ? "stroke-[3]" : ""}`}
          />
        </button>
      </div>
    </MotionDiv>
  );
};

export default QuantityControl;
