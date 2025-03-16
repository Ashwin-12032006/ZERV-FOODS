"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Minus, Plus } from "lucide-react";
import chickenWrapImage from "@/assets/pngs/chicken-wrap.jpg";
import { motion, AnimatePresence } from "framer-motion";
import { MenuService, Product } from "@/services/menu.service";
import { useQuery } from "@tanstack/react-query";
interface ItemDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
}

const ItemDetailsModal: React.FC<ItemDetailsModalProps> = ({
  open,
  onOpenChange,
  product
}) => {
  const [selectedSide, setSelectedSide] = useState("");

  const handleChange = (side: any) => {
    setSelectedSide((prev) => (prev === side ? "" : side));
  };
  const [sides, setSides] = useState<string[]>([]);
  const basePrice = 10.2;
  const sidePrice = 5.1;

  const toggleSide = (side: string) => {
    setSides((prev) =>
      prev.includes(side) ? prev.filter((s) => s !== side) : [...prev, side]
    );
  };

  const [quantity, setQuantity] = useState(1);
  const [direction, setDirection] = useState(1);
  const totalPrice = basePrice * quantity + sides.length * sidePrice * quantity;
  const {
    data: itemDetailsData,
    isLoading: itemDetailsLoading,
  } = useQuery({
    queryKey: ["menuItemId", product?.productId],
    queryFn: () => product?.productId ? MenuService.getMenuItemById(product.productId) : null,
    enabled: !!product?.productId,
  });
  const handleIncrement = () => {
    setDirection(1);
    setQuantity((prev) => prev + 1);
  };

  const handleDecrement = () => {
    setDirection(-1);
    setQuantity((prev) => Math.max(0, prev - 1));
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-[500px] max-h-[600px] overflow-y-scroll pb-0 font-inter"
        style={{ scrollbarWidth: "none" }}
      >
        <DialogHeader className="">
          <DialogTitle className="text-2xl font-bold font-montserrat">
            Classic Wraps Bundle
          </DialogTitle>
          <img
            src={chickenWrapImage.src}
            alt="Classic Wraps"
            className="w-full h-48 rounded-lg mb-4 object-cover"
          />
        </DialogHeader>
        <p className="text-2xl font-semibold font-montserrat">
          ${basePrice.toFixed(2)}
        </p>
        <p className="text-sm">
          Seasonal apples, dried cranberries, goat cheese, roasted almonds,
          romaine & Chopt lettuce blend with our housemade White Balsamic
          Vinaigrette dressing. Includes artisanal bread.
        </p>

        <div className="">
          <label className="text-lg font-semibold font-montserrat">
            Choose your Spice Level
          </label>
          <div className="flex flex-row items-center gap-1">
            <p className="text-red-500 text-sm font-medium">Required</p> |
            <p className="text-gray-600 text-sm  ">Choose 1</p>
          </div>

          <div className="space-y-2 mt-2">
            {["Mild", "Medium", "Spicy"].map((level) => (
              <div key={level} className="flex items-center space-x-2">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="radio"
                    name="side"
                    value={level}
                    checked={selectedSide === level}
                    onChange={() => handleChange(level)}
                    className="hidden"
                  />
                  <div
                    className={`w-3 h-3 border rounded-full flex items-center justify-center transition-all mr-3 ${
                      selectedSide === level
                        ? "bg-green-600 border-green-600"
                        : "border-gray-400"
                    }`}
                  >
                    {selectedSide === level && (
                      <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                    )}
                  </div>
                  <span>{level}</span>
                </label>
                <label htmlFor={level.toLowerCase()} className="text-gray-800">
                  {level}
                </label>
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="font-semibold text-lg mb-2 font-montserrat">
            Recommended Sides And Apps (Optional)
          </p>
          <div className="space-y-2">
            {["Grilled Chicken Breast", "Crispy Bacon", "Extra Parmesan"].map(
              (side) => (
                <div
                  key={side}
                  className="flex items-center cursor-pointer justify-between"
                  onClick={() => toggleSide(side)}
                >
                  <div className="flex items-center ">
                    <div
                      className={`w-3 h-3 border border-gray-400 flex items-center justify-center mr-3 ${
                        sides.includes(side)
                          ? "bg-green-600 border-green-600"
                          : ""
                      }`}
                    >
                      {sides.includes(side) && (
                        <div className="w-1.5 h-1.5 bg-white"></div>
                      )}
                    </div>
                    <span>{side}</span>
                  </div>
                  <span>${sidePrice.toFixed(2)}</span>
                </div>
              )
            )}
          </div>
        </div>

        <div className="sticky bottom-0 py-4 border-t border-zinc-200 bg-background flex items-center justify-between gap-20">
          <motion.div
            initial={false}
            animate={{
              width: quantity === 0 ? 40 : 100,
            }}
            transition={{
              type: "tween",
              duration: 0.2,
            }}
            className=" text-gray-950 rounded-full flex overflow-hidden shadow-md"
          >
            {quantity === 0 ? (
              <button
                className="p-2 w-[40px] h-[40px] flex items-center justify-center hover:bg-gray-200 transition-colors duration-200"
                onClick={() => setQuantity(1)}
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
          <Button className="bg-primary font-montserrat text-lg text-white px-10 py-3 rounded-lg">
            Add To Cart | ${totalPrice.toFixed(2)}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ItemDetailsModal;
