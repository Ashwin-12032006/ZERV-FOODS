import QuantityControl from "@/components/quantity-control/quantity-control";
import { Product } from "@/services/menu.service";
import { ChevronDown } from "lucide-react";
import React from "react";
import { useDispatch } from "react-redux";
import { openItemDetailsModal } from "@/store/slices/modal.slice";

interface IModifierOption {
  modifierOptionId: string;
  modifierOptionName: string;
  modifierOptionPrice: number;
}

interface IModifierGroup {
  modifierGroupId: string;
  modifierGroupName: string;
  options: IModifierOption[];
}

interface ICart {
  branchId: string;
  [key: string]: any;
}

interface CartItemProps {
  name: string;
  price: number;
  image: string;
  initialQuantity?: number;
  onModify: () => void;
  onRemove: () => void;
  item: Product & {
    modifierGroups?: IModifierGroup[];
  };
  cart: ICart;
}

const CartItemCard: React.FC<CartItemProps> = ({
  onModify,
  item,
  cart,
}) => {
  const dispatch = useDispatch();

  const handleModifyClick = () => {
    dispatch(openItemDetailsModal({
      productId: item.productId,
      branchId: cart.branchId
    }));
    onModify(); // Keep the original onModify callback if needed
  };
  return (
    <div className="flex flex-col gap-3 w-full bg-white rounded-lg p-3">
      <div className="flex items-center w-full">
        <div className="flex flex-col w-full">
          <div className="font-inter font-semibold text-lg">{item?.productName}</div>
          <div className="text-lg font-semibold">${(item?.price || 0).toFixed(2)}</div>
          <div className="flex gap-3 w-full font-inter">
            <button
              className="text-primary text-lg font-medium underline"
              onClick={handleModifyClick}
            >
              Modify Item
            </button>
          </div>
        </div>

        <div className="relative flex flex-col items-end">
          <div
            className="aspect-sqare flex-shrink-0 min-w-[100px] min-h-[100px] md:min-w-[110px] md:min-h-[110px] rounded-lg overflow-hidden bg-cover bg-center"
            style={{ backgroundImage: `url(${item?.imageUrl})` }}
          />
          <QuantityControl branchId={cart?.branchId} item={item} />
        </div>
      </div>

      <div className="flex flex-col gap-2 w-full">
        {item &&
        item.modifierGroups &&
        Array.isArray(item.modifierGroups) &&
        item.modifierGroups.length > 0 ? (
          <details className="group">
            <summary className="flex items-center justify-between cursor-pointer mb-2">
              <p className="font-inter font-medium text-[18px] leading-[21.78px]">
                Modifications
              </p>
              <span className="transition group-open:rotate-180">
                <ChevronDown className="h-6 w-6 text-gray-950" />
              </span>
            </summary>
            <div className="font-inter">
              {item.modifierGroups.map(
                (group, groupIndex) =>
                  group &&
                  group.modifiers &&
                  Array.isArray(group.modifiers) &&
                  group.modifiers.map((modifier, modifierIndex) => (
                    <span key={`${groupIndex}-${modifierIndex}`}>
                      {modifier.name || ""}
                      {modifier.price > 0 &&
                        `($${Number(modifier.price).toFixed(2)})`}
                      {groupIndex === item.modifierGroups.length - 1 &&
                      modifierIndex === group.modifiers.length - 1
                        ? ""
                        : ", "}
                    </span>
                  ))
              )}
            </div>
          </details>
        )}
      </div>
      <hr className="border-t-[2px] border-[#D7D7D7] w-full" />
    </div>
  );
};

export default CartItemCard;
