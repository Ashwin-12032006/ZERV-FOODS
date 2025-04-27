import React, { useState } from "react";
import { RefreshCw } from "lucide-react";
import { useSelector } from "react-redux";
import OrderNowModal from "@/components/modals/order-now-modal";

const OrderTypeSwitcher = ({
  branchId,
  className = "",
  onSwitch,
  iconProps = { size: 16 },
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [targetOrderType, setTargetOrderType] = useState(null);
  const orderType = useSelector((state) => state?.order?.orderType);

  const handleSwitchOrderType = () => {
    // Set the target order type we want to switch to
    const newOrderType = orderType === "pickup" ? "delivery" : "pickup";
    setTargetOrderType(newOrderType);
    
    // Open the modal with this pre-selection
    setIsModalOpen(true);
  };

  return (
    <>
      <button
        className={`group flex items-center gap-1 text-primary text-sm md:text-base hover:underline transition-colors w-fit ${className}`}
        onClick={handleSwitchOrderType}
      >
        <RefreshCw className="w-4 h-4 transform transition-transform duration-300 group-hover:rotate-180" {...iconProps} />
        Switch to {orderType === "pickup" ? "Delivery" : "Pickup"}
      </button>
      
      {/* Order Now Modal with preselected order type */}
      <OrderNowModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        preSelectedBranchId={branchId}
        preSelectedOrderType={targetOrderType}
      />
    </>
  );
};

export default OrderTypeSwitcher;
