import React from "react";
import { RefreshCw } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { setOrderType, setSelectedOrder } from "@/store/order/order.slice";
import { ORDER_SAGA_ACTIONS } from "@/store/order/order.sagaActions";
import { updateDeliveryTipAmount } from "@/store/system/system.slice";

const OrderTypeSwitcher = ({
  branchId,
  className = "",
  onSwitch,
  iconProps = { size: 16 },
}) => {
  const dispatch = useDispatch();
  const orderType = useSelector((state) => state?.order?.orderType);

  const handleSwitchOrderType = () => {
    const newOrderType = orderType === "pickup" ? "delivery" : "pickup";

    dispatch(setOrderType(newOrderType));
    dispatch(updateDeliveryTipAmount(0));
    dispatch(
      setSelectedOrder({
        date: "",
        time: { open: "", closed: "" },
      })
    );

    dispatch({
      type: ORDER_SAGA_ACTIONS.APPEND_CART,
      payload: {
        action: "updateOrderType",
        orderType: newOrderType,
        branchId: branchId,
      },
    });

    if (onSwitch) {
      onSwitch(newOrderType);
    }
  };

  return (
    <button
      className={`group flex items-center gap-1 text-primary text-sm md:text-base hover:underline transition-colors w-fit ${className}`}
      onClick={handleSwitchOrderType}
    >
      <RefreshCw className="w-4 h-4 transform transition-transform duration-300 group-hover:rotate-180" {...iconProps} />
      Switch to {orderType === "pickup" ? "Delivery" : "Pickup"}
    </button>
  );
};

export default OrderTypeSwitcher;
