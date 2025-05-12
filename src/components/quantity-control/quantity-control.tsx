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
  item: Product;
  isSmallButton?: boolean;
  modifiersChanged?: boolean;
  onAddToCartClick?: (e: React.MouseEvent) => void;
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
}) => {

  const dispatch = useDispatch();
  const cartMap = useSelector((state: RootState) => state?.order?.cartMap);
  const cart = useSelector((state: RootState) => state?.order?.cart);

  // Helper function to check if two items match exactly (including modifiers)
  const areItemsExactMatch = (item1: any, item2: any): boolean => {
    if (item1.productId !== item2.productId) return false;
    const groups1 = item1.modifierGroups || [];
    const groups2 = item2.modifierGroups || [];
    if (groups1.length !== groups2.length) return false;
    for (const group1 of groups1) {
      const group2 = groups2.find(g => g.modifierGroupId === group1.modifierGroupId);
      if (!group2) return false;
      const options1 = group1.options || [];
      const options2 = group2.options || [];
      if (options1.length !== options2.length) return false;
      for (const option1 of options1) {
        const option2 = options2.find(o => o.optionId === option1.optionId);
        if (!option2) return false;
      }
    }
    return true;
  };

  // Find the quantity for the current item using areItemsExactMatch
  let quantity = 0;
  let matchedIndex = -1;
  if (cart?.items && Array.isArray(cart.items)) {
    for (let i = 0; i < cart.items.length; i++) {
      if (areItemsExactMatch(cart.items[i], item)) {
        quantity = cart.items[i].quantity || 0;
        matchedIndex = i;
        break;
      }
    }
  }

  const [direction, setDirection] = useState(1);
  // Add this function to validate required modifiers
  const validateRequiredModifiers = () => {
    const requiredGroups = productDetails?.modifierGroups?.filter(
      (group) => group.isRequired
    );
    const missingGroups = requiredGroups?.filter(
      (group) => !selectedModifiers[group.modifierGroupId]?.length
    );

    if (missingGroups?.length) {
      throw new Error("Please select all required modifier groups.");
    }
  };

  const updateCart = (action: "add" | "sub", qty: number) => {
    if (!(item?.productId + branchId)) {
      console.error("Missing productId, BranchId for item:", item, branchId);
      return;
    }

    // If we're adding an item that's already in the cart, first update its details
    if (action === "add" && quantity > 0) {
      dispatch({
        type: ORDER_SAGA_ACTIONS.UPDATE_CART_ITEM,
        payload: {
          action,
          item,
          branchId,
          existingItemIndex: matchedIndex,
        },
      });
    }

    dispatch({
      type: ORDER_SAGA_ACTIONS.APPEND_CART,
      payload: {
        action,
        item,
        branchId,
        qty,
        existingItemIndex: matchedIndex,
      },
    });
  };

  const handleIncrement = (e: React.MouseEvent) => {
    if (stopPropagation) e.stopPropagation();
    if(isMenuCard) {
      if (onAddToCartClick) {
        onAddToCartClick(e);
      }
      return;
    }
    updateCart("add", quantity + 1);
  };

  const handleDecrement = (e: React.MouseEvent) => {
    if (stopPropagation) e.stopPropagation();
    if(isMenuCard) {
      if (onAddToCartClick) {
        onAddToCartClick(e);
      }
      return;
    }
    updateCart("sub", quantity - 1);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    if (stopPropagation) e.stopPropagation();
    if(isMenuCard) {
      if (onAddToCartClick) {
        onAddToCartClick(e);
      }
      return;
    } else {
     
      try {
        validateRequiredModifiers();
        updateCart("add", 1);
        
      } catch (error) {
        toast.error(error.message);
      }

    }
  };

  // If quantity is 0 and it's a small button, show a plus icon button
  if (quantity === 0 && isSmallButton) {
    return (
      <motion.button
        className="bg-white text-zinc-900 font-montserrat font-medium text-sm p-2 rounded-full hover:bg-zinc-200"
        onClick={handleAddToCart}
      >
        <Plus />
      </motion.button>
    );
  }

  if (quantity === 0) {
    return (
      <motion.button
        className="bg-primary hover:bg-primary-hover text-white font-montserrat font-medium text-base px-4 py-2 rounded-lg w-full"
        onClick={handleAddToCart}
      >
        Add To Cart
      </motion.button>
    );
  }

  if (isMenuCard && quantity > 0) {
    return (
      <motion.div
        className="bg-white text-zinc-900 font-montserrat font-medium text-sm md:text-lg p-2 rounded-full flex items-center justify-center"
        style={{ width: 40, height: 40 }}
      >
        {quantity}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={false}
      animate={{ width: isSmallButton ? 80 : 100 }}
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
            className={`min-w-[20px] text-center font-inter font-medium text-gray-950 ${
              isSmallButton ? "text-sm" : "text-base"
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
    </motion.div>
  );
};

export default QuantityControl;
