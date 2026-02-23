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
    color: "#14A842",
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
        className={`bg-[#ffffff] rounded-lg flex flex-col w-full border border-gray-100 shadow-sm transition-all duration-200 overflow-hidden group ${item?.isLocked
          ? 'opacity-70 cursor-not-allowed'
          : 'cursor-pointer hover:shadow-md hover:border-gray-200'
          }`}
        onClick={onPressCard}
      >
        {/* Image Section */}
        <div className="relative w-full h-[180px] md:h-[200px] flex-shrink-0 p-2.5">
          <div className="relative h-full w-full rounded-[18px] overflow-hidden bg-gray-100">
            <img
              src={item.imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1000&auto=format&fit=crop"}
              alt={`Best ${item.productName} in ${branchName}`}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />

            {/* Best Seller / Featured Badge */}
            {item.isFeatured && (
              <div className="absolute top-3 left-3 bg-[#14A842] text-white px-2.5 py-1 rounded-[8px] text-[11px] font-medium font-inter shadow-sm flex items-center gap-1.5 z-10">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" fill="white" />
                </svg>
                <span>Best Seller</span>
              </div>
            )}

            {/* BOGO Badge Overlay */}
            {item.bogoOffer && (
              <div className="absolute top-3 right-3 bg-red-600 text-white px-2 py-0.5 rounded-[6px] text-[10px] font-bold shadow-sm z-10">
                BOGO
              </div>
            )}
          </div>
        </div>

        {/* Content Section */}
        <div className="flex flex-col p-4 pt-1 gap-2 flex-1">
          {/* Title and Rating */}
          <div className="flex justify-between items-start gap-2">
            <h3 className="text-[17px] md:text-[18px] font-bold font-inter text-gray-900 line-clamp-1 flex-1 leading-tight">
              {item?.name || item?.productName}
            </h3>

            {/* Rating Badge */}
            <div className="flex items-center gap-1 bg-[#14A842] text-white px-2 py-0.5 rounded-[12px] text-[11px] font-bold shadow-sm shrink-0">
              <span>{item.rating || "4.0"}</span>
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M6 0L7.34708 4.1459H11.7063L8.17963 6.7082L9.52671 10.8541L6 8.2918L2.47329 10.8541L3.82037 6.7082L0.293661 4.1459H4.65292L6 0Z" fill="white" />
              </svg>
            </div>
          </div>

          {/* Description */}
          <p className="text-[13px] text-[#727272] font-inter font-normal line-clamp-2 leading-relaxed h-[40px]">
            {item.description || "Savor the most loved dishes from our Kitchen"}
          </p>

          <div className="mt-auto pt-3 flex items-center justify-between border-gray-100">
            {/* Price */}
            <div className="flex items-baseline gap-1">
              {item?.isLocked ? (
                <div className="flex items-center gap-1 text-[16px] text-zinc-600 font-bold">
                  <Lock className="w-4 h-4" />
                  <span>{item.pointsNeeded} pts</span>
                </div>
              ) : item?.IsAddedFromRewards ? (
                <div className="text-[18px] font-bold text-gray-900">
                  {item?.pointsToRedeem || 500} pts
                </div>
              ) : (
                <div className="text-[20px] font-bold font-inter text-gray-900">
                  <span className="text-[18px] mr-1">₹</span>{item.price}
                </div>
              )}
            </div>

            {/* Add Button */}
            <div className="w-fit" onClick={(e) => e.stopPropagation()}>
              {!item?.isLocked && (typeof userPoints === "number"
                ? item?.pointsToRedeem <= userPoints
                : true) && (
                  <QuantityControl
                    branchId={branchId}
                    item={item}
                    isSmallButton={false}
                    isMenuCard={true}
                    variant="outline"
                    onAddToCartClick={handleAddToCartClick}
                  />
                )}
            </div>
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
