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
}

const QuantityControl: React.FC<QuantityControlProps> = ({
  stopPropagation = true,
  branchId,
  item,
  isSmallButton = false,
}) => {
  const dispatch = useDispatch();
  const hashMapKey = `${item?.productId}${branchId}`;
  const cartMap = useSelector((state: RootState) => state.order.cartMap);
  const quantity = cartMap[hashMapKey]?.quantity ?? 0;
  const [direction, setDirection] = useState(1);

  const updateCart = (action: 'add' | 'sub', qty: number) => {
    if (!(item?.productId + branchId)) {
      console.error('Missing productId, BranchId for item:', item, branchId);
      return;
    }
    
    // If we're adding an item that's already in the cart, first update its details
    if (action === 'add' && quantity > 0) {
      // Update item details first
      dispatch({
        type: ORDER_SAGA_ACTIONS.UPDATE_CART_ITEM,
        payload: {
          item,
          branchId
        }
      });
    }
    
    // Then update quantity
    dispatch({
      type: ORDER_SAGA_ACTIONS.APPEND_CART,
      payload: {
        action,
        item,
        branchId,
        qty
      }
    });
    
    if (action === 'add') {
      if (quantity === 0) {
        toast.success("Item added to cart!");
      } else {
        toast.success("Item quantity increased!");
      }
    }
  };

  const handleIncrement = (e: React.MouseEvent) => {
    if (stopPropagation) e.stopPropagation();
    setDirection(1);
    updateCart("add", quantity + 1);
  };

  const handleDecrement = (e: React.MouseEvent) => {
    if (stopPropagation) e.stopPropagation();
    setDirection(-1);
    updateCart("sub", quantity - 1);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    if (stopPropagation) e.stopPropagation();
    updateCart("add", 1);
  };

  // If quantity is 0, show the Add To Cart button
  if (quantity === 0) {
    return (
      <motion.button
        className={`bg-primary text-white font-montserrat ${
          isSmallButton 
            ? "text-sm px-3 py-1 rounded-md" 
            : "text-base px-4 py-2 rounded-lg w-full"
        }`}
        onClick={handleAddToCart}
        whileTap={{ scale: 0.95 }}
      >
        {isSmallButton ? "Add" : "Add To Cart"}
      </motion.button>
    );
  }

  // If quantity is 1 or more, show the normal quantity controls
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
          <Minus className={`${isSmallButton ? 'h-4 w-4' : 'h-5 w-5'} text-gray-950`} />
        </button>
        <AnimatePresence mode="popLayout">
          <motion.span
            key={quantity}
            initial={{ y: direction * 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: direction * -20, opacity: 0 }}
            className={`min-w-[20px] text-center font-inter font-medium text-gray-950 ${isSmallButton ? 'text-sm' : 'text-base'}`}
          >
            {quantity}
          </motion.span>
        </AnimatePresence>
        <button
          onClick={handleIncrement}
          className="hover:bg-white/10 rounded-full"
        >
          <Plus className={`${isSmallButton ? 'h-4 w-4' : 'h-5 w-5'} text-gray-950`} />
        </button>
      </div>
    </motion.div>
  );
};

export default QuantityControl;
