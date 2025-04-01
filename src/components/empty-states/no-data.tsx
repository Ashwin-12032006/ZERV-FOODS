import {
  Utensils,
  Sandwich,
  Bird,
  ShoppingCart,
  CircleDollarSign,
} from "lucide-react";
import React from "react";

interface NoDataProps {
  text?: string;
  icon?: string;
}

const NoData: React.FC<NoDataProps> = ({
  text = "It's Breezy in here",
  icon = "utensils",
}) => {
  const renderIcon = () => {
    switch (icon.toLowerCase()) {
      case "cart":
        return <ShoppingCart className="w-12 h-12" />;
      case "sandwich":
        return <Sandwich className="w-12 h-12" />;
      case "sparrow":
        return <Bird className="w-12 h-12" />;
      case "coin":
        return <CircleDollarSign className="w-12 h-12" />;
      default:
        return <Utensils className="w-12 h-12" />;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center gap-2 text-center font-montserrat text-zinc-400">
      {renderIcon()}
      <p>{text}</p>
    </div>
  );
};

export default NoData;
