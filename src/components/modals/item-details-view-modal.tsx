"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Minus, Plus } from "lucide-react";
import chickenWrapImage from "@/assets/pngs/chicken-wrap.jpg";
import { motion, AnimatePresence } from "framer-motion";

interface ItemDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
}

const ItemDetailsModal = ({ open, onOpenChange, product }: ItemDetailsModalProps) => {
  if (!product) return null;
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{product.productName}</DialogTitle>
          <DialogDescription>
            {product.description}
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          {/* Product image */}
          {product.imageUrl && (
            <div className="w-full h-48">
              <img 
                src={product.imageUrl} 
                alt={product.productName} 
                className="w-full h-full object-cover rounded"
              />
            </div>
          )}
          
          {/* Price */}
          <div className="flex justify-between items-center">
            <span className="font-medium">Price:</span>
            <span className="font-semibold">${product.price.toFixed(2)}</span>
          </div>
          
          {/* Dietary options */}
          {product.dietaryOptions && product.dietaryOptions.length > 0 && (
            <div>
              <span className="font-medium">Dietary Options:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {product.dietaryOptions.map((option, idx) => (
                  <span key={idx} className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                    {option.dietaryOptionName}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          {/* Modifier groups */}
          {product.modifierGroups && product.modifierGroups.length > 0 && (
            <div>
              <span className="font-medium">Available Modifiers:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {product.modifierGroups.map((group, idx) => (
                  <span key={idx} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                    {group.modifierGroupName}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          {/* Product ID for reference */}
          <div className="text-xs text-gray-500">
            Product ID: {product.productId}
          </div>
        </div>
        
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Close</Button>
          <Button variant="default">Add to Order</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ItemDetailsModal;
