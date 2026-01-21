import React from "react";
// Removed Swiper in favor of a simple responsive grid that shows all coupons
import { IconRosetteDiscountFilled } from "@tabler/icons-react";
import { ICoupon } from "@/services/coupon.service";
import { useDispatch, useSelector, useStore } from "react-redux";
import {
  setAppliedCoupon,
  clearAppliedCoupon,
} from "@/store/system/system.slice";
import { ORDER_SAGA_ACTIONS } from "@/store/order/order.sagaActions";
import { toast } from "sonner";
import { ConfettiButton } from "../magicui/confetti";
import confetti from "canvas-confetti";

export const CouponCard = ({
  amount,
  title,
  code,
  couponType,
  onApply,
  onRemove,
  isApplied,
  isAuthenticated,
  onSignInRequired,
}: {
  amount: number;
  title: string;
  code: string;
  couponType: string;
  onApply: () => void;
  onRemove?: () => void;
  isApplied?: boolean;
  isAuthenticated?: boolean;
  onSignInRequired?: () => void;
}) => {
  const handleCopyCode = (e: React.MouseEvent) => {
    e.preventDefault();
    navigator.clipboard.writeText(code);
    toast.success("Coupon code copied to clipboard!");
  };

  const handleApplyWithConfetti = (e: React.MouseEvent) => {
    if (!isAuthenticated) {
      onSignInRequired?.();
      return;
    }

    onApply();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    confetti({
      origin: {
        x: x / window.innerWidth,
        y: y / window.innerHeight,
      },
      particleCount: 30,
      spread: 80,
      startVelocity: 40,
      decay: 0.9,
      gravity: 1,
      ticks: 100,
    });
  };

  return (
    <div
      className={`
        flex items-center border rounded-xl bg-white w-full max-w-[450px] p-3 h-[95px] transition-all
        ${
          isApplied
            ? "border-green-500 border-2"
            : "border-2 border-neutral-100"
        }
      `}
      style={{ boxSizing: "border-box" }}
    >
      <div className="text-primary pr-3 flex-shrink-0">
        <IconRosetteDiscountFilled size={48} color="currentColor" stroke={1.5} />
      </div>

      <div className="flex flex-col justify-center flex-1 min-w-0 border-l-[1.5px] border-dashed border-neutral-200 h-full pl-3 relative">
        <div className="flex flex-col">
          <div className="font-bold text-base sm:text-lg flex items-center gap-2">
            <span>
              {couponType === "bogo"
                ? "Buy 1, Get 1 Free"
                : couponType === "fixed"
                ? `₹${amount}`
                : couponType === "percentage"
                ? `${amount}%`
                : amount}{" "}
              {couponType !== "bogo" && "OFF"}
            </span>
          </div>
          <div className="font-medium text-xs text-neutral-500 truncate max-w-full">
            {title}
          </div>
        </div>

        <div className="flex items-center justify-between mt-1 pt-1">
          <div
            onClick={handleCopyCode}
            className="uppercase font-mono text-[10px] sm:text-xs bg-neutral-50 rounded-md px-2 py-0.5 border border-neutral-200 text-neutral-600 cursor-pointer hover:bg-neutral-100 transition-colors select-all"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") handleCopyCode(e as any);
            }}
          >
            {code}
          </div>

          {isApplied ? (
            <div
              className="text-[11px] sm:text-xs font-semibold cursor-pointer text-red-500 hover:text-red-700 transition-colors"
              onClick={onRemove}
              tabIndex={0}
              role="button"
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") onRemove && onRemove();
              }}
            >
              Remove
            </div>
          ) : (
            <div
              className="text-[11px] sm:text-xs font-semibold cursor-pointer text-primary hover:underline transition-all"
              onClick={handleApplyWithConfetti}
              tabIndex={0}
              role="button"
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") handleApplyWithConfetti(e as any);
              }}
            >
              Apply
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface CouponsMenuSliderProps {
  branchId: string;
  coupons: ICoupon[];
  isLoading: boolean;
  error: any;
  isAuthenticated?: boolean;
  onSignInRequired?: () => void;
}

const CouponsMenuSlider: React.FC<CouponsMenuSliderProps> = ({ 
  branchId, 
  coupons, 
  isLoading, 
  error,
  isAuthenticated = false,
  onSignInRequired
}) => {
  const dispatch = useDispatch();
  const store = useStore();
  const appliedCouponCode = useSelector(
    (state: any) => state.system.appliedCouponCode
  );
  const cart = useSelector((state: any) => state.order.cart);

  // Grid view shows all coupons at once, no need for an index

  return (
    <div className=" flex flex-col gap-6  rounded-lg">
      <div className="flex flex-col gap-4 font-inter w-full">
        <div className="w-full">
          {isLoading ? (
            <div className="text-center py-8 text-zinc-400">
              Loading coupons...
            </div>
          ) : error ? (
            <div className="text-center py-8 text-red-500">
              Failed to load coupons.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {coupons.map((c, i) => {
                const isApplied = c.couponCode === appliedCouponCode;
                return (
                  <CouponCard
                    key={c.couponCode || i}
                    amount={c.discountValue}
                    title={c.title}
                    code={c.couponCode}
                    couponType={c.discountType}
                    isApplied={isApplied}
                    isAuthenticated={isAuthenticated}
                    onSignInRequired={onSignInRequired}
                    onApply={() => {
                      dispatch(
                        setAppliedCoupon({ couponCode: c.couponCode })
                      );
                      const latestCart = store.getState().order.cart;
                      if (
                        latestCart &&
                        latestCart.items &&
                        latestCart.items.length > 0
                      ) {
                        dispatch({
                          type: ORDER_SAGA_ACTIONS.UPDATE_CART_COUPON,
                          payload: {},
                        });
                      }
                    }}
                    onRemove={() => {
                      dispatch(clearAppliedCoupon());
                      const latestCart = store.getState().order.cart;
                      if (
                        latestCart &&
                        latestCart.items &&
                        latestCart.items.length > 0
                      ) {
                        dispatch({
                          type: ORDER_SAGA_ACTIONS.UPDATE_CART_COUPON,
                          payload: {},
                        });
                      }
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CouponsMenuSlider;
