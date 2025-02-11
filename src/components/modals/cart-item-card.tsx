import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Minus, Plus, ChevronDown } from "lucide-react";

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
  initialQuantity = 3,
  onModify,
  onRemove,
}) => {
  const [quantity, setQuantity] = useState<number>(initialQuantity || 1);
  const [direction, setDirection] = useState(1);

  const handleIncrement = (e: any) => {
    e.stopPropagation();
    setDirection(1);
    setQuantity((prev) => prev + 1);
  };

  const handleDecrement = (e: any) => {
    e.stopPropagation();
    setDirection(-1);
    setQuantity((prev) => Math.max(0, prev - 1));
  };

  return (
    <div className="flex flex-col gap-3 w-full bg-white rounded-lg p-3">
      <div className="flex items-center w-full">
        <div className="flex flex-col w-full">
          <div className="font-inter font-semibold text-lg">{name}</div>
          <div className="text-lg font-semibold">${price.toFixed(2)}</div>
          <div className="flex gap-3 w-full font-inter">
            <button
              className="text-primary text-lg font-medium underline"
              onClick={onModify}
            >
              Modify Item
            </button>
          </div>
        </div>

        <div className="relative flex flex-col items-end">
          <div
            className="aspect-sqare flex-shrink-0 min-w-[100px] min-h-[100px] md:min-w-[110px] md:min-h-[110px] rounded-lg overflow-hidden bg-cover bg-center"
            style={{ backgroundImage: `url(${image})` }}
          />

          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 flex items-center gap-2 bg-white px-2 py-1 rounded-full shadow-md">
            {quantity === 0 ? (
              <button
                className="p-2 w-[40px] h-[40px] flex items-center justify-center hover:bg-gray-200 transition-colors duration-200"
                onClick={(e) => {
                  e.stopPropagation();
                  setQuantity(1);
                }}
              >
                <Plus className="h-5 w-5 text-gray-950" />
              </button>
            ) : (
              <div className="flex items-center gap-2 p-2 ">
                <button
                  onClick={handleDecrement}
                  className="hover:bg-white/10 rounded-full text-lg"
                >
                  <Minus className="h-5 w-5 text-gray-950" />
                </button>
                <AnimatePresence mode="popLayout">
                  <motion.span
                    key={quantity}
                    initial={{ y: direction * 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: direction * -20, opacity: 0 }}
                    className="min-w-[20px] text-center font-inter font-medium text-gray-950 text-base"
                  >
                    {quantity}
                  </motion.span>
                </AnimatePresence>
                <button
                  onClick={handleIncrement}
                  className="hover:bg-white/10 rounded-full"
                >
                  <Plus className="h-5 w-5 text-gray-950" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <hr className="border-t-[2px] border-[#D7D7D7] w-full" />

      <div className="flex flex-col gap-2 w-full">
        <details className="group">
          <summary className="flex items-center gap-1 cursor-pointer mb-2">
            <p className="font-inter font-medium text-[18px] leading-[21.78px]">
              Modifications
            </p>
            <span className="transition group-open:rotate-180">
              <ChevronDown className="h-6 w-6 text-gray-950" />
            </span>
          </summary>
          <div className="font-inter">
            Mild, Grilled Chicken Breast($05), Crispy Bacon($05), Extra
            Parmesan($05)
          </div>
        </details>
      </div>
    </div>
  );
};

export default CartItemCard;
