import React, { useState } from "react";
import Image from "next/image";
import { Trash2, Minus } from "lucide-react";

interface CartItemProps {
  name: string;
  price: number;
  image: string;
  initialQuantity?: number;
  onModify: () => void;
  onRemove: () => void;
}

const CartItemCard: React.FC<CartItemProps> = ({
  name,
  price,
  image,
  initialQuantity = 1,
  onModify,
  onRemove,
}) => {
  const [quantity, setQuantity] = useState<number>(initialQuantity || 1);

  const handleIncrement = () => {
    setQuantity((prev) => (prev ?? 1) + 1);
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity((prev) => (prev ?? 1) - 1);
    } else {
      onRemove();
    }
  };

  return (
    <div className="flex flex-col p-3 gap-3 w-full bg-white rounded-lg">
      <div className="flex gap-6 w-full">
        <div className="flex flex-col w-full">
          <p className="font-inter font-semibold text-xl leading-[21.78px]   text-[#000]">
            {name}
          </p>

          <p className="text-lg font-semibold text-[ #000]">
            ${price.toFixed(2)}
          </p>
          <div className="flex gap-3 mt-3 w-full">
            <button
              className="bg-[#C12500] font-montserrat  text-white py-2 px-6 w-full rounded-lg text-xl font-medium"
              onClick={onModify}
            >
              Modify
            </button>
            <button
              className="bg-[#F01429] font-montserrat text-white py-2 px-6  w-full rounded-lg text-xl font-medium"
              onClick={onRemove}
            >
              Remove
            </button>
          </div>
        </div>

        <div className="relative flex flex-col items-end">
          <div className="w-[100px] h-[100px] rounded-lg overflow-hidden relative">
            <Image
              src={image}
              alt={name}
              width={100}
              height={100}
              className="object-cover"
            />
          </div>

          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 flex items-center gap-2 bg-white px-2 py-1 rounded-full shadow-md">
            {quantity === 1 ? (
              <Trash2
                size={18}
                className="cursor-pointer"
                onClick={handleDecrement}
              />
            ) : (
              <Minus
                size={18}
                className="cursor-pointer"
                onClick={handleDecrement}
              />
            )}
            <span className="text-sm font-semibold">{quantity}</span>
            <button className="text-lg font-semibold" onClick={handleIncrement}>
              +
            </button>
          </div>
        </div>
      </div>

      <hr className="border-t-[2px] border-[#D7D7D7] w-full" />

      <div className="flex flex-col gap-2 w-full">
        <p className="mb-4 font-inter font-medium text-[18px] leading-[21.78px]   text-[ #000]">
          Modifications
        </p>
        <div className="flex flex-col">
          <p className="mb-4 font-montserrat font-medium text-[20px] leading-[24.38px]   text-[ #000]">
            Spice Level
          </p>
          <p className=" mb-4 font-inter font-normal text-[16px] leading-[19.36px]   text-[#000]">
            Mild
          </p>
        </div>
        <div className="flex justify-between">
          <p className=" mb-4font-montserrat font-medium text-[20px] leading-[24.38px]   text-[ #000]">
            Sides And Apps
          </p>
          <p className="text-xl font-medium">$10.5</p>
        </div>
        <p className="font-inter font-normal text-lg leading-[19.36px] text-[#000]">
          Grilled Chicken Breast($05), Crispy Bacon($05), Extra <br />{" "}
          Parmesan($05)
        </p>
      </div>
    </div>
  );
};

export default CartItemCard;
