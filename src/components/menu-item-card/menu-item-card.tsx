"use client";

import QuantityControl from "@/components/quantity-control/quantity-control";
import { useState } from "react";
import ItemDetailsModal from "@/components/modals/item-details-view-modal";

interface MenuItemCardProps {
  item: any;
  branchId: string;
  onPressCard: () => void;
}

const MenuItemCard = ({ item, branchId, onPressCard }: MenuItemCardProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  console.log(item, "MenuItemCard");
  // Handler for opening the modal
  const handleOpenModal = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsModalOpen(true);
  };

  return (
    <>
      <div
        className="bg-white rounded-lg flex items-center justify-between gap-2 max-w-[500px] md:max-w-[600px] max-h-[180px] p-3 cursor-pointer border-2 border-transparent hover:border-zinc-200 transition-all duration-200"
        onClick={onPressCard}
      >
        <div className="flex flex-col gap-1 font-inter">
          <div className="text-lg font-medium line-clamp-1">{item?.name || item?.productName}</div>
          <div className="text-lg font-medium">${item.price.toFixed(2)}</div>
          <div className="line-clamp-2 md:line-clamp-3 text-sm md:text-base">
            {item.description}
          </div>
        </div>

        <div className="relative">
          <div
            className="aspect-sqare flex-shrink-0 min-w-[100px] min-h-[100px] md:min-w-[120px] md:min-h-[120px] rounded-lg overflow-hidden bg-cover bg-center"
            style={{ backgroundImage: `url(${item.imageUrl})` }}
          />
          <div className="absolute -bottom-4 left-0 right-0 mx-auto w-fit">
            <QuantityControl
              branchId={branchId}
              item={item}
              isSmallButton={true}
              onAddToCartClick={handleOpenModal}
            />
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
