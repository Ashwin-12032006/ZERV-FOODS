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
  item: Product & {
    modifierGroups?: IModifierGroup[];
    specialInstructions?: string;
    name?: string;
    IsAddedFromRewards?: boolean;
    pointsToRedeem?: number;
    quantity?: number;
    cartItemId?: string;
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

  const renderModifications = () => {
    if (!item?.modifierGroups?.length) return null;

    return (
      <details className="group">
        <summary className="flex  items-center  gap-1 cursor-pointer">
          <span className="font-inter text-sm font-normal text-zinc-500">
            Modifications
          </span>
          <span className="transition group-open:rotate-180">
            <ChevronDown className="h-5 w-5 text-zinc-500" />
          </span>
        </summary>
        <div className="text-xs  text-zinc-500 font-medium pt-2">
          {item.modifierGroups
            .map((group) =>
              group.options.map(
                (option: any, optionIndex: any, optionsArray: any) => (
                  <span key={option.optionId}>
                    {option.optionName}
                    {option.price > 0 && (
                      <>
                        {" ("}
                        <span className="rupee">₹</span>
                        {option.price.toFixed(2)}
                        {")"}
                      </>
                    )}
                    {optionIndex < optionsArray.length - 1 ||
                      group !==
                      item.modifierGroups[item.modifierGroups.length - 1]
                      ? ", "
                      : ""}
                  </span>
                )
              )
            )
            .flat()}
        </div>
      </details>
    );
  };

  const hasModifiers = item?.modifierGroups?.length > 0;

  return (
    <div className={`flex flex-col gap-3 w-full bg-white rounded-xl border border-gray-200 shadow-sm p-4 ${!hasModifiers ? 'pb-8' : ''}`}>
      <div className="flex items-center w-full">
        <div className="flex flex-col w-full">
          <div className="font-inter font-semibold text-lg text-gray-900">
            {item?.name || item?.productName}
          </div>
          {/* Special Instructions display */}
          {item.specialInstructions && (
            <div className="text-xs text-gray-500 mt-1 italic">
              {item.specialInstructions}
            </div>
          )}
          {item?.IsAddedFromRewards ? (
            (() => {
              const pointsToRedeem = item?.pointsToRedeem || 500;
              const totalQuantity = item?.quantity || 1;
              const maxRedeemable = Math.floor(userPoints / pointsToRedeem);
              const actualRedeemed = Math.min(maxRedeemable, totalQuantity);
              const paidQuantity = Math.max(0, totalQuantity - actualRedeemed);
              const pricePerItem = calculateItemPrice();
              const paidTotal = pricePerItem * paidQuantity;

              return (
                <div className="flex flex-col gap-0.5">
                  {/* Price line: strikethrough + actual price */}
                  <div className="flex items-center gap-2">
                    <span className="text-base line-through text-gray-400">
                      <span className="rupee">₹</span>{(pricePerItem * totalQuantity).toFixed(2)}
                    </span>
                    <span className="text-base font-medium">
                      <span className="rupee">₹</span>{paidTotal.toFixed(2)}
                    </span>
                  </div>

                  {/* Gift icon and text at bottom */}
                  {actualRedeemed > 0 && (
                    <div className="flex items-center gap-1 text-sm text-red-500">
                      <Gift className="w-4 h-4" />
                      <span>
                        {actualRedeemed === totalQuantity
                          ? 'Paid with points'
                          : `${actualRedeemed} Paid with points`}
                      </span>
                    </div>
                  )}
                </div>
              );
            })()
          ) : (
            <div className="text-base font-medium">
              <span className="rupee">₹</span>{(calculateItemPrice() * (item?.quantity || 1)).toFixed(2)}
            </div>
          )}
          {item?.productId && (
            <div className="flex gap-3 w-full font-inter">
              <button
                className="text-sm font-medium underline hover:opacity-70"
                onClick={handleModifyClick}
                aria-label="Modify this item"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && handleModifyClick()}
              >
                Modify Item
              </button>
            </div>
          )}
        </div>

        <div className="relative flex flex-col items-end">
          <div
            className="aspect-sqare flex-shrink-0 min-w-[100px] min-h-[100px] md:min-w-[110px] md:min-h-[110px] rounded-lg overflow-hidden bg-cover bg-center"
            style={{ backgroundImage: `url(${item?.imageUrl})` }}
          />
          <div className="absolute -bottom-6 left-0 right-0 mx-auto w-fit">
            <QuantityControl branchId={cart?.branchId} item={item} existingItemIndex={existingItemIndex} />
          </div>
        </div>
      </div>
      {hasModifiers && (
        <>
          <hr className="border-t border-gray-100 mt-4" />
          <div className="flex flex-col gap-2 w-full">
            {renderModifications()}
          </div>
        </>
      )}
    </div>
  );
};

export default CartItemCard;
