"use client";

import React, { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface QuantityControlProps {
  initialQuantity?: number;
  onQuantityChange?: (quantity: number) => void;
  stopPropagation?: boolean;
}

const QuantityControl: React.FC<QuantityControlProps> = ({
  initialQuantity = 0,
  onQuantityChange,
  stopPropagation = true,
}) => {
  const [quantity, setQuantity] = useState(initialQuantity);
  const [direction, setDirection] = useState(1);

  const handleIncrement = (e: React.MouseEvent) => {
    if (stopPropagation) e.stopPropagation();
    setDirection(1);
    const newQuantity = quantity + 1;
    setQuantity(newQuantity);
    onQuantityChange?.(newQuantity);
  };

  const handleDecrement = (e: React.MouseEvent) => {
    if (stopPropagation) e.stopPropagation();
    setDirection(-1);
    const newQuantity = Math.max(0, quantity - 1);
    setQuantity(newQuantity);
    onQuantityChange?.(newQuantity);
  };

  const handleAddFirst = (e: React.MouseEvent) => {
    if (stopPropagation) e.stopPropagation();
    setQuantity(1);
    onQuantityChange?.(1);
  };

  return (
    <motion.div
      initial={false}
      animate={{
        width: quantity === 0 ? 40 : 100,
      }}
      transition={{
        type: "tween",
        duration: 0.2,
      }}
      className="bg-white text-gray-950 rounded-full flex items-center justify-center overflow-hidden shadow-md"
    >
      {quantity === 0 ? (
        <button
          className="p-2 w-[40px] h-[40px] flex items-center justify-center hover:bg-gray-200 transition-colors duration-200"
          onClick={handleAddFirst}
        >
          <Plus className="h-5 w-5 text-gray-950" />
        </button>
      ) : (
        <div className="flex items-center gap-2 p-2 ">
          <button
            onClick={handleDecrement}
            className="hover:bg-white/10 rounded-full text-lg"
          >
            <Minus className="h-5 w-5 text-gray-950" />
          </button>
          <AnimatePresence mode="popLayout">
            <motion.span
              key={quantity}
              initial={{ y: direction * 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: direction * -20, opacity: 0 }}
              className="min-w-[20px] text-center font-inter font-medium text-gray-950 text-base"
            >
              {quantity}
            </motion.span>
          </AnimatePresence>
          <button
            onClick={handleIncrement}
            className="hover:bg-white/10 rounded-full"
          >
            <Plus className="h-5 w-5 text-gray-950" />
          </button>
        </div>
      )}
    </motion.div>
  );
};

export default QuantityControl; 