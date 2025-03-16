"use client";

import React, { useState } from "react";
import chickenWrapImage from "@/assets/pngs/chicken-wrap.jpg";
import { Plus, Minus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const MenuItemCard = ({ item, onPressCard }: any) => {
  const [quantity, setQuantity] = useState(0);
  const [direction, setDirection] = useState(1);

  const handleIncrement = (e: any) => {
    e.stopPropagation();
    setDirection(1);
    setQuantity((prev) => prev + 1);
  };

  const handleDecrement = (e: any) => {
    e.stopPropagation();
    setDirection(-1);
    setQuantity((prev) => Math.max(0, prev - 1));
  };

  return (
    <div
      className="bg-white rounded-lg flex items-center justify-between gap-1 max-w-[500px] md:max-w-[600px] max-h-[180px] p-3 cursor-pointer border-2 border-transparent hover:border-zinc-200 transition-all duration-200"
      onClick={onPressCard}
    >
      <div className="flex flex-col gap-1 font-inter">
        <div className="text-lg font-medium line-clamp-1">
          {item.name}
        </div>
        <div className="text-lg font-medium">$10.2</div>
        <div className="line-clamp-2 md:line-clamp-3 text-sm md:text-base">
          {item.description}
        </div>
        {item.dietaryOptions && item.dietaryOptions.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {item.dietaryOptions.map((option, idx) => (
              <span key={idx} className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                {option}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="relative">
        <div
          className="aspect-sqare flex-shrink-0 min-w-[100px] min-h-[100px] md:min-w-[120px] md:min-h-[120px] rounded-lg overflow-hidden bg-cover bg-center"
          style={{ backgroundImage: `url(${item.imageUrl})` }}
        />
        <motion.div
          initial={false}
          animate={{
            width: quantity === 0 ? 40 : 100,
          }}
          transition={{
            type: "tween",
            duration: 0.2,
          }}
          className="absolute -bottom-4 left-0 right-0 mx-auto bg-white text-gray-950 rounded-full flex items-center justify-center overflow-hidden shadow-md"
        >
          {quantity === 0 ? (
            <button
              className="p-2 w-[40px] h-[40px] flex items-center justify-center hover:bg-gray-200 transition-colors duration-200"
              onClick={(e) => {
                e.stopPropagation();
                setQuantity(1);
              }}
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
      </div>
    </div>
  );
};

export default MenuItemCard;
