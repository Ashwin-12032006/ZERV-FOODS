"use client";

import QuantityControl from "@/components/quantity-control/quantity-control";
import { useState } from "react";
import ItemDetailsModal from "@/components/modals/item-details-view-modal";
import { useSelector } from "react-redux";
import OrderNowModal from "@/components/modals/order-now-modal";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Leaf, WheatOff, Sprout, Lock } from "lucide-react";
import { IconBrandPeanut } from "@tabler/icons-react";
import { placeHolder } from "@/assets/pngs";

interface MenuItemCardProps {
  item: any;
  branchId: string;
  onPressCard: () => void;
  userPoints?: number;
}

const DIETARY_OPTIONS = [
  {
    name: "Vegetarian",
    initials: "V",
    color: "#1B9C28",
    Icon: Leaf,
  },
  {
    name: "Gluten Free",
    initials: "GF",
    color: "#E8A613",
    Icon: WheatOff,
  },
  {
    name: "Contains Nuts",
    initials: "N",
    color: "#75633A",
    Icon: IconBrandPeanut,
  },
  {
    name: "Vegan",
    initials: "VG",
    color: "#8EC641",
    Icon: Sprout,
  },
];

function getDietaryConfig(name: string) {
  const found = DIETARY_OPTIONS.find(
    (opt) => opt.name.toLowerCase() === String(name).toLowerCase()
  );
  if (found) return found;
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
    color: "#000000",
    Icon: null,
  };
}

const MenuItemCard = ({
  item,
  branchId,
  onPressCard,
  userPoints,
}: MenuItemCardProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [orderNowModalOpen, setOrderNowModalOpen] = useState(false);
  const orderType = useSelector((state: any) => state?.order?.orderType);
  const branchName = useSelector(
    (state: any) => state?.order?.selectedBranchData?.branchName
  );

  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!orderType) {
      setOrderNowModalOpen(true);
      return;
    }
    setIsModalOpen(true);
  };

  return (
    <>
      <div
        className={`bg-white rounded-lg flex items-center justify-between gap-2 max-w-[500px] md:max-w-[600px] h-[170px] border-2 border-transparent transition-all duration-200 ${item?.isLocked
          ? 'opacity-70 cursor-not-allowed'
          : 'cursor-pointer hover:border-zinc-200'
          }`}
        onClick={onPressCard}
      >
        <div className="flex flex-col gap-1 font-inter p-3 h-full">
          <div className="text-lg font-medium line-clamp-1">
            {item?.name || item?.productName}
          </div>
          {item?.isLocked ? (
            <div className="flex items-center gap-2 text-sm md:text-base text-zinc-600 font-medium">
              <Lock className="w-4 h-4" />
              <span>Need {item.pointsNeeded} more points</span>
            </div>
          ) : item?.IsAddedFromRewards ? (
            <div className="text-sm md:text-base">
              {item?.pointsToRedeem || 500} points
            </div>
          ) : (
            <div className="text-sm md:text-base">
              <span className="rupee">₹</span>{item.price.toFixed(2)}
            </div>
          )}
          <div className="line-clamp-2 text-sm md:text-base flex-1">
            {item.description}
          </div>

          {/* BOGO Badge and Dietary Options Row */}
          {(item.bogoOffer || (Array.isArray(item.dietaryOptions) && item.dietaryOptions.length > 0)) && (
            <div className="flex gap-2 mt-2 items-center">
              {/* BOGO Badge */}
              {item.bogoOffer && (
                <div className="bg-red-600 text-white px-2 py-1 rounded text-xs font-semibold whitespace-nowrap">
                  Buy 1, Get 1 Free
                </div>
              )}

              {/* Dietary Options */}
              {Array.isArray(item.dietaryOptions) && item.dietaryOptions.length > 0 && (
                <TooltipProvider>
                  {item.dietaryOptions
                    .map((option: any) =>
                      typeof option === "string"
                        ? option
                        : option.dietaryOptionName
                    )
                    .map((name: string, idx: number) => {
                      if (!name) return null;
                      const config = getDietaryConfig(name);
                      return (
                        <Tooltip key={name + idx}>
                          <TooltipTrigger asChild>
                            <div
                              className="w-7 h-7 flex items-center justify-center rounded-full bg-white border-2 text-xs font-semibold cursor-pointer"
                              style={{
                                userSelect: "none",
                                borderColor: config.color,
                                color: config.color,
                              }}
                            >
                              {config.initials}
                            </div>
                          </TooltipTrigger>
                          <TooltipContent
                            className="bg-white border shadow-lg px-3 py-2 relative flex items-center gap-2"
                            style={{
                              borderColor: config.color,
                              color: config.color,
                            }}
                          >
                            <span
                              className="absolute -top-2 left-1/2 -translate-x-1/2 w-3 h-3"
                              aria-hidden="true"
                            >
                              <span
                                className="block w-3 h-3 bg-white border-l border-t rotate-45"
                                style={{
                                  borderColor: config.color,
                                }}
                              ></span>
                            </span>
                            {config.Icon && (
                              <config.Icon size={18} color={config.color} />
                            )}
                            <span className="font-semibold">{config.name}</span>
                          </TooltipContent>
                        </Tooltip>
                      );
                    })}
                </TooltipProvider>
              )}
            </div>
          )}
        </div>

        <div className="relative h-full">
          <div className="h-full w-[130px] md:w-[150px] rounded-r-lg overflow-hidden relative">
            <img
              src={item.imageUrl || placeHolder.src}
              alt={`Best ${item.productName} in ${branchName}`}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute bottom-2 right-2 w-fit">
            {!item?.isLocked && (typeof userPoints === "number"
              ? item?.pointsToRedeem <= userPoints
              : true) && (
                <QuantityControl
                  branchId={branchId}
                  item={item}
                  isSmallButton={true}
                  isMenuCard={true}
                  onAddToCartClick={handleAddToCartClick}
                />
              )}
          </div>
        </div>
      </div>

      {/* Item Details Modal */}
      <ItemDetailsModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        productId={item.productId}
        branchId={branchId}
        IsAddedFromRewards={item?.IsAddedFromRewards}
      />
      <OrderNowModal
        open={orderNowModalOpen}
        onOpenChange={setOrderNowModalOpen}
      />
    </>
  );
};

export default MenuItemCard;
