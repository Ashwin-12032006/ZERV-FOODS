"use client";

import QuantityControl from "@/components/quantity-control/quantity-control";
import { useState } from "react";
import ItemDetailsModal from "@/components/modals/item-details-view-modal";

interface MenuItemCardProps {
  item: any;
  branchId: string;
  onPressCard: () => void;
  userPoints?: number;
}

const MenuItemCard = ({ item, branchId, onPressCard, userPoints }: MenuItemCardProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  // Handler for opening the modal
  const handleOpenModal = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsModalOpen(true);
  };
  return (
    <>
      <div
        className="bg-white rounded-lg flex items-center justify-between gap-2 max-w-[500px] md:max-w-[600px] h-[140px] cursor-pointer border-2 border-transparent hover:border-zinc-200 transition-all duration-200"
        onClick={onPressCard}
      >
        <div className="flex flex-col gap-1 font-inter p-3 h-full">
          <div className="text-lg font-medium line-clamp-1">{item?.name || item?.productName}</div>
          <div className="text-sm md:text-base">${item.price.toFixed(2)}</div>
          <div className="line-clamp-2 text-sm md:text-base flex-1">
            {item.description}
          </div>
        </div>

        <div className="relative h-full">
          <div
            className="h-full w-[120px] md:w-[140px] rounded-r-lg overflow-hidden bg-cover bg-center"
            style={{ backgroundImage: `url(${item.imageUrl})` }}
          />
          <div className="absolute bottom-2 right-2 w-fit">
            {(typeof userPoints === 'number' ? item?.pointsToRedeem <= userPoints : true) && <QuantityControl
              branchId={branchId}
              item={item}
              isSmallButton={true}
              isMenuCard={true}
              onAddToCartClick={handleOpenModal}
            />}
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
    </>
  );
};

export default MenuItemCard;
