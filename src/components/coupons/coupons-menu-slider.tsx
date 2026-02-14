import React from "react";
// Removed Swiper in favor of a simple responsive grid that shows all coupons
import { IconRosetteDiscountFilled } from "@tabler/icons-react";
import offerGift from "@/assets/svgs/offergift.svg";
import { ICoupon } from "@/services/coupon.service";
import { useDispatch, useSelector, useStore } from "react-redux";
import {
  setAppliedCoupon,
  clearAppliedCoupon,
} from "@/store/system/system.slice";
import { ORDER_SAGA_ACTIONS } from "@/store/order/order.sagaActions";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight } from "lucide-react";
import confetti from "canvas-confetti";
import Image from "next/image";

export const CouponCard = ({
  amount,
  title,
  code,
  description,
  couponType,
  color,
  onApply,
  onRemove,
  isApplied,
  isAuthenticated,
  onSignInRequired,
}: {
  amount: number;
  title: string;
  code: string;
  description?: string;
  couponType: string;
  color?: string;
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
        flex items-center min-w-[280px] md:min-w-[340px] px-3 h-[60px] bg-white rounded-xl transition-all relative overflow-hidden shadow-sm border
        ${isApplied
          ? "border-primary/40 ring-1 ring-primary/20"
          : "border-gray-200"
        }
      `}
    >
      <div className="flex-shrink-0 mr-3">
        <Image
          src={offerGift}
          alt="Gift"
          width={40}
          height={40}
          className="object-contain"
        />
      </div>

      <div className="flex flex-col justify-center flex-1 min-w-0 h-full">
        <div className="flex flex-col">
          <div className="font-bold text-[10px] sm:text-[11px] text-gray-800 leading-tight">
            {title || "Order above 500 and use Coupon"}
          </div>
          <div className="font-semibold text-[10px] sm:text-[11px] text-gray-600">
            {description || "Select Your Foods"}
          </div>
        </div>
      </div>

      <div className="flex-shrink-0 ml-2">
        {isApplied ? (
          <button
            className="bg-red-500 text-white text-[10px] font-bold px-3 py-2 rounded-full hover:bg-red-600 transition-all shadow-sm"
            onClick={onRemove}
          >
            Remove
          </button>
        ) : (
          <button
            className="text-white text-[10px] font-bold px-3 py-2 rounded-full transition-all shadow-sm hover:opacity-90 active:scale-95"
            style={{ backgroundColor: color || 'var(--primary)' }}
            onClick={handleApplyWithConfetti}
          >
            Apply Coupon
          </button>
        )}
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
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const appliedCouponCode = useSelector(
    (state: any) => state.system.appliedCouponCode
  );

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = 400;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  if (isLoading) return null;
  // if (error || !coupons || coupons.length === 0) return null;

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-bold font-inter text-gray-900">
          Offers for you
        </h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => scroll("left")}
            className="p-1.5 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors text-gray-600 shadow-sm"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => scroll("right")}
            className="p-1.5 rounded-full bg-primary hover:bg-primary/90 transition-all text-white shadow-sm"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex overflow-x-auto hide-scrollbar gap-4 pb-2 snap-x snap-mandatory"
      >
        {coupons.map((c, i) => {
          const isApplied = c.couponCode === appliedCouponCode;
          return (
            <div key={c.couponCode || i} className="snap-start">
              <CouponCard
                amount={c.discountValue}
                title={c.title}
                code={c.couponCode}
                description={c.description}
                couponType={c.discountType}
                color={c.color}
                isApplied={isApplied}
                isAuthenticated={isAuthenticated}
                onSignInRequired={onSignInRequired}
                onApply={() => {
                  dispatch(
                    setAppliedCoupon({ couponCode: c.couponCode })
                  );
                  const latestCart = (store.getState() as any).order.cart;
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
                  const latestCart = (store.getState() as any).order.cart;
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
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CouponsMenuSlider;
