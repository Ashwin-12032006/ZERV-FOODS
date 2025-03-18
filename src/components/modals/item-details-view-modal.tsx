"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MenuService, Product } from "@/services/menu.service";
import { ORDER_SAGA_ACTIONS } from "@/store/order/order.sagaActions";
import { RootState } from "@/store/store";
import { useQuery } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner"; // Import Sonner toast
import QuantityControl from "../quantity-control/quantity-control";
import { Button } from "@/components/ui/button";

interface ItemDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null; // Receive the product object
  branchId: string; // Receive the product object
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
  branchId,
}) => {
  const dispatch = useDispatch();
  const [selectedModifiers, setSelectedModifiers] = useState<{
    [modifierGroupId: string]: ModifierOption[];
  }>({});
  const [productDetails, setProductDetails] = useState<Product | null>(null);
  const [modifiersChanged, setModifiersChanged] = useState(false);

  // Get cart data from Redux
  const cartMap = useSelector((state: RootState) => state.order.cartMap);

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
      
      // Initialize selected modifiers from cart if the item exists in cart
      if (product) {
        const hashMapKey = `${product.productId}${branchId}`;
        const cartItem = cartMap[hashMapKey];
        
        if (cartItem && cartItem.modifierGroups) {
          // Convert cart modifiers to the format needed for selectedModifiers state
          const initialModifiers: { [modifierGroupId: string]: ModifierOption[] } = {};
          
          cartItem.modifierGroups.forEach(group => {
            if (group.options && group.options.length > 0) {
              initialModifiers[group.modifierGroupId] = group.options;
            }
          });
          
          setSelectedModifiers(initialModifiers);
        }
      }
    }
  }, [data, product, branchId, cartMap]);

  // Simplified function to check if modifiers are different
  const areModifiersDifferent = () => {
    if (!productDetails) return false;

    const hashMapKey = `${productDetails.productId}${branchId}`;
    const cartItem = cartMap[hashMapKey];
    
    // If item is not in cart, modifiers aren't different
    if (!cartItem) return false;
    
    // Create current modifiers array from selected modifiers
    const currentModifiers = Object.entries(selectedModifiers)
      .filter(([, options]) => options.length > 0)
      .map(([modifierGroupId, options]) => ({ 
        modifierGroupId, 
        options: options.map(opt => ({ optionId: opt.optionId }))
      }));

    const cartModifiers = cartItem.modifierGroups
     || [];

    // If different number of modifier groups, they're different
    if (currentModifiers.length !== cartModifiers.length) {
      return true;
    }

    // Check each group and its options
    for (const currentGroup of currentModifiers) {
      // Find matching group in cart
      const cartGroup = cartModifiers.find(g => g.modifierGroupId === currentGroup.modifierGroupId);
      
      // If group not found in cart, modifiers are different
      if (!cartGroup) return true;
      
      const currentOptions = currentGroup.options || [];
      const cartOptions = cartGroup.options || [];
      
      // If different number of options, they're different
      if (currentOptions.length !== cartOptions.length) return true;
      
      // Check if all options match by ID
      const currentOptionIds = currentOptions.map(opt => opt.optionId).sort();
      const cartOptionIds = cartOptions.map(opt => opt.optionId).sort();
      
      // Compare option IDs
      for (let i = 0; i < currentOptionIds.length; i++) {
        if (currentOptionIds[i] !== cartOptionIds[i]) {
          return true;
        }
      }
    }
    
    return false;
  };

  // Replace the existing modifiersChanged effect with this simpler approach
  useEffect(() => {
    setModifiersChanged(areModifiersDifferent());
  }, [selectedModifiers, cartMap, branchId, productDetails]);

  // Function to update item details without changing quantity
  const updateItemDetails = () => {
    if (!productDetails) return;

    const itemToUpdate = {
      ...productDetails,
      modifierGroups: Object.entries(selectedModifiers)
        .filter(([, options]) => options.length > 0)
        .map(([modifierGroupId, options]) => ({ modifierGroupId, options })),
    };

    dispatch({
      type: ORDER_SAGA_ACTIONS.UPDATE_CART_ITEM,
      payload: {
        action: "update",  // Use "update" action now
        item: itemToUpdate,
        branchId,
      },
    });

    toast.success("Item details updated!");
  };

  // Function to add item to cart or increase quantity
  const addToCart = () => {
    try {
      validateRequiredModifiers();

      const itemToAdd = {
        ...productDetails,
        modifierGroups: Object.entries(selectedModifiers)
          .filter(([, options]) => options.length > 0)
          .map(([modifierGroupId, options]) => ({ modifierGroupId, options })),
      };

      const hashMapKey = `${itemToAdd.productId}${branchId}`;
      const currentQuantity = cartMap[hashMapKey]?.quantity ?? 0;

      dispatch({
        type: ORDER_SAGA_ACTIONS.APPEND_CART,
        payload: {
          action: "add",
          item: itemToAdd,
          branchId,
          qty: currentQuantity + 1,
        },
      });

      if (currentQuantity > 0) {
        toast.success("Item quantity increased!");
      } else {
        toast.success("Item added to cart!");
      }

      // Close modal if it's a new item
      if (currentQuantity === 0) {
        onOpenChange(false);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleModifierChange = (
    group: ModifierGroup,
    option: ModifierOption
  ) => {
    setSelectedModifiers((prev) => {
      const currentSelections = prev[group.modifierGroupId] || [];

      if (group.limitType === "maxLimit" && group.maxLimit === 1) {
        return {
          ...prev,
          [group.modifierGroupId]: [option],
        };
      } else if (group.limitType === "noLimit") {
        // Allow selection of all options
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
        } else {
          return {
            ...prev,
            [group.modifierGroupId]: [...currentSelections, option],
          };
        }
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

  const calculateTotalPrice = () => {
    const basePrice = productDetails?.price || 0;
    const modifiersPrice = Object.values(selectedModifiers)
      .flat()
      .reduce((sum, option) => sum + option.price, 0);
    return (basePrice + modifiersPrice) * quantity;
  };

  const [quantity, setQuantity] = useState(1);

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
                {group.limitType === "maxLimit" &&
                  `Choose up to ${group.maxLimit}`}
              </p>
            </div>
            <p className="text-sm text-gray-500 mb-2">{group.description}</p>

            <div className="space-y-2 mt-2">
              {Array.isArray(group.options) &&
                group.options.map((option) => (
                  <div
                    key={option.optionId}
                    className="flex items-center justify-between cursor-pointer p-2 hover:bg-gray-50 rounded-lg"
                    onClick={() => handleModifierChange(group, option)}
                  >
                    <div className="flex items-center">
                      <div
                        className={`w-3 h-3 border ${
                          group.maxLimit === 1 ? "rounded-full" : "rounded"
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
                                ? "w-1.5 h-1.5 rounded-full"
                                : "w-2 h-2 rounded"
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

        <div className="sticky bottom-0 py-4 border-t border-zinc-200 bg-background flex items-center justify-between gap-4">
          <div className="flex-1">
            <QuantityControl
              branchId={branchId}
              modifiersChanged={modifiersChanged}
              item={{
                ...productDetails,
                modifierGroups: Object.entries(selectedModifiers)
                  .filter(([, options]) => options.length > 0) // Only include selected modifiers
                  .map(([modifierGroupId, options]) => ({ modifierGroupId, options })),
              }}
            />
          </div>
          
          {modifiersChanged && (
            <Button 
              onClick={updateItemDetails}
              className="bg-amber-500 hover:bg-amber-600 text-white"
            >
              Update Item
            </Button>
          )}
          
          <div className="text-lg font-semibold whitespace-nowrap">
            ${calculateTotalPrice().toFixed(2)}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ItemDetailsModal;
