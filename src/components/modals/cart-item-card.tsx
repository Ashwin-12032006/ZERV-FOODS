import QuantityControl from "@/components/quantity-control/quantity-control";
import { Product } from "@/services/menu.service";
import { ChevronDown, Gift } from "lucide-react";
import React from "react";
import { useDispatch } from "react-redux";
import { openItemDetailsModal } from "@/store/slices/modal.slice";

interface IModifierOption {
  optionId: string;
  optionName: string;
  description: string;
  price: number;
}

interface IModifierGroup {
  modifierGroupId: string;
  options: IModifierOption[];
}

interface ICart {
  branchId: string;
  [key: string]: any;
}

interface CartItemProps {
  name: string;
  productName: string;
  price: number;
  image: string;
  initialQuantity?: number;
  onModify: () => void;
  onRemove: () => void;
  item: Omit<Product, "modifierGroups" | "price"> & {
    modifierGroups?: IModifierGroup[];
    specialInstructions?: string;
    name?: string;
    IsAddedFromRewards?: boolean;
    pointsToRedeem?: number;
    price?: number;
    quantity?: number;
    cartItemId?: string;
    image?: string;
  };
  cart: ICart;
  existingItemIndex?: number;
  userPoints?: number;
  isSmallButton?: boolean;
}

const CartItemCard: React.FC<CartItemProps> = ({
  onModify,
  item,
  name,
  cart,
  existingItemIndex,
  userPoints = 0,
}) => {
  const dispatch = useDispatch();

  const calculateItemPrice = () => {
    let itemPrice = typeof item.price === "number" ? item.price : 0;

    if (item.modifierGroups && Array.isArray(item.modifierGroups)) {
      item.modifierGroups.forEach((group) => {
        if (group.options && Array.isArray(group.options)) {
          group.options.forEach((option) => {
            if (typeof option.price === "number") {
              itemPrice += option.price;
            }
          });
        }
      });
    }

    return itemPrice;
  };

  const handleModifyClick = () => {
    dispatch(
      openItemDetailsModal({
        productId: item.productId,
        branchId: cart.branchId,
        existingCartItemId: item?.cartItemId,
        existingItemIndex: existingItemIndex,
      })
    );
    onModify();
  };


  const hasModifiers = (item?.modifierGroups?.length ?? 0) > 0;

  const itemPrice = calculateItemPrice();
  const totalPriceString = (itemPrice * (item?.quantity || 1)).toFixed(0); // Using whole numbers as per image

  return (
    <div className="flex items-center gap-4 w-full bg-white rounded-2xl shadow-sm border border-gray-50 p-3 mb-2">
      {/* Left Section: Image with Overlayed Controls */}
      <div className="relative shrink-0">
        <div
          className="w-[85px] h-[85px] md:w-[95px] md:h-[95px] rounded-xl overflow-hidden bg-cover bg-center shadow-sm"
          style={{
            backgroundImage: `url(${item?.imageUrl || item?.image})`,
          }}
        />
        <div className="absolute -bottom-2 left-0 right-0 mx-auto w-fit z-10">
          <QuantityControl
            branchId={cart?.branchId}
            item={item}
            existingItemIndex={existingItemIndex}
            variant="cart-pill"
          />
        </div>
      </div>

      {/* Middle Section: Details */}
      <div className="flex-1 min-w-0 flex flex-col justify-center">
        <h3 className="font-montserrat font-bold text-[15px] md:text-base text-gray-900 truncate">
          {item?.name || item?.productName}
        </h3>

        {/* Description / Modifications */}
        <div className="mt-0.5">
          <p className="text-[13px] text-gray-500 line-clamp-1 font-montserrat">
            {item.modifierGroups && item.modifierGroups.length > 0
              ? item.modifierGroups.map(g => g.options.map(o => o.optionName).join(", ")).join(", ")
              : "Savor the most loved dishes"}
          </p>
        </div>

        {/* Customize Button */}
        <button
          onClick={handleModifyClick}
          className="mt-1 w-fit text-primary font-montserrat font-semibold text-[13px] md:text-sm hover:opacity-80 transition-opacity"
        >
          Customize
        </button>
      </div>

      {/* Right Section: Price */}
      <div className="shrink-0 pl-1 text-right">
        <div className="font-montserrat font-bold text-base md:text-lg text-gray-900 flex items-center gap-0.5">
          <span className="text-sm font-semibold">₹</span>
          {totalPriceString}
        </div>
      </div>
    </div>
  );
};

export default CartItemCard;
