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
    if (isFeaturedCard) {
      return (
        <MotionButton
          className="bg-white text-[#1B9C28] font-montserrat font-bold text-lg px-8 py-1.5 rounded-xl shadow-lg hover:shadow-xl transition-all uppercase whitespace-nowrap min-w-[100px]"
          onClick={handleAddToCart}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          ADD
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
  return (
    <MotionDiv
      animate={{ width: isSmallButton ? 80 : 120 }}
      transition={{ type: "tween", duration: 0.2 }}
      className="bg-white text-gray-950 rounded-full flex items-center justify-center overflow-hidden shadow-md"
    >
      <div className="flex items-center gap-2 p-2">
        <button
          onClick={handleDecrement}
          className="hover:bg-white/10 rounded-full text-lg"
        >
          <Minus
            className={`${isSmallButton ? "h-4 w-4" : "h-5 w-5"} text-gray-950`}
          />
        </button>
        <AnimatePresence mode="popLayout">
          <motion.span
            key={quantity}
            className={`min-w-[20px] text-center font-inter font-medium text-gray-950 ${isSmallButton ? "text-sm" : "text-base"
              }`}
          >
            {quantity}
          </motion.span>
        </AnimatePresence>
        <button
          onClick={handleIncrement}
          className="hover:bg-white/10 rounded-full"
        >
          <Plus
            className={`${isSmallButton ? "h-4 w-4" : "h-5 w-5"} text-gray-950`}
          />
        </button>
      </div>
    </MotionDiv>
  );
};

export default QuantityControl;