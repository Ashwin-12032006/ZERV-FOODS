"use client";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import { MenuService, Product } from "@/services/menu.service";
import { CouponService, ProductWithBOGO } from "@/services/coupon.service";
import { UserService } from "@/services/user.service";
import { ORDER_SAGA_ACTIONS } from "@/store/order/order.sagaActions";
import { RootState } from "@/store/store";
import { setAppliedCoupon } from "@/store/system/system.slice";
import { useQuery } from "@tanstack/react-query";
import React, { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner"; // Import Sonner toast
import QuantityControl from "../quantity-control/quantity-control";
import { Button } from "@/components/ui/button";
import ItemReviews from "../item-reviews/item-reviews";
import { Skeleton } from "@/components/ui/skeleton";
import { Minus, Plus, X, Leaf, WheatOff, Sprout } from "lucide-react";
import { IconBrandPeanut } from "@tabler/icons-react";
import { nanoid } from "nanoid";
import SignInModal from "@/components/modals/auth-modals/sign-in-modal";

interface ItemDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productId: string | null; // Changed from product to productId
  branchId: string;
  IsAddedFromRewards?: boolean;
  existingCartItemId?: string;
  existingItemIndex?: number;
}

// Add new interfaces for modifier groups and options
interface ModifierOption {
  optionId: string;
  optionName: string;
  description: string;
  price: number;
  locations?: { branchId: string; isAvailable: boolean }[];
}

interface ModifierGroup {
  modifierGroupId: string;
  modifierGroupName: string;
  description: string;
  limitType: string;
  maxLimit: number;
  isRequired: boolean;
  options: ModifierOption[];
  locations?: { branchId: string; isAvailable: boolean }[];
}

// Extended Product interface with detailed modifier groups
interface DetailedProduct extends Omit<Product, 'modifierGroups' | 'dietaryOptions'> {
  modifierGroups?: ModifierGroup[];
  dietaryOptions?: string[] | { dietaryOptionId: string; dietaryOptionName: string }[];
}

// Cart item interface that includes Product properties plus cart-specific ones
interface CartItem extends Omit<Product, 'modifierGroups'> {
  quantity?: number;
  cartItemId?: string;
  specialInstructions?: string;
  modifierGroups?: {
    modifierGroupId: string;
    options: ModifierOption[];
  }[];
}

const ItemDetailsModal: React.FC<ItemDetailsModalProps> = ({
  open,
  onOpenChange,
  productId,
  branchId,
  IsAddedFromRewards,
  existingCartItemId,
  existingItemIndex
}) => {
  const dispatch = useDispatch();
  const [selectedModifiers, setSelectedModifiers] = useState<{
    [modifierGroupId: string]: ModifierOption[];
  }>({});
  const [productDetails, setProductDetails] = useState<DetailedProduct | null>(null);
  const [bogoOffer, setBogoOffer] = useState<ProductWithBOGO['bogoOffer'] | undefined>(undefined);
  const [modifiersChanged, setModifiersChanged] = useState(false);
  const [localQuantity, setLocalQuantity] = useState(1);
  const [cartItemId, setCartItemId] = useState<string>(existingCartItemId ?? nanoid());
  const [itemSpecialInstructions, setItemSpecialInstructions] = useState("");
  const [bogoInitialized, setBogoInitialized] = useState(false); // Track if BOGO quantity was set
  const [isSignInOpen, setIsSignInOpen] = useState(false); // Track sign-in modal for BOGO
  const [pendingBogoAdd, setPendingBogoAdd] = useState(false); // Track if we're waiting for sign-in to add BOGO
  const [isMobile, setIsMobile] = useState<boolean | null>(null);

  // Detect screen size for mobile slide-up behavior
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Use ref for synchronous tracking of guest continue (to prevent double-add)
  const guestContinueHandledRef = useRef(false);

  // Use ref to track if modifiers have been initialized for current product
  const modifiersInitializedRef = useRef(false);

  // Get cart data from Redux
  const cartMap = useSelector((state: RootState) => state?.order?.cartMap) as unknown as Record<string, CartItem>;
  const branchName = useSelector((state: any) => state?.order?.selectedBranchData?.branchName);
  const userId = useSelector((state: any) => state.system.user?.user?.userId);
  const isAuthenticated = useSelector((state: RootState) => state?.system?.user?.isAuthenticated);
  const appliedCouponCode = useSelector((state: RootState) => state.system.appliedCouponCode);
  const orderType = useSelector((state: RootState) => state.order.orderType);
  const customerInfo = useSelector((state: RootState) => state.system.customerInfo);
  const cartLoading = useSelector((state: RootState) => state.order.cartLoading);

  // Fetch user rewards to get available points
  const { data: rewardsData } = useQuery({
    queryKey: ["userRewards", userId],
    queryFn: () => UserService.getUserRewards(userId),
    retry: false,
    enabled: !!userId && isAuthenticated && IsAddedFromRewards,
  });

  // Get the user's reward points
  const userPoints = rewardsData?.data?.items?.[0]?.rewardPoints || 0;

  // Reset BOGO initialization when modal opens or product changes
  useEffect(() => {
    if (!open) {
      setBogoInitialized(false);
      setLocalQuantity(1);
      setPendingBogoAdd(false);
      guestContinueHandledRef.current = false; // Reset ref
      modifiersInitializedRef.current = false; // Reset modifiers initialization tracking
    }
  }, [open, productId]);

  // Handle sign-in success: proceed with BOGO add
  useEffect(() => {
    if (pendingBogoAdd && isAuthenticated && !isSignInOpen) {
      // User successfully signed in, proceed with adding to cart with BOGO discount
      setPendingBogoAdd(false);
      proceedWithAddToCart();
    }
  }, [isAuthenticated, pendingBogoAdd, isSignInOpen]);

  // Delayed cleanup: If modal closed but user didn't authenticate, clean up after delay
  useEffect(() => {
    if (!isSignInOpen && pendingBogoAdd && !guestContinueHandledRef.current && !isAuthenticated) {
      // Modal closed, still not authenticated, and user didn't click "Skip Offer"
      // Wait 500ms to allow auth state to update before cleaning up
      const cleanupTimer = setTimeout(() => {
        // Use callback form to check current state at cleanup time
        setPendingBogoAdd(currentPending => {
          // Only clean up if still pending (auth didn't succeed)
          return currentPending ? false : currentPending;
        });
      }, 500);

      return () => clearTimeout(cleanupTimer);
    }
  }, [isSignInOpen, pendingBogoAdd, isAuthenticated]);

  // Handle sign-in modal close: just update state, let useEffect handle cleanup
  const handleSignInModalClose = (open: boolean) => {
    setIsSignInOpen(open);
    // Don't clean up here - let the useEffect above handle it with proper delay
  };

  // Use the productId directly to fetch detailed data
  const { data, isLoading, isError } = useQuery({
    queryKey: ["menuItemId", productId, branchId],
    queryFn: () =>
      MenuService.getMenuItemById(productId || "", branchId),
    enabled: open && !!productId && !!branchId,
  });

  // Fetch coupons to check for BOGO offers
  const { data: couponsData } = useQuery({
    queryKey: ["coupons", branchId, userId],
    queryFn: () =>
      branchId && userId
        ? CouponService.getAllCoupons(branchId, userId)
        : Promise.resolve({ data: { items: [] } }),
    enabled: open && !!branchId && !!userId,
    refetchOnWindowFocus: false,
  });

  // Effect to set product details from the API response
  useEffect(() => {
    if (data) {
      // Filter product availability for the selected branch
      // Helper to match branch availability even with inconsistent field names
      const isAvailableInBranch = (locations: any[]) => {
        if (!locations || locations.length === 0) return false;
        // Try to find a match by branchId, _id, or id
        const match = locations.find(loc =>
          loc.branchId === branchId ||
          loc._id === branchId ||
          loc.id === branchId
        );
        if (match) return match.isAvailable;
        // If no explicit ID match but we have a branchName or it's the only location 
        // and we already filtered the query by branchId, assume it's the right one
        return locations[0].isAvailable;
      };

      const isProductAvailable = isAvailableInBranch(data.data.locations);

      if (!isProductAvailable) {
        setProductDetails(null); // Set to null if the product is not available
        setBogoOffer(undefined);
        return;
      }

      // Filter modifier groups and options based on branch availability
      const filteredData = {
        ...data.data,
        modifierGroups:
          data.data.modifierGroups
            ?.filter((group: any) => isAvailableInBranch(group.locations))
            .map((group: any) => ({
              ...group,
              options:
                group.options?.filter((option: any) => isAvailableInBranch(option.locations)) || [],
            })) || [],
      };

      setProductDetails(filteredData); // Set the filtered product details

      // Check for BOGO offer
      const coupons = couponsData?.data?.items || [];
      const productBogo = CouponService.getProductBOGOOffer(data.data.productId, coupons);
      setBogoOffer(productBogo);

      // Set initial quantity to 2 for BOGO items (only if not already in cart)
      if (productBogo && !existingCartItemId && !bogoInitialized) {
        setLocalQuantity(2);
        setBogoInitialized(true);
      }

      // Initialize selected modifiers from cart if the item exists in cart
      // Only do this once per product/modal open to avoid resetting user selections
      if (productId && !modifiersInitializedRef.current && !cartLoading) {
        const hashMapKey = cartItemId;
        const cartItem = cartMap[hashMapKey];

        if (cartItem && cartItem.modifierGroups) {
          // Convert cart modifiers to the format needed for selectedModifiers state
          const initialModifiers: {
            [modifierGroupId: string]: ModifierOption[];
          } = {};

          cartItem.modifierGroups.forEach((group) => {
            if (group.options && group.options.length > 0) {
              initialModifiers[group.modifierGroupId] = group.options;
            }
          });

          setSelectedModifiers(initialModifiers);
          // Set local quantity based on cart if item exists in cart
          setLocalQuantity(cartItem.quantity || 1);
          // Set special instructions from cart if item exists in cart
          setItemSpecialInstructions(cartItem.specialInstructions || "");
        } else {
          // Fallback: Check if item exists in cartMap by productId (for items added via simple add button)
          const potentialSimpleItem = cartMap[productId];

          if (potentialSimpleItem) {
            // If found by productId, use its details
            setCartItemId(potentialSimpleItem.cartItemId || productId); // Sync cartItemId
            setLocalQuantity(potentialSimpleItem.quantity || 1);
            setItemSpecialInstructions(potentialSimpleItem.specialInstructions || "");

            // Initialize modifiers if any (though typically simple adds might not have complex modifiers yet)
            if (potentialSimpleItem.modifierGroups) {
              const initialModifiers: {
                [modifierGroupId: string]: ModifierOption[];
              } = {};

              potentialSimpleItem.modifierGroups.forEach((group) => {
                if (group.options && group.options.length > 0) {
                  initialModifiers[group.modifierGroupId] = group.options;
                }
              });
              setSelectedModifiers(initialModifiers);
            } else {
              setSelectedModifiers({});
            }

          } else {
            // Set initial quantity to 2 for BOGO items, 1 for regular items
            const coupons = couponsData?.data?.items || [];
            const productBogo = CouponService.getProductBOGOOffer(data.data.productId, coupons);
            setLocalQuantity(productBogo ? 2 : 1);

            // Initialize with empty selections (removed auto-selection of required modifiers)
            setSelectedModifiers({});
            // Reset special instructions for new items
            setItemSpecialInstructions("");
          }
        }

        // Mark as initialized so we don't reset user selections
        modifiersInitializedRef.current = true;
      }
    }
  }, [data, productId, branchId, cartMap, couponsData, cartLoading]);

  // Effect to generate new cartItemId when modal opens
  useEffect(() => {
    if (open) {
      setCartItemId(existingCartItemId ?? nanoid());
    }
  }, [open]);

  // Simplified function to check if modifiers are different
  const areModifiersDifferent = () => {
    if (!productDetails) return false;

    const hashMapKey = cartItemId;
    const cartItem = cartMap[hashMapKey];

    // If item is not in cart, modifiers aren't different
    if (!cartItem) return false;

    // Check if special instructions are different
    const currentSpecialInstructions = itemSpecialInstructions || "";
    const cartSpecialInstructions = cartItem.specialInstructions || "";
    if (currentSpecialInstructions !== cartSpecialInstructions) {
      return true;
    }

    // Create current modifiers array from selected modifiers
    const currentModifiers = Object.entries(selectedModifiers)
      .filter(([, options]) => options.length > 0)
      .map(([modifierGroupId, options]) => ({
        modifierGroupId,
        options: options.map((opt) => ({ optionId: opt.optionId })),
      }));

    const cartModifiers = cartItem.modifierGroups || [];

    // If different number of modifier groups, they're different
    if (currentModifiers.length !== cartModifiers.length) {
      return true;
    }

    // Check each group and its options
    for (const currentGroup of currentModifiers) {
      // Find matching group in cart
      const cartGroup = cartModifiers.find(
        (g) => g?.modifierGroupId === currentGroup.modifierGroupId
      );

      // If group not found in cart, modifiers are different
      if (!cartGroup) return true;

      const currentOptions = currentGroup.options || [];
      const cartOptions = cartGroup.options || [];

      // If different number of options, they're different
      if (currentOptions.length !== cartOptions.length) return true;

      // Check if all options match by ID
      const currentOptionIds = currentOptions.map((opt) => opt.optionId).sort();
      const cartOptionIds = cartOptions.map((opt) => opt.optionId).sort();

      // Compare option IDs
      for (let i = 0; i < currentOptionIds.length; i++) {
        if (currentOptionIds[i] !== cartOptionIds[i]) {
          return true;
        }
      }
    }

    return false;
  };

  // Helper to compare current state against ANY cart item
  const areModifiersDifferentForComparison = (cartItem: any) => {
    if (!productDetails || !cartItem) return true;

    // Check IsAddedFromRewards
    if (!!IsAddedFromRewards !== !!cartItem.IsAddedFromRewards) {
      return true;
    }

    // Check special instructions
    if ((itemSpecialInstructions || "") !== (cartItem.specialInstructions || "")) {
      return true;
    }

    // Create current modifiers array
    const currentModifiers = Object.entries(selectedModifiers)
      .filter(([, options]) => options.length > 0)
      .map(([modifierGroupId, options]) => ({
        modifierGroupId,
        options: options.map((opt) => ({ optionId: opt.optionId })),
      }));

    const cartModifiers = cartItem.modifierGroups || [];

    if (currentModifiers.length !== cartModifiers.length) return true;

    for (const currentGroup of currentModifiers) {
      const cartGroup = cartModifiers.find(
        (g: any) => g?.modifierGroupId === currentGroup.modifierGroupId
      );
      if (!cartGroup) return true;

      const currentOptions = currentGroup.options || [];
      const cartOptions = cartGroup.options || [];

      if (currentOptions.length !== cartOptions.length) return true;

      // Check each option
      for (const currentOption of currentOptions) {
        // Find matching option in cartGroup
        // Use String() to ensure loose equality (e.g. "1" == 1)
        const cartOption = cartOptions.find((o: any) => String(o.optionId) === String(currentOption.optionId));

        // If option not found, they don't match
        if (!cartOption) return true;
      }
    }
    return false;
  };

  // Replace the existing modifiersChanged effect with this simpler approach
  useEffect(() => {
    setModifiersChanged(areModifiersDifferent());
  }, [selectedModifiers, cartMap, branchId, productDetails, itemSpecialInstructions]);

  // Function to update item details without changing quantity
  const updateItemDetails = () => {
    if (!productDetails) return;

    const itemToUpdate = {
      ...productDetails,
      cartItemId,
      IsAddedFromRewards: IsAddedFromRewards,
      modifierGroups: Object.entries(selectedModifiers)
        .filter(([, options]) => options.length > 0)
        .map(([modifierGroupId, options]) => ({ modifierGroupId, options })),
    };

    dispatch({
      type: ORDER_SAGA_ACTIONS.UPDATE_CART_ITEM,
      payload: {
        action: "update", // Use "update" action now
        item: itemToUpdate,
        branchId,
        localQuantity,
        existingItemIndex
      },
    });
  };

  // Add functions to handle local quantity changes
  const handleIncrement = () => {
    setLocalQuantity((prev) => prev + 1);
  };

  const handleDecrement = () => {
    if (localQuantity > 1) {
      setLocalQuantity((prev) => prev - 1);
    }
  };

  // Function to add item to cart with exact quantity
  const addToCartWithQuantity = () => {
    try {
      if (orderType === "delivery" && !customerInfo?.address?.streetAddress) {
        toast.error("Please add a delivery address first.");
        return;
      }
      validateRequiredModifiers();

      // Check if BOGO item with qty >= 2 and user NOT authenticated
      if (bogoOffer && localQuantity >= 2 && !isAuthenticated) {
        // Show sign-in modal
        setPendingBogoAdd(true);
        setIsSignInOpen(true);
        return; // Wait for sign-in or modal close
      }

      // Proceed with adding to cart
      proceedWithAddToCart();
    } catch (error: any) {
      toast.error(error?.message || "An error occurred");
    }
  };

  // Actual add to cart logic (called after auth check or directly if authenticated)
  const proceedWithAddToCart = () => {
    try {
      validateRequiredModifiers();

      // Track if coupon was replaced for toast message
      let couponReplaced = false;

      // Auto-apply BOGO coupon if item has BOGO offer AND user is authenticated
      if (bogoOffer && localQuantity >= 2 && isAuthenticated) {
        // Check if a different coupon is currently applied
        if (appliedCouponCode && appliedCouponCode !== bogoOffer.couponCode) {
          couponReplaced = true;
        }
        dispatch(setAppliedCoupon({ couponCode: bogoOffer.couponCode }));
      }

      // Robust scan: Check if this item already exists in cart effectively
      // This protects against cartItemId state desync
      let targetCartItemId = cartItemId;
      let finalAction = "add";

      const matchedCartItem = Object.values(cartMap).find((cItem: any) =>
        cItem.productId === productId &&
        !areModifiersDifferentForComparison(cItem)
      );

      if (matchedCartItem && matchedCartItem.cartItemId) {
        // Found an existing match! Use it.
        targetCartItemId = matchedCartItem.cartItemId;
        finalAction = "update";
      } else if (!!cartMap[targetCartItemId]) {
        // Fallback: If current ID valid, use it
        finalAction = "update";
      }

      const itemToAdd = {
        ...productDetails,
        cartItemId: targetCartItemId, // Use resolved ID
        IsAddedFromRewards: IsAddedFromRewards,
        modifierGroups: Object.entries(selectedModifiers)
          .filter(([, options]) => options.length > 0)
          .map(([modifierGroupId, options]) => ({ modifierGroupId, options })),
        specialInstructions: itemSpecialInstructions,
      };

      // Dispatch with resolved action and ID
      dispatch({
        type: ORDER_SAGA_ACTIONS.APPEND_CART,
        payload: {
          action: finalAction,
          item: itemToAdd,
          branchId,
          qty: localQuantity,
          existingItemIndex: -1 // Let saga resolve index by ID
        },
      });
      onOpenChange(false);

      // Show combined message if coupon was replaced (with longer duration to read)
      if (couponReplaced) {
        toast.success(`Added ${localQuantity} to cart • Previous coupon replaced with ${bogoOffer?.title}`, {
          duration: 4000
        });
      } else {
        toast.success(`Added ${localQuantity} to cart`);
      }
    } catch (error: any) {
      toast.error(error?.message || "An error occurred");
    }
  };

  // Function to update item details with exact quantity
  const updateItemDetailsWithQuantity = () => {
    if (!productDetails) return;

    // Auto-apply BOGO coupon if item has BOGO offer
    if (bogoOffer && localQuantity >= 2) {
      // Check if a different coupon is currently applied
      if (appliedCouponCode && appliedCouponCode !== bogoOffer.couponCode) {
        toast.info(`Previous coupon replaced with ${bogoOffer.title}`);
      }
      dispatch(setAppliedCoupon({ couponCode: bogoOffer.couponCode }));
    }

    const itemToUpdate = {
      ...productDetails,
      cartItemId,
      IsAddedFromRewards: IsAddedFromRewards,
      modifierGroups: Object.entries(selectedModifiers)
        .filter(([, options]) => options.length > 0)
        .map(([modifierGroupId, options]) => ({ modifierGroupId, options })),
      specialInstructions: itemSpecialInstructions,
    };

    dispatch({
      type: ORDER_SAGA_ACTIONS.APPEND_CART,
      payload: {
        action: "update",
        item: itemToUpdate,
        branchId,
        qty: localQuantity,
        existingItemIndex
      },
    });
    onOpenChange(false);
  };

  const handleModifierChange = (
    group: ModifierGroup,
    option: ModifierOption
  ) => {
    setSelectedModifiers((prev) => {
      const currentSelections = prev[group.modifierGroupId] || [];
      const isSelected = currentSelections.some(
        (selected) => selected.optionId === option.optionId
      );

      // Single selection case (maxLimit = 1)
      if (group.limitType === "maxLimit" && group.maxLimit === 1) {
        // For required groups, don't allow deselection
        if (isSelected && group.isRequired) {
          return prev; // No change if trying to deselect in required group
        }
        // Allow deselection for non-required groups
        else if (isSelected && !group.isRequired) {
          return {
            ...prev,
            [group.modifierGroupId]: [],
          };
        }
        // Select the new option
        return {
          ...prev,
          [group.modifierGroupId]: [option],
        };
      }
      // No limit case
      else if (group.limitType === "noLimit") {
        // For required groups, ensure at least one option remains selected
        if (isSelected && group.isRequired) {
          // Only allow deselection if there are other options already selected
          if (currentSelections.length > 1) {
            return {
              ...prev,
              [group.modifierGroupId]: currentSelections.filter(
                (item) => item.optionId !== option.optionId
              ),
            };
          }
          return prev; // Don't allow deselection if it's the last selected option
        }
        // Toggle selection for non-required groups or adding more options
        if (isSelected && !group.isRequired) {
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
      }
      // Multiple selection case (maxLimit > 1)
      else {
        // For required groups, ensure at least one option remains selected
        if (isSelected && group.isRequired) {
          // Only allow deselection if there are other options already selected
          if (currentSelections.length > 1) {
            return {
              ...prev,
              [group.modifierGroupId]: currentSelections.filter(
                (item) => item.optionId !== option.optionId
              ),
            };
          }
          return prev; // Don't allow deselection if it's the last selected option
        }
        // Allow deselection for non-required groups
        else if (isSelected && !group.isRequired) {
          return {
            ...prev,
            [group.modifierGroupId]: currentSelections.filter(
              (item) => item.optionId !== option.optionId
            ),
          };
        }
        // Add new selection if under limit
        else if (currentSelections.length < group.maxLimit) {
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

  // Calculate BOGO pricing - BOGO applies only to base price, modifiers always paid in full
  const calculateBOGOPrice = (qty: number, basePrice: number, modifiersPrice: number) => {
    const paidBaseItems = Math.ceil(qty / 2); // Pay for half of base items, rounded up
    const freeBaseItems = Math.floor(qty / 2); // Get half of base items free

    // BOGO discount only applies to base price
    const discountedBaseTotal = paidBaseItems * basePrice;

    // Modifiers are ALWAYS paid in full for ALL quantities (no BOGO on modifiers)
    const totalModifiersPrice = modifiersPrice * qty;

    const discountedTotal = discountedBaseTotal + totalModifiersPrice;
    const originalTotal = qty * (basePrice + modifiersPrice);

    return { discountedTotal, originalTotal, freeBaseItems, hasBogo: qty >= 2 };
  };

  const calculateTotalPrice = () => {
    if (!productDetails) return 0;

    const basePrice = productDetails.price || 0;
    const modifiersPrice = Object.values(selectedModifiers)
      .flat()
      .reduce((sum, option) => sum + option.price, 0);

    // If BOGO offer exists and quantity >= 2 AND user is authenticated, return discounted price
    if (bogoOffer && localQuantity >= 2 && isAuthenticated) {
      return calculateBOGOPrice(localQuantity, basePrice, modifiersPrice).discountedTotal;
    }

    // Otherwise, return regular price
    const pricePerItem = basePrice + modifiersPrice;
    return pricePerItem * localQuantity;
  };

  const getPriceDisplay = () => {
    if (!productDetails) return { total: 0, original: 0, showStrikethrough: false };

    const basePrice = productDetails.price || 0;
    const modifiersPrice = Object.values(selectedModifiers)
      .flat()
      .reduce((sum, option) => sum + option.price, 0);

    // If it's a reward item, calculate how many can be redeemed with available points
    if (IsAddedFromRewards) {
      const pointsToRedeem = (productDetails as any).pointsToRedeem || 500;
      const redeemableQuantity = Math.floor(userPoints / pointsToRedeem);
      const paidQuantity = Math.max(0, localQuantity - redeemableQuantity);

      // Price for paid items only
      const pricePerItem = basePrice + modifiersPrice;
      const total = pricePerItem * paidQuantity;

      return { total, original: total, showStrikethrough: false };
    }

    // Show BOGO pricing to EVERYONE (authenticated or not) for FOMO
    if (bogoOffer && localQuantity >= 2) {
      const bogoCalc = calculateBOGOPrice(localQuantity, basePrice, modifiersPrice);
      return {
        total: bogoCalc.discountedTotal,
        original: bogoCalc.originalTotal,
        showStrikethrough: true,
      };
    }

    // Not BOGO: show full price
    const pricePerItem = basePrice + modifiersPrice;
    const total = pricePerItem * localQuantity;
    return { total, original: total, showStrikethrough: false };
  };

  // Add this new function to check if item already exists with same quantity and modifiers
  const isItemAlreadyInCart = () => {
    if (!productDetails) return false;

    const hashMapKey = cartItemId;
    const cartItem = cartMap[hashMapKey];

    // If item is not in cart, return false
    if (!cartItem) return false;

    // Check if quantities match
    if (cartItem.quantity !== localQuantity) return false;

    // Check if modifiers match (reusing logic from areModifiersDifferent)
    return !areModifiersDifferent();
  };

  // Dietary config and helper
  const DIETARY_OPTIONS = [
    {
      name: "Vegetarian",
      initials: "V",
      color: "text-[#14A842] border-[#14A842]",
      Icon: Leaf,
    },
    {
      name: "Gluten Free",
      initials: "GF",
      color: "text-[#E8A613] border-[#14A842]", // Fixed color
      Icon: WheatOff,
    },
    {
      name: "Contains Nuts",
      initials: "N",
      color: "text-[#75633A] border-[#75633A]",
      Icon: IconBrandPeanut,
    },
    {
      name: "Vegan",
      initials: "VG",
      color: "text-[#8EC641] border-[#8EC641]",
      Icon: Sprout,
    },
  ];

  function getDietaryConfig(name: string) {
    const found = DIETARY_OPTIONS.find(
      (opt) => opt.name.toLowerCase() === name.toLowerCase()
    );
    if (found) return found;
    // fallback for unknown
    const words = name.split(" ");
    let initials = "";
    if (words.length === 1) {
      initials = words[0][0];
    } else if (words.length >= 2) {
      initials = words[0][0] + words[1][0];
    }
    return {
      name,
      initials: initials.toUpperCase(),
      color: "text-black border-black",
      Icon: null,
    };
  }

  // DietaryOptionsList component
  const DietaryOptionsList = ({ dietaryOptions }: { dietaryOptions?: string[] | { dietaryOptionId: string; dietaryOptionName: string }[] }) => {
    if (!Array.isArray(dietaryOptions) || dietaryOptions.length === 0) return null;
    return (
      <div className="flex flex-wrap gap-2 mt-2">
        {dietaryOptions.map((option, idx: number) => {
          const name = typeof option === 'string' ? option : option.dietaryOptionName;
          if (!name) return null;
          const config = getDietaryConfig(name);
          return (
            <div
              key={name + idx}
              className={`flex items-center gap-2 px-1  rounded-md border-2 bg-white text-sm font-semibold select-none ${config.color}`}
            >
              {config.Icon && (
                <config.Icon size={18} className={config.color.split(" ")[0]} />
              )}
              <span className="font-semibold">{config.name}</span>
            </div>
          );
        })}
      </div>
    );
  };

  // Don't render anything until we know if it's mobile or not (prevents flash)
  if (isMobile === null) {
    return null;
  }

  // Loading state - mobile
  if (isLoading && isMobile) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          className="h-[95dvh] rounded-t-3xl flex flex-col p-0 overflow-hidden [&>button]:hidden"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Loading...</SheetTitle>
          </SheetHeader>
          <div className="absolute top-4 right-4 z-10">
            <SheetClose className="bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center w-9 h-9 shadow-md">
              <X className="h-5 w-5 text-gray-700" />
            </SheetClose>
          </div>
          <div className="flex-1 overflow-y-auto p-5">
            <Skeleton className="w-full h-72 rounded-lg" />
            <Skeleton className="h-8 w-3/4 mt-4" />
            <Skeleton className="h-4 w-full mt-3" />
            <Skeleton className="h-4 w-3/4 mt-1" />
            <div className="space-y-6 mt-6">
              {[1, 2].map((index) => (
                <div key={index} className="space-y-3">
                  <Skeleton className="h-6 w-1/2" />
                  {[1, 2, 3].map((optionIndex) => (
                    <Skeleton key={optionIndex} className="h-12 w-full" />
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="border-t border-gray-100 p-4">
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  // Loading state - desktop
  if (isLoading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="[&>button]:hidden sm:max-w-[500px] max-h-[80vh] overflow-y-scroll p-0 font-inter border-none"
          style={{ scrollbarWidth: "none" }}
        >
          <DialogHeader className="-mt-12">
            <DialogTitle className="sr-only">Loading...</DialogTitle>
            <div className="sticky top-2 mr-2 flex justify-end">
              <DialogClose className="bg-white rounded-full flex items-center justify-center w-10 h-10 shadow-md hover:bg-gray-200 transition-colors duration-200">
                <X className="h-6 w-6 text-gray-700" />
              </DialogClose>
            </div>
            <Skeleton className="w-full h-48 rounded-lg" />
          </DialogHeader>
          <div className="container mx-auto px-4 py-6 pt-0">
            <Skeleton className="h-10 w-3/4 mt-2" />
            <Skeleton className="h-4 w-full mt-4" />
            <Skeleton className="h-4 w-3/4 mt-1" />
            <div className="space-y-6 mt-6">
              {[1, 2, 3].map((index) => (
                <div key={index} className="space-y-4">
                  <Skeleton className="h-6 w-1/2" />
                  <div className="space-y-2">
                    {[1, 2, 3].map((optionIndex) => (
                      <div key={optionIndex} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Skeleton className="h-3 w-3 rounded-full" />
                          <div className="space-y-1">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-24" />
                          </div>
                        </div>
                        <Skeleton className="h-4 w-12" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="sticky p-4 bottom-0 bg-background">
            <Skeleton className="h-10 w-full" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Error state - mobile
  if ((isError || !productDetails) && isMobile) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          className="h-auto rounded-t-3xl p-6 [&>button]:hidden"
        >
          <SheetHeader>
            <SheetTitle className="text-xl text-red-500">Error</SheetTitle>
          </SheetHeader>
          <p className="mt-2">Failed to load product details. Please try again later.</p>
          <Button
            onClick={() => onOpenChange(false)}
            className="bg-primary hover:bg-primary-hover text-white w-full mt-4"
          >
            Close
          </Button>
        </SheetContent>
      </Sheet>
    );
  }

  // Error state - desktop
  if (isError || !productDetails) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl text-red-500">Error</DialogTitle>
          </DialogHeader>
          <p>Failed to load product details. Please try again later.</p>
        </DialogContent>
      </Dialog>
    );
  }

  // Sign-In Modal component (shared between mobile and desktop)
  const signInModalComponent = (
    <SignInModal
      open={isSignInOpen}
      onOpenChange={handleSignInModalClose}
      promoInfo={
        bogoOffer && pendingBogoAdd && productDetails
          ? {
            itemName: productDetails.productName,
            quantity: localQuantity,
            memberPrice: getPriceDisplay().total,
            guestPrice: getPriceDisplay().original,
            savings: getPriceDisplay().original - getPriceDisplay().total,
          }
          : undefined
      }
      onGuestContinue={() => {
        guestContinueHandledRef.current = true;
        proceedWithAddToCart();
        setPendingBogoAdd(false);
        setIsSignInOpen(false);
      }}
    />
  );

  // Mobile: Sheet sliding up from bottom
  if (isMobile) {
    return (
      <>
        <Sheet open={open} onOpenChange={onOpenChange}>
          <SheetContent
            side="bottom"
            className="h-[95dvh] rounded-t-3xl flex flex-col p-0 overflow-hidden [&>button]:hidden"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>{productDetails?.productName}</SheetTitle>
            </SheetHeader>

            {/* Close button */}
            <div className="absolute top-4 right-4 z-10">
              <SheetClose className="bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center w-9 h-9 shadow-md hover:bg-white transition-colors duration-200">
                <X className="h-5 w-5 text-gray-700" />
              </SheetClose>
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
              {/* Product Image */}
              {productDetails?.imageUrl ? (
                <div className="w-full h-72 flex-shrink-0">
                  <img
                    src={productDetails?.imageUrl}
                    alt={`Best ${productDetails?.productName} in ${branchName}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              ) : (
                <div className="w-full h-8" />
              )}

              {/* Product Details */}
              <div className="px-5 py-5">
                {/* BOGO Badge */}
                {bogoOffer && (
                  <div className="mb-3 inline-block bg-red-600 text-white px-3 py-1.5 rounded-md text-sm font-semibold">
                    Buy 1, Get 1 Free
                  </div>
                )}

                <h2 className="text-2xl font-bold font-montserrat text-gray-900">
                  {productDetails.productName}
                </h2>

                <p className="text-base text-gray-600 mt-2 leading-relaxed">
                  {productDetails.description}
                </p>

                <DietaryOptionsList dietaryOptions={productDetails.dietaryOptions} />

                {/* Modifier Groups */}
                {productDetails.modifierGroups?.map((group) => (
                  <div key={group.modifierGroupId} className="mt-6 pt-6 border-t border-gray-100">
                    <label className="text-lg font-bold font-montserrat text-gray-900">
                      {group.modifierGroupName}
                    </label>
                    <div className="flex flex-row items-center gap-1 mt-1">
                      {group.isRequired && (
                        <p className="text-red-500 text-sm font-medium">Required</p>
                      )}
                      <p className="text-gray-500 text-sm">
                        {group.limitType === "maxLimit" &&
                          `Choose up to ${group.maxLimit}`}
                      </p>
                    </div>
                    {group.description && (
                      <p className="text-sm text-gray-500 mt-1">{group.description}</p>
                    )}

                    <div className="space-y-1 mt-3">
                      {Array.isArray(group.options) &&
                        group.options.map((option) => (
                          <div
                            key={option.optionId}
                            className="flex items-center justify-between cursor-pointer py-3 px-2 hover:bg-gray-50 rounded-lg -mx-2"
                            onClick={() => handleModifierChange(group, option)}
                          >
                            <div className="flex items-center">
                              <div
                                className={`w-5 h-5 border-2 ${group.maxLimit === 1 ? "rounded-full" : "rounded"
                                  } flex items-center justify-center transition-all mr-3 ${selectedModifiers[group.modifierGroupId]?.some(
                                    (selected) =>
                                      selected.optionId === option.optionId
                                  )
                                    ? "bg-primary border-primary"
                                    : "border-gray-300"
                                  }`}
                              >
                                {selectedModifiers[group.modifierGroupId]?.some(
                                  (selected) => selected.optionId === option.optionId
                                ) && (
                                    <div
                                      className={`${group.maxLimit === 1
                                        ? "w-2 h-2 rounded-full bg-white"
                                        : "w-2.5 h-2.5 rounded-sm bg-white"
                                        }`}
                                    />
                                  )}
                              </div>
                              <div className="flex flex-col">
                                <span className="font-medium text-gray-900">
                                  {option.optionName}
                                </span>
                                {option.description && (
                                  <span className="text-sm text-gray-500">
                                    {option.description}
                                  </span>
                                )}
                              </div>
                            </div>
                            {option.price > 0 && (
                              <span className="text-sm font-medium text-gray-600">
                                +<span className="rupee">₹</span>{option.price.toFixed(2)}
                              </span>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>
                ))}

                {/* Special Requests */}
                <div className="mt-6 pt-6 border-t border-gray-100">
                  <label
                    htmlFor="itemSpecialInstructionsMobile"
                    className="text-lg font-bold font-montserrat text-gray-900"
                  >
                    Special Requests
                  </label>
                  <p className="text-sm text-gray-500 mt-1">
                    We&apos;ll try our best to accommodate requests, but can&apos;t make changes that affect pricing.
                  </p>
                  <textarea
                    id="itemSpecialInstructionsMobile"
                    value={itemSpecialInstructions}
                    onChange={(e) => {
                      if (e.target.value.length <= 100) {
                        setItemSpecialInstructions(e.target.value);
                      }
                    }}
                    maxLength={100}
                    placeholder="Add special request"
                    className="w-full mt-3 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent min-h-[100px] resize-none font-inter text-base"
                  />
                </div>

                {/* Item Reviews */}
                <div className="px-5 pb-8">
                  <ItemReviews productId={productId} />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-gray-100 p-4 bg-white">
              <div className="flex items-center gap-3">
                {/* Quantity Controls */}
                <div className="flex items-center border border-gray-200 rounded-full">
                  <button
                    onClick={() => setLocalQuantity((prev) => Math.max(1, prev - 1))}
                    className="p-3 hover:bg-gray-50 rounded-l-full transition-colors"
                    disabled={localQuantity <= 1}
                  >
                    <Minus className={`h-5 w-5 ${localQuantity <= 1 ? 'text-gray-300' : 'text-gray-700'}`} />
                  </button>
                  <span className="min-w-[40px] text-center font-medium text-lg text-gray-900">
                    {localQuantity}
                  </span>
                  <button
                    onClick={() => setLocalQuantity((prev) => prev + 1)}
                    className="p-3 hover:bg-gray-50 rounded-r-full transition-colors"
                  >
                    <Plus className="h-5 w-5 text-gray-700" />
                  </button>
                </div>

                {/* Add to Cart Button */}
                <Button
                  onClick={modifiersChanged ? updateItemDetailsWithQuantity : addToCartWithQuantity}
                  className={`flex-1 h-12 rounded-xl text-base font-semibold ${isItemAlreadyInCart()
                    ? "bg-gray-300 cursor-not-allowed text-gray-500"
                    : "bg-primary hover:bg-primary-hover text-white"
                    }`}
                  disabled={isItemAlreadyInCart()}
                >
                  <span className="flex items-center justify-between w-full px-2">
                    <span>{modifiersChanged ? 'Update item' : 'Add item'}</span>
                    <span className="flex items-center gap-1">
                      <span className="rupee">₹</span>{getPriceDisplay().total.toFixed(2)}
                      {getPriceDisplay().showStrikethrough && (
                        <span className="line-through text-white/60 text-sm">
                          <span className="rupee">₹</span>{getPriceDisplay().original.toFixed(2)}
                        </span>
                      )}
                    </span>
                  </span>
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
        {signInModalComponent}
      </>
    );
  }

  // Desktop: Centered Dialog
  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="[&>button]:hidden sm:max-w-[500px] max-h-[80vh] overflow-y-scroll p-0 font-inter border-none"
          style={{ scrollbarWidth: "none" }}
        >
          <DialogHeader className="-mt-12">
            <DialogTitle className="sr-only">
              {productDetails?.productName}
            </DialogTitle>
            <div className="sticky top-2 mr-2 flex justify-end">
              <DialogClose className="bg-white rounded-full flex items-center justify-center w-10 h-10 shadow-md hover:bg-gray-200 transition-colors duration-200">
                <X className="h-6 w-6 text-gray-700" />
              </DialogClose>
            </div>
            {productDetails?.imageUrl ? (
              <div className="w-full h-80">
                <img
                  src={productDetails?.imageUrl}
                  alt={`Best ${productDetails?.productName} in ${branchName}`}
                  className="w-full h-full rounded-lg object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            ) : (
              <div className="w-full h-12  rounded-lg" />
            )}
          </DialogHeader>
          <div className="container  mx-auto px-4 py-6 pt-0">
            <div className="sticky top-0 bg-white pb-2 z-10">
              {/* BOGO Badge in Modal */}
              {bogoOffer && (
                <div className="mb-3 inline-block bg-red-600 text-white px-3 py-1.5 rounded-md text-sm font-semibold">
                  Buy 1, Get 1 Free
                </div>
              )}

              <p className="text-2xl font-semibold font-montserrat">
                {productDetails.productName}
              </p>
              <p className="text-sm mb-2">
                {productDetails.description}
              </p>
              <DietaryOptionsList dietaryOptions={productDetails.dietaryOptions} />
            </div>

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
                            className={`w-3 h-3 border ${group.maxLimit === 1 ? "rounded-full" : "rounded"
                              } flex items-center justify-center transition-all mr-3 ${selectedModifiers[group.modifierGroupId]?.some(
                                (selected) =>
                                  selected.optionId === option.optionId
                              )
                                ? "bg-primary border-2 border-transparent"
                                : "border-gray-400 border-2"
                              }`}
                          >
                            {selectedModifiers[group.modifierGroupId]?.some(
                              (selected) => selected.optionId === option.optionId
                            ) && (
                                <div
                                  className={`${group.maxLimit === 1
                                    ? "w-1.5 h-1.5 rounded-full"
                                    : "w-2 h-2 rounded"
                                    } border-transparent`}
                                />
                              )}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-medium">
                              {option.optionName}
                            </span>
                            <span className="text-sm text-gray-500">
                              {option.description}
                            </span>
                          </div>
                        </div>
                        {option.price > 0 && (
                          <span className="text-sm font-medium">
                            +<span className="rupee">₹</span>{option.price.toFixed(2)}
                          </span>
                        )}
                      </div>
                    ))}
                </div>
              </div>
            ))}
            {productDetails.modifierGroups && productDetails.modifierGroups.length > 0 && (
              <div className="mt-4" />
            )}
            <div className="flex flex-col gap-1 relative mt-4">
              <label
                htmlFor="itemSpecialInstructions"
                className="font-inter text-sm md:text-base"
              >
                Special Requests
              </label>
              <textarea
                id="itemSpecialInstructions"
                value={itemSpecialInstructions}
                onChange={(e) => {
                  if (e.target.value.length <= 100) {
                    setItemSpecialInstructions(e.target.value);
                  }
                }}
                maxLength={100}
                placeholder="Add any special instructions for this item..."
                className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary min-h-[80px] resize-none font-inter text-sm"
              />
              <div className="absolute bottom-2 right-3 text-gray-400 text-xs font-inter">
                {100 - itemSpecialInstructions.length}/100
              </div>
            </div>

            {/* Item Reviews */}
            <ItemReviews productId={productId} />
          </div>
          <div className="sticky p-4 bottom-0 bg-background flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 w-full">
              {/* Local quantity controls */}
              <div className="bg-white text-gray-950 rounded-full flex items-center justify-center overflow-hidden px-2">
                <div className="flex items-center gap-2 p-2">
                  <button
                    onClick={() =>
                      setLocalQuantity((prev) => Math.max(1, prev - 1))
                    }
                    className="hover:bg-white/10 rounded-full text-lg"
                    disabled={localQuantity <= 1}
                  >
                    <Minus className="h-5 w-5 text-gray-950" />
                  </button>
                  <span className="min-w-[20px] text-center font-inter font-medium text-gray-950 text-base">
                    {localQuantity}
                  </span>
                  <button
                    onClick={() => setLocalQuantity((prev) => prev + 1)}
                    className="hover:bg-white/10 rounded-full"
                  >
                    <Plus className="h-5 w-5 text-gray-950" />
                  </button>
                </div>
              </div>
              <div className="w-full">
                {modifiersChanged ? (
                  <Button
                    onClick={updateItemDetailsWithQuantity}
                    className="bg-primary hover:bg-primary-hover text-white text-base font-montserrat font-medium w-full h-full"
                  >
                    {(() => {
                      const priceDisplay = getPriceDisplay();
                      return (
                        <>
                          Update Cart ({localQuantity}) | <span className="rupee">₹</span>{priceDisplay.total.toFixed(2)}
                          {priceDisplay.showStrikethrough && (
                            <span className="line-through ml-2 text-white/70">
                              <span className="rupee">₹</span>{priceDisplay.original.toFixed(2)}
                            </span>
                          )}
                        </>
                      );
                    })()}
                  </Button>
                ) : (
                  <Button
                    onClick={addToCartWithQuantity}
                    className={`font-montserrat font-medium h-full w-full rounded-lg text-base ${isItemAlreadyInCart()
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-primary hover:bg-primary-hover text-white"
                      }`}
                    disabled={isItemAlreadyInCart()}
                  >
                    {(() => {
                      const priceDisplay = getPriceDisplay();
                      return (
                        <>
                          Add {localQuantity} to order | <span className="rupee">₹</span>{priceDisplay.total.toFixed(2)}
                          {priceDisplay.showStrikethrough && (
                            <span className="line-through ml-2 text-white/70">
                              <span className="rupee">₹</span>{priceDisplay.original.toFixed(2)}
                            </span>
                          )}
                        </>
                      );
                    })()}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      {signInModalComponent}
    </>
  );
};

export default ItemDetailsModal;
