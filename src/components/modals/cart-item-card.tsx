import QuantityControl from "@/components/quantity-control/quantity-control";
import { Product } from "@/services/menu.service";
import { ChevronDown } from "lucide-react";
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
  };
  cart: ICart;
}

const CartItemCard: React.FC<CartItemProps> = ({
  onModify,
  item,
  name,
  cart,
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

    return itemPrice.toFixed(2);
  };

  const handleModifyClick = () => {
    dispatch(
      openItemDetailsModal({
        productId: item.productId,
        branchId: cart.branchId,
      })
    );
    onModify();
  };

  const renderModifications = () => {
    if (!item?.modifierGroups?.length) return null;

    return (
      <details className="group">
        <summary className="flex  items-center  gap-1 cursor-pointer mt-2">
          <span className="font-inter font-semibold leading-[21.78px]">
            Modifications
          </span>
          <span className="transition group-open:rotate-180">
            <ChevronDown className="h-5 w-5 text-gray-950" />
          </span>
        </summary>
        <div className="font- border border-black text-zinc-500 font-medium">
          {item.modifierGroups
            .map((group) =>
              group.options.map(
                (option: any, optionIndex: any, optionsArray: any) => (
                  <span key={option.optionId}>
                    {option.optionName}
                    {option.price > 0 && ` ($${option.price.toFixed(2)})`}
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

  return (
    <div className="flex flex-col gap-3 w-full bg-white rounded-lg px-4 pt-4">
      <div className="flex items-center w-full pb-2">
        <div className="flex flex-col w-full">
          <div className="font-inter font-semibold text-lg">
            {item?.name || item?.productName}
          </div>
          <div className="text-lg font-semibold">${item?.price * item?.quantity}</div>

          {item?.modifierGroups?.length > 0 && (
            <div className="flex gap-3 w-full font-inter">
              <button
                className="text-primary font-medium underline hover:text-primary-hover"
                onClick={handleModifyClick}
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
            <QuantityControl branchId={cart?.branchId} item={item} />
          </div>
        </div>
      </div>
      {item?.modifierGroups?.length > 0 && (
        <hr className="border-t-[2px] mt-6 border-[#D7D7D7] w-full" />
      )}
      <div className="flex flex-col pb-4 gap-2 w-full">{renderModifications()}</div>
    </div>
  );
};

export default CartItemCard;
