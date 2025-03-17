"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Minus, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { MenuService } from "@/services/menu.service";
import { useQuery } from "@tanstack/react-query";

interface ItemDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null; // Receive the product object
}

// Add new interfaces for modifier groups and options
interface ModifierOption {
  optionId: string;
  optionName: string;
  description: string;
  price: number;
}

interface ModifierGroup {
  modifierGroupId: string;
  modifierGroupName: string;
  description: string;
  limitType: string;
  maxLimit: number;
  isRequired: boolean;
  options: ModifierOption[];
}

const ItemDetailsModal: React.FC<ItemDetailsModalProps> = ({
  open,
  onOpenChange,
  product,
}) => {
  const [selectedModifiers, setSelectedModifiers] = useState<{
    [groupId: string]: ModifierOption[];
  }>({});
  const [productDetails, setProductDetails] = useState<Product | null>(null);

  // Use the productId from the product object to fetch detailed data
  const { data, isLoading, isError } = useQuery({
    queryKey: ["menuItemId", product?.productId],
    queryFn: () => MenuService.getMenuItemById(product?.productId || ""),
    enabled: open && !!product?.productId, // Only fetch when the modal is open and productId is available
  });

  // Effect to set product details from the API response
  useEffect(() => {
    if (data) {
      setProductDetails(data?.data); // Set the product details from the API response
    }
  }, [data]);

  const handleModifierChange = (group: ModifierGroup, option: ModifierOption) => {
    setSelectedModifiers((prev) => {
      const currentSelections = prev[group.modifierGroupId] || [];
      
      if (group.limitType === 'maxLimit' && group.maxLimit === 1) {
        return {
          ...prev,
          [group.modifierGroupId]: [option],
        };
      } else {
        const isSelected = currentSelections.some(
          (selected) => selected.optionId === option.optionId
        );
        
        if (isSelected) {
          return {
            ...prev,
            [group.modifierGroupId]: currentSelections.filter(
              (item) => item.optionId !== option.optionId
            ),
          };
        } else if (currentSelections.length < group.maxLimit) {
          return {
            ...prev,
            [group.modifierGroupId]: [...currentSelections, option],
          };
        }
        return prev;
      }
    });
  };

  const calculateTotalPrice = () => {
    const basePrice = productDetails?.price || 0;
    const modifiersPrice = Object.values(selectedModifiers)
      .flat()
      .reduce((sum, option) => sum + option.price, 0);
    return (basePrice + modifiersPrice) * quantity;
  };

  const [quantity, setQuantity] = useState(1);
  const [direction, setDirection] = useState(1);

  const handleIncrement = () => {
    setDirection(1);
    setQuantity((prev) => prev + 1);
  };

  const handleDecrement = () => {
    setDirection(-1);
    setQuantity((prev) => Math.max(0, prev - 1));
  };

  if (isLoading) {
    return <div>Loading...</div>; // Display loading state
  }

  if (isError || !productDetails) {
    return <div>Error loading product details.</div>; // Handle error state
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-[500px] max-h-[600px] overflow-y-scroll pb-0 font-inter"
        style={{ scrollbarWidth: "none" }}
      >
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold font-montserrat">
            {productDetails.productName}
          </DialogTitle>
          <img
            src={productDetails.imageUrl}
            alt={productDetails.productName || "Product Image"}
            className="w-full h-48 rounded-lg mb-4 object-cover"
          />
        </DialogHeader>
        <p className="text-2xl font-semibold font-montserrat">
          ${productDetails.price?.toFixed(2)}
        </p>
        <p className="text-sm">
          {productDetails.description || "No description available."}
        </p>

        {/* Display modifier groups */}
        {console.log(productDetails, "productDetails")}
        {productDetails.modifierGroups?.map((group) => (
          <div key={group.modifierGroupId} className="mb-6">
            <label className="text-lg font-semibold font-montserrat">
              {group.modifierGroupName}
            </label>
            <div className="flex flex-row items-center gap-1">
              {group.isRequired && (
                <p className="text-red-500 text-sm font-medium">Required</p>
              )}
              <p className="text-gray-600 text-sm">
                {group.limitType === "maxLimit" && `Choose up to ${group.maxLimit}`}
              </p>
            </div>
            <p className="text-sm text-gray-500 mb-2">{group.description}</p>

            <div className="space-y-2 mt-2">
              {Array.isArray(group.options) && group.options.map((option) => (
                <div
                  key={option.optionId}
                  className="flex items-center justify-between cursor-pointer p-2 hover:bg-gray-50 rounded-lg"
                  onClick={() => handleModifierChange(group, option)}
                >
                  <div className="flex items-center">
                    <div
                      className={`w-3 h-3 border ${
                        group.maxLimit === 1 ? 'rounded-full' : 'rounded'
                      } flex items-center justify-center transition-all mr-3 ${
                        selectedModifiers[group.modifierGroupId]?.some(
                          (selected) => selected.optionId === option.optionId
                        )
                          ? "bg-green-600 border-green-600"
                          : "border-gray-400"
                      }`}
                    >
                      {selectedModifiers[group.modifierGroupId]?.some(
                        (selected) => selected.optionId === option.optionId
                      ) && (
                        <div
                          className={`${
                            group.maxLimit === 1
                              ? 'w-1.5 h-1.5 rounded-full'
                              : 'w-2 h-2 rounded'
                          } bg-white`}
                        />
                      )}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-medium">{option.optionName}</span>
                      <span className="text-sm text-gray-500">
                        {option.description}
                      </span>
                    </div>
                  </div>
                  {option.price > 0 && (
                    <span className="text-sm font-medium">
                      +${option.price.toFixed(2)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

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
            className="text-gray-950 rounded-full flex overflow-hidden shadow-md"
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
            Add To Cart | ${calculateTotalPrice().toFixed(2)}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ItemDetailsModal;
