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
        <div className="relative w-full h-[140px] sm:h-[160px] md:h-[180px] flex-shrink-0 p-2">
          <div className="relative h-full w-full rounded-[14px] sm:rounded-[18px] overflow-hidden bg-gray-100">
            <img
              src={item.imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1000&auto=format&fit=crop"}
              alt={`Best ${item.productName} in ${branchName}`}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />

            {/* Best Seller / Featured Badge */}
            {item.isFeatured && (
              <div className="absolute top-2 left-2 bg-[#14A842] text-white px-2 py-0.5 rounded-[6px] text-[9px] sm:text-[11px] font-medium font-inter shadow-sm flex items-center gap-1 z-10">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" fill="white" />
                </svg>
                <span>Best Seller</span>
              </div>
            )}

            {/* BOGO Badge Overlay */}
            {item.bogoOffer && (
              <div className="absolute top-2 right-2 bg-red-600 text-white px-1.5 py-0.5 rounded-[5px] text-[9px] sm:text-[10px] font-bold shadow-sm z-10">
                BOGO
              </div>
            )}

            {/* Dietary Icons Overlay (Bottom Left) */}
            {item.dietaryOptions && item.dietaryOptions.length > 0 && (
              <div className="absolute bottom-2 left-2 flex gap-1 z-10">
                {item.dietaryOptions.map((opt: string) => {
                  const config = getDietaryConfig(opt);
                  const Icon = config.Icon;
                  return (
                    <TooltipProvider key={opt}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div
                            className="w-6 h-6 rounded-full flex items-center justify-center bg-white/90 shadow-sm border border-gray-100"
                            style={{ color: config.color }}
                          >
                            {Icon ? <Icon size={14} strokeWidth={2.5} /> : <span className="text-[10px] font-bold">{config.initials}</span>}
                          </div>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="bg-gray-900 text-white text-[10px] px-2 py-1 rounded">
                          {opt}
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Content Section */}
        <div className="flex flex-col p-2.5 sm:p-4 pt-1 gap-1.5 sm:gap-2 flex-1">
          {/* Title */}
          <h3 className="text-[14px] sm:text-[17px] md:text-[18px] font-bold font-inter text-gray-900 line-clamp-1 leading-tight">
            {item?.name || item?.productName}
          </h3>

          {/* Description */}
          <p className="text-[11px] sm:text-[13px] text-[#727272] font-inter font-normal line-clamp-2 leading-relaxed hidden sm:block h-[40px]">
            {item.description || "Savor the most loved dishes from our Kitchen"}
          </p>

          <div className="mt-auto flex justify-between items-start border-t border-dashed border-zinc-100 pt-2">
            {/* Price */}
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5 flex-wrap">
                {item?.isLocked ? (
                  <div className="flex items-center gap-1 text-[16px] text-zinc-600 font-bold">
                    <Lock className="w-4 h-4" />
                    <span style={{ fontFamily: 'var(--font-inter)' }}>{item.pointsNeeded} pts</span>
                  </div>
                ) : item?.IsAddedFromRewards ? (
                  <div className="text-[18px] font-bold text-gray-900" style={{ fontFamily: 'var(--font-inter)' }}>
                    {item?.pointsToRedeem || 500} pts
                  </div>
                ) : (
                  <>
                    <span className="text-[18px] md:text-[22px] font-bold text-zinc-950" style={{ fontFamily: 'var(--font-inter)' }}>
                      ₹{Number(item.price)?.toFixed(0)}
                    </span>
                    {Number(item.originalPrice) > Number(item.price) && (
                      <span className="text-[#999999] line-through text-[14px] md:text-[18px]" style={{ fontFamily: 'var(--font-inter)' }}>
                        ₹{Number(item.originalPrice)?.toFixed(0)}
                      </span>
                    )}
                  </>
                )}
              </div>
              <div className="h-[20px] md:h-[24px] flex items-center">
                {(() => {
                  const price = Number(item.price);
                  const originalPrice = Number(item.originalPrice);
                  const discountPercentage = originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

                  if (!item?.isLocked && !item?.IsAddedFromRewards && discountPercentage > 0) {
                    return (
                      <div className="flex items-center">
                        <span className="text-primary text-[14px] md:text-[16px] font-bold" style={{ fontFamily: 'var(--font-inter)' }}>
                          {discountPercentage}% OFF
                        </span>
                      </div>
                    );
                  }
                  return null;
                })()}
              </div>
            </div>

            {/* Add Button */}
            <div onClick={(e) => e.stopPropagation()} className="h-fit pt-0.5">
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
