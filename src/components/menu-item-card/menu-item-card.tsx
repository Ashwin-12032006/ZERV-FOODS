"use client";

import QuantityControl from "@/components/quantity-control/quantity-control";
import { IItemDetail } from "@/interfaces/menu.interface";
import { useState } from "react";

interface MenuItemCardProps {
  item: IItemDetail;
  branchId: string;
  onPressCard: () => void;
}

const MenuItemCard = ({ item, branchId, onPressCard }: MenuItemCardProps) => {
  const [quantity, setQuantity] = useState(0);
  
  const handleQuantityChange = (newQuantity: number, branchId: string, item: IItemDetail) => {
    setQuantity(newQuantity);
    // Here you can add additional logic to handle the quantity change
    // For example, updating a cart in Redux or making an API call
  };

  return (
    <div
      className="bg-white rounded-lg flex items-center justify-between gap-1 max-w-[500px] md:max-w-[600px] max-h-[180px] p-3 cursor-pointer border-2 border-transparent hover:border-zinc-200 transition-all duration-200"
      onClick={onPressCard}
    >
      <div className="flex flex-col gap-1 font-inter">
        <div className="text-lg font-medium line-clamp-1">
          {item.name}
        </div>
        <div className="text-lg font-medium">$10.2</div>
        <div className="line-clamp-2 md:line-clamp-3 text-sm md:text-base">
          {item.description}
        </div>
        {item.dietaryOptions && item.dietaryOptions.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {item.dietaryOptions.map((option, idx) => (
              <span key={idx} className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                {option}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="relative">
        <div
          className="aspect-sqare flex-shrink-0 min-w-[100px] min-h-[100px] md:min-w-[120px] md:min-h-[120px] rounded-lg overflow-hidden bg-cover bg-center"
          style={{ backgroundImage: `url(${item.imageUrl})` }}
        />
        <div className="absolute -bottom-4 left-0 right-0 mx-auto">
          <QuantityControl 
            initialQuantity={quantity} 
            onQuantityChange={handleQuantityChange}
            branchId={branchId}
            item={item}
          />
        </div>
      </div>
    </div>
  );
};

export default MenuItemCard;
